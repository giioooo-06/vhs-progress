/* ============================================
   VHS ADMIN DASHBOARD — Self-contained script
   No external API dependency.
============================================ */

// ─── MOBILE SIDEBAR ───────────────────────────────────────────────────────────

let _overlay = null;

function getSidebarOverlay() {
  if (!_overlay) {
    _overlay = document.createElement('div');
    _overlay.className = 'sidebar-overlay';
    document.body.appendChild(_overlay);
    _overlay.addEventListener('click', closeMobileSidebar);
  }
  return _overlay;
}

function openMobileSidebar() {
  document.querySelector('.sidebar')?.classList.add('open');
  getSidebarOverlay().classList.add('show');
  document.querySelector('.hamburger-menu')?.classList.add('active');
}

function closeMobileSidebar() {
  document.querySelector('.sidebar')?.classList.remove('open');
  getSidebarOverlay().classList.remove('show');
  document.querySelector('.hamburger-menu')?.classList.remove('active');
}

function toggleSidebar() {
  document.querySelector('.sidebar')?.classList.contains('open')
    ? closeMobileSidebar() : openMobileSidebar();
}

// ─── LOGOUT ───────────────────────────────────────────────────────────────────

function initLogout() {
  document.getElementById('logoutBtn')?.addEventListener('click', e => {
    e.preventDefault();
    confirmAction('Are you sure you want to logout?', () => {
      sessionStorage.clear();
      const loader = document.createElement('div');
      loader.className = 'page-loader';
      loader.innerHTML = '<div class="loader-content"><div class="loader-spinner"></div><div class="loader-text">Logging out...</div></div>';
      document.body.appendChild(loader);
      setTimeout(() => { window.location.href = '../web-page/index.html'; }, 1000);
    }, { title: 'Logout', icon: '👋' });
  });
}

// ─── ROW REMOVAL ─────────────────────────────────────────────────────────────

function removeRow(id) {
  const row = document.querySelector(`tr[data-id="${id}"]`);
  if (row) {
    row.style.transition = 'opacity 0.3s';
    row.style.opacity = '0';
    setTimeout(() => row.remove(), 300);
  }
}

function updateBadge(selector, delta) {
  const badge = document.querySelector(selector);
  if (!badge) return;
  const n = Math.max(0, (parseInt(badge.textContent) || 0) + delta);
  badge.textContent = n;
  badge.style.display = n === 0 ? 'none' : '';
}

// ─── ACCOUNT ACTIONS ─────────────────────────────────────────────────────────

function approveAccount(id) {
  confirmAction('Approve this registration request?', () => {
    removeRow(id);
    updateBadge('.nav-item[href="accounts.html"] .badge-count', -1);
    showToast('Account approved successfully!', 'success');
  }, { title: 'Approve Account', icon: '✅', accent: 'success' });
}

function rejectAccount(id) {
  showPrompt('Reason for rejection (optional):', '', reason => {
    if (reason === null) return;
    removeRow(id);
    updateBadge('.nav-item[href="accounts.html"] .badge-count', -1);
    showToast('Account rejected.', 'warning');
  }, { title: 'Reject Account', icon: '❌', accent: 'error', placeholder: 'Enter reason (optional)...' });
}

function activateClient(id)   {
  confirmAction('Activate this client account?', () => showToast('Account activated.', 'success'),
    { title: 'Activate Account', icon: '✅', accent: 'success' });
}
function deactivateClient(id) {
  confirmAction('Deactivate this client account?', () => showToast('Account deactivated.', 'warning'),
    { title: 'Deactivate Account', icon: '⚠️', danger: true });
}
function viewAccountDetails(id) { showUnderWork('Account details view'); }
function viewClient(id)  { showUnderWork('Client profile view'); }
function editClient(id)  { showUnderWork('Edit client'); }
function viewStaff(id)   { showUnderWork('Staff profile view'); }
function editStaff(id)   { showUnderWork('Edit staff'); }
function deactivateStaff(id) {
  confirmAction('Deactivate this staff account?', () => showToast('Staff account deactivated.', 'warning'),
    { title: 'Deactivate Staff', icon: '⚠️', danger: true });
}

function openCreateStaffModal()  { document.getElementById('createStaffModal')?.classList.add('show'); }
function closeCreateStaffModal() {
  document.getElementById('createStaffModal')?.classList.remove('show');
  document.getElementById('createStaffForm')?.reset();
}

function submitStaffAccount(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  if (fd.get('staffPassword') !== fd.get('staffConfirmPassword')) {
    showToast('Passwords do not match!', 'error'); return;
  }
  showToast('Staff account created successfully!', 'success');
  closeCreateStaffModal();
}

// ─── APPOINTMENT ACTIONS ──────────────────────────────────────────────────────

function approveAppointment(id) {
  confirmAction('Approve this appointment?', () => {
    removeRow(id);
    updateBadge('.nav-item[href="appointments.html"] .badge-count', -1);
    showToast('Appointment approved!', 'success');
  }, { title: 'Approve Appointment', icon: '📅', accent: 'success' });
}

