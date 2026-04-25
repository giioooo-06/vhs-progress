/* ============================================
   VHS AUTH GUARD
   Runs before admin-script.js to verify the user is logged in.
   When backend is ready, replace the mock check with a real token validation.
============================================ */

(function () {
  const user = sessionStorage.getItem('vhs_user');
  const token = sessionStorage.getItem('vhs_token');

  // ── MOCK MODE: allow access if token exists ──
  // When backend is ready, replace this with a real token validation call.
  if (!user || !token) {
    // Not logged in — redirect to login page
    window.location.replace('../web-page/index.html');
  }
})();
