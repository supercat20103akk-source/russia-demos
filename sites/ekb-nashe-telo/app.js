(() => {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     Индикатор прогресса скролла и состояние шапки
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));

  let ticking = false;

  const updateOnScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 18);
    }

    if (!prefersReduced && window.innerWidth > 1024 && parallaxEls.length) {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0');
        const offset = Math.max(-28, Math.min(28, scrollTop * speed));
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    } else if (parallaxEls.length) {
      parallaxEls.forEach((el) => {
        el.style.transform = '';
      });
    }

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });

  updateOnScroll();

  /* ------------------------------------------------------------------------
     Мягкий светлый блик за курсором в hero (только десктоп)
     ------------------------------------------------------------------------ */
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');

  if (hero && heroGlow && finePointer && !prefersReduced) {
    let targetX = 55;
    let targetY = 40;
    let currentX = 55;
    let currentY = 40;
    let rafId = null;

    const animateGlow = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      heroGlow.style.left = `${currentX.toFixed(2)}%`;
      heroGlow.style.top = `${currentY.toFixed(2)}%`;

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = window.requestAnimationFrame(animateGlow);
      } else {
        rafId = null;
      }
    };

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width) * 100;
      targetY = ((e.clientY - rect.top) / rect.height) * 100;
      if (!rafId) {
        rafId = window.requestAnimationFrame(animateGlow);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     IntersectionObserver scroll-reveal
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px'
    });

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Мобильное меню
     ------------------------------------------------------------------------ */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const setDrawerOpen = (open) => {
    if (!burgerBtn || !mobileDrawer) return;
    burgerBtn.classList.toggle('is-open', open);
    burgerBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = burgerBtn.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) {
        setDrawerOpen(false);
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Копирование телефона/адреса + Toast
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const message = btn.getAttribute('data-toast') || 'Скопировано';
      if (!value) return;

      try {
        await copyText(value);
        showToast(message);
      } catch (_) {
        showToast('Не удалось скопировать');
      }
    });
  });
})();
