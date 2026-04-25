/* ============================================
   VHS - API LAYER
   Central data access module.

   HOW TO CONNECT A BACKEND:
   - Replace each method body with a real fetch() call
   - All methods return Promises, so callers need no changes
   - Base URL is set once in API_BASE below
   - Auth token is read from sessionStorage automatically

   Example swap (login):
     BEFORE: return Promise.resolve({ role: 'admin', ... })
     AFTER:  return fetch(`${API_BASE}/auth/login`, { method:'POST', body: JSON.stringify({email,password}) })
               .then(r => r.json())
============================================ */

const API_BASE = '/api.php'; // TODO: change to your backend URL e.g. 'https://vhs-api.example.com/api'

// ─── helpers ────────────────────────────────────────────────────────────────

function getToken() {
  return sessionStorage.getItem('vhs_token') || null;
}

function authHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

// Generic fetch wrapper — swap the mock block for real fetch when backend is ready
async function request(method, path, body = null) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: authHeaders(),
    body: body ? JSON.stringify(body) : null
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.status === 204 ? null : res.json();
}

// ─── AUTH ────────────────────────────────────────────────────────────────────

const Auth = {
  /**
   * Login
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{token:string, role:'admin'|'user', user:object}>}
   */
  login(email, password) {
    return request('POST', '/auth/login', { email, password });
  },

  /**
   * Register a new user account
   * @param {{fullName, email, phone, address, password}} data
   * @returns {Promise<{message:string}>}
   */
  register(data) {
    return request('POST', '/auth/register', data);
  },

  /**
   * Logout — clears session
   */
  logout() {
    sessionStorage.removeItem('vhs_token');
    sessionStorage.removeItem('vhs_user');
    return Promise.resolve();
  },

  /** Returns the currently stored user object or null */
  currentUser() {
    const raw = sessionStorage.getItem('vhs_user');
    return raw ? JSON.parse(raw) : null;
  }
};

// ─── USER ────────────────────────────────────────────────────────────────────

const UserAPI = {
  /** Get logged-in user's profile */
  getProfile() {
    return request('GET', '/user/profile');
  },

  /**
   * Update profile
   * @param {{fullName, phone, address}} data
   */
  updateProfile(data) {
    return request('PUT', '/user/profile', data);
  },

  /**
   * Change password
   * @param {{currentPassword, newPassword}} data
   */
  changePassword(data) {
    return request('PUT', '/user/password', data);
  }
};

// ─── APPOINTMENTS ────────────────────────────────────────────────────────────

const AppointmentsAPI = {
  /** Get all appointments for the logged-in user */
  getAll() {
    return request('GET', '/appointments');
  },

  /** Get a single appointment by id */
  getById(id) {
    return request('GET', `/appointments/${id}`);
  },

  /**
   * Book a new appointment
   * @param {{petId, service, date, time, notes}} data
   */
  create(data) {
    return request('POST', '/appointments', data);
  },

  /**
   * Reschedule an appointment
   * @param {number} id
   * @param {{date, time}} data
   */
  reschedule(id, data) {
    return request('PUT', `/appointments/${id}/reschedule`, data);
  },

  /** Cancel an appointment */
  cancel(id) {
    return request('PUT', `/appointments/${id}/cancel`);
  },

  // ── Admin only ──

  /** Get all appointments (admin) */
  adminGetAll(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return request('GET', `/admin/appointments${params ? '?' + params : ''}`);
  },

  /** Approve a pending appointment */
  approve(id) {
    return request('PUT', `/admin/appointments/${id}/approve`);
  },

  /** Reject a pending appointment */
  reject(id, reason = '') {
    return request('PUT', `/admin/appointments/${id}/reject`, { reason });
  },

  /** Mark appointment as completed */
  markComplete(id) {
    return request('PUT', `/admin/appointments/${id}/complete`);
  }
};

// ─── PETS ────────────────────────────────────────────────────────────────────

const PetsAPI = {
  /** Get all pets for the logged-in user */
  getAll() {
    return request('GET', '/pets');
  },

  /** Get a single pet */
  getById(id) {
    return request('GET', `/pets/${id}`);
  },

  /**
   * Add a new pet
   * @param {{name, species, breed, age, gender, weight, notes}} data
   */
  create(data) {
    return request('POST', '/pets', data);
  },

  /**
   * Update pet info
   * @param {number} id
   * @param {{name, species, breed, age, gender, weight, notes}} data
   */
  update(id, data) {
    return request('PUT', `/pets/${id}`, data);
  },

  /** Get appointment history for a pet */
  getHistory(id) {
    return request('GET', `/pets/${id}/history`);
  },

  // ── Admin only ──

  /** Get all pets (admin) */
  adminGetAll() {
    return request('GET', '/admin/pets');
  }
};

