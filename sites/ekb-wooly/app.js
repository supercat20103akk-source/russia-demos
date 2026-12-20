(() => {
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");
  const hero = document.getElementById("hero");
  const heroGlow = document.getElementById("heroGlow");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const toast = document.getElementById("toast");

  const serviceCards = Array.from(document.querySelectorAll(".service-card"));
  const selectedList = document.getElementById("selectedList");
  const selectedTotal = document.getElementById("selectedTotal");
  const clearSelectionBtn = document.getElementById("clearSelectionBtn");
  const copySummaryBtn = document.getElementById("copySummaryBtn");

  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      showToast(successMessage);
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-copy-label") || "Скопировано";
      copyText(text, label);
    });
  });

  // Scroll progress & header shadow
  function onScroll() {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
    if (scrollProgress) {
      scrollProgress.style.width = `${pct}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Subtle hero glow following cursor on desktop
  if (hero && heroGlow && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.left = `${x}%`;
      heroGlow.style.top = `${y}%`;
    });
  }

  // Mobile drawer
  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
  }

  // Reveal animations
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Interactive grooming complex selector
  const formatRub = (value) => `${value.toLocaleString("ru-RU")} ₽`;

  function getSelectedServices() {
    return serviceCards
      .filter((card) => card.classList.contains("is-selected"))
      .map((card) => ({
        name: card.dataset.name || "",
        price: Number(card.dataset.price || 0),
        isFrom: card.dataset.from === "true",
      }));
  }

  function renderSummary() {
    const selected = getSelectedServices();

    serviceCards.forEach((card) => {
      const isSelected = card.classList.contains("is-selected");
      card.setAttribute("aria-pressed", String(isSelected));
      const action = card.querySelector(".service-card__action");
      if (action) {
        action.textContent = isSelected ? "Выбрано" : "Выбрать";
      }
    });

    if (!selectedList || !selectedTotal) return;

    if (selected.length === 0) {
      selectedList.innerHTML = `<p class="summary-empty">Выберите один или несколько комплексов слева.</p>`;
      selectedTotal.textContent = "0 ₽";
      if (copySummaryBtn) copySummaryBtn.disabled = true;
      return;
    }

    if (copySummaryBtn) copySummaryBtn.disabled = false;

    const total = selected.reduce((sum, item) => sum + item.price, 0);
    const hasFrom = selected.some((item) => item.isFrom);

    selectedList.innerHTML = selected
      .map(
        (item) =>
          `<div class="summary-item"><span>${item.name}</span><strong class="tabular">${item.isFrom ? "от " : ""}${formatRub(item.price)}</strong></div>`
      )
      .join("");

    selectedTotal.textContent = `${hasFrom ? "от " : ""}${formatRub(total)}`;
  }

  serviceCards.forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("is-selected");
      renderSummary();
    });
  });

  if (clearSelectionBtn) {
    clearSelectionBtn.addEventListener("click", () => {
      serviceCards.forEach((card) => card.classList.remove("is-selected"));
      renderSummary();
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener("click", () => {
      const selected = getSelectedServices();
      if (selected.length === 0) return;
      const total = selected.reduce((sum, item) => sum + item.price, 0);
      const hasFrom = selected.some((item) => item.isFrom);
      const lines = selected.map(
        (item) => `• ${item.name} — ${item.isFrom ? "от " : ""}${formatRub(item.price)}`
      );
      const message = `Wooly (Екатеринбург, Нагорная, 12)\nВыбранные комплексы:\n${lines.join("\n")}\nОриентировочно: ${hasFrom ? "от " : ""}${formatRub(total)}`;
      copyText(message, "Список комплексов скопирован");
    });
  }

  renderSummary();
})();
