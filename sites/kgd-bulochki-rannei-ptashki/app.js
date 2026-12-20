(() => {
  "use strict";

  const SOURCE_URL = "https://2gis.ru/kaliningrad/firm/70000001068656223";

  const reviews = [
    {
      topic: "Завтраки и выпечка",
      text: "Гости отмечают вкусный кофе, свежие круассаны и разнообразные полноценные завтраки, но советуют учитывать компактность зала и бронировать столик заранее."
    },
    {
      topic: "Сервис и атмосфера",
      text: "Хвалят вкусную кухню, уютную обстановку, красивую подачу и приветливых официантов."
    },
    {
      topic: "Выпечка и напитки",
      text: "Отмечают приятную атмосферу, отличные пирожки с яблоком и горячий бамбл, хотя к отдельным завтракам встречались замечания по готовности."
    }
  ];

  const channels = {
    phone: {
      label: "Прямой звонок",
      value: "+7 963 297-88-71",
      desc: "Удобно, если нужно уточнить наличие столиков в зале или узнать по текущей выпечке.",
      actionText: "Позвонить",
      actionHref: "tel:+79632978871",
      external: false,
      copyValue: "+79632978871",
      copyLabel: "Телефон скопирован"
    },
    whatsapp: {
      label: "Сообщение в WhatsApp",
      value: "WhatsApp · +7 963 297-88-71",
      desc: "Можно написать напрямую в чат по номеру кафе-пекарни, чтобы задать вопрос перед визитом.",
      actionText: "Открыть WhatsApp",
      actionHref: "https://wa.me/79632978871",
      external: true,
      copyValue: "https://wa.me/79632978871",
      copyLabel: "Ссылка на WhatsApp скопирована"
    },
    map: {
      label: "Карточка на 2ГИС",
      value: "Красная улица, 63а, цокольный этаж",
      desc: "Ориентир — ЖК Красная Де Люкс. На 2ГИС удобно построить маршрут и посмотреть все 617 отзывов.",
      actionText: "Открыть в 2ГИС",
      actionHref: SOURCE_URL,
      external: true,
      copyValue: "Калининград, Красная улица, 63а, цокольный этаж",
      copyLabel: "Адрес скопирован"
    }
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar & sticky masthead state
  const progressBar = document.getElementById("scrollProgress");
  const masthead = document.getElementById("masthead");

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (masthead) {
      masthead.classList.toggle("is-scrolled", scrollTop > 12);
    }
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      ticking = false;
    });
  }, { passive: true });
  updateScrollUI();

  // Subtle hero pointer spotlight (desktop only, no canvas)
  const hero = document.getElementById("hero");
  if (hero && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", `${x.toFixed(2)}%`);
      hero.style.setProperty("--my", `${y.toFixed(2)}%`);
      hero.classList.add("has-pointer");
    });

    hero.addEventListener("pointerleave", () => {
      hero.classList.remove("has-pointer");
    });
  }

  // Scroll reveal with safe fallback
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if (!prefersReducedMotion && "IntersectionObserver" in window && revealItems.length) {
    document.documentElement.classList.add("js-reveal");

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    });

    revealItems.forEach((el) => revealObserver.observe(el));

    // Safety fallback so nothing stays hidden if observer misses
    window.setTimeout(() => {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    }, 1800);
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // Active navigation highlight
  const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const targetId = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === targetId);
        });
      });
    }, {
      rootMargin: "-35% 0px -55% 0px",
      threshold: 0
    });

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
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

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(label || "Скопировано");
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    copyText(btn.dataset.copy || "", btn.dataset.copyLabel || "Скопировано");
  });

  // Review reader
  const reviewTabsEl = document.getElementById("reviewTabs");
  const reviewCard = document.getElementById("reviewCard");
  const reviewTopic = document.getElementById("reviewTopic");
  const reviewCounter = document.getElementById("reviewCounter");
  const reviewText = document.getElementById("reviewText");
  const prevReviewBtn = document.getElementById("prevReview");
  const nextReviewBtn = document.getElementById("nextReview");
  const praiseButtons = Array.from(document.querySelectorAll("[data-select-review]"));

  let currentReview = 0;

  function renderTabs() {
    if (!reviewTabsEl) return;
    reviewTabsEl.innerHTML = "";
    reviews.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "review-tab" + (index === currentReview ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(index === currentReview));
      btn.textContent = item.topic;
      btn.addEventListener("click", () => selectReview(index));
      reviewTabsEl.appendChild(btn);
    });
  }

  function applyReview(index) {
    const item = reviews[index];
    if (!item) return;

    if (reviewTopic) reviewTopic.textContent = item.topic;
    if (reviewCounter) {
      reviewCounter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(reviews.length).padStart(2, "0")}`;
    }
    if (reviewText) reviewText.textContent = item.text;

    if (reviewTabsEl) {
      Array.from(reviewTabsEl.children).forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
    }

    praiseButtons.forEach((btn) => {
      const target = Number(btn.dataset.selectReview);
      btn.classList.toggle("is-active", target === index);
    });
  }

  function selectReview(index, scrollToReader = false) {
    const nextIndex = (index + reviews.length) % reviews.length;
    if (nextIndex === currentReview && !scrollToReader) return;

    currentReview = nextIndex;

    if (reviewCard && !prefersReducedMotion) {
      reviewCard.classList.add("is-switching");
      window.setTimeout(() => {
        applyReview(currentReview);
        reviewCard.classList.remove("is-switching");
      }, 150);
    } else {
      applyReview(currentReview);
    }

    if (scrollToReader) {
      const reviewsSection = document.getElementById("reviews");
      if (reviewsSection) {
        reviewsSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }
    }
  }

  praiseButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectReview(Number(btn.dataset.selectReview), true);
    });
  });

  if (prevReviewBtn) {
    prevReviewBtn.addEventListener("click", () => selectReview(currentReview - 1));
  }
  if (nextReviewBtn) {
    nextReviewBtn.addEventListener("click", () => selectReview(currentReview + 1));
  }

  renderTabs();
  applyReview(0);

  // Contact channel switcher
  const channelTabs = Array.from(document.querySelectorAll("[data-channel]"));
  const channelCard = document.getElementById("channelCard");
  const channelLabel = document.getElementById("channelLabel");
  const channelValue = document.getElementById("channelValue");
  const channelDesc = document.getElementById("channelDesc");
  const channelAction = document.getElementById("channelAction");
  const channelCopy = document.getElementById("channelCopy");

  function setChannel(key) {
    const data = channels[key];
    if (!data) return;

    channelTabs.forEach((tab) => {
      const active = tab.dataset.channel === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    const apply = () => {
      if (channelLabel) channelLabel.textContent = data.label;
      if (channelValue) channelValue.textContent = data.value;
      if (channelDesc) channelDesc.textContent = data.desc;
      if (channelAction) {
        channelAction.textContent = data.actionText;
        channelAction.href = data.actionHref;
        if (data.external) {
          channelAction.target = "_blank";
          channelAction.rel = "noopener noreferrer";
        } else {
          channelAction.removeAttribute("target");
          channelAction.removeAttribute("rel");
        }
      }
      if (channelCopy) {
        channelCopy.dataset.copy = data.copyValue;
        channelCopy.dataset.copyLabel = data.copyLabel;
      }
    };

    if (channelCard && !prefersReducedMotion) {
      channelCard.classList.add("is-switching");
      window.setTimeout(() => {
        apply();
        channelCard.classList.remove("is-switching");
      }, 120);
    } else {
      apply();
    }
  }

  channelTabs.forEach((tab) => {
    tab.addEventListener("click", () => setChannel(tab.dataset.channel));
  });
})();
