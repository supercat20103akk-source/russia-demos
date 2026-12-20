(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar & header state
  const progressBar = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));

  const updateScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 12);
    }
    if (!prefersReduced && window.innerWidth > 980) {
      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax') || '0');
        const offset = Math.min(Math.max(scrollTop * speed, -24), 24);
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Soft mouse-following spotlight in hero (desktop only)
  const hero = document.getElementById('hero');
  const spotlight = document.getElementById('heroSpotlight');
  if (hero && spotlight && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      spotlight.style.left = `${x}px`;
      spotlight.style.top = `${y}px`;
      spotlight.style.opacity = '1';
    });
    hero.addEventListener('pointerleave', () => {
      spotlight.style.opacity = '0';
    });
  }

  // IntersectionObserver scroll-reveal
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    };
    menuToggle.addEventListener('click', () => {
      const willOpen = mobileMenu.hidden;
      mobileMenu.hidden = !willOpen;
      menuToggle.setAttribute('aria-expanded', String(willOpen));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  // Live open/lunch/closed badge in Yekaterinburg time (09:00–20:00, lunch 12:30–13:00)
  const updateLiveStatus = () => {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Yekaterinburg',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? NaN);
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? NaN);
      if (Number.isNaN(hour) || Number.isNaN(minute)) return;

      const mins = hour * 60 + minute;
      const openStart = 9 * 60;
      const lunchStart = 12 * 60 + 30;
      const lunchEnd = 13 * 60;
      const openEnd = 20 * 60;

      let label = 'Сейчас закрыто';
      let stateClass = '';

      if (mins >= openStart && mins < lunchStart) {
        label = 'Открыто до 12:30 (обед)';
        stateClass = 'is-open';
      } else if (mins >= lunchStart && mins < lunchEnd) {
        label = 'Перерыв на обед до 13:00';
        stateClass = 'is-lunch';
      } else if (mins >= lunchEnd && mins < openEnd) {
        label = 'Сейчас открыто до 20:00';
        stateClass = 'is-open';
      }

      const heroPill = document.getElementById('liveStatusHero');
      if (heroPill) {
        heroPill.classList.remove('is-open', 'is-lunch');
        if (stateClass) heroPill.classList.add(stateClass);
        const textEl = heroPill.querySelector('.status-pill__text');
        if (textEl) textEl.textContent = label;
      }

      const cardPill = document.getElementById('liveStatusCard');
      if (cardPill) {
        cardPill.classList.remove('is-open', 'is-lunch');
        if (stateClass) cardPill.classList.add(stateClass);
        cardPill.textContent = label;
      }
    } catch {
      // Fallback keeps static schedule text visible
    }
  };
  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);

  // Review topic filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const reviewCards = Array.from(document.querySelectorAll('.review-card'));
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      reviewCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // Copy to clipboard + toast
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  };

  const fallbackCopy = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const label = btn.getAttribute('data-label') || 'Скопировано';
      if (!value) return;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          showToast(label);
          return;
        } catch {
          // fall through to execCommand fallback
        }
      }
      if (fallbackCopy(value)) {
        showToast(label);
      } else {
        showToast('Не удалось скопировать');
      }
    });
  });
})();
