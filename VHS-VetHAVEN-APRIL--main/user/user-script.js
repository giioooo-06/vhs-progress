/* ============================================
   VHS USER DASHBOARD — Self-contained script
   No external API dependency.
   showToast / confirmAction / showUnderWork
   are provided by shared/vhs-ui.js
============================================ */

// ─── SECTION NAVIGATION ──────────────────────────────────────────────────────

function showSection(name) {
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  document.getElementById('section-' + name)?.classList.add('active');
  document.querySelectorAll('.sidebar .nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.section === name);
  });
  closeMobileSidebar();
}

// ─── MOBILE SIDEBAR ───────────────────────────────────────────────────────────

const sidebar   = document.getElementById('sidebar');
const hamburger = document.getElementById('hamburgerMenu');
const overlay   = document.createElement('div');
overlay.className = 'sidebar-overlay';
document.body.appendChild(overlay);

function openMobileSidebar()  {
  sidebar?.classList.add('open');
  overlay.classList.add('show');
  hamburger?.classList.add('active');
}
function closeMobileSidebar() {
  sidebar?.classList.remove('open');
  overlay.classList.remove('show');
  hamburger?.classList.remove('active');
}

hamburger?.addEventListener('click', () =>
  sidebar?.classList.contains('open') ? closeMobileSidebar() : openMobileSidebar()
);
overlay.addEventListener('click', closeMobileSidebar);
window.addEventListener('resize', () => { if (window.innerWidth > 768) closeMobileSidebar(); });

// ─── TOAST & CONFIRM ─────────────────────────────────────────────────────────
// Provided by shared/vhs-ui.js: showToast(), confirmAction(), showAlert(), showUnderWork()

// Legacy alias so existing calls to showConfirm() still work
function showConfirm(message, icon, title, onConfirm) {
  confirmAction(message, onConfirm, { title: title || 'Confirm Action', icon: icon || '⚠️' });
}

// ─── MODAL HELPERS ────────────────────────────────────────────────────────────

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('show');
  const today = new Date().toISOString().split('T')[0];
  modal.querySelectorAll('input[type="date"]').forEach(i => i.setAttribute('min', today));
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('show');
  modal.querySelector('form')?.reset();
}

document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) closeModal(m.id); });
});

// ─── LOGOUT ───────────────────────────────────────────────────────────────────

function initLogout() {
  document.getElementById('logoutBtn')?.addEventListener('click', e => {
    e.preventDefault();
    showConfirm('Are you sure you want to logout?', '👋', 'Logout', () => {
      sessionStorage.clear();
      const loader = document.createElement('div');
      loader.style.cssText = 'position:fixed;inset:0;background:linear-gradient(135deg,#6d4ab1,#170741);display:flex;align-items:center;justify-content:center;z-index:99999;';
      loader.innerHTML = `
        <div style="text-align:center;">
          <div style="width:60px;height:60px;border:5px solid rgba(255,255,255,0.2);border-top-color:#ffaa00;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto 1rem;"></div>
          <div style="color:white;font-size:1.1rem;font-weight:700;font-family:inherit;">Logging out...</div>
        </div>
        <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
      `;
      document.body.appendChild(loader);
      setTimeout(() => { window.location.href = '../web-page/index.html'; }, 1200);
    });
  });
}

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

function openBookModal() { openModal('bookModal'); }

function submitBooking(e) {
  e.preventDefault();
  closeModal('bookModal');
  showToast('Appointment request submitted! We will confirm shortly.', 'success');
}

function viewAppt(id) {
  showUnderWork('Appointment detail view');
}

function rescheduleAppt(id) {
  showConfirm('Do you want to reschedule this appointment?', '📅', 'Reschedule', () => {
    openBookModal();
    showToast('Please select a new date and time.', 'info');
  });
}

function cancelAppt(id) {
  showConfirm('Are you sure you want to cancel this appointment?', '❌', 'Cancel Appointment', () => {
    const row = document.querySelector(`#apptTable tr[data-id="${id}"]`);
    if (row) {
      row.style.transition = 'opacity 0.3s';
      row.style.opacity = '0';
      setTimeout(() => row.remove(), 300);
    }
    showToast('Appointment cancelled.', 'warning');
  });
}

// Search & filter
document.getElementById('searchAppts')?.addEventListener('input', e => {
  const term = e.target.value.toLowerCase();
  document.querySelectorAll('#apptTable tbody tr').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
  });
});

document.getElementById('filterApptStatus')?.addEventListener('change', e => {
  const val = e.target.value;
  document.querySelectorAll('#apptTable tbody tr').forEach(row => {
    row.style.display = (val === 'all' || row.textContent.toLowerCase().includes(val)) ? '' : 'none';
  });
});

// ─── PETS ─────────────────────────────────────────────────────────────────────

function toggleHistory(id) {
  document.getElementById(id)?.classList.toggle('hidden');
}

function openAddPetModal() {
  document.getElementById('petModalTitle').textContent = 'Add New Pet';
  document.getElementById('petForm')?.reset();
  delete document.getElementById('petForm')?.dataset.editId;
  openModal('petModal');
}

function openEditPetModal(id) {
  document.getElementById('petModalTitle').textContent = 'Edit Pet';
  showUnderWork('Load pet data for editing');
  openModal('petModal');
}

function submitPet(e) {
  e.preventDefault();
  const isEdit = !!e.target.dataset.editId;
  closeModal('petModal');
  showToast(isEdit ? 'Pet updated!' : 'Pet added!', 'success');
}

