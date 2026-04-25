<?php
require_once __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Respond immediately to CORS preflight checks.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Send a successful JSON response and stop execution.
function respond($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// Send an error response in JSON format.
function error(string $message, int $status = 400): void {
    respond(['success' => false, 'message' => $message], $status);
}

// Read raw JSON request body and decode it into an array.
function getJson(): array {
    $body = file_get_contents('php://input');
    $data = json_decode($body, true);
    if (!is_array($data)) {
        return [];
    }
    return $data;
}

// Extract bearer token from Authorization header for protected routes.
function getBearerToken(): ?string {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['Authorization'] ?? null;
    if (!$header) {
        return null;
    }
    if (preg_match('/Bearer\s+(.*)$/i', $header, $matches)) {
        return trim($matches[1]);
    }
    return null;
}

// Verify bearer token and return the authenticated user record.
function requireAuth(PDO $pdo): array {
    $token = getBearerToken();
    if (!$token) {
        error('Missing authorization token', 401);
    }

    $stmt = $pdo->prepare('SELECT id, full_name, email, phone, address, role, status, created_at, updated_at FROM users WHERE api_token = ? AND status = ? LIMIT 1');
    $stmt->execute([$token, 'active']);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user) {
        error('Invalid or expired token', 401);
    }
    return $user;
}

$scriptName = $_SERVER['SCRIPT_NAME'] ?? '/api.php';
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = substr($requestUri, strlen($scriptName));
if ($path === false) {
    $path = '';
}
$path = trim($path, '/');
$segments = $path === '' ? [] : explode('/', $path);
$method = $_SERVER['REQUEST_METHOD'];

// Main router: dispatch requests to the correct endpoint handler.
function route(array $segments, string $method, PDO $pdo): void {
    if (count($segments) === 0) {
        respond(['message' => 'VHS API is running'], 200);
    }

    switch ($segments[0]) {
        case 'auth':
            handleAuth($segments, $method, $pdo);
            break;
        case 'guest-bookings':
            handleGuestBookings($method, $pdo);
            break;
        case 'user':
            handleUser($segments, $method, $pdo);
            break;
        case 'content':
            handleContent($segments, $method);
            break;
        default:
            error('Endpoint not found', 404);
    }
}

