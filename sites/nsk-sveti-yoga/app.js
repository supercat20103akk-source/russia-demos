(() => {
  'use strict';

  const SERVICES = [
    { id: 'single', name: 'Разовое посещение', price: '1 000 ₽', amount: 1000, category: 'abonement', categoryLabel: 'Посещение' },
    { id: 'trial', name: 'Пробное посещение', price: '800 ₽', amount: 800, category: 'abonement', categoryLabel: 'Посещение' },
    { id: 'pack-4', name: 'Абонемент 4 занятия', price: '3 420 ₽', amount: 3420, category: 'abonement', categoryLabel: 'Абонемент' },
    { id: 'pack-8', name: 'Абонемент 8 занятий', price: '5 600 ₽', amount: 5600, category: 'abonement', categoryLabel: 'Абонемент' },
    { id: 'pack-12', name: 'Абонемент 12 занятий', price: '8 400 ₽', amount: 8400, category: 'abonement', categoryLabel: 'Абонемент' },
    { id: 'pack-24', name: 'Абонемент 24 занятия', price: '14 200 ₽', amount: 14200, category: 'abonement', categoryLabel: 'Абонемент' },
    { id: 'unlimited', name: 'Безлимит на месяц', price: '8 100 ₽', amount: 8100, category: 'abonement', categoryLabel: 'Абонемент' },
    { id: 'relax-1', name: 'Релакс массаж 1 час', price: '2 500 ₽', amount: 2500, category: 'massage', categoryLabel: 'Массаж' },
    { id: 'relax-15', name: 'Релакс массаж 1,5 часа', price: '3 000 ₽', amount: 3000, category: 'massage', categoryLabel: 'Массаж' },
    { id: 'herbal', name: 'Массаж теплыми травяными мешочками', price: '5 000 ₽', amount: 5000, category: 'massage', categoryLabel: 'Массаж' },
    { id: 'back-neck', name: 'Массаж спины и шейно воротниковой зоны 1 час', price: '2 700 ₽', amount: 2700, category: 'massage', categoryLabel: 'Массаж' },
    { id: 'classic-15', name: 'Классический массаж 1,5 часа', price: '3 500 ₽', amount: 3500, category: 'massage', categoryLabel: 'Массаж' }
  ];

  const REVIEWS = [
    {
      topic: 'Интерьер и разнообразие занятий',
      text: 'Отмечают потрясающий интерьер, внимание к деталям, большое разнообразие интересных направлений и чудесный персонал.'
    },
    {
      topic: 'Медитация в гамаках',
      text: 'Посетительнице очень понравилась медитация в гамаках: красивая студия, отличный тренер и полное расслабление после практики.'
    },
    {
      topic: 'Индивидуальный подход',
      text: 'Спокойная атмосфера и комфортные занятия, преподаватель подробно объясняет упражнения и подбирает практику с учётом возможностей клиента.'
    }
  ];

  let activeFilter = 'all';
  let activeReview = 0;
  const selectedIds = new Set();
  let toastTimer = null;

  const formatPrice = (value) => `${value.toLocaleString('ru-RU')} ₽`;

  const servicesGrid = document.getElementById('servicesGrid');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const headerCount = document.getElementById('headerCount');
  const sidebarCount = document.getElementById('sidebarCount');
  const sidebarList = document.getElementById('sidebarList');
  const sidebarTotal = document.getElementById('sidebarTotal');
  const clearListBtn = document.getElementById('clearListBtn');
  const mobileBar = document.getElementById('mobileBar');
  const mobileCount = document.getElementById('mobileCount');
  const mobileTotal = document.getElementById('mobileTotal');

  const drawer = document.getElementById('bookingDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerList = document.getElementById('drawerList');
  const drawerTotal = document.getElementById('drawerTotal');
  const openDrawerBtn = document.getElementById('openDrawerBtn');
  const openDrawerMobileBtn = document.getElementById('openDrawerMobileBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');

  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');

  function showToast(message) {
    toastMessage.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  function renderServices() {
    const filtered = activeFilter === 'all'
      ? SERVICES
      : SERVICES.filter((item) => item.category === activeFilter);

    servicesGrid.innerHTML = filtered.map((service, idx) => {
      const added = selectedIds.has(service.id);
      return `
        <article class="service-card${added ? ' is-selected' : ''}" role="listitem" style="animation-delay: ${Math.min(idx * 35, 210)}ms">
          <div>
            <span class="service-card__tag">${service.categoryLabel}</span>
            <h3 class="service-card__name">${service.name}</h3>
          </div>
          <div class="service-card__bottom">
            <span class="service-card__price tabular">${service.price}</span>
            <button class="toggle-add-btn${added ? ' is-added' : ''}" type="button" data-toggle-id="${service.id}" aria-pressed="${added}">
              ${added
                ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 5"/></svg><span>В листе</span>'
                : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5V12.5M3.5 8H12.5"/></svg><span>Добавить</span>'}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderSelectedList(container, isLightTheme) {
    if (selectedIds.size === 0) {
      container.innerHTML = isLightTheme
        ? '<p class="drawer__empty">Пока пусто. Выберите абонемент или массаж на странице.</p>'
        : '<p class="booking-card__empty">Выберите абонемент или массаж из списка слева — здесь появится расчёт суммы.</p>';
      return;
    }

    const items = SERVICES.filter((s) => selectedIds.has(s.id));
    container.innerHTML = `<ul class="selected-list">${items.map((item) => `
      <li class="selected-item${isLightTheme ? ' selected-item--light' : ''}">
        <div>
          <span class="selected-item__name">${item.name}</span>
          <span class="selected-item__price tabular">${item.price}</span>
        </div>
        <button class="remove-item-btn" type="button" data-remove-id="${item.id}" aria-label="Убрать ${item.name}">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12"/></svg>
        </button>
      </li>
    `).join('')}</ul>`;
  }

  function updateSummary() {
    const selectedItems = SERVICES.filter((s) => selectedIds.has(s.id));
    const total = selectedItems.reduce((sum, item) => sum + item.amount, 0);
    const count = selectedItems.length;
    const totalFormatted = formatPrice(total);

    headerCount.textContent = count;
    sidebarCount.textContent = count;
    sidebarTotal.textContent = totalFormatted;
    drawerTotal.textContent = totalFormatted;
    mobileCount.textContent = count;
    mobileTotal.textContent = totalFormatted;

    clearListBtn.hidden = count === 0;
    mobileBar.hidden = count === 0;

    renderSelectedList(sidebarList, false);
    renderSelectedList(drawerList, true);
  }

  function toggleService(id) {
    const service = SERVICES.find((s) => s.id === id);
    if (!service) return;

    if (selectedIds.has(id)) {
      selectedIds.delete(id);
      showToast('Позиция убрана из листа');
    } else {
      selectedIds.add(id);
      showToast(`Добавлено: ${service.name}`);
    }
    renderServices();
    updateSummary();
  }

  servicesGrid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-toggle-id]');
    if (!btn) return;
    toggleService(btn.dataset.toggleId);
  });

  [sidebarList, drawerList].forEach((container) => {
    container.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-remove-id]');
      if (!btn) return;
      selectedIds.delete(btn.dataset.removeId);
      renderServices();
      updateSummary();
    });
  });

  clearListBtn.addEventListener('click', () => {
    selectedIds.clear();
    renderServices();
    updateSummary();
    showToast('Лист записи очищен');
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      if (filter === activeFilter) return;
      activeFilter = filter;
      filterTabs.forEach((t) => {
        const isActive = t.dataset.filter === filter;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      renderServices();
    });
  });

  // Drawer
  function setDrawerOpen(open) {
    drawer.hidden = !open;
    drawerBackdrop.hidden = !open;
    openDrawerBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  openDrawerBtn.addEventListener('click', () => setDrawerOpen(true));
  openDrawerMobileBtn.addEventListener('click', () => setDrawerOpen(true));
  closeDrawerBtn.addEventListener('click', () => setDrawerOpen(false));
  drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      setDrawerOpen(false);
    }
  });

  // Reviews switcher
  const reviewCard = document.getElementById('reviewCard');
  const reviewTopic = document.getElementById('reviewTopic');
  const reviewText = document.getElementById('reviewText');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewTabs = document.querySelectorAll('.review-tab');
  const prevReviewBtn = document.getElementById('prevReviewBtn');
  const nextReviewBtn = document.getElementById('nextReviewBtn');

  function setReview(index) {
    const normalized = (index + REVIEWS.length) % REVIEWS.length;
    if (normalized === activeReview) return;
    activeReview = normalized;

    reviewTabs.forEach((tab, idx) => {
      const active = idx === activeReview;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    reviewCard.classList.add('is-switching');
    setTimeout(() => {
      reviewTopic.textContent = REVIEWS[activeReview].topic;
      reviewText.textContent = REVIEWS[activeReview].text;
      reviewCounter.textContent = `${activeReview + 1} / ${REVIEWS.length}`;
      reviewCard.classList.remove('is-switching');
    }, 180);
  }

  reviewTabs.forEach((tab) => {
    tab.addEventListener('click', () => setReview(Number(tab.dataset.review)));
  });
  prevReviewBtn.addEventListener('click', () => setReview(activeReview - 1));
  nextReviewBtn.addEventListener('click', () => setReview(activeReview + 1));

  // Copy to clipboard
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    showToast(label || 'Скопировано');
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-copy]');
    if (!btn) return;
    copyText(btn.dataset.copy, btn.dataset.copyLabel);
  });

  // Scroll progress & header state
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${progress}%`;
    siteHeader.classList.toggle('is-scrolled', scrollTop > 12);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Gentle cursor glow in hero (desktop only)
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  if (hero && heroGlow && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.left = `${x}%`;
      heroGlow.style.top = `${y}%`;
    });
  }

  // IntersectionObserver scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Init
  renderServices();
  updateSummary();
})();
