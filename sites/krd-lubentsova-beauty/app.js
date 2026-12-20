(() => {
  'use strict';

  const STUDIO = {
    name: 'Студия красоты Анастасии Лубенцовой',
    phone: '+7 964 928-47-14',
    address: 'Уральская улица, 75 к1, цокольный этаж; вход с торца, РМЗ м-н, Карасунский округ, Краснодар, 350059',
    services: [
      { id: 's1', category: 'makeup', categoryLabel: 'Макияж', name: 'Макияж+укладка', price: '6 200–7 400 ₽' },
      { id: 's2', category: 'makeup', categoryLabel: 'Макияж', name: 'Макияж + коррекция и окрашивание бровей', price: '4 350 ₽' },
      { id: 's3', category: 'makeup', categoryLabel: 'Макияж', name: 'Макияж', price: '3 700 ₽' },
      { id: 's4', category: 'makeup', categoryLabel: 'Макияж', name: 'Свадебный макияж', price: '4 000 ₽' },
      { id: 's5', category: 'brows', categoryLabel: 'Брови и ресницы', name: 'КОМБО «Ламинирование ресниц+коррекция+окрашивание ресниц»', price: '2 850 ₽' },
      { id: 's6', category: 'brows', categoryLabel: 'Брови и ресницы', name: 'Ламинирование ресниц+коррекция бровей+ламинирование бровей', price: '3 300–3 350 ₽' },
      { id: 's7', category: 'hair', categoryLabel: 'Волосы', name: 'Стрижка женская -15% на первое посещение', price: '2 500 ₽' },
      { id: 's8', category: 'hair', categoryLabel: 'Волосы', name: 'Точная геометрическая стрижка от Арт директора Анастасии Лубенцовой', price: '5 000 ₽' },
      { id: 's9', category: 'hair', categoryLabel: 'Волосы', name: 'Airtouch /Balayag ( уход в подарок)', price: '15 000–30 000 ₽' },
      { id: 's10', category: 'hair', categoryLabel: 'Волосы', name: 'Химическая завивка волос', price: 'от 6 500 ₽' }
    ]
  };

  let activeFilter = 'all';
  let searchQuery = '';
  const selectedIds = new Set();

  const serviceListEl = document.getElementById('serviceList');
  const serviceEmptyEl = document.getElementById('serviceEmpty');
  const filterTabsEl = document.getElementById('filterTabs');
  const searchInputEl = document.getElementById('serviceSearch');
  const sheetItemsEl = document.getElementById('sheetItems');
  const sheetEmptyEl = document.getElementById('sheetEmpty');
  const clearSheetBtn = document.getElementById('clearSheetBtn');
  const copySheetBtn = document.getElementById('copySheetBtn');
  const headerSheetCountEl = document.getElementById('headerSheetCount');
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  const toastEl = document.getElementById('toast');
  const scrollProgressEl = document.getElementById('scrollProgress');
  const heroEl = document.getElementById('hero');
  const heroGlowEl = document.getElementById('heroGlow');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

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
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать. Выделите текст вручную.');
    }
  }

  function renderServices() {
    if (!serviceListEl) return;
    const query = searchQuery.trim().toLowerCase();
    const filtered = STUDIO.services.filter((service) => {
      const matchCat = activeFilter === 'all' || service.category === activeFilter;
      const matchQuery = !query || service.name.toLowerCase().includes(query) || service.categoryLabel.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    serviceListEl.innerHTML = '';

    if (filtered.length === 0) {
      serviceEmptyEl.hidden = false;
      return;
    }

    serviceEmptyEl.hidden = true;

    filtered.forEach((service) => {
      const isSelected = selectedIds.has(service.id);
      const item = document.createElement('article');
      item.className = 'service-item' + (isSelected ? ' is-selected' : '');
      item.setAttribute('role', 'listitem');

      const info = document.createElement('div');
      info.className = 'service-item__info';

      const cat = document.createElement('span');
      cat.className = 'service-item__category';
      cat.textContent = service.categoryLabel;

      const name = document.createElement('h3');
      name.className = 'service-item__name';
      name.textContent = service.name;

      info.append(cat, name);

      const side = document.createElement('div');
      side.className = 'service-item__side';

      const price = document.createElement('span');
      price.className = 'service-item__price tabular-nums';
      price.textContent = service.price;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'service-toggle' + (isSelected ? ' is-selected' : '');
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.textContent = isSelected ? 'Выбрано' : '+ Добавить';
      btn.addEventListener('click', () => {
        if (selectedIds.has(service.id)) {
          selectedIds.delete(service.id);
        } else {
          selectedIds.add(service.id);
        }
        renderServices();
        renderSheet();
      });

      side.append(price, btn);
      item.append(info, side);
      serviceListEl.appendChild(item);
    });
  }

  function renderSheet() {
    const selected = STUDIO.services.filter((s) => selectedIds.has(s.id));
    if (headerSheetCountEl) {
      headerSheetCountEl.textContent = String(selected.length);
    }

    if (!sheetItemsEl || !sheetEmptyEl || !copySheetBtn || !clearSheetBtn) return;

    sheetItemsEl.innerHTML = '';

    if (selected.length === 0) {
      sheetEmptyEl.hidden = false;
      sheetItemsEl.hidden = true;
      copySheetBtn.disabled = true;
      clearSheetBtn.hidden = true;
      return;
    }

    sheetEmptyEl.hidden = true;
    sheetItemsEl.hidden = false;
    copySheetBtn.disabled = false;
    clearSheetBtn.hidden = false;

    selected.forEach((service) => {
      const li = document.createElement('li');
      li.className = 'sheet-item';

      const textWrap = document.createElement('div');
      const title = document.createElement('p');
      title.className = 'sheet-item__name';
      title.textContent = service.name;

      const price = document.createElement('p');
      price.className = 'sheet-item__price tabular-nums';
      price.textContent = service.price;

      textWrap.append(title, price);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'sheet-item__remove';
      removeBtn.setAttribute('aria-label', 'Убрать ' + service.name);
      removeBtn.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      removeBtn.addEventListener('click', () => {
        selectedIds.delete(service.id);
        renderServices();
        renderSheet();
      });

      li.append(textWrap, removeBtn);
      sheetItemsEl.appendChild(li);
    });
  }

  if (filterTabsEl) {
    filterTabsEl.addEventListener('click', (event) => {
      const tab = event.target.closest('.filter-tab');
      if (!tab) return;
      activeFilter = tab.dataset.filter || 'all';
      filterTabsEl.querySelectorAll('.filter-tab').forEach((btn) => {
        const isActive = btn === tab;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });
      renderServices();
    });
  }

  if (searchInputEl) {
    searchInputEl.addEventListener('input', () => {
      searchQuery = searchInputEl.value;
      renderServices();
    });
  }

  if (clearSheetBtn) {
    clearSheetBtn.addEventListener('click', () => {
      selectedIds.clear();
      renderServices();
      renderSheet();
      showToast('Список очищен');
    });
  }

  if (copySheetBtn) {
    copySheetBtn.addEventListener('click', () => {
      const selected = STUDIO.services.filter((s) => selectedIds.has(s.id));
      if (selected.length === 0) return;
      const lines = [
        STUDIO.name + ' — список услуг для записи:',
        ...selected.map((s, idx) => `${idx + 1}. ${s.name} — ${s.price}`)
      ];
      copyText(lines.join('\n'), 'Список услуг скопирован');
    });
  }

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => {
      copyText(STUDIO.address, 'Адрес скопирован');
    });
  }

  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', () => {
      copyText(STUDIO.phone, 'Телефон скопирован');
    });
  }

  // Scroll progress indicator
  function updateScrollProgress() {
    if (!scrollProgressEl) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgressEl.style.transform = `scaleX(${ratio})`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Desktop cursor glow in hero
  if (heroEl && heroGlowEl && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    heroEl.addEventListener('pointermove', (event) => {
      const rect = heroEl.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      heroGlowEl.style.left = `${x}px`;
      heroGlowEl.style.top = `${y}px`;
    });
  }

  // Reveal on scroll with fallback
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
    window.setTimeout(() => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }, 1400);
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Active navigation link highlight
  const navLinks = Array.from(document.querySelectorAll('.main-nav__link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  renderServices();
  renderSheet();
})();
