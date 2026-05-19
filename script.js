'use strict';

/* ============================================================
   MUDABBIR — script.js
   ============================================================ */

/* ── 1. CURRENT DATE ── */
(function setDate() {
  const el = document.getElementById('currentDate');
  if (!el) return;
  const now = new Date();
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  el.textContent = now.toLocaleDateString('ar-EG', opts);
})();

/* ── 2. ANIMATED COUNTERS ── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1600;
  const step = 16;
  const increment = target / (duration / step);
  let current = 0;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString('ar-EG');
  }, step);
}

document.querySelectorAll('.card-value[data-target]').forEach(animateCounter);

/* ── 3. SIDEBAR ACTIVE ICON ── */
document.querySelectorAll('.nav-icon').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-icon').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

/* ── 4. NOTIFICATION DROPDOWN ── */
const notifBtn      = document.getElementById('notifBtn');
const notifDropdown = document.getElementById('notifDropdown');

notifBtn.addEventListener('click', e => {
  e.stopPropagation();
  notifDropdown.classList.toggle('open');
});

document.addEventListener('click', e => {
  if (!notifDropdown.contains(e.target) && e.target !== notifBtn) {
    notifDropdown.classList.remove('open');
  }
});

/* ── 5. SEARCH EXPAND ── */
const searchToggle = document.getElementById('searchToggle');
const searchInput  = document.getElementById('searchInput');

searchToggle.addEventListener('click', () => {
  searchInput.classList.toggle('open');
  if (searchInput.classList.contains('open')) {
    searchInput.focus();
  } else {
    searchInput.value = '';
  }
});

searchInput.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    searchInput.classList.remove('open');
    searchInput.value = '';
  }
});

/* ── 6. TRANSACTION FILTER ── */
const filterBtns = document.querySelectorAll('.filter-btn');
const txRows     = document.querySelectorAll('#transactionsBody tr');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    txRows.forEach(row => {
      if (filter === 'all') {
        row.classList.remove('hidden');
      } else if (filter === 'income' && row.dataset.type === 'income') {
        row.classList.remove('hidden');
      } else if (filter === 'expense' && row.dataset.type === 'expense') {
        row.classList.remove('hidden');
      } else {
        row.classList.add('hidden');
      }
    });
  });
});

/* ── 7. BUDGET PROGRESS BARS — IntersectionObserver ── */
function animateProgressBars(entries, observer) {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const bar = entry.target;
    const targetWidth = bar.dataset.width;
    bar.style.width = targetWidth + '%';
    observer.unobserve(bar);
  });
}

const progressObserver = new IntersectionObserver(animateProgressBars, {
  threshold: 0.3
});

document.querySelectorAll('.progress-bar[data-width]').forEach(bar => {
  progressObserver.observe(bar);
});

/* Main budget bar */
const mainBar = document.querySelector('.budget-main-progress[data-width]');
if (mainBar) {
  const mainBarObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      mainBar.style.width = mainBar.dataset.width + '%';
      mainBarObserver.unobserve(mainBar);
    });
  }, { threshold: 0.3 });
  mainBarObserver.observe(mainBar);
}

/* ── 8. BAR CHART — animate bars on load ── */
(function animateBars() {
  const bars = document.querySelectorAll('.bar');
  bars.forEach((bar, i) => {
    const targetH = bar.style.getPropertyValue('--h') || getComputedStyle(bar).getPropertyValue('--h');
    bar.style.setProperty('--h', '0%');
    setTimeout(() => {
      bar.style.transition = 'height 0.8s cubic-bezier(.4,0,.2,1)';
      bar.style.setProperty('--h', targetH);
    }, 200 + i * 80);
  });
})();

/* ── 9. CARD FLIP — touch support ── */
document.querySelectorAll('.credit-card').forEach(card => {
  let flipped = false;

  card.addEventListener('click', () => {
    flipped = !flipped;
    card.style.transform = flipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
  });
});

/* ── 10. FADE-IN CARDS ON LOAD ── */
(function fadeInSections() {
  const sections = document.querySelectorAll('.card, .summary-cards');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(s => obs.observe(s));
})();

/* ── 11. SEARCH FILTER ON TRANSACTIONS ── */
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  txRows.forEach(row => {
    const text = row.textContent.toLowerCase();
    if (!q) {
      row.classList.remove('hidden');
      return;
    }
    // Respect active category filter as well
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    const typeMatch = activeFilter === 'all' ||
      (activeFilter === 'income'  && row.dataset.type === 'income') ||
      (activeFilter === 'expense' && row.dataset.type === 'expense');

    row.classList.toggle('hidden', !(text.includes(q) && typeMatch));
  });
});
