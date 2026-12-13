/* =========================================================
   Bella La Vita — interactions
   ========================================================= */

(function () {
  "use strict";

  /* ---------- header / nav ---------- */
  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- theme toggle ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const root = document.documentElement;

  function syncThemeUI(theme) {
    const dark = theme === "dark";
    if (themeMeta) themeMeta.content = dark ? "#12100f" : "#f7f1e7";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
    }
  }

  syncThemeUI(root.dataset.theme || "light");

  function setTheme(theme) {
    root.dataset.theme = theme;
    syncThemeUI(theme);
    try {
      localStorage.setItem("blv-theme", theme);
    } catch (e) { /* приватный режим — просто не сохраняем */ }
  }

  let themeTransitionBusy = false;
  let desiredTheme = root.dataset.theme || "light";

  function applyTheme(theme) {
    root.dataset.theme = theme;
    syncThemeUI(theme);
    try {
      localStorage.setItem("blv-theme", theme);
    } catch (e) { /* приватный режим — просто не сохраняем */ }
  }

  function switchTheme() {
    desiredTheme = root.dataset.theme === "dark" ? "light" : "dark";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion && !themeTransitionBusy && typeof document.startViewTransition === "function" && themeToggle) {
      themeTransitionBusy = true;
      const rect = themeToggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      // запас 1.3, чтобы круг точно перекрыл все углы экрана,
      // включая полосы прокрутки и округления
      const radius = Math.ceil(
        Math.hypot(window.innerWidth, window.innerHeight) * 1.3
      );

      const transition = document.startViewTransition(() => applyTheme(desiredTheme));
      transition.finished.finally(() => {
        themeTransitionBusy = false;
        // если за время анимации тему успели переключить ещё раз
        if (root.dataset.theme !== desiredTheme) applyTheme(desiredTheme);
      });
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 600,
              easing: "cubic-bezier(.42, 0, 1, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
      return;
    }

    root.classList.add("theme-anim");
    applyTheme(desiredTheme);
    window.setTimeout(() => root.classList.remove("theme-anim"), 500);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", switchTheme);
  }

  /* ---------- reveal on scroll ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- booking data ---------- */
  const SERVICES = [
    { group: "Волосы", name: "Женская стрижка", minutes: 60 },
    { group: "Волосы", name: "Окрашивание в один тон", minutes: 180 },
    { group: "Волосы", name: "Укладка, вечерняя причёска", minutes: 45 },
    { group: "Волосы", name: "Кератиновое выпрямление", minutes: 240 },
    { group: "Маникюр и педикюр", name: "Маникюр с покрытием", minutes: 90 },
    { group: "Маникюр и педикюр", name: "Педикюр", minutes: 90 },
    { group: "Маникюр и педикюр", name: "Наращивание ногтей", minutes: 150 },
    { group: "Косметология", name: "Механическая чистка лица", minutes: 90 },
    { group: "Косметология", name: "Пилинг", minutes: 60 },
    { group: "Косметология", name: "Лазерная эпиляция", minutes: 45 },
    { group: "Ресницы и брови", name: "Наращивание ресниц", minutes: 120 },
    { group: "Ресницы и брови", name: "Ламинирование ресниц", minutes: 90 },
    { group: "Ресницы и брови", name: "Визаж", minutes: 90 },
    { group: "СПА и тело", name: "SPA-программа для тела", minutes: 120 },
    { group: "СПА и тело", name: "Массаж", minutes: 60 },
    { group: "СПА и тело", name: "Шугаринг", minutes: 30 },
    { group: "Барбер", name: "Мужская стрижка", minutes: 45 },
    { group: "Барбер", name: "Стрижка бороды", minutes: 30 },
  ];

  const BRANCHES = {
    "al-farabi": { label: "Аль-Фараби 1Б, пав. 1", phone: "77014403916" },
    rozybakieva: { label: "Розыбакиева 289, блок 3", phone: "77074784488" },
  };

  const OPEN_MIN = 10 * 60;   // 10:00
  const CLOSE_MIN = 20 * 60;  // 20:00
  const STEP = 30;

  const state = { branch: "al-farabi", service: null, date: null, time: null };

  const serviceSelect = document.getElementById("serviceSelect");
  const branchSelect = document.getElementById("branchSelect");
  const dateStrip = document.getElementById("dateStrip");
  const slotsEl = document.getElementById("slots");
  const slotsHint = document.getElementById("slotsHint");
  const form = document.getElementById("bookingForm");
  const successEl = document.getElementById("formSuccess");

  /* build service options grouped */
  if (serviceSelect) {
    const groups = {};
    SERVICES.forEach((s) => {
      (groups[s.group] = groups[s.group] || []).push(s);
    });
    Object.keys(groups).forEach((group) => {
      const og = document.createElement("optgroup");
      og.label = group;
      groups[group].forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.name;
        opt.textContent = `${s.name} · ${s.minutes} мин`;
        og.appendChild(opt);
      });
      serviceSelect.appendChild(og);
    });
  }

  /* ---------- dates ---------- */
  const MONTHS_GEN = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
  ];
  const WEEKDAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function formatDate(d) {
    return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}, ${WEEKDAYS[d.getDay()]}`;
  }

  function renderDates() {
    if (!dateStrip) return;
    dateStrip.innerHTML = "";
    const today = new Date();
    const nowMin = today.getHours() * 60 + today.getMinutes();
    const startOffset = nowMin >= CLOSE_MIN - 90 ? 1 : 0;
    for (let i = 0; i < 14; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + startOffset + i);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "date-chip" + (i === 0 ? " is-active" : "");
      btn.dataset.date = dateKey(d);
      btn.setAttribute("aria-label", formatDate(d));
      btn.innerHTML = `<span class="dc-dow">${WEEKDAYS[d.getDay()]}</span><span class="dc-day">${d.getDate()}</span>`;
      if (i === 0) state.date = dateKey(d);
      btn.addEventListener("click", () => {
        dateStrip.querySelectorAll(".date-chip").forEach((c) => c.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.date = btn.dataset.date;
        state.time = null;
        renderSlots();
      });
      dateStrip.appendChild(btn);
    }
  }

  /* ---------- slots ---------- */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % 100;
  }

  function serviceByName(name) {
    return SERVICES.find((s) => s.name === name) || null;
  }

  function renderSlots() {
    if (!slotsEl) return;
    const svc = serviceByName(state.service);
    slotsEl.innerHTML = "";

    if (!svc || !state.date) {
      slotsEl.innerHTML = '<p class="slots-empty">Сначала выберите услугу и дату.</p>';
      if (slotsHint) slotsHint.textContent = "";
      return;
    }

    if (slotsHint) {
      const d = new Date(state.date + "T00:00:00");
      slotsHint.textContent = "· " + formatDate(d);
    }

    const lastStart = CLOSE_MIN - svc.minutes;
    const now = new Date();
    const isToday = dateKey(now) === state.date;
    const nowMin = now.getHours() * 60 + now.getMinutes();

    let anyFree = false;
    for (let m = OPEN_MIN; m <= lastStart; m += STEP) {
      const label = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      const busy = hash(state.date + label + svc.name) < 34;
      const past = isToday && m < nowMin + 60;
      const free = !busy && !past;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot";
      btn.textContent = label;
      btn.disabled = !free;
      if (!free) btn.title = busy ? "Занято" : "Время прошло";
      if (free) {
        anyFree = true;
        if (state.time === label) btn.classList.add("is-active");
        btn.addEventListener("click", () => {
          slotsEl.querySelectorAll(".slot").forEach((s) => s.classList.remove("is-active"));
          btn.classList.add("is-active");
          state.time = label;
          const err = document.getElementById("timeError");
          if (err) err.hidden = true;
        });
      }
      slotsEl.appendChild(btn);
    }

    if (!anyFree) {
      slotsEl.innerHTML = '<p class="slots-empty">На этот день свободных слотов нет. Выберите другую дату.</p>';
    }
  }

  /* ---------- form ---------- */
  if (branchSelect) {
    branchSelect.addEventListener("change", () => {
      state.branch = branchSelect.value;
      state.time = null;
      renderSlots();
    });
  }

  if (serviceSelect) {
    serviceSelect.addEventListener("change", () => {
      state.service = serviceSelect.value;
      state.time = null;
      serviceSelect.classList.remove("invalid");
      renderSlots();
    });
  }

  function setError(id, show, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = !show;
    if (message) el.textContent = message;
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (successEl) successEl.hidden = true;

      const nameInput = document.getElementById("nameInput");
      const phoneInput = document.getElementById("phoneInput");
      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const digits = phone.replace(/\D/g, "");

      let ok = true;

      if (!state.service) {
        serviceSelect.classList.add("invalid");
        ok = false;
      }
      if (!state.time) {
        setError("timeError", true, "Выберите время");
        ok = false;
      }
      if (name.length < 2) {
        setError("nameError", true);
        nameInput.classList.add("invalid");
        ok = false;
      } else {
        setError("nameError", false);
        nameInput.classList.remove("invalid");
      }
      if (digits.length < 10) {
        setError("phoneError", true);
        phoneInput.classList.add("invalid");
        ok = false;
      } else {
        setError("phoneError", false);
        phoneInput.classList.remove("invalid");
      }

      if (!ok) {
        form.querySelector(".invalid, #timeError:not([hidden])")?.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }

      const d = new Date(state.date + "T00:00:00");
      const branch = BRANCHES[state.branch] || BRANCHES["al-farabi"];
      const message = [
        "Здравствуйте! Хочу записаться в Bella La Vita.",
        "",
        `Филиал: ${branch.label}`,
        `Услуга: ${state.service}`,
        `Дата: ${formatDate(d)}`,
        `Время: ${state.time}`,
        `Имя: ${name}`,
        `Телефон: ${phone}`,
      ].join("\n");

      const url = `https://wa.me/${branch.phone}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener");

      if (successEl) {
        successEl.hidden = false;
        successEl.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    });
  }

  /* ---------- branch buttons -> pre-select branch ---------- */
  document.querySelectorAll("[data-branch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.branch;
      if (branchSelect && value) {
        branchSelect.value = value;
        state.branch = value;
        state.time = null;
      }
    });
  });

  renderDates();
  renderSlots();
})();
