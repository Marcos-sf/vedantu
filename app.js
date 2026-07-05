// === Screen Navigation ===
const screens = document.querySelectorAll('.screen');
const dots = document.querySelectorAll('.nav-dot');
let currentScreen = 'screen-welcome';

function goTo(id) {
  const current = document.getElementById(currentScreen);
  const next = document.getElementById(id);
  if (!next || id === currentScreen) return;

  current.classList.add('exit');
  setTimeout(() => {
    current.classList.remove('active', 'exit');
    next.classList.add('active');
    next.scrollTop = 0;
    currentScreen = id;
    updateDots();

    // Trigger Guardian steps on entry
    if (id === 'screen-guardian') initGuardianSteps();
    // Trigger consent card on feed
    if (id === 'screen-feed') {
      const card = document.getElementById('consent-card');
      card.classList.remove('hidden');
      card.style.animation = 'none';
      card.offsetHeight; // reflow
      card.style.animation = 'slideUp .6s .8s forwards';
    }
  }, 300);
}

function updateDots() {
  const screenOrder = ['screen-welcome','screen-feed','screen-accepted','screen-pulse','screen-guardian','screen-dashboard','screen-data'];
  const dotMap = {
    'screen-welcome': 0, 'screen-feed': 1, 'screen-accepted': 1,
    'screen-pulse': 2, 'screen-guardian': 3, 'screen-dashboard': 4, 'screen-data': 5
  };
  dots.forEach((d, i) => d.classList.toggle('active', i === dotMap[currentScreen]));
}

// === Consent Card Actions ===
function acceptConsent() {
  const card = document.getElementById('consent-card');
  card.classList.add('hidden');
  document.querySelector('#signal-search input').checked = true;
  updatePrivacyScore();
  setTimeout(() => goTo('screen-accepted'), 500);
}

function declineConsent() {
  const card = document.getElementById('consent-card');
  card.classList.add('hidden');
  document.querySelector('#signal-search input').checked = false;
  updatePrivacyScore();
  showToast('Search data kept private. You\'ll see trending content instead.');
}

// === Toast Notification ===
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = 'position:fixed;top:70px;left:50%;transform:translateX(-50%);background:#222;border:1px solid #444;color:#fff;padding:12px 24px;border-radius:12px;font-size:13px;z-index:200;opacity:0;transition:opacity .3s;max-width:90%;text-align:center;backdrop-filter:blur(10px)';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  setTimeout(() => toast.style.opacity = '0', 3000);
}

// === Reactive Privacy Score ===
function updatePrivacyScore() {
  const toggles = document.querySelectorAll('.signals-section .toggle input');
  let checkedCount = 0;
  toggles.forEach(t => {
    if (t.checked) checkedCount++;
  });
  
  // Update Score Text
  const scoreVal = checkedCount * 2;
  const scoreText = document.querySelector('.score-text');
  if (scoreText) scoreText.innerHTML = `${scoreVal}<span>/10</span>`;

  // Animate Ring (dashoffset logic)
  const ring = document.querySelector('.score-ring circle:nth-child(2)');
  if (ring) {
    const radius = 54;
    const circumference = 2 * Math.PI * radius; // ~339.29
    const offset = circumference - (scoreVal / 10) * circumference;
    ring.style.strokeDashoffset = offset;
  }
}

// Bind toggles dynamically
document.querySelectorAll('.signals-section .toggle input').forEach(input => {
  input.addEventListener('change', () => {
    updatePrivacyScore();
    const isChecked = input.checked;
    const name = input.closest('.signal-card').querySelector('.signal-name').textContent;
    showToast(`${name} is now ${isChecked ? 'active' : 'paused'}`);
  });
});

// === Feed Chip Filtering ===
const chips = document.querySelectorAll('.chip');
const videoCards = document.querySelectorAll('.video-card');
chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    
    const filter = chip.textContent.toLowerCase();
    videoCards.forEach(card => {
      const title = card.querySelector('.video-title').textContent.toLowerCase();
      const thumbText = card.querySelector('.thumb-text').textContent.toLowerCase();
      if (filter === 'all' || title.includes(filter) || thumbText.includes(filter)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// === Guardian Shield Steps ===
let guardianStep = 1;

function initGuardianSteps() {
  guardianStep = 1;
  document.querySelectorAll('.g-step').forEach((s, i) => {
    s.classList.remove('active', 'completed');
    if (i === 0) s.classList.add('active');
  });
}

function completeStep(step) {
  const current = document.getElementById('g-step-' + step);
  const next = document.getElementById('g-step-' + (step + 1));

  current.classList.remove('active');
  current.classList.add('completed');

  if (next) {
    setTimeout(() => {
      next.classList.add('active');
      next.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 400);
  }
  guardianStep = step + 1;
}

// === Search Bar Interaction ===
const searchInput = document.getElementById('search-input');
if (searchInput) {
  searchInput.addEventListener('click', () => {
    searchInput.removeAttribute('readonly');
    searchInput.value = 'yoga for beginners';
    searchInput.focus();
  });
  
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const card = document.getElementById('consent-card');
      card.classList.remove('hidden');
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = 'slideUp .6s .3s forwards';
      showToast('Search query entered: "yoga for beginners"');
    }
  });
}

// === Keyboard Navigation ===
document.addEventListener('keydown', (e) => {
  const order = ['screen-welcome','screen-feed','screen-pulse','screen-guardian','screen-dashboard','screen-data'];
  const idx = order.indexOf(currentScreen);
  if (e.key === 'ArrowRight' && idx < order.length - 1) goTo(order[idx + 1]);
  if (e.key === 'ArrowLeft' && idx > 0) goTo(order[idx - 1]);
});

// === Initialize ===
updateDots();
updatePrivacyScore();