// ─── ACCOUNTS (Admin) ────────────────────────────────────────────────────────

const AccountsAPI = {
  /** Get all client accounts */
  getClients() {
    return request('GET', '/admin/accounts/clients');
  },

  /** Get all staff accounts */
  getStaff() {
    return request('GET', '/admin/accounts/staff');
  },

  /** Get pending registration requests */
  getPending() {
    return request('GET', '/admin/accounts/pending');
  },

  /** Approve a pending registration */
  approve(id) {
    return request('PUT', `/admin/accounts/${id}/approve`);
  },

  /**
   * Reject a pending registration
   * @param {number} id
   * @param {string} reason
   */
  reject(id, reason = '') {
    return request('PUT', `/admin/accounts/${id}/reject`, { reason });
  },

  /** Activate a client account */
  activate(id) {
    return request('PUT', `/admin/accounts/${id}/activate`);
  },

  /** Deactivate a client account */
  deactivate(id) {
    return request('PUT', `/admin/accounts/${id}/deactivate`);
  },

  /**
   * Create a staff account
   * @param {{fullName, email, phone, role, password}} data
   */
  createStaff(data) {
    return request('POST', '/admin/accounts/staff', data);
  }
};

// ─── WEBSITE CONTENT (Admin) ─────────────────────────────────────────────────

const ContentAPI = {
  /** Get all announcements */
  getAnnouncements() {
    return request('GET', '/content/announcements');
  },

  /** Create an announcement */
  createAnnouncement(data) {
    return request('POST', '/admin/content/announcements', data);
  },

  /** Update an announcement */
  updateAnnouncement(id, data) {
    return request('PUT', `/admin/content/announcements/${id}`, data);
  },

  /** Delete an announcement */
  deleteAnnouncement(id) {
    return request('DELETE', `/admin/content/announcements/${id}`);
  },

  /** Get all services */
  getServices() {
    return request('GET', '/content/services');
  },

  /** Toggle a service active/inactive */
  toggleService(id) {
    return request('PUT', `/admin/content/services/${id}/toggle`);
  }
};

// ─── GUEST BOOKING ───────────────────────────────────────────────────────────

const GuestAPI = {
  /**
   * Book as guest (no account required)
   * @param {{ownerName, email, phone, petName, petSpecies, service, date, time, notes}} data
   */
  book(data) {
    return request('POST', '/guest/book', data);
  }
};

// ─── MOCK DATA (remove entire block when backend is ready) ──────────────────

