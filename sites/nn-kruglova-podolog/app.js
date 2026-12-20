(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar & header shadow
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 12);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Soft cursor spotlight in Hero (desktop pointer only)
  const hero = document.getElementById('hero');
  const heroSpotlight = document.getElementById('heroSpotlight');
  if (hero && heroSpotlight && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroSpotlight.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
      heroSpotlight.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // IntersectionObserver scroll reveal with subtle stagger + fallback
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    // Stagger cards inside grids
    document.querySelectorAll('.praise-grid, .reviews-grid, .services-grid, .contacts-grid').forEach((grid) => {
      grid.querySelectorAll(':scope > .reveal').forEach((child, idx) => {
        child.style.setProperty('--reveal-delay', `${idx * 70}ms`);
      });
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    revealItems.forEach((el) => revealObserver.observe(el));

    // Safety fallback so nothing stays hidden
    window.setTimeout(() => {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }, 1800);
  }

  // Active nav link highlighting
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const sectionIds = navLinks
    .map((link) => link.getAttribute('href'))
    .filter((href) => href && href.startsWith('#'))
    .map((href) => href.slice(1));
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeId = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    sections.forEach((section) => navObserver.observe(section));
  }

  // Toast helper
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(successMessage || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать автоматически');
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy || '', btn.dataset.copyLabel || 'Скопировано');
    });
  });

  // Reviews topic filter
  const filterChips = Array.from(document.querySelectorAll('.filter-chip'));
  const reviewCards = Array.from(document.querySelectorAll('.review-card'));

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const target = chip.dataset.filter || 'all';
      filterChips.forEach((item) => {
        const active = item === chip;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      reviewCards.forEach((card) => {
        const match = target === 'all' || card.dataset.category === target;
        card.hidden = !match;
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // Draft message selector
  const draftChips = Array.from(document.querySelectorAll('.draft-chip'));
  const draftMessage = document.getElementById('draftMessage');
  const copyDraftBtn = document.getElementById('copyDraftBtn');

  draftChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      draftChips.forEach((item) => item.classList.toggle('is-active', item === chip));
      if (draftMessage && chip.dataset.draft) {
        draftMessage.value = chip.dataset.draft;
      }
    });
  });

  if (copyDraftBtn && draftMessage) {
    copyDraftBtn.addEventListener('click', () => {
      copyText(draftMessage.value, 'Текст сообщения скопирован');
    });
  }
})();
