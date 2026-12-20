(() => {
  'use strict';

  const WHATSAPP_BASE = 'https://wa.me/79093067870';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Toast ---
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // --- Copy helper ---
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
      showToast('Не удалось скопировать');
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy') || '';
      const msg = btn.getAttribute('data-copy-msg') || 'Скопировано';
      copyText(value, msg);
    });
  });

  // --- Scroll progress + sticky header shadow ---
  const progressBar = document.getElementById('scrollProgress');
  const header = document.querySelector('.site-header');

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && maxScroll > 0) {
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 12);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // --- Hero subtle cursor glow (desktop only) ---
  const hero = document.getElementById('hero');
  if (hero && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--glow-x', `${x.toFixed(1)}%`);
      hero.style.setProperty('--glow-y', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // --- Scroll reveal with fallback ---
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    // Safety fallback so nothing stays hidden on fast scroll/short viewports
    window.setTimeout(() => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }, 1800);
  }

  // --- Active nav highlight ---
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetId = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === targetId);
            });
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // --- Menu filter tabs ---
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const menuCards = Array.from(document.querySelectorAll('.menu-card'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      menuCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        card.hidden = filter !== 'all' && cat !== filter;
      });
    });
  });

  // --- Preliminary order list ---
  const cart = new Map();
  const headerOrderCount = document.getElementById('headerOrderCount');
  const orderEmpty = document.getElementById('orderEmpty');
  const orderList = document.getElementById('orderList');
  const orderTotalRow = document.getElementById('orderTotalRow');
  const orderTotal = document.getElementById('orderTotal');
  const clearOrderBtn = document.getElementById('clearOrderBtn');
  const copyOrderBtn = document.getElementById('copyOrderBtn');
  const whatsappOrderBtn = document.getElementById('whatsappOrderBtn');

  function formatOrderText() {
    const lines = ['Здравствуйте! Хочу уточнить наличие в пекарне «Инжир»:'];
    let total = 0;
    cart.forEach((item) => {
      const sum = item.price * item.qty;
      total += sum;
      lines.push(`• ${item.name} × ${item.qty} = ${sum} ₽`);
    });
    lines.push(`Итого ориентировочно: ${total} ₽`);
    return lines.join('\n');
  }

  function renderCart() {
    let totalQty = 0;
    let totalSum = 0;

    if (orderList) orderList.innerHTML = '';

    cart.forEach((item) => {
      totalQty += item.qty;
      const sum = item.price * item.qty;
      totalSum += sum;

      if (orderList) {
        const li = document.createElement('li');
        li.className = 'order-item';

        const left = document.createElement('div');
        const nameSpan = document.createElement('span');
        nameSpan.className = 'order-item__name';
        nameSpan.textContent = item.name;
        const metaSpan = document.createElement('span');
        metaSpan.className = 'order-item__meta tabular';
        metaSpan.textContent = `${item.price} ₽ × ${item.qty}`;
        left.append(nameSpan, metaSpan);

        const sumSpan = document.createElement('span');
        sumSpan.className = 'order-item__sum tabular';
        sumSpan.textContent = `${sum} ₽`;

        li.append(left, sumSpan);
        orderList.appendChild(li);
      }
    });

    if (headerOrderCount) headerOrderCount.textContent = String(totalQty);
    if (orderEmpty) orderEmpty.hidden = totalQty > 0;
    if (orderList) orderList.hidden = totalQty === 0;
    if (orderTotalRow) orderTotalRow.hidden = totalQty === 0;
    if (orderTotal) orderTotal.textContent = `${totalSum} ₽`;
    if (clearOrderBtn) clearOrderBtn.hidden = totalQty === 0;
    if (copyOrderBtn) copyOrderBtn.disabled = totalQty === 0;

    if (whatsappOrderBtn) {
      if (totalQty > 0) {
        const encoded = encodeURIComponent(formatOrderText());
        whatsappOrderBtn.href = `${WHATSAPP_BASE}?text=${encoded}`;
      } else {
        whatsappOrderBtn.href = WHATSAPP_BASE;
      }
    }

    menuCards.forEach((card) => {
      const id = card.getAttribute('data-id');
      const item = id ? cart.get(id) : null;
      const addBtn = card.querySelector('[data-action="add"]');
      const qtyCtrl = card.querySelector('.qty-control');
      const qtyVal = card.querySelector('.qty-val');

      if (item && item.qty > 0) {
        card.classList.add('is-selected');
        if (addBtn) addBtn.hidden = true;
        if (qtyCtrl) qtyCtrl.hidden = false;
        if (qtyVal) qtyVal.textContent = String(item.qty);
      } else {
        card.classList.remove('is-selected');
        if (addBtn) addBtn.hidden = false;
        if (qtyCtrl) qtyCtrl.hidden = true;
      }
    });
  }

  menuCards.forEach((card) => {
    const id = card.getAttribute('data-id');
    const name = card.getAttribute('data-name') || '';
    const price = Number(card.getAttribute('data-price') || 0);
    if (!id) return;

    const addBtn = card.querySelector('[data-action="add"]');
    const incBtn = card.querySelector('[data-action="inc"]');
    const decBtn = card.querySelector('[data-action="dec"]');

    addBtn?.addEventListener('click', () => {
      cart.set(id, { id, name, price, qty: 1 });
      renderCart();
      showToast(`Добавлено: ${name}`);
    });

    incBtn?.addEventListener('click', () => {
      const existing = cart.get(id);
      if (existing) {
        existing.qty += 1;
        renderCart();
      }
    });

    decBtn?.addEventListener('click', () => {
      const existing = cart.get(id);
      if (!existing) return;
      existing.qty -= 1;
      if (existing.qty <= 0) {
        cart.delete(id);
      }
      renderCart();
    });
  });

  clearOrderBtn?.addEventListener('click', () => {
    cart.clear();
    renderCart();
    showToast('Список очищен');
  });

  copyOrderBtn?.addEventListener('click', () => {
    if (cart.size === 0) return;
    copyText(formatOrderText(), 'Список заказа скопирован');
  });

  renderCart();
})();