function rejectAppointment(id) {
  showPrompt('Reason for rejection (optional):', '', reason => {
    if (reason === null) return;
    removeRow(id);
    updateBadge('.nav-item[href="appointments.html"] .badge-count', -1);
    showToast('Appointment rejected.', 'warning');
  }, { title: 'Reject Appointment', icon: '❌', accent: 'error', placeholder: 'Enter reason (optional)...' });
}

function markComplete(id)      { confirmAction('Mark this appointment as completed?', () => showToast('Marked as completed!', 'success'), { title: 'Mark Complete', icon: '✅', accent: 'success' }); }
function cancelAppointment(id) { confirmAction('Cancel this appointment?', () => showToast('Appointment cancelled.', 'warning'), { title: 'Cancel Appointment', icon: '⚠️', danger: true }); }
function viewAppointment(id)   { showUnderWork('Appointment detail view'); }
function editAppointment(id)   { showUnderWork('Edit appointment'); }
function reschedule(id)        { showUnderWork('Reschedule appointment'); }
function addNewAppointment()   { showUnderWork('Add new appointment'); }

// ─── PET & OWNER ACTIONS ─────────────────────────────────────────────────────

function viewOwnerProfile(id)  { document.getElementById('ownerProfileModal')?.classList.add('show'); }
function closeOwnerProfile()   { document.getElementById('ownerProfileModal')?.classList.remove('show'); }
function editOwner(id)         { showUnderWork('Edit owner'); }
function addNewOwner()         { showUnderWork('Add new owner'); }
function viewPetProfile(id)    { document.getElementById('petProfileModal')?.classList.add('show'); }
function closePetProfile()     { document.getElementById('petProfileModal')?.classList.remove('show'); }
function editPet(id)           { showUnderWork('Edit pet'); }
function addNewPet()           { showUnderWork('Register new pet'); }
function viewHistory(id)       { showUnderWork('Pet history'); }
function uploadDocument()      { showUnderWork('Document upload'); }

// ─── WEBSITE CONTENT ACTIONS ─────────────────────────────────────────────────

function addAnnouncement()       { showUnderWork('Add announcement'); }
function editAnnouncement(id)    { showUnderWork('Edit announcement'); }
function deleteAnnouncement(id)  {
  confirmAction('Delete this announcement permanently?', () => showToast('Announcement deleted.', 'success'),
    { title: 'Delete Announcement', icon: '🗑️', danger: true });
}
function addNewService()         { showUnderWork('Add new service'); }
function editService(id)         { showUnderWork('Edit service'); }
function toggleService(id)       { confirmAction('Toggle this service status?', () => showToast('Service status updated.', 'success'), { title: 'Toggle Service', icon: '🔄' }); }

// Website forms
document.addEventListener('DOMContentLoaded', () => {
  ['clinicInfoForm','operatingHoursForm','aboutUsForm','socialMediaForm'].forEach(id => {
    document.getElementById(id)?.addEventListener('submit', e => {
      e.preventDefault();
      showToast('Changes saved!', 'success');
    });
  });
});

// ─── SEARCH & FILTER ─────────────────────────────────────────────────────────

function setupSearch() {
  document.querySelectorAll('input[type="search"]').forEach(input => {
    input.addEventListener('input', e => {
      const term = e.target.value.toLowerCase();
      e.target.closest('section')?.querySelectorAll('.compact-table tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
      });
    });
  });
}

function setupFilters() {
  document.querySelectorAll('select[id^="filter"]').forEach(select => {
    select.addEventListener('change', e => {
      const val = e.target.value.toLowerCase();
      e.target.closest('section')?.querySelectorAll('.compact-table tbody tr').forEach(row => {
        row.style.display = (val === 'all' || row.textContent.toLowerCase().includes(val)) ? '' : 'none';
      });
    });
  });
}

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(tab + '-tab')?.classList.add('active');
    });
  });
}

function setupModals() {
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
  });
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.modal-overlay')?.classList.remove('show'));
  });
}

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

// ─── CALENDAR ─────────────────────────────────────────────────────────────────

