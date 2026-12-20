(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress bar & header shadow state
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress.toFixed(2)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  // 2. Interactive cursor glow in Hero (desktop pointers only)
  const hero = document.getElementById('hero');
  const cursorGlow = document.getElementById('cursorGlow');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hero && cursorGlow && finePointer && !prefersReducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const animateGlow = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      cursorGlow.style.transform = `translate3d(${currentX - 220}px, ${currentY - 220}px, 0)`;

      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        rafId = requestAnimationFrame(animateGlow);
      } else {
        rafId = null;
      }
    };

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      cursorGlow.style.opacity = '1';
      if (!rafId) {
        rafId = requestAnimationFrame(animateGlow);
      }
    });

    hero.addEventListener('pointerleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  // 3. Scroll reveal with IntersectionObserver
  const revealItems = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  // 4. Reviews switcher (exact provided data, no author names)
  const reviews = [
    {
      topic: 'Мастер-класс по лепке ваз',
      text: 'Посетительницы отметили, что мастер подробно объясняла и помогала на каждом этапе создания ваз, терпеливо дав время довести работы до идеала сверх запланированных 2,5 часов.'
    },
    {
      topic: 'Материалы и комфорт',
      text: 'Гости хвалят комфортную обстановку в студии, достаточное количество разнообразных материалов, а также чай и угощения.'
    }
  ];

  let activeReview = 0;
  let switchTimer = null;

  const tabButtons = document.querySelectorAll('[data-review-index]');
  const dots = document.querySelectorAll('[data-dot]');
  const reviewContent = document.getElementById('reviewContent');
  const reviewTopic = document.getElementById('reviewTopic');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewText = document.getElementById('reviewText');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');

  const formatIndex = (idx) => String(idx + 1).padStart(2, '0');

  const renderReview = (nextIdx) => {
    if (nextIdx === activeReview || !reviewContent) return;
    activeReview = (nextIdx + reviews.length) % reviews.length;

    tabButtons.forEach((btn, idx) => {
      const isSelected = idx === activeReview;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === activeReview);
    });

    const applyText = () => {
      const item = reviews[activeReview];
      if (reviewTopic) reviewTopic.textContent = item.topic;
      if (reviewCounter) reviewCounter.textContent = `${formatIndex(activeReview)} / ${formatIndex(reviews.length - 1)}`;
      if (reviewText) reviewText.textContent = item.text;
    };

    if (prefersReducedMotion) {
      applyText();
      return;
    }

    clearTimeout(switchTimer);
    reviewContent.classList.add('is-switching');
    switchTimer = setTimeout(() => {
      applyText();
      reviewContent.classList.remove('is-switching');
    }, 180);
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-review-index'));
      if (!Number.isNaN(idx)) renderReview(idx);
    });

    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        renderReview((activeReview + 1) % reviews.length);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        renderReview((activeReview - 1 + reviews.length) % reviews.length);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      renderReview((activeReview - 1 + reviews.length) % reviews.length);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      renderReview((activeReview + 1) % reviews.length);
    });
  }

  // 5. Copy to clipboard with toast
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (!toast.classList.contains('is-visible')) {
          toast.hidden = true;
        }
      }, 260);
    }, 2400);
  };

  const fallbackCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      if (!value) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch {
          copied = fallbackCopy(value);
        }
      } else {
        copied = fallbackCopy(value);
      }

      showToast(copied ? label : 'Не удалось скопировать');
    });
  });
})();
