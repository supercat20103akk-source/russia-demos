(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');

  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  // Scroll progress bar & header state
  function updateScrollUI() {
    const doc = document.documentElement;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      ticking = false;
    });
  }, { passive: true });
  updateScrollUI();

  // Subtle cursor glow in hero (desktop only)
  if (hero && heroGlow && !prefersReducedMotion) {
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.setProperty('--gx', `${x.toFixed(1)}%`);
      heroGlow.style.setProperty('--gy', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // Staggered IntersectionObserver scroll-reveal with fallback
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length) {
    document.documentElement.classList.add('js-reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px'
    });

    revealNodes.forEach((node) => revealObserver.observe(node));

    // Safety fallback so nothing remains hidden
    window.setTimeout(() => {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
    }, 1400);
  }

  // Active nav highlighting
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav]'));
  const navSections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.dataset.nav === id);
        });
      });
    }, {
      rootMargin: '-35% 0px -55% 0px'
    });

    navSections.forEach((section) => navObserver.observe(section));
  }

  // Service category filter tabs (real categories from JSON)
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab[data-filter]'));
  const serviceRows = Array.from(document.querySelectorAll('#serviceList .service-row'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      serviceRows.forEach((row) => {
        const match = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('is-filtered-out', !match);
        if (match) {
          row.classList.add('is-visible');
        }
      });
    });
  });

  // Copy buttons (address & phone)
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      const label = button.getAttribute('data-copy-label') || 'Скопировано';
      if (!value) return;
      try {
        await copyText(value);
        showToast(label);
      } catch (_err) {
        showToast('Не удалось скопировать');
      }
    });
  });
})();
