(() => {
  'use strict';

  const progressBar = document.getElementById('scroll-progress');
  const header = document.getElementById('site-header');
  const hero = document.querySelector('.hero');
  const toastEl = document.getElementById('toast');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav]'));

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast('Не удалось скопировать — попробуйте вручную');
    }
  }

  // Scroll progress & header shadow
  function onScroll() {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - doc.clientHeight;
    const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
    if (progressBar) {
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hero subtle cursor glow (desktop)
  if (hero && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mx', `${x.toFixed(1)}%`);
      hero.style.setProperty('--my', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // Reveal animations with IntersectionObserver + fallback
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

    revealItems.forEach((el) => revealObs.observe(el));

    // Safety fallback for elements already in viewport or missed
    setTimeout(() => {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }, 1800);
  }

  // Active nav highlighting
  if (navLinks.length && 'IntersectionObserver' in window) {
    const sections = navLinks
      .map((a) => document.getElementById(a.dataset.nav))
      .filter(Boolean);

    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle('is-active', a.dataset.nav === id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach((s) => navObs.observe(s));
  }

  // Service filter tabs
  const filterButtons = Array.from(document.querySelectorAll('.filter-chip'));
  const serviceCards = Array.from(document.querySelectorAll('.service-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      serviceCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.hidden = !show;
        if (show) card.classList.add('is-visible');
      });
    });
  });

  // Estimate calculator based strictly on JSON services
  const summaryItems = document.getElementById('summary-items');
  const summaryTotal = document.getElementById('summary-total');
  const resetBtn = document.getElementById('reset-estimate');
  const copyEstimateBtn = document.getElementById('copy-estimate');

  const state = new Map();

  function formatRub(n) {
    return `${n.toLocaleString('ru-RU')} ₽`;
  }

  function getSelectedEntries() {
    const list = [];
    serviceCards.forEach((card) => {
      const id = card.dataset.id;
      const qty = state.get(id) || 0;
      if (qty > 0) {
        const price = Number(card.dataset.price) || 0;
        const hourly = card.dataset.hourly === 'true';
        list.push({
          id,
          name: card.dataset.name,
          hourly,
          qty,
          subtotal: price * qty
        });
      }
    });
    return list;
  }

  function renderSummary() {
    const entries = getSelectedEntries();
    let total = 0;

    serviceCards.forEach((card) => {
      const qty = state.get(card.dataset.id) || 0;
      card.classList.toggle('is-selected', qty > 0);
      const qtyEl = card.querySelector('[data-qty]');
      if (qtyEl) qtyEl.textContent = String(qty);
      const toggleBtn = card.querySelector('[data-action="toggle"]');
      if (toggleBtn) {
        toggleBtn.classList.toggle('is-selected', qty > 0);
        toggleBtn.setAttribute('aria-pressed', String(qty > 0));
        toggleBtn.textContent = qty > 0 ? 'Выбрано' : 'Выбрать';
      }
    });

    if (!entries.length) {
      summaryItems.innerHTML = '<p class="summary-empty">Отметьте услуги или выберите количество часов аренды, чтобы собрать предварительный список.</p>';
      summaryTotal.textContent = '0 ₽';
      if (resetBtn) resetBtn.hidden = true;
      if (copyEstimateBtn) copyEstimateBtn.disabled = true;
      return;
    }

    summaryItems.innerHTML = entries.map((item) => {
      total += item.subtotal;
      const label = item.hourly ? `${item.name} × ${item.qty} ч.` : item.name;
      return `<div class="summary-row"><span class="summary-row__name">${label}</span><span class="summary-row__sum tabular">${formatRub(item.subtotal)}</span></div>`;
    }).join('');

    summaryTotal.textContent = formatRub(total);
    if (resetBtn) resetBtn.hidden = false;
    if (copyEstimateBtn) copyEstimateBtn.disabled = false;
  }

  serviceCards.forEach((card) => {
    const id = card.dataset.id;
    const incBtn = card.querySelector('[data-action="inc"]');
    const decBtn = card.querySelector('[data-action="dec"]');
    const toggleBtn = card.querySelector('[data-action="toggle"]');

    if (incBtn) {
      incBtn.addEventListener('click', () => {
        const next = Math.min(12, (state.get(id) || 0) + 1);
        state.set(id, next);
        renderSummary();
      });
    }

    if (decBtn) {
      decBtn.addEventListener('click', () => {
        const next = Math.max(0, (state.get(id) || 0) - 1);
        if (next === 0) state.delete(id);
        else state.set(id, next);
        renderSummary();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (state.get(id)) state.delete(id);
        else state.set(id, 1);
        renderSummary();
      });
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.clear();
      renderSummary();
      showToast('Расчёт сброшен');
    });
  }

  if (copyEstimateBtn) {
    copyEstimateBtn.addEventListener('click', () => {
      const entries = getSelectedEntries();
      if (!entries.length) return;
      const total = entries.reduce((sum, item) => sum + item.subtotal, 0);
      const lines = [
        'Запрос на запись — баня на дровах «Здравая»:',
        ...entries.map((item) =>
          item.hourly
            ? `• ${item.name} — ${item.qty} ч. (${formatRub(item.subtotal)})`
            : `• ${item.name} (${formatRub(item.subtotal)})`
        ),
        `Итого ориентировочно: ${formatRub(total)}`,
        'Телефон: +7 (980) 025-40-11'
      ];
      copyText(lines.join('\n'), 'Список услуг скопирован');
    });
  }

  // Copy address
  const copyAddressBtn = document.getElementById('copy-address');
  const addressEl = document.getElementById('business-address');
  if (copyAddressBtn && addressEl) {
    copyAddressBtn.addEventListener('click', () => {
      copyText(addressEl.textContent.trim(), 'Адрес скопирован');
    });
  }
})();
