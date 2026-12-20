(() => {
  'use strict';

  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const toast = document.getElementById('toast');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Toast */
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  /* Copy helper */
  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast(successMessage || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy, btn.dataset.toast || 'Скопировано');
    });
  });

  /* Scroll progress + header state + active nav */
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) {
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${pct.toFixed(1)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    }

    if (sections.length) {
      let currentId = sections[0].id;
      const offset = 150;
      for (const sec of sections) {
        const top = sec.getBoundingClientRect().top;
        if (top <= offset) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === currentId);
      });
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(() => {
        updateScrollUI();
        ticking = false;
      });
    }
  }, { passive: true });
  updateScrollUI();

  /* Scroll reveal */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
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
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));

    // Fallback so elements in viewport never stay hidden
    window.setTimeout(() => {
      revealEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60) {
          el.classList.add('is-visible');
        }
      });
    }, 350);
  }

  /* Subtle hero cursor glow on desktop */
  if (hero && heroGlow && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.setProperty('--mx', `${x.toFixed(1)}%`);
      heroGlow.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  }

  /* Service filter + real price range estimator */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const serviceItems = Array.from(document.querySelectorAll('.service-item'));
  const estimateCount = document.getElementById('estimateCount');
  const estimateSum = document.getElementById('estimateSum');
  const estimateSelected = document.getElementById('estimateSelected');
  const copyEstimateBtn = document.getElementById('copyEstimateBtn');
  const clearEstimateBtn = document.getElementById('clearEstimateBtn');

  const selectedIds = new Set();

  function formatRub(num) {
    return `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}\u00A0₽`;
  }

  function renderEstimate() {
    const selected = serviceItems.filter((item) => selectedIds.has(item.dataset.id));
    const count = selected.length;

    if (estimateCount) estimateCount.textContent = String(count);

    let minTotal = 0;
    let maxTotal = 0;
    selected.forEach((item) => {
      minTotal += Number(item.dataset.min || 0);
      maxTotal += Number(item.dataset.max || 0);
    });

    if (estimateSum) {
      estimateSum.textContent = count === 0
        ? '0 ₽'
        : `${minTotal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}–${formatRub(maxTotal)}`;
      estimateSum.classList.remove('is-bump');
      void estimateSum.offsetWidth;
      if (count > 0) estimateSum.classList.add('is-bump');
    }

    if (estimateSelected) {
      estimateSelected.innerHTML = '';
      if (count === 0) {
        const empty = document.createElement('li');
        empty.className = 'estimate-panel__empty';
        empty.textContent = 'Нажмите на одну или несколько услуг слева, чтобы собрать список для звонка.';
        estimateSelected.appendChild(empty);
      } else {
        selected.forEach((item) => {
          const li = document.createElement('li');
          const nameSpan = document.createElement('span');
          nameSpan.textContent = item.dataset.name;
          const priceSpan = document.createElement('span');
          priceSpan.textContent = item.dataset.price;
          li.append(nameSpan, priceSpan);
          estimateSelected.appendChild(li);
        });
      }
    }

    if (copyEstimateBtn) copyEstimateBtn.disabled = count === 0;
    if (clearEstimateBtn) clearEstimateBtn.hidden = count === 0;
  }

  serviceItems.forEach((item) => {
    item.addEventListener('click', () => {
      const id = item.dataset.id;
      if (selectedIds.has(id)) {
        selectedIds.delete(id);
        item.classList.remove('is-selected');
        item.setAttribute('aria-pressed', 'false');
      } else {
        selectedIds.add(id);
        item.classList.add('is-selected');
        item.setAttribute('aria-pressed', 'true');
      }
      renderEstimate();
    });
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      serviceItems.forEach((item) => {
        const show = filter === 'all' || item.dataset.cat === filter;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  if (clearEstimateBtn) {
    clearEstimateBtn.addEventListener('click', () => {
      selectedIds.clear();
      serviceItems.forEach((item) => {
        item.classList.remove('is-selected');
        item.setAttribute('aria-pressed', 'false');
      });
      renderEstimate();
      showToast('Выбор сброшен');
    });
  }

  if (copyEstimateBtn) {
    copyEstimateBtn.addEventListener('click', () => {
      const selected = serviceItems.filter((item) => selectedIds.has(item.dataset.id));
      if (!selected.length) return;
      let minTotal = 0;
      let maxTotal = 0;
      const lines = selected.map((item) => {
        minTotal += Number(item.dataset.min || 0);
        maxTotal += Number(item.dataset.max || 0);
        return `— ${item.dataset.name}: ${item.dataset.price}`;
      });
      const text = [
        'Бокс №7 (Казань, Горьковское шоссе, 49/7)',
        ...lines,
        `Ориентир по диапазонам 2ГИС: ${minTotal.toLocaleString('ru-RU')}–${maxTotal.toLocaleString('ru-RU')} ₽`
      ].join('\n');
      copyText(text, 'Список услуг скопирован');
    });
  }
})();