const CalendarState = {
  currentMonth: new Date().getMonth(),
  currentYear:  new Date().getFullYear(),
  currentView:  'month',
  appointments: [
    { id: 1,  date: _calDate(0, 1),  owner: 'Ana Garcia',    pet: 'Luna',     service: 'Vaccination', type: 'vaccination' },
    { id: 2,  date: _calDate(0, 1),  owner: 'Pedro Santos',  pet: 'Rocky',    service: 'Checkup',     type: 'checkup'     },
    { id: 3,  date: _calDate(0, 3),  owner: 'Isabella Cruz', pet: 'Coco',     service: 'Grooming',    type: 'grooming'    },
    { id: 4,  date: _calDate(0, 5),  owner: 'Ricardo Diaz',  pet: 'Max',      service: 'Deworming',   type: 'deworming'   },
    { id: 5,  date: _calDate(0, 8),  owner: 'Carmen Lopez',  pet: 'Bella',    service: 'Vaccination', type: 'vaccination' },
    { id: 6,  date: _calDate(0, 10), owner: 'Maria Santos',  pet: 'Fluffy',   service: 'Checkup',     type: 'checkup'     },
    { id: 7,  date: _calDate(0, 12), owner: 'Juan Reyes',    pet: 'Max',      service: 'Grooming',    type: 'grooming'    },
    { id: 8,  date: _calDate(0, 14), owner: 'Lisa Chen',     pet: 'Tweety',   service: 'Deworming',   type: 'deworming'   },
    { id: 9,  date: _calDate(0, 18), owner: 'Anna Cruz',     pet: 'Buddy',    service: 'Vaccination', type: 'vaccination' },
    { id: 10, date: _calDate(0, 20), owner: 'Mark Gonzales', pet: 'Whiskers', service: 'Checkup',     type: 'checkup'     },
    { id: 11, date: _calDate(0, 22), owner: 'Sofia Reyes',   pet: 'Mochi',    service: 'Grooming',    type: 'grooming'    },
    { id: 12, date: _calDate(0, 25), owner: 'Carlos Mendoza',pet: 'Bruno',    service: 'Vaccination', type: 'vaccination' },
  ]
};

function _calDate(monthOffset, day) {
  const d = new Date();
  d.setMonth(d.getMonth() + monthOffset);
  return d.getFullYear() + '-'
    + String(d.getMonth() + 1).padStart(2, '0') + '-'
    + String(day).padStart(2, '0');
}

function generateCalendar() {
  const { currentMonth, currentYear, appointments } = CalendarState;
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;
  grid.innerHTML = '';

  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d => {
    const h = document.createElement('div');
    h.className = 'calendar-day-header';
    h.textContent = d;
    grid.appendChild(h);
  });

  const firstDay    = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevLastDay = new Date(currentYear, currentMonth, 0).getDate();
  const today       = new Date();

  for (let i = firstDay - 1; i >= 0; i--) {
    grid.appendChild(makeDayCell(prevLastDay - i, true, currentMonth - 1, currentYear, false));
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
    grid.appendChild(makeDayCell(d, false, currentMonth, currentYear, isToday));
  }
  const total = grid.children.length - 7;
  for (let d = 1; d <= 42 - total; d++) {
    grid.appendChild(makeDayCell(d, true, currentMonth + 1, currentYear, false));
  }
}

function makeDayCell(day, isOther, month, year, isToday) {
  const el = document.createElement('div');
  el.className = 'calendar-day' + (isOther ? ' other-month' : '') + (isToday ? ' today' : '');
  const num = document.createElement('span');
  num.textContent = day;
  el.appendChild(num);
  if (!isOther) {
    const dateStr = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    CalendarState.appointments.filter(a => a.date === dateStr).forEach(apt => {
      const item = document.createElement('div');
      item.className = 'appointment-item ' + apt.type;
      item.innerHTML = `<span class="appointment-badge">${apt.owner} — ${apt.service}</span>`;
      item.onclick = () => showToast(`${apt.owner} · ${apt.pet} · ${apt.service}`, 'info');
      el.appendChild(item);
    });
  }
  return el;
}

function updateCalendarDisplay() {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const el = document.getElementById('calendarMonth');
  if (el) el.textContent = months[CalendarState.currentMonth] + ' ' + CalendarState.currentYear;
  generateCalendar();
}

function previousMonth() {
  if (--CalendarState.currentMonth < 0) { CalendarState.currentMonth = 11; CalendarState.currentYear--; }
  updateCalendarDisplay();
}
function nextMonth() {
  if (++CalendarState.currentMonth > 11) { CalendarState.currentMonth = 0; CalendarState.currentYear++; }
  updateCalendarDisplay();
}
function goToToday() {
  const t = new Date();
  CalendarState.currentMonth = t.getMonth();
  CalendarState.currentYear  = t.getFullYear();
  updateCalendarDisplay();
  showToast('Showing current month', 'info');
}
function setCalendarView(view) {
  CalendarState.currentView = view;
  document.querySelectorAll('.calendar-view-toggle .btn-small').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === view);
  });
}
function filterAppointments() {
  const val = document.getElementById('statusFilter')?.value;
  if (val && val !== 'all') showToast('Filter applied: ' + val, 'info');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initLogout();
  setupSearch();
  setupFilters();
  setupTabs();
  setupModals();
  autoLabelTables();

  document.getElementById('hamburgerMenu')?.addEventListener('click', toggleSidebar);
  document.querySelectorAll('.sidebar .nav-item').forEach(item => {
    item.addEventListener('click', () => { if (window.innerWidth <= 768) closeMobileSidebar(); });
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 768) closeMobileSidebar(); });

  if (document.getElementById('calendarGrid')) updateCalendarDisplay();
});