function _mockRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // ── AUTH ──
      if (path === '/auth/login') {
        if (body.email === 'admin@vhs.com' && body.password === 'admin123') {
          const user = { id: 1, fullName: 'Admin User', email: body.email, role: 'admin' };
          sessionStorage.setItem('vhs_token', 'mock-admin-token');
          sessionStorage.setItem('vhs_user', JSON.stringify(user));
          return resolve({ token: 'mock-admin-token', role: 'admin', user });
        }
        if (body.email === 'maria@vhs.com' && body.password === 'user123') {
          const user = { id: 2, fullName: 'Maria Santos', email: body.email, phone: '0917 123 4567', address: '123 Mabini St, Quezon City', role: 'user' };
          sessionStorage.setItem('vhs_token', 'mock-user-token');
          sessionStorage.setItem('vhs_user', JSON.stringify(user));
          return resolve({ token: 'mock-user-token', role: 'user', user });
        }
        return reject(new Error('Invalid email or password.'));
      }

      if (path === '/auth/register') {
        return resolve({ message: 'Account created successfully! You can now log in.' });
      }

      // ── USER PROFILE ──
      if (path === '/user/profile') {
        const u = Auth.currentUser();
        return resolve(u || { fullName: 'Maria Santos', email: 'maria@vhs.com', phone: '0917 123 4567', address: '123 Mabini St, Quezon City' });
      }
      if (path === '/user/profile' && method === 'PUT') {
        return resolve({ message: 'Profile updated.' });
      }
      if (path === '/user/password') {
        return resolve({ message: 'Password changed.' });
      }

      // ── APPOINTMENTS ──
      if (path === '/appointments' && method === 'GET') {
        return resolve([
          { id: 1, petName: 'Luna', petEmoji: '🐱', service: 'Vaccination',     date: '2026-03-05', time: '10:00 AM', notes: 'Annual booster shot',    status: 'confirmed' },
          { id: 2, petName: 'Buddy', petEmoji: '🐶', service: 'Grooming',       date: '2026-03-08', time: '2:00 PM',  notes: 'Full grooming session',  status: 'pending'   },
          { id: 3, petName: 'Luna', petEmoji: '🐱', service: 'Checkup',         date: '2026-02-10', time: '9:00 AM',  notes: 'Routine wellness check', status: 'completed' },
          { id: 4, petName: 'Buddy', petEmoji: '🐶', service: 'Deworming',      date: '2026-01-20', time: '11:00 AM', notes: '—',                      status: 'completed' },
          { id: 5, petName: 'Luna', petEmoji: '🐱', service: 'Dental Cleaning', date: '2026-01-05', time: '3:00 PM',  notes: '—',                      status: 'cancelled' },
        ]);
      }
      if (path.startsWith('/appointments/') && method === 'GET') {
        return resolve({ id: 1, petName: 'Luna', service: 'Vaccination', date: '2026-03-05', time: '10:00 AM', notes: 'Annual booster shot', status: 'confirmed' });
      }
      if (path === '/appointments' && method === 'POST') {
        return resolve({ message: 'Appointment request submitted! We will confirm shortly.' });
      }
      if (path.includes('/reschedule')) {
        return resolve({ message: 'Appointment rescheduled.' });
      }
      if (path.includes('/cancel')) {
        return resolve({ message: 'Appointment cancelled.' });
      }

      // ── ADMIN APPOINTMENTS ──
      if (path === '/admin/appointments') {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const pm = String(now.getMonth() === 0 ? 12 : now.getMonth()).padStart(2, '0');
        const py = now.getMonth() === 0 ? y - 1 : y;
        return resolve([
          { id: 1,  ownerName: 'Ana Garcia',     petName: 'Luna',     service: 'Vaccination',  date: `${y}-${m}-01`, time: '10:00 AM', type: 'guest',      status: 'pending'   },
          { id: 2,  ownerName: 'Pedro Santos',   petName: 'Rocky',    service: 'Checkup',      date: `${y}-${m}-01`, time: '2:00 PM',  type: 'registered', status: 'pending'   },
          { id: 3,  ownerName: 'Isabella Cruz',  petName: 'Coco',     service: 'Consultation', date: `${y}-${m}-02`, time: '9:00 AM',  type: 'guest',      status: 'pending'   },
          { id: 4,  ownerName: 'Ricardo Diaz',   petName: 'Max',      service: 'Grooming',     date: `${y}-${m}-05`, time: '11:00 AM', type: 'registered', status: 'confirmed' },
          { id: 5,  ownerName: 'Carmen Lopez',   petName: 'Bella',    service: 'Vaccination',  date: `${y}-${m}-08`, time: '3:00 PM',  type: 'guest',      status: 'confirmed' },
          { id: 6,  ownerName: 'Maria Santos',   petName: 'Fluffy',   service: 'Deworming',    date: `${y}-${m}-10`, time: '9:00 AM',  type: 'registered', status: 'confirmed' },
          { id: 7,  ownerName: 'Juan Reyes',     petName: 'Max',      service: 'Checkup',      date: `${y}-${m}-12`, time: '10:00 AM', type: 'registered', status: 'confirmed' },
          { id: 8,  ownerName: 'Lisa Chen',      petName: 'Tweety',   service: 'Grooming',     date: `${y}-${m}-14`, time: '1:00 PM',  type: 'guest',      status: 'confirmed' },
          { id: 9,  ownerName: 'Anna Cruz',      petName: 'Buddy',    service: 'Vaccination',  date: `${y}-${m}-18`, time: '2:00 PM',  type: 'registered', status: 'pending'   },
          { id: 10, ownerName: 'Mark Gonzales',  petName: 'Whiskers', service: 'Deworming',    date: `${y}-${m}-20`, time: '11:00 AM', type: 'guest',      status: 'pending'   },
          { id: 11, ownerName: 'Sofia Reyes',    petName: 'Mochi',    service: 'Checkup',      date: `${y}-${m}-22`, time: '9:00 AM',  type: 'registered', status: 'confirmed' },
          { id: 12, ownerName: 'Carlos Mendoza', petName: 'Bruno',    service: 'Grooming',     date: `${y}-${m}-25`, time: '3:00 PM',  type: 'registered', status: 'confirmed' },
          { id: 13, ownerName: 'Ana Garcia',     petName: 'Luna',     service: 'Checkup',      date: `${py}-${pm}-15`, time: '10:00 AM', type: 'guest',    status: 'completed' },
          { id: 14, ownerName: 'Pedro Santos',   petName: 'Rocky',    service: 'Vaccination',  date: `${py}-${pm}-20`, time: '2:00 PM',  type: 'registered', status: 'completed' },
        ]);
      }
      if (path.includes('/approve') || path.includes('/reject') || path.includes('/complete')) {
        return resolve({ message: 'Done.' });
      }

      // ── PETS ──
      if (path === '/pets' && method === 'GET') {
        return resolve([
          { id: 1, name: 'Luna',  emoji: '🐱', species: 'Cat', breed: 'Persian',           age: '3 years', gender: 'Female', weight: '4.2', microchip: '985112345678', notes: 'Allergic to certain flea treatments. Prefers dry food. Last vaccinated Feb 2026.' },
          { id: 2, name: 'Buddy', emoji: '🐶', species: 'Dog', breed: 'Labrador Retriever', age: '5 years', gender: 'Male',   weight: '28',  microchip: '985198765432', notes: 'Hip dysplasia — monitor activity. On joint supplement. Due for deworming Apr 2026.' },
        ]);
      }
      if (path === '/pets' && method === 'POST') {
        return resolve({ message: 'Pet added successfully.' });
      }
      if (path.match(/\/pets\/\d+$/) && method === 'PUT') {
        return resolve({ message: 'Pet updated.' });
      }
      if (path.includes('/history')) {
        return resolve([
          { service: 'Vaccination',    date: '2026-03-05', status: 'confirmed' },
          { service: 'Checkup',        date: '2026-02-10', status: 'completed' },
          { service: 'Dental Cleaning',date: '2026-01-05', status: 'cancelled' },
        ]);
      }

      // ── ADMIN ACCOUNTS ──
      if (path === '/admin/accounts/pending') {
        return resolve([
          { id: 1, fullName: 'Carlos Mendoza', email: 'carlos.m@email.com', phone: '0917 234 5678', registeredAt: '2026-02-28' },
          { id: 2, fullName: 'Sofia Rodriguez', email: 'sofia.r@email.com', phone: '0917 345 6789', registeredAt: '2026-02-27' },
          { id: 3, fullName: 'Miguel Torres',   email: 'miguel.t@email.com', phone: '0917 456 7890', registeredAt: '2026-02-27' },
        ]);
      }
      if (path === '/admin/accounts/clients') {
        return resolve([
          { id: 1, fullName: 'Maria Santos',  email: 'maria@vhs.com',       phone: '0917 123 4567', pets: 2, status: 'active' },
          { id: 2, fullName: 'Juan Reyes',    email: 'juan.r@email.com',    phone: '0917 987 6543', pets: 1, status: 'active' },
          { id: 3, fullName: 'Anna Cruz',     email: 'anna.c@email.com',    phone: '0917 555 1234', pets: 3, status: 'inactive' },
        ]);
      }
      if (path === '/admin/accounts/staff') {
        return resolve([
          { id: 1, fullName: 'Dr. Jose Reyes',  email: 'jose.r@vhs.com',  role: 'vet',   status: 'active' },
          { id: 2, fullName: 'Ana Dela Cruz',   email: 'ana.d@vhs.com',   role: 'clerk', status: 'active' },
        ]);
      }
      if (path === '/admin/accounts/staff' && method === 'POST') {
        return resolve({ message: 'Staff account created.' });
      }

      // ── CONTENT ──
      if (path === '/content/announcements') {
        return resolve([
          { id: 1, title: 'Free Vaccination Drive', body: 'Join our free vaccination drive on March 15, 2026. Limited slots available.', badge: 'new', postedAt: '2026-03-01' },
          { id: 2, title: 'Holiday Schedule',        body: 'We will be open on Holy Week with reduced hours. Please book in advance.',     badge: 'info', postedAt: '2026-02-25' },
        ]);
      }
      if (path === '/content/services') {
        return resolve([
          { id: 1, name: 'Vaccination',          icon: '💉', description: 'Core and non-core vaccines for dogs, cats, and other pets.', active: true },
          { id: 2, name: 'Grooming',             icon: '✂️', description: 'Full grooming packages for all breeds.',                     active: true },
          { id: 3, name: 'Check-up / Consultation', icon: '🩺', description: 'Routine wellness exams with licensed veterinarians.',    active: true },
          { id: 4, name: 'Deworming',            icon: '🪱', description: 'Safe deworming treatments for all ages.',                   active: true },
          { id: 5, name: 'Laboratory Tests',     icon: '🔬', description: 'CBC, urinalysis, fecal exams, and more.',                   active: true },
          { id: 6, name: 'Dental Cleaning',      icon: '🦷', description: 'Professional dental scaling and polishing.',                active: true },
          { id: 7, name: 'Surgery',              icon: '🏥', description: 'Soft tissue and orthopedic surgeries.',                     active: true },
          { id: 8, name: 'Boarding',             icon: '🛏️', description: 'Safe overnight boarding for your pets.',                   active: true },
        ]);
      }

      // ── GUEST BOOKING ──
      if (path === '/guest/book') {
        return resolve({ message: 'Appointment booked! We will send you a confirmation shortly.' });
      }

      // Fallback
      resolve({ message: 'OK' });
    }, 400); // simulate ~400ms network latency
  });
}

// ─── exports ─────────────────────────────────────────────────────────────────
// Attach to window so all pages can access without a bundler
window.VHS = { Auth, UserAPI, AppointmentsAPI, PetsAPI, AccountsAPI, ContentAPI, GuestAPI };
