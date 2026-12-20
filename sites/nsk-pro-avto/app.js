(() => {
  const reviews = [
    {
      topic: "Кузовной ремонт",
      text: "Владелец автомобиля остался полностью доволен кузовным ремонтом: работу выполнили оперативно, максимально качественно, машину восстановили в лучшем виде."
    },
    {
      topic: "Устранение вмятин",
      text: "Клиент обращался по поводу вмятины на двери багажника — мастера сделали всё аккуратно и быстро."
    },
    {
      topic: "Сложный ремонт и покраска",
      text: "После сильного замятия багажника и разбитого бампера всё восстановили чётко, выставили зазоры, точно попали в цвет, уложились в срок и порадовали адекватной ценой."
    }
  ];

  // Scroll progress bar
  const progressBar = document.getElementById("scrollProgress");
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Subtle hero cursor spotlight (desktop only)
  const hero = document.getElementById("hero");
  const spotlight = document.getElementById("heroSpotlight");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hero && spotlight && finePointer && !reducedMotion) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      spotlight.style.setProperty("--mx", `${x.toFixed(2)}%`);
      spotlight.style.setProperty("--my", `${y.toFixed(2)}%`);
    });
  }

  // Scroll reveal cascade
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -32px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // Reviews switcher
  const tabs = Array.from(document.querySelectorAll("[data-review-index]"));
  const stage = document.getElementById("reviewPanel");
  const topicEl = document.getElementById("reviewTopic");
  const textEl = document.getElementById("reviewText");
  const counterEl = document.getElementById("reviewCounter");
  const prevBtn = document.getElementById("prevReview");
  const nextBtn = document.getElementById("nextReview");

  let activeIndex = 0;
  let switchTimer = null;

  const setReview = (nextIndex) => {
    const total = reviews.length;
    const target = ((nextIndex % total) + total) % total;
    if (target === activeIndex && stage && !stage.classList.contains("is-switching")) {
      return;
    }
    activeIndex = target;

    tabs.forEach((tab, idx) => {
      const selected = idx === activeIndex;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });

    if (!stage || !topicEl || !textEl || !counterEl) return;

    if (switchTimer) window.clearTimeout(switchTimer);
    if (reducedMotion) {
      topicEl.textContent = reviews[activeIndex].topic;
      textEl.textContent = reviews[activeIndex].text;
      counterEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      return;
    }

    stage.classList.add("is-switching");
    switchTimer = window.setTimeout(() => {
      topicEl.textContent = reviews[activeIndex].topic;
      textEl.textContent = reviews[activeIndex].text;
      counterEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      stage.classList.remove("is-switching");
    }, 160);
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.getAttribute("data-review-index"));
      if (!Number.isNaN(idx)) setReview(idx);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => setReview(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => setReview(activeIndex + 1));
  }

  // Toast & copy to clipboard
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  const copyText = async (value) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-label") || "Скопировано";
      if (!value) return;
      try {
        await copyText(value);
        showToast(label);
      } catch {
        showToast("Не удалось скопировать");
      }
    });
  });
})();
