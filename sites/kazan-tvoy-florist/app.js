(function () {
  "use strict";

  var BUSINESS_PHONE = "+7 939 300-47-30";
  var BUSINESS_ADDRESS = "Проспект Победы, 100, 1 этаж, Азино-2 м-н, Советский район, Казань, 420140";
  var WHATSAPP_BASE = "https://wa.me/79393004730";

  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 2800);
  }

  function copyText(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(successMessage);
        },
        function () {
          fallbackCopy(text, successMessage);
        }
      );
      return;
    }
    fallbackCopy(text, successMessage);
  }

  function fallbackCopy(text, successMessage) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast(successMessage);
    } catch (err) {
      showToast("Не удалось скопировать. Выделите текст вручную.");
    }
    document.body.removeChild(area);
  }

  /* Scroll progress bar */
  var progressBar = document.getElementById("scroll-progress");
  function updateProgress() {
    if (!progressBar) return;
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* Staggered scroll reveal with immediate fallback */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  revealEls.forEach(function (el, idx) {
    var delay = (idx % 4) * 55;
    el.style.setProperty("--reveal-delay", delay + "ms");
  });

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
    window.setTimeout(function () {
      revealEls.forEach(function (el) {
        if (!el.classList.contains("is-visible")) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 60) {
            el.classList.add("is-visible");
          }
        }
      });
    }, 500);
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Subtle cursor glow inside hero on desktop */
  var hero = document.getElementById("hero");
  var heroGlow = document.getElementById("hero-glow");
  if (hero && heroGlow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("mousemove", function (event) {
      var rect = hero.getBoundingClientRect();
      heroGlow.style.left = event.clientX - rect.left + "px";
      heroGlow.style.top = event.clientY - rect.top + "px";
    });
  }

  /* Active navigation highlighting */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[data-nav]"));
  var sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute("data-nav"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* Catalog filter */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var bouquetCards = Array.prototype.slice.call(document.querySelectorAll(".bouquet-card"));

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (other) {
        var active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", active ? "true" : "false");
      });

      bouquetCards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        var visible = filter === "all" || tags.indexOf(filter) !== -1;
        card.hidden = !visible;
      });
    });
  });

  /* Order selection composer */
  var selected = [];
  var orderListEl = document.getElementById("order-list");
  var orderEmptyEl = document.getElementById("order-empty");
  var orderSummaryEl = document.getElementById("order-summary");
  var orderTotalEl = document.getElementById("order-total");
  var clearBtn = document.getElementById("clear-order");
  var headerCountEl = document.getElementById("header-order-count");
  var waOrderLink = document.getElementById("wa-order-link");

  function formatRub(value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
  }

  function buildOrderMessage() {
    if (!selected.length) {
      return "Здравствуйте! Хочу уточнить наличие и заказать букет в магазине «Твой флорист» (Казань).";
    }
    var lines = ["Здравствуйте! Интересуют букеты из «Твой флорист»:"];
    var total = 0;
    selected.forEach(function (item, index) {
      total += item.price;
      lines.push(index + 1 + ". " + item.name + " — " + formatRub(item.price));
    });
    lines.push("Ориентировочная сумма: " + formatRub(total));
    lines.push("Подскажите, пожалуйста, наличие и ближайшее время доставки.");
    return lines.join("\n");
  }

  function renderOrder() {
    if (headerCountEl) {
      headerCountEl.textContent = String(selected.length);
    }

    var addButtons = Array.prototype.slice.call(document.querySelectorAll(".js-add-item"));
    addButtons.forEach(function (btn) {
      var id = btn.getAttribute("data-id");
      var exists = selected.some(function (item) {
        return item.id === id;
      });
      btn.classList.toggle("is-selected", exists);
      var label = btn.querySelector(".js-btn-label");
      if (label) {
        label.textContent = exists ? "Добавлено" : "В подборку";
      }
    });

    if (orderListEl) {
      orderListEl.innerHTML = "";
      selected.forEach(function (item) {
        var li = document.createElement("li");
        li.className = "order-item";

        var nameSpan = document.createElement("span");
        nameSpan.className = "order-item__name";
        nameSpan.textContent = item.name.split(" | ")[0];

        var rightDiv = document.createElement("div");
        rightDiv.className = "order-item__right";

        var priceSpan = document.createElement("span");
        priceSpan.className = "order-item__price tabular";
        priceSpan.textContent = formatRub(item.price);

        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "order-remove";
        removeBtn.setAttribute("aria-label", "Убрать " + nameSpan.textContent);
        removeBtn.innerHTML =
          '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" aria-hidden="true">' +
          '<path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
          "</svg>";
        removeBtn.addEventListener("click", function () {
          selected = selected.filter(function (entry) {
            return entry.id !== item.id;
          });
          renderOrder();
        });

        rightDiv.appendChild(priceSpan);
        rightDiv.appendChild(removeBtn);
        li.appendChild(nameSpan);
        li.appendChild(rightDiv);
        orderListEl.appendChild(li);
      });
    }

    var hasItems = selected.length > 0;
    if (orderEmptyEl) orderEmptyEl.hidden = hasItems;
    if (orderListEl) orderListEl.hidden = !hasItems;
    if (orderSummaryEl) orderSummaryEl.hidden = !hasItems;
    if (clearBtn) clearBtn.hidden = !hasItems;

    var total = selected.reduce(function (sum, item) {
      return sum + item.price;
    }, 0);
    if (orderTotalEl) {
      orderTotalEl.textContent = formatRub(total);
    }

    if (waOrderLink) {
      var msg = buildOrderMessage();
      waOrderLink.href = WHATSAPP_BASE + "?text=" + encodeURIComponent(msg);
    }
  }

  Array.prototype.slice.call(document.querySelectorAll(".js-add-item")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-id");
      var existing = selected.some(function (item) {
        return item.id === id;
      });
      if (existing) {
        selected = selected.filter(function (item) {
          return item.id !== id;
        });
        showToast("Позиция убрана из подборки");
      } else {
        selected.push({
          id: id,
          name: btn.getAttribute("data-name") || "",
          price: Number(btn.getAttribute("data-price")) || 0
        });
        showToast("Добавлено в подборку");
      }
      renderOrder();
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      selected = [];
      renderOrder();
      showToast("Подборка очищена");
    });
  }

  var copyOrderBtn = document.getElementById("copy-order-btn");
  if (copyOrderBtn) {
    copyOrderBtn.addEventListener("click", function () {
      copyText(buildOrderMessage(), "Текст заказа скопирован");
    });
  }

  var scrollOrderBtn = document.getElementById("scroll-to-order");
  if (scrollOrderBtn) {
    scrollOrderBtn.addEventListener("click", function () {
      var target = document.getElementById("order-sheet");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  var copyAddressBtn = document.getElementById("copy-address-btn");
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", function () {
      copyText(BUSINESS_ADDRESS, "Адрес скопирован");
    });
  }

  var copyPhoneBtn = document.getElementById("copy-phone-btn");
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", function () {
      copyText(BUSINESS_PHONE, "Телефон скопирован");
    });
  }

  renderOrder();
})();