// ─── PROFILE ──────────────────────────────────────────────────────────────────

// ─── PROFILE ──────────────────────────────────────────────────────────────────

let _profileSnapshot = null; // saved state before editing

function _setAvatarDisplay(src, show) {
  const pImg   = document.getElementById('avatarPreviewImg');
  const pEmoji = document.getElementById('avatarPreviewEmoji');
  const sImg   = document.getElementById('sidebarAvatarImg');
  const sEmoji = document.getElementById('sidebarAvatarEmoji');
  if (show && src) {
    pImg.src = src; pImg.style.display = 'block'; pEmoji.style.display = 'none';
    sImg.src = src; sImg.style.display = 'block'; sEmoji.style.display = 'none';
  } else {
    pImg.style.display = 'none'; pEmoji.style.display = '';
    sImg.style.display = 'none'; sEmoji.style.display = '';
  }
}

function toggleEditProfile() {
  // Snapshot current committed state
  const pImg = document.getElementById('avatarPreviewImg');
  _profileSnapshot = {
    name:    document.getElementById('profileName').value,
    email:   document.getElementById('profileEmail').value,
    phone:   document.getElementById('profilePhone').value,
    address: document.getElementById('profileAddress').value,
    avatarSrc:  pImg.src,
    avatarShow: pImg.style.display !== 'none'
  };

  ['profileName','profileEmail','profilePhone','profileAddress'].forEach(id => {
    document.getElementById(id).disabled = false;
  });
  document.getElementById('profileFormActions').classList.remove('hidden');
  document.getElementById('editProfileBtn').style.display = 'none';
  document.getElementById('avatarActions').style.display = '';
  document.getElementById('passwordSection').style.display = '';
}

function cancelEditProfile() {
  // Revert everything to snapshot
  if (_profileSnapshot) {
    document.getElementById('profileName').value    = _profileSnapshot.name;
    document.getElementById('profileEmail').value   = _profileSnapshot.email;
    document.getElementById('profilePhone').value   = _profileSnapshot.phone;
    document.getElementById('profileAddress').value = _profileSnapshot.address;
    // Revert preview only (sidebar stays as committed)
    const pImg   = document.getElementById('avatarPreviewImg');
    const pEmoji = document.getElementById('avatarPreviewEmoji');
    if (_profileSnapshot.avatarShow && _profileSnapshot.avatarSrc) {
      pImg.src = _profileSnapshot.avatarSrc;
      pImg.style.display = 'block';
      pEmoji.style.display = 'none';
    } else {
      pImg.style.display = 'none';
      pEmoji.style.display = '';
    }
  }
  document.getElementById('avatarInput').value = '';
  _profileSnapshot = null;

  ['profileName','profileEmail','profilePhone','profileAddress'].forEach(id => {
    document.getElementById(id).disabled = true;
  });
  document.getElementById('profileFormActions').classList.add('hidden');
  document.getElementById('editProfileBtn').style.display = '';
  document.getElementById('avatarActions').style.display = 'none';
  document.getElementById('passwordSection').style.display = 'none';
  document.getElementById('passwordForm').reset();
}

function saveProfile() {
  // Validate password if any field filled
  const current = document.getElementById('currentPassword').value;
  const newPass  = document.getElementById('newPassword').value;
  const confirm  = document.getElementById('confirmPassword').value;
  if (current || newPass || confirm) {
    if (!current || !newPass || !confirm) { showToast('Fill in all password fields.', 'error'); return; }
    if (newPass !== confirm)              { showToast('New passwords do not match.', 'error'); return; }
    if (newPass.length < 8)              { showToast('Password must be at least 8 characters.', 'error'); return; }
  }

  // Commit avatar preview → sidebar
  const pImg = document.getElementById('avatarPreviewImg');
  _setAvatarDisplay(pImg.src, pImg.style.display !== 'none');

  _profileSnapshot = null;
  document.getElementById('avatarInput').value = '';

  ['profileName','profileEmail','profilePhone','profileAddress'].forEach(id => {
    document.getElementById(id).disabled = true;
  });
  document.getElementById('profileFormActions').classList.add('hidden');
  document.getElementById('editProfileBtn').style.display = '';
  document.getElementById('avatarActions').style.display = 'none';
  document.getElementById('passwordSection').style.display = 'none';
  document.getElementById('passwordForm').reset();

  showToast('Profile saved!', 'success');
}

function handleAvatarUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('Image must be under 2MB.', 'error'); return; }
  const reader = new FileReader();
  reader.onload = function(ev) {
    // Only update the preview circle — not committed until Save
    const pImg   = document.getElementById('avatarPreviewImg');
    const pEmoji = document.getElementById('avatarPreviewEmoji');
    pImg.src = ev.target.result;
    pImg.style.display = 'block';
    pEmoji.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function removeAvatar() {
  // Only clear preview — not committed until Save
  const pImg   = document.getElementById('avatarPreviewImg');
  const pEmoji = document.getElementById('avatarPreviewEmoji');
  pImg.style.display = 'none';
  pEmoji.style.display = '';
  document.getElementById('avatarInput').value = '';
}

// ─── UTILITIES ────────────────────────────────────────────────────────────────

function autoLabelTables() {
  document.querySelectorAll('.compact-table').forEach(table => {
    const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(row => {
      [...row.querySelectorAll('td')].forEach((td, i) => {
        if (!td.getAttribute('data-label') && headers[i]) td.setAttribute('data-label', headers[i]);
      });
    });
  });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initLogout();
  showSection('dashboard');
  autoLabelTables();
});
