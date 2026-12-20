(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  /* Scroll progress bar & header elevation */
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) {
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    }
  }

  let ticking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateScrollUI();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* Subtle cursor glow inside hero (desktop only) */
  if (hero && heroGlow && !prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (event) {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      heroGlow.style.left = `${x}px`;
      heroGlow.style.top = `${y}px`;
    });
  }

  /* Scroll reveal via IntersectionObserver with fallback */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* Active navigation link highlighting */
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const observedSections = navLinks
    .map(function (link) {
      const targetId = link.getAttribute('href');
      return targetId && targetId.startsWith('#') ? document.querySelector(targetId) : null;
    })
    .filter(Boolean);

  if (navLinks.length > 0 && observedSections.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -50% 0px', threshold: 0 }
    );

    observedSections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* Reviews topic filter */
  const filterChips = Array.from(document.querySelectorAll('[data-filter]'));
  const reviewCards = Array.from(document.querySelectorAll('#reviewsGrid .review-card'));

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      const selected = chip.getAttribute('data-filter');

      filterChips.forEach(function (item) {
        const active = item === chip;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      reviewCards.forEach(function (card) {
        const category = card.getAttribute('data-category');
        const show = selected === 'all' || category === selected;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.add('is-visible');
          card.classList.remove('is-entering');
          void card.offsetWidth;
          if (!prefersReducedMotion) {
            card.classList.add('is-entering');
          }
        }
      });
    });
  });

  /* Toast helper */
  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  /* Clipboard copy buttons */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    document.body.removeChild(helper);
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', async function () {
      const value = button.getAttribute('data-copy');
      const label = button.getAttribute('data-copy-label') || 'Скопировано';
      if (!value) return;
      try {
        await copyText(value);
        showToast(label);
      } catch (err) {
        showToast('Не удалось скопировать');
      }
    });
  });
})();