// Authentication endpoints for login and registration.
function handleAuth(array $segments, string $method, PDO $pdo): void {
    if (count($segments) < 2) {
        error('Auth endpoint not found', 404);
    }

    $action = $segments[1];
    $data = getJson();

    if ($action === 'login' && $method === 'POST') {
        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        if ($email === '' || $password === '') {
            error('Email and password are required', 400);
        }

        $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$user || !password_verify($password, $user['password_hash'])) {
            error('Invalid email or password', 401);
        }
        if ($user['status'] !== 'active') {
            error('Account is not active', 403);
        }

        $token = bin2hex(random_bytes(32));
        $update = $pdo->prepare('UPDATE users SET api_token = ?, updated_at = NOW() WHERE id = ?');
        $update->execute([$token, $user['id']]);

        respond([
            'token' => $token,
            'user' => [
                'id' => (int)$user['id'],
                'fullName' => $user['full_name'],
                'email' => $user['email'],
                'phone' => $user['phone'],
                'address' => $user['address'],
                'role' => $user['role']
            ]
        ]);
    }

    if ($action === 'register' && $method === 'POST') {
        $fullName = trim($data['fullName'] ?? '');
        $email = trim($data['email'] ?? '');
        $phone = trim($data['phone'] ?? '');
        $address = trim($data['address'] ?? '');
        $password = $data['password'] ?? '';

        if ($fullName === '' || $email === '' || $password === '') {
            error('Name, email and password are required', 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            error('A valid email is required', 400);
        }
        if (strlen($password) < 8) {
            error('Password must be at least 8 characters', 400);
        }

        $existing = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $existing->execute([$email]);
        if ($existing->fetch()) {
            error('Email address is already registered', 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (full_name, email, phone, address, password_hash, role, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())');
        $stmt->execute([$fullName, $email, $phone, $address, $hash, 'user', 'active']);

        respond(['success' => true, 'message' => 'Registration successful. Please log in.'], 201);
    }

    error('Auth route not found', 404);
}

// Guest booking endpoint. Public route used by non-registered users.
function handleGuestBookings(string $method, PDO $pdo): void {
    if ($method !== 'POST') {
        error('Method not allowed', 405);
    }
    $data = getJson();
    $ownerName = trim($data['ownerName'] ?? '');
    $email = trim($data['email'] ?? '');
    $phone = trim($data['phone'] ?? '');
    $petName = trim($data['petName'] ?? '');
    $petSpecies = trim($data['petSpecies'] ?? '');
    $service = trim($data['service'] ?? '');
    $date = trim($data['date'] ?? '');
    $time = trim($data['time'] ?? '');
    $notes = trim($data['notes'] ?? '');

    if ($ownerName === '' || $phone === '' || $petName === '' || $petSpecies === '' || $service === '' || $date === '' || $time === '') {
        error('All required booking fields must be filled', 400);
    }

    $stmt = $pdo->prepare('INSERT INTO guest_bookings (owner_name, email, phone, pet_name, pet_species, service, date, time, notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())');
    $stmt->execute([$ownerName, $email, $phone, $petName, $petSpecies, $service, $date, $time, $notes]);

    respond(['success' => true, 'message' => 'Booking request submitted successfully.'], 201);
}

// User profile endpoints. These require a valid bearer token.
function handleUser(array $segments, string $method, PDO $pdo): void {
    $user = requireAuth($pdo);

    if (count($segments) === 2 && $segments[1] === 'profile' && $method === 'GET') {
        respond(['user' => [
            'id' => (int)$user['id'],
            'fullName' => $user['full_name'],
            'email' => $user['email'],
            'phone' => $user['phone'],
            'address' => $user['address'],
            'role' => $user['role']
        ]]);
    }

    if (count($segments) === 2 && $segments[1] === 'profile' && $method === 'PUT') {
        $data = getJson();
        $fullName = trim($data['fullName'] ?? $user['full_name']);
        $phone = trim($data['phone'] ?? $user['phone']);
        $address = trim($data['address'] ?? $user['address']);
        $stmt = $pdo->prepare('UPDATE users SET full_name = ?, phone = ?, address = ?, updated_at = NOW() WHERE id = ?');
        $stmt->execute([$fullName, $phone, $address, $user['id']]);
        respond(['success' => true, 'message' => 'Profile updated successfully.']);
    }

    if (count($segments) === 2 && $segments[1] === 'password' && $method === 'PUT') {
        $data = getJson();
        $currentPassword = $data['currentPassword'] ?? '';
        $newPassword = $data['newPassword'] ?? '';

        if ($currentPassword === '' || $newPassword === '') {
            error('Current and new passwords are required', 400);
        }

        $stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$user['id']]);
        $currentHash = $stmt->fetchColumn();

        if (!password_verify($currentPassword, $currentHash)) {
            error('Current password is incorrect', 403);
        }
        if (strlen($newPassword) < 8) {
            error('New password must be at least 8 characters', 400);
        }
        $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?');
        $stmt->execute([$passwordHash, $user['id']]);
        respond(['success' => true, 'message' => 'Password updated successfully.']);
    }

    error('User route not found', 404);
}

function handleContent(array $segments, string $method): void {
    if (count($segments) === 2 && $segments[1] === 'services' && $method === 'GET') {
        respond(['services' => [
            ['id' => 'consultation', 'name' => 'Vet Consultation'],
            ['id' => 'vaccination-canine', 'name' => 'Canine Vaccination'],
            ['id' => 'vaccination-feline', 'name' => 'Feline Vaccination'],
            ['id' => 'grooming', 'name' => 'Pet Grooming'],
            ['id' => 'antirabies', 'name' => 'Anti-rabies Vaccination'],
            ['id' => 'microchipping', 'name' => 'Pet Microchipping']
        ]]);
    }
    error('Content route not found', 404);
}

route($segments, $method, $pdo);
