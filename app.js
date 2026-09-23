/**
 * NDAHARI - Interactive Application Script
 * Features: Geofence Interactive Simulator, Dashboard Ticker, ROI Calculator, WhatsApp Generator, Trial Modal
 */

document.addEventListener('DOMContentLoaded', () => {
  initGeofenceSimulator();
  initDashboardTabs();
  initRoiCalculator();
  initTrialModal();
  initMobileAppSimulator();
  initLiveAttendanceFeed();
});

/* ==========================================================================
   1. GEOFENCE INTERACTIVE MAP SIMULATOR
   ========================================================================== */
function initGeofenceSimulator() {
  const mapViewport = document.getElementById('mapViewport');
  const geofenceCircle = document.getElementById('geofenceCircle');
  const employeeMarker = document.getElementById('employeeMarker');
  const radiusInput = document.getElementById('radiusSlider');
  const radiusValue = document.getElementById('radiusValue');
  const statusBadge = document.getElementById('simStatusBadge');
  const statusMessage = document.getElementById('simStatusMessage');
  const distanceValue = document.getElementById('simDistanceValue');
  const checkinBtn = document.getElementById('simCheckinBtn');

  if (!mapViewport || !employeeMarker) return;

  // Initial State
  let siteRadius = parseInt(radiusInput ? radiusInput.value : 150); // meters in scale
  let isInside = true;
  let currentPos = { x: 0, y: 0 }; // relative to center (0,0)

  function updateRadiusVisual() {
    siteRadius = parseInt(radiusInput.value);
    radiusValue.textContent = `${siteRadius}m`;
    // Visual pixel scale (1m = 0.8px for demo viewport)
    const pxRadius = siteRadius * 0.9;
    geofenceCircle.style.width = `${pxRadius * 2}px`;
    geofenceCircle.style.height = `${pxRadius * 2}px`;
    evaluatePosition();
  }

  function evaluatePosition() {
    // Distance formula from center (0,0)
    const distanceMeters = Math.round(Math.sqrt(currentPos.x * currentPos.x + currentPos.y * currentPos.y) / 0.9);
    distanceValue.textContent = `${distanceMeters}m`;

    if (distanceMeters <= siteRadius) {
      isInside = true;
      statusBadge.className = 'status-badge status-approved';
      statusBadge.innerHTML = '<i class="lucide-check-circle"></i> INSIDE GEOFENCE';
      statusMessage.textContent = 'GPS location matches authorized site radius. Check-in permitted.';
      employeeMarker.classList.remove('rejected');
      employeeMarker.style.borderColor = 'var(--primary-emerald)';
      checkinBtn.disabled = false;
      checkinBtn.className = 'btn btn-primary btn-sm';
      checkinBtn.innerHTML = '<i class="lucide-check"></i> Submit Verified Check-in';
    } else {
      isInside = false;
      statusBadge.className = 'status-badge status-rejected';
      statusBadge.innerHTML = '<i class="lucide-x-circle"></i> OUTSIDE RADIUS';
      statusMessage.textContent = 'Employee is outside permitted area. Check-in blocked (Buddy Punching Prevented).';
      employeeMarker.classList.add('rejected');
      employeeMarker.style.borderColor = 'var(--accent-rose)';
      checkinBtn.disabled = true;
      checkinBtn.className = 'btn btn-secondary btn-sm';
      checkinBtn.innerHTML = '<i class="lucide-lock"></i> Check-in Blocked (Out of Radius)';
    }
  }

  // Click on map to move employee marker
  mapViewport.addEventListener('click', (e) => {
    const rect = mapViewport.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    currentPos.x = clickX - centerX;
    currentPos.y = clickY - centerY;

    employeeMarker.style.transform = `translate(${currentPos.x}px, ${currentPos.y}px)`;
    evaluatePosition();
  });

  if (radiusInput) {
    radiusInput.addEventListener('input', updateRadiusVisual);
  }

  if (checkinBtn) {
    checkinBtn.addEventListener('click', () => {
      if (isInside) {
        showToast('Check-in Verified! Attendance timestamped & synced to employer dashboard.', 'success');
        addFeedItem('Prince DUSHIME', 'Huye Head Office', 'Just Now', 'GPS Verified (Inside Radius)');
      }
    });
  }

  // Set initial visual position
  currentPos = { x: -30, y: 20 };
  employeeMarker.style.transform = `translate(${currentPos.x}px, ${currentPos.y}px)`;
  updateRadiusVisual();
}

