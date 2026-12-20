(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar
  var progressBar = document.getElementById('scrollProgress');
  function updateProgress() {
    if (!progressBar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    progressBar.style.width = pct.toFixed(1) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Subtle hero cursor spotlight (desktop pointer only)
  var hero = document.getElementById('hero');
  if (hero && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mx', x.toFixed(1) + '%');
      hero.style.setProperty('--my', y.toFixed(1) + '%');
    }, { passive: true });
  }

  // Mobile menu toggle
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Открыть меню');
      });
    });
  }

  // Reveal on scroll with gentle stagger + safe fallback
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  revealEls.forEach(function (el, idx) {
    el.style.setProperty('--delay', Math.min(idx % 4, 3) * 70 + 'ms');
  });

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });

    // Fallback in case anything stays below initial viewport on short loads
    setTimeout(function () {
      revealEls.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add('is-visible');
        }
      });
    }, 800);
  }

  // Active nav highlight
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = navLinks.map(function (link) {
    var id = link.getAttribute('href').slice(1);
    return document.getElementById(id);
  }).filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  // Services filter tabs
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var serviceCards = Array.prototype.slice.call(document.querySelectorAll('.service-card'));

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      serviceCards.forEach(function (card) {
        var cats = (card.getAttribute('data-category') || '').split(/\s+/);
        var show = filter === 'all' || cats.indexOf(filter) !== -1;
        card.hidden = !show;
        if (show) card.classList.add('is-visible');
      });
    });
  });

  // Real-price visit estimate selector
  var estimateBar = document.getElementById('estimateBar');
  var estimateCount = document.getElementById('estimateCount');
  var estimateTotal = document.getElementById('estimateTotal');
  var estimateClear = document.getElementById('estimateClear');
  var selected = new Map();

  function formatRub(value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function renderEstimate() {
    if (!estimateBar || !estimateCount || !estimateTotal) return;
    var count = selected.size;
    if (count === 0) {
      estimateBar.hidden = true;
      return;
    }
    var sum = 0;
    selected.forEach(function (price) {
      sum += price;
    });
    estimateCount.textContent = 'Выбрано услуг: ' + count;
    estimateTotal.textContent = formatRub(sum);
    estimateBar.hidden = false;
  }

  serviceCards.forEach(function (card) {
    var pickBtn = card.querySelector('.service-pick');
    var name = card.getAttribute('data-name');
    var price = Number(card.getAttribute('data-price') || 0);
    if (!pickBtn || !name) return;

    pickBtn.addEventListener('click', function () {
      var labelSpan = pickBtn.querySelector('span');
      if (selected.has(name)) {
        selected.delete(name);
        card.classList.remove('is-selected');
        pickBtn.setAttribute('aria-pressed', 'false');
        if (labelSpan) labelSpan.textContent = 'Добавить в расчёт';
      } else {
        selected.set(name, price);
        card.classList.add('is-selected');
        pickBtn.setAttribute('aria-pressed', 'true');
        if (labelSpan) labelSpan.textContent = 'В расчёте';
      }
      renderEstimate();
    });
  });

  if (estimateClear) {
    estimateClear.addEventListener('click', function () {
      selected.clear();
      serviceCards.forEach(function (card) {
        card.classList.remove('is-selected');
        var pickBtn = card.querySelector('.service-pick');
        if (pickBtn) {
          pickBtn.setAttribute('aria-pressed', 'false');
          var span = pickBtn.querySelector('span');
          if (span) span.textContent = 'Добавить в расчёт';
        }
      });
      renderEstimate();
    });
  }

  // Toast helper & clipboard copy
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (err) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(area);
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      var label = btn.getAttribute('data-copy-label') || 'Скопировано';
      if (val) copyText(val, label);
    });
  });
})();
