(() => {
  'use strict';

  const PHONE_DISPLAY = '+7 (843) 290-18-81';
  const ADDRESS_TEXT = 'Астрономическая улица, 8/21, 1 этаж, Вахитовский район, Казань, 420111';

  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const toastEl = document.getElementById('toast');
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

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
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
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать — выделите текст вручную');
    }
  }

  // Scroll progress bar & header shadow
  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Soft cursor glow in hero (desktop)
  if (hero && heroGlow && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.left = `${e.clientX - rect.left}px`;
      heroGlow.style.top = `${e.clientY - rect.top}px`;
    });
  }

  // Scroll reveal with fallback
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((el) => io.observe(el));
    setTimeout(() => {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }, 1200);
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Active nav highlight
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const navSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    navSections.forEach((sec) => navObserver.observe(sec));
  }

  // Menu category filter
  const menuFilterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const menuCards = Array.from(document.querySelectorAll('.menu-card'));

  menuFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      menuFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      menuCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.hidden = !show;
        if (show) card.classList.add('is-visible');
      });
    });
  });

  // Review topic filter
  const reviewFilterBtns = Array.from(document.querySelectorAll('[data-review-filter]'));
  const reviewCards = Array.from(document.querySelectorAll('.review-card'));

  reviewFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.reviewFilter;
      reviewFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      reviewCards.forEach((card) => {
        const show = topic === 'all' || card.dataset.topic === topic;
        card.hidden = !show;
        if (show) card.classList.add('is-visible');
      });
    });
  });

  // Interactive order list (strictly from real JSON menu items)
  const cart = new Map();
  const headerOrderCount = document.getElementById('headerOrderCount');
  const orderEmpty = document.getElementById('orderEmpty');
  const orderList = document.getElementById('orderList');
  const orderTotalRow = document.getElementById('orderTotalRow');
  const orderTotal = document.getElementById('orderTotal');
  const clearOrderBtn = document.getElementById('clearOrderBtn');
  const copyOrderBtn = document.getElementById('copyOrderBtn');

  function formatPrice(value) {
    return `${value.toLocaleString('ru-RU')} ₽`;
  }

  function renderOrder() {
    let totalQty = 0;
    let totalSum = 0;
    const items = [];

    menuCards.forEach((card) => {
      const id = card.dataset.id;
      const qty = cart.get(id) || 0;
      const qtyEl = card.querySelector('[data-qty]');
      if (qtyEl) qtyEl.textContent = String(qty);
      if (qty > 0) {
        const price = Number(card.dataset.price);
        const sum = price * qty;
        totalQty += qty;
        totalSum += sum;
        items.push({ name: card.dataset.name, qty, sum });
      }
    });

    if (headerOrderCount) headerOrderCount.textContent = String(totalQty);

    const hasItems = items.length > 0;
    if (orderEmpty) orderEmpty.hidden = hasItems;
    if (orderList) {
      orderList.hidden = !hasItems;
      orderList.innerHTML = '';
      items.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'order-note__item';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'order-note__item-name';
        nameSpan.textContent = `${item.name} × ${item.qty}`;
        const sumSpan = document.createElement('span');
        sumSpan.className = 'order-note__item-sum tabular';
        sumSpan.textContent = formatPrice(item.sum);
        li.append(nameSpan, sumSpan);
        orderList.appendChild(li);
      });
    }
    if (orderTotalRow) orderTotalRow.hidden = !hasItems;
    if (orderTotal) orderTotal.textContent = formatPrice(totalSum);
    if (clearOrderBtn) clearOrderBtn.hidden = !hasItems;
    if (copyOrderBtn) copyOrderBtn.disabled = !hasItems;
  }

  menuCards.forEach((card) => {
    const id = card.dataset.id;
    card.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const current = cart.get(id) || 0;
      if (btn.dataset.action === 'inc') {
        cart.set(id, current + 1);
      } else if (btn.dataset.action === 'dec' && current > 0) {
        if (current === 1) cart.delete(id);
        else cart.set(id, current - 1);
      }
      renderOrder();
    });
  });

  if (clearOrderBtn) {
    clearOrderBtn.addEventListener('click', () => {
      cart.clear();
      renderOrder();
      showToast('Список очищен');
    });
  }

  if (copyOrderBtn) {
    copyOrderBtn.addEventListener('click', () => {
      const lines = ['Список позиций — Плюшка (Казань):'];
      let total = 0;
      menuCards.forEach((card) => {
        const qty = cart.get(card.dataset.id) || 0;
        if (qty > 0) {
          const sum = Number(card.dataset.price) * qty;
          total += sum;
          lines.push(`• ${card.dataset.name} × ${qty} — ${formatPrice(sum)}`);
        }
      });
      lines.push(`Итого: ${formatPrice(total)}`);
      copyText(lines.join('\n'), 'Список позиций скопирован');
    });
  }

  // Copy address & phone
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => copyText(ADDRESS_TEXT, 'Адрес скопирован'));
  }

  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', () => copyText(PHONE_DISPLAY, 'Телефон скопирован'));
  }

  renderOrder();
})();
