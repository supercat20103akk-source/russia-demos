(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar
  const scrollProgress = document.getElementById('scrollProgress');
  const updateProgress = () => {
    if (!scrollProgress) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollProgress.style.width = pct.toFixed(2) + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Subtle hero spotlight following pointer (desktop only)
  const hero = document.getElementById('hero');
  if (hero && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mx', x.toFixed(1) + '%');
      hero.style.setProperty('--my', y.toFixed(1) + '%');
    }, { passive: true });
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  };

  // Copy to clipboard helper with fallback
  const copyText = async (text, successMsg) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast('Не удалось скопировать. Выделите текст вручную.');
    }
  };

  const copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => {
      copyText(copyAddressBtn.dataset.copy || '', 'Адрес скопирован');
    });
  }

  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', () => {
      copyText(copyPhoneBtn.dataset.copy || '', 'Номер телефона скопирован');
    });
  }

  // Scroll-reveal with IntersectionObserver and safe fallback
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const showAllReveals = () => revealItems.forEach((el) => el.classList.add('is-visible'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    showAllReveals();
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealItems.forEach((el) => revealObserver.observe(el));

    // Safety fallback for fast scroll or tall screens
    setTimeout(() => {
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80) {
          el.classList.add('is-visible');
        }
      });
    }, 900);
  }

  // Active navigation link highlighting
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.nav === id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Service filter + estimate builder (only real services from 2GIS)
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const serviceButtons = Array.from(document.querySelectorAll('.service-item'));
  const estimateItemsEl = document.getElementById('estimateItems');
  const estimateTotalEl = document.getElementById('estimateTotal');
  const copyEstimateBtn = document.getElementById('copyEstimateBtn');
  const clearEstimateBtn = document.getElementById('clearEstimate');

  const selected = new Map();
  const formatRub = (num) => new Intl.NumberFormat('ru-RU').format(num) + ' ₽';

  const renderEstimate = () => {
    if (!estimateItemsEl || !estimateTotalEl || !copyEstimateBtn || !clearEstimateBtn) return;

    if (selected.size === 0) {
      estimateItemsEl.innerHTML = '<p class="estimate-empty">Выберите услуги из списка слева — здесь появится предварительная сумма по прайсу 2ГИС.</p>';
      estimateTotalEl.textContent = '0 ₽';
      copyEstimateBtn.disabled = true;
      clearEstimateBtn.hidden = true;
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'estimate-selected-list';
    let total = 0;

    selected.forEach((price, name) => {
      total += price;
      const li = document.createElement('li');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = name;
      const priceSpan = document.createElement('span');
      priceSpan.className = 'tabular';
      priceSpan.textContent = formatRub(price);
      li.append(nameSpan, priceSpan);
      ul.appendChild(li);
    });

    estimateItemsEl.innerHTML = '';
    estimateItemsEl.appendChild(ul);
    estimateTotalEl.textContent = formatRub(total);
    copyEstimateBtn.disabled = false;
    clearEstimateBtn.hidden = false;
  };

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price || 0);
      if (selected.has(name)) {
        selected.delete(name);
        btn.classList.remove('is-selected');
        btn.setAttribute('aria-pressed', 'false');
      } else {
        selected.set(name, price);
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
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
      serviceButtons.forEach((item) => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.hidden = !show;
      });
    });
  });

  if (clearEstimateBtn) {
    clearEstimateBtn.addEventListener('click', () => {
      selected.clear();
      serviceButtons.forEach((btn) => {
        btn.classList.remove('is-selected');
        btn.setAttribute('aria-pressed', 'false');
      });
      renderEstimate();
    });
  }

  if (copyEstimateBtn) {
    copyEstimateBtn.addEventListener('click', () => {
      if (selected.size === 0) return;
      let total = 0;
      const lines = ['Здравствуйте! Интересуют услуги в техцентре «На Драйве»:'];
      selected.forEach((price, name) => {
        total += price;
        lines.push(`• ${name} — ${formatRub(price)}`);
      });
      lines.push(`Предварительная сумма (по 2ГИС): ${formatRub(total)}`);
      copyText(lines.join('\n'), 'Список услуг скопирован');
    });
  }
})();
