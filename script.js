document.documentElement.classList.add("js");

const summitDate = new Date("2026-04-19T13:00:00+08:00");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const languageStorageKey = "forthtech-language";

const htmlEl = document.documentElement;
const titleEl = document.querySelector("title");
const metaDescriptionEl = document.querySelector('meta[name="description"]');
const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const revealItems = [...document.querySelectorAll("[data-reveal]")];
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = [...document.querySelectorAll("main section[id]")];
const parallaxItems = reduceMotion ? [] : [...document.querySelectorAll("[data-parallax]")];
const progressBar = document.querySelector("[data-scroll-progress]");
const languageButtons = [...document.querySelectorAll("[data-lang-button]")];
const languageNodes = [...document.querySelectorAll("[data-zh], [data-zh-html]")];

const countdownEls = {
  days: document.querySelector("[data-days]"),
  hours: document.querySelector("[data-hours]"),
  minutes: document.querySelector("[data-minutes]"),
  seconds: document.querySelector("[data-seconds]"),
};

languageNodes.forEach((node) => {
  if (node.dataset.zhHtml !== undefined) {
    node.dataset.enHtml = node.innerHTML.trim();
    return;
  }

  node.dataset.en = node.textContent.trim();
});

if (titleEl) {
  titleEl.dataset.en = titleEl.textContent.trim();
}

if (metaDescriptionEl) {
  metaDescriptionEl.dataset.enContent = metaDescriptionEl.getAttribute("content") || "";
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function updateCountdown() {
  const now = new Date();
  const diff = summitDate.getTime() - now.getTime();

  if (diff <= 0) {
    countdownEls.days.textContent = "00";
    countdownEls.hours.textContent = "00";
    countdownEls.minutes.textContent = "00";
    countdownEls.seconds.textContent = "00";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  countdownEls.days.textContent = pad(days);
  countdownEls.hours.textContent = pad(hours);
  countdownEls.minutes.textContent = pad(minutes);
  countdownEls.seconds.textContent = pad(seconds);
}

function updateHeaderState() {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
}

function updateProgress() {
  if (!progressBar) return;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progressBar.style.transform = `scaleX(${clamp(progress, 0, 1)})`;
}

function updateActiveSection() {
  if (!sections.length) return;

  let currentId = sections[0].id;
  const threshold = window.innerHeight * 0.35;

  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= threshold) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
  });
}

function updateParallax() {
  if (reduceMotion || !parallaxItems.length) return;

  const viewportHeight = window.innerHeight;

  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.bottom < -160 || rect.top > viewportHeight + 160) return;

    const depth = Number.parseFloat(item.dataset.depth || "0.1");
    const distanceFromCenter = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
    const shift = clamp(-distanceFromCenter * depth * 160, -72, 72);
    item.style.setProperty("--float-shift", `${shift.toFixed(2)}px`);
  });
}

function toggleMenu(forceOpen) {
  const isOpen = typeof forceOpen === "boolean" ? forceOpen : !header.classList.contains("is-open");
  header.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
}

function applyLanguage(lang) {
  const nextLang = lang === "zh" ? "zh" : "en";

  htmlEl.lang = nextLang === "zh" ? "zh-Hant" : "en";
  htmlEl.dataset.uiLang = nextLang;

  languageNodes.forEach((node) => {
    if (nextLang === "zh") {
      if (node.dataset.zhHtml !== undefined) {
        node.innerHTML = node.dataset.zhHtml;
      } else {
        node.textContent = node.dataset.zh;
      }
      return;
    }

    if (node.dataset.enHtml !== undefined) {
      node.innerHTML = node.dataset.enHtml;
    } else {
      node.textContent = node.dataset.en;
    }
  });

  if (titleEl) {
    titleEl.textContent = nextLang === "zh" ? titleEl.dataset.zh : titleEl.dataset.en;
  }

  if (metaDescriptionEl) {
    metaDescriptionEl.setAttribute(
      "content",
      nextLang === "zh" ? metaDescriptionEl.dataset.zhContent : metaDescriptionEl.dataset.enContent,
    );
  }

  languageButtons.forEach((button) => {
    const isActive = button.dataset.langButton === nextLang;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

if (navToggle && nav) {
  navToggle.addEventListener("click", () => toggleMenu());

  navLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMenu(false));
  });
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const lang = button.dataset.langButton === "zh" ? "zh" : "en";
    applyLanguage(lang);
    window.localStorage.setItem(languageStorageKey, lang);
  });
});

revealItems.forEach((item, index) => {
  item.style.setProperty("--reveal-delay", `${(index % 5) * 70}ms`);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  {
    threshold: 0.14,
    rootMargin: "0px 0px -6% 0px",
  },
);

revealItems.forEach((item) => revealObserver.observe(item));

let ticking = false;

function updateScrollEffects() {
  updateHeaderState();
  updateProgress();
  updateActiveSection();
  updateParallax();
  ticking = false;
}

function requestScrollUpdate() {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(updateScrollEffects);
}

const savedLanguage = window.localStorage.getItem(languageStorageKey);
applyLanguage(savedLanguage === "zh" ? "zh" : "en");
updateCountdown();
updateScrollEffects();
setInterval(updateCountdown, 1000);

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", () => {
  if (window.innerWidth > 1080) {
    toggleMenu(false);
  }
  requestScrollUpdate();
});
