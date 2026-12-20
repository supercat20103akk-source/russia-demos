(() => {
  'use strict';

  const scrollProgress = document.getElementById('scrollProgress');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const toast = document.getElementById('toast');

  // Scroll progress bar
  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Subtle pointer glow in hero (desktop)
  if (hero && heroGlow && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.setProperty('--gx', `${x.toFixed(1)}%`);
      heroGlow.style.setProperty('--gy', `${y.toFixed(1)}%`);
    });
  }

  // Mobile menu
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Reveal on scroll with fallback
  const revealItems = document.querySelectorAll('[data-reveal]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = Number(el.getAttribute('data-reveal-delay') || 0);
            if (delay > 0) {
              el.style.transitionDelay = `${delay}ms`;
            }
            el.classList.add('is-visible');
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));

    // Safety fallback so nothing stays hidden
    setTimeout(() => {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }, 1800);
  }

  // Active nav highlighting
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => navObs.observe(s));
  }

  // Toast helper
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      try {
        await navigator.clipboard.writeText(value);
        showToast(label);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(label);
      }
    });
  });

  // Rooms filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const roomCards = document.querySelectorAll('#roomsGrid .room-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      roomCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Calculator strictly based on 2GIS prices
  const ROOM_NAMES = {
    'room-1': 'Номер 1',
    'room-2': 'Номер 2',
    'room-3': 'Номер 3',
    'room-4': 'Номер 4',
    'room-5': 'Номер 5',
    'room-6': 'Номер 6',
  };

  const roomSelect = document.getElementById('roomSelect');
  const hoursVal = document.getElementById('hoursVal');
  const guestsVal = document.getElementById('guestsVal');
  const billiardToggle = document.getElementById('billiardToggle');
  const summaryRoom = document.getElementById('summaryRoom');
  const summaryTotal = document.getElementById('summaryTotal');
  const bdRoom = document.getElementById('bdRoom');
  const bdGuests = document.getElementById('bdGuests');
  const bdBilliard = document.getElementById('bdBilliard');

  const state = { hours: 2, guests: 0 };
  const fmt = (n) => new Intl.NumberFormat('ru-RU').format(n);

  const updateCalc = () => {
    if (!roomSelect) return;
    const option = roomSelect.options[roomSelect.selectedIndex];
    const hourly = Number(option.getAttribute('data-price') || 0);
    const roomId = option.value;
    const roomSum = hourly * state.hours;
    const guestsSum = state.guests * 150 * state.hours;
    const billiardSum = billiardToggle && billiardToggle.checked ? 100 * state.hours : 0;
    const total = roomSum + guestsSum + billiardSum;

    if (hoursVal) hoursVal.textContent = String(state.hours);
    if (guestsVal) guestsVal.textContent = String(state.guests);
    if (summaryRoom) summaryRoom.textContent = ROOM_NAMES[roomId] || option.text;
    if (summaryTotal) summaryTotal.textContent = fmt(total);
    if (bdRoom) bdRoom.textContent = `${fmt(roomSum)} ₽`;
    if (bdGuests) bdGuests.textContent = `${fmt(guestsSum)} ₽`;
    if (bdBilliard) bdBilliard.textContent = `${fmt(billiardSum)} ₽`;
  };

  if (roomSelect) {
    roomSelect.addEventListener('change', updateCalc);
  }
  if (billiardToggle) {
    billiardToggle.addEventListener('change', updateCalc);
  }

  document.querySelectorAll('.stepper__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-step');
      const delta = Number(btn.getAttribute('data-delta') || 0);
      if (target === 'hours') {
        state.hours = Math.min(12, Math.max(1, state.hours + delta));
      } else if (target === 'guests') {
        state.guests = Math.min(10, Math.max(0, state.guests + delta));
      }
      updateCalc();
    });
  });

  // Select room from card into calculator
  document.querySelectorAll('[data-select-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-room');
      if (roomSelect && id) {
        roomSelect.value = id;
        updateCalc();
        const calcSection = document.getElementById('calculator');
        if (calcSection) calcSection.scrollIntoView({ behavior: 'smooth' });
        showToast(`${ROOM_NAMES[id]} выбран для расчёта`);
      }
    });
  });

  updateCalc();
})();
