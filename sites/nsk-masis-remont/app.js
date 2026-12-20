(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar & header state
  const progressBar = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));

  let ticking = false;
  const updateScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }

    if (!prefersReduced && window.innerWidth > 1024 && parallaxNodes.length) {
      parallaxNodes.forEach((node) => {
        const speed = parseFloat(node.getAttribute('data-parallax')) || 0;
        if (scrollTop < 900) {
          node.style.transform = `translate3d(0, ${(scrollTop * speed).toFixed(1)}px, 0)`;
        }
      });
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });
  updateScroll();

  // Hero subtle cursor spotlight (desktop only)
  const hero = document.getElementById('hero');
  const spotlight = document.getElementById('heroSpotlight');
  if (hero && spotlight && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      spotlight.style.setProperty('--mx', `${x.toFixed(1)}%`);
      spotlight.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  }

  // Mobile menu
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Открыть меню');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Открыть меню' : 'Закрыть меню');
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMenu();
      }
    });
  }

  // IntersectionObserver scroll-reveal with stagger
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.getAttribute('data-delay'), 10) || 0;
        if (delay > 0) {
          el.style.transitionDelay = `${delay}ms`;
        }
        el.classList.add('is-visible');
        observer.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });

    revealItems.forEach((el) => observer.observe(el));
  }

  // Reviews tabs switcher
  const tabs = Array.from(document.querySelectorAll('[data-review-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-review-panel]'));
  const prevBtn = document.getElementById('prevReview');
  const nextBtn = document.getElementById('nextReview');
  let activeIndex = 0;

  const showReview = (index, focusTab = false) => {
    const total = panels.length;
    if (!total) return;
    activeIndex = (index + total) % total;

    tabs.forEach((tab, i) => {
      const selected = i === activeIndex;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });

    panels.forEach((panel, i) => {
      if (i === activeIndex) {
        panel.hidden = false;
        window.requestAnimationFrame(() => {
          panel.classList.add('is-active');
        });
      } else {
        panel.classList.remove('is-active');
        panel.hidden = true;
      }
    });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showReview(i));
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        showReview(i + 1, true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showReview(i - 1, true);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => showReview(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => showReview(activeIndex + 1));
  }

  // Toast helper & clipboard copy
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      try {
        await copyText(value);
        showToast(label);
      } catch {
        showToast('Не удалось скопировать');
      }
    });
  });
})();
