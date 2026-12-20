(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar + sticky header state
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 12);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  // Gentle cursor glow in hero (desktop pointers only)
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  if (hero && heroGlow && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      heroGlow.style.left = `${x}px`;
      heroGlow.style.top = `${y}px`;
    }, { passive: true });
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.hidden;
      mobileNav.hidden = !isOpen;
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 720) {
        closeMenu();
      }
    }, { passive: true });
  }

  // Staggered scroll reveal with IntersectionObserver fallback
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    revealItems.forEach((el) => revealObserver.observe(el));

    // Safety fallback so nothing stays hidden on fast jumps
    window.setTimeout(() => {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }, 1800);
  }

  // Active navigation link highlighting
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        }
      });
    }, {
      rootMargin: '-35% 0px -55% 0px',
    });

    sections.forEach((section) => navObserver.observe(section));
  }

  // Review topic filters
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  const reviewCards = Array.from(document.querySelectorAll('.review-card'));

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      reviewCards.forEach((card) => {
        const match = selected === 'all' || card.dataset.topic === selected;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // Copy to clipboard + toast notification
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    document.body.removeChild(helper);
  };

  document.querySelectorAll('[data-copy]').forEach((trigger) => {
    trigger.addEventListener('click', async () => {
      const value = trigger.getAttribute('data-copy');
      const message = trigger.getAttribute('data-toast') || 'Скопировано';
      if (!value) return;
      try {
        await copyText(value);
        showToast(message);
      } catch {
        showToast('Не удалось скопировать');
      }
    });
  });
})();