/* ==========================================================================
   2. DASHBOARD TABS & LIVE FEED
   ========================================================================== */
function initDashboardTabs() {
  const tabs = document.querySelectorAll('.dash-tab');
  const views = document.querySelectorAll('.dash-view');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      views.forEach(v => v.style.display = 'none');

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-target');
      const targetView = document.getElementById(targetId);
      if (targetView) targetView.style.display = 'block';
    });
  });
}

function initLiveAttendanceFeed() {
  const tableBody = document.getElementById('liveFeedTableBody');
  if (!tableBody) return;

  const mockLogs = [
    { name: 'Jean-Paul Mugisha', site: 'Huye Main Campus', time: '07:58 AM', interval: 'Daily Office', status: 'Verified (Inside)' },
    { name: 'Aline Uwase', site: 'Kigali Pharmacy Branch', time: '08:02 AM', interval: 'Shift Hourly', status: 'Verified (Inside)' },
    { name: 'Eric Ndayisaba', site: 'Save Construction Site', time: '08:15 AM', interval: 'Project Custom', status: 'Verified (Inside)' },
    { name: 'Grace Ishimwe', site: 'NGO Field Unit - Southern Prov', time: '08:24 AM', interval: 'Hourly Check-in', status: 'Verified (Inside)' }
  ];

  tableBody.innerHTML = mockLogs.map(log => `
    <tr>
      <td>
        <div class="user-cell">
          <div class="avatar-circle">${log.name.split(' ').map(n => n[0]).join('')}</div>
          <div>
            <strong>${log.name}</strong>
            <div style="font-size:0.75rem; color:var(--text-subtle);">${log.interval}</div>
          </div>
        </div>
      </td>
      <td><i class="lucide-map-pin text-emerald"></i> ${log.site}</td>
      <td>${log.time}</td>
      <td>
        <span class="status-badge status-approved" style="font-size:0.75rem; padding:0.2rem 0.6rem;">
          <i class="lucide-shield-check"></i> ${log.status}
        </span>
      </td>
    </tr>
  `).join('');
}

function addFeedItem(name, site, time, status) {
  const tableBody = document.getElementById('liveFeedTableBody');
  if (!tableBody) return;
  const newRow = document.createElement('tr');
  newRow.style.animation = 'fadeIn 0.5s ease';
  newRow.innerHTML = `
    <td>
      <div class="user-cell">
        <div class="avatar-circle" style="background:var(--accent-cyan); color:#000;">${name[0]}</div>
        <div>
          <strong>${name}</strong>
          <div style="font-size:0.75rem; color:var(--text-subtle);">Live Test Check-in</div>
        </div>
      </div>
    </td>
    <td><i class="lucide-map-pin text-emerald"></i> ${site}</td>
    <td>${time}</td>
    <td>
      <span class="status-badge status-approved" style="font-size:0.75rem; padding:0.2rem 0.6rem;">
        <i class="lucide-shield-check"></i> ${status}
      </span>
    </td>
  `;
  tableBody.insertBefore(newRow, tableBody.firstChild);
}

/* ==========================================================================
   3. ROI & TIME-THEFT CALCULATOR (RWF)
   ========================================================================== */
function initRoiCalculator() {
  const staffInput = document.getElementById('roiStaffCount');
  const wageInput = document.getElementById('roiHourlyWage');
  const minsInput = document.getElementById('roiLostMins');

  const lossEl = document.getElementById('roiMonthlyLoss');
  const netSavingsEl = document.getElementById('roiNetSavings');
  const planRecEl = document.getElementById('roiPlanRec');

  if (!staffInput || !wageInput || !minsInput) return;

  function calculateROI() {
    const staff = parseInt(staffInput.value) || 20;
    const hourlyWage = parseFloat(wageInput.value) || 1200; // RWF/hour
    const lostMins = parseInt(minsInput.value) || 25; // mins/day

    // 22 working days per month
    const lostHoursPerDay = (lostMins / 60) * staff;
    const monthlyLossRWF = Math.round(lostHoursPerDay * 22 * hourlyWage);

    // Determine recommended NDAHARI Plan
    let planCost = 25000;
    let planName = "Basic Plan (25,000 RWF/mo)";
    if (staff > 20 && staff <= 80) {
      planCost = 60000;
      planName = "Standard Plan (60,000 RWF/mo)";
    } else if (staff > 80) {
      planCost = 120000;
      planName = "Premium Plan (120,000 RWF/mo)";
    }

    const netSavingsRWF = Math.max(0, monthlyLossRWF - planCost);

    lossEl.textContent = `${monthlyLossRWF.toLocaleString()} RWF`;
    netSavingsEl.textContent = `${netSavingsRWF.toLocaleString()} RWF / month`;
    planRecEl.textContent = planName;
  }

  [staffInput, wageInput, minsInput].forEach(inp => inp.addEventListener('input', calculateROI));
  calculateROI();
}

/* ==========================================================================
   4. MOBILE APP CHECK-IN SIMULATOR
   ========================================================================== */
function initMobileAppSimulator() {
  const mobileCheckinBtn = document.getElementById('mobileCheckinBtn');
  const mobileStatusText = document.getElementById('mobileStatusText');
  const offlineCacheBadge = document.getElementById('offlineCacheBadge');

  if (!mobileCheckinBtn) return;

  mobileCheckinBtn.addEventListener('click', () => {
    mobileCheckinBtn.disabled = true;
    mobileStatusText.innerHTML = '<i class="lucide-loader-2 spin"></i> Verifying GPS Location...';

    setTimeout(() => {
      mobileStatusText.innerHTML = '<i class="lucide-check-circle text-emerald"></i> Checked-In Successfully at Huye Site (Radius: 15m)';
      mobileCheckinBtn.disabled = false;
      showToast('Mobile Check-in verified via GPS & synchronized with cloud server.', 'success');
    }, 1200);
  });
}

/* ==========================================================================
   5. FREE TRIAL MODAL & WHATSAPP GENERATOR
   ========================================================================== */
function initTrialModal() {
  const modalOverlay = document.getElementById('trialModalOverlay');
  const openBtns = document.querySelectorAll('.open-trial-modal');
  const closeBtn = document.getElementById('modalCloseBtn');
  const trialForm = document.getElementById('trialForm');
  const whatsappBtn = document.getElementById('whatsappDirectBtn');

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const planName = btn.getAttribute('data-plan') || 'Free Trial';
      document.getElementById('modalSelectedPlan').value = planName;
      modalOverlay.classList.add('active');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modalOverlay.classList.remove('active'));
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }

  if (trialForm) {
    trialForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const orgName = document.getElementById('modalOrgName').value;
      const phone = document.getElementById('modalPhone').value;
      const plan = document.getElementById('modalSelectedPlan').value;

      showToast(`Thank you! Free Trial request submitted for ${orgName}. Prince DUSHIME will contact you shortly on ${phone}.`, 'success');
      modalOverlay.classList.remove('active');
    });
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      const orgName = document.getElementById('modalOrgName').value || 'My Organization';
      const text = encodeURIComponent(`Hello Prince! I want to request a 3-Day Free Trial for NDAHARI for ${orgName}. Phone contact: +250...`);
      window.open(`https://wa.me/250738875560?text=${text}`, '_blank');
    });
  }
}

/* ==========================================================================
   UTILITY: TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(message, type = 'info') {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="lucide-check-circle" style="color:var(--primary-emerald); font-size:1.2rem;"></i>
    <div>${message}</div>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
