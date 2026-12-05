var FILTER_ANIM_MS = 300;
var navAnchors = document.querySelectorAll("nav a");
var navbar = document.querySelector("nav");
var navbarHeight = navbar.clientHeight;
var htmlEl = document.querySelector("html");
var currentSectionId = "";
var sectionMap = buildSectionMap();
var darkModeBtn = document.getElementById("theme-toggle-button");
var isScrollQueued = false;
var menuList = document.getElementById("navLinks");
var menuBtn = document.getElementById("navToggler");
var yearEl = document.getElementById("copyRightDate");
if (yearEl) yearEl.innerText = new Date().getFullYear();

function buildSectionMap() {
  var sections = document.querySelectorAll("section");
  var map = [];
  for (var i = 0; i < sections.length; i++) {
    for (var j = 0; j < navAnchors.length; j++) {
      if (navAnchors[j].getAttribute("href") === "#" + sections[i].id) {
        map.push({
          element: sections[i],
          id: sections[i].id,
          link: navAnchors[j],
        });
        break;
      }
    }
  }
  return map;
}

function resetNavHighlight() {
  navAnchors.forEach(function (link) {
    link.classList.remove("active");
  });
}

function highlightCurrentLink() {
  for (var i = 0; i < sectionMap.length; i++) {
    var rect = sectionMap[i].element.getBoundingClientRect();

    if (rect.top <= navbarHeight && rect.bottom >= navbarHeight) {
      if (currentSectionId === sectionMap[i].id) return;
      currentSectionId = sectionMap[i].id;

      resetNavHighlight();
      sectionMap[i].link.classList.add("active");
      return;
    }
  }

  currentSectionId = "";
  resetNavHighlight();
}

function onScroll() {
  if (isScrollQueued) return;

  isScrollQueued = true;
  requestAnimationFrame(function () {
    highlightCurrentLink();

    isScrollQueued = false;
  });
}

function toggleMenu() {
  closeSettingsPanel();
  if (!menuList) return;
  if (menuList.classList.contains("show-nav-links")) hideMenu();
  else menuList.classList.add("show-nav-links");
}

function toggleDarkMode() {
  if (htmlEl.classList.contains("dark")) {
    htmlEl.classList.remove("dark");
    localStorage.setItem("SideTheme", "light");
  } else {
    htmlEl.classList.add("dark");
    localStorage.setItem("SideTheme", "dark");
  }
  darkModeBtn.setAttribute(
    "aria-pressed",
    htmlEl.classList.contains("dark") ? "true" : "false",
  );
}

function initDarkMode() {
  if (!localStorage.getItem("SideTheme"))
    localStorage.setItem("SideTheme", "dark");
  if (localStorage.getItem("SideTheme") === "light") {
    htmlEl.classList.remove("dark");
  } else {
    htmlEl.classList.add("dark");
  }
  darkModeBtn.setAttribute(
    "aria-pressed",
    htmlEl.classList.contains("dark") ? "true" : "false",
  );
}

function hideMenu() {
  if (menuList) menuList.classList.remove("show-nav-links");
}

if (menuList) {
  menuList.addEventListener("click", function (e) {
    if (e.target.getAttribute("role") !== "menuitem") return;
    hideMenu();
  });
}

initDarkMode();

darkModeBtn.addEventListener("click", toggleDarkMode);

window.addEventListener("load", highlightCurrentLink);

window.addEventListener("scroll", onScroll);

if (menuBtn) menuBtn.addEventListener("click", toggleMenu);

var topBtn = document.getElementById("scroll-to-top");

var topObserver = new IntersectionObserver(function (e) {
  toggleTopBtn(e);
}, getTopObserverOptions());

topObserver.observe(sectionMap[0].element);

function getTopObserverOptions() {
  return { rootMargin: "-" + navbarHeight + "px 0px 0px 0px" };
}

function toggleTopBtn(e) {
  if (e[0].isIntersecting) {
    topBtn.classList.add("opacity-0", "invisible");
  } else {
    topBtn.classList.remove("opacity-0", "invisible");
  }
}

function goToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

topBtn.addEventListener("click", goToTop);

var filtersBar = document.getElementById("portfolio-filters");

var filterButtons = document.querySelectorAll(".portfolio-filter");

var projectCards = document.querySelectorAll(".portfolio-item");

var filterOnClasses = [
  "active",
  "bg-linear-to-r",
  "from-primary",
  "to-secondary",
  "text-white",
  "shadow-lg",
  "shadow-primary/50",
  "hover:shadow-primary/50",
];

var filterOffClasses = [
  "bg-white",
  "dark:bg-slate-800",
  "text-slate-600",
  "dark:text-slate-300",
  "border",
  "border-slate-300",
  "dark:border-slate-700",
  "dark:hover:bg-slate-700",
];

function cancelCardTimers(card) {
  clearTimeout(card.hide);
  clearTimeout(card.show);
}

function markFilterOn(btn) {
  btn.classList.add(...filterOnClasses);
  btn.classList.remove(...filterOffClasses);
  btn.setAttribute("aria-pressed", "true");
}

function markFilterOff(btn) {
  btn.classList.remove(...filterOnClasses);
  btn.classList.add(...filterOffClasses);
  btn.setAttribute("aria-pressed", "false");
}

function resetFilterButtons() {
  filterButtons.forEach(function (btn) {
    markFilterOff(btn);
  });
}

function revealCard(card) {
  card.classList.remove("myhidden");
  cancelCardTimers(card);
  card.show = setTimeout(function () {
    card.classList.remove("myd-none");
  }, FILTER_ANIM_MS);
}

function concealCard(card) {
  card.classList.add("myhidden");
  cancelCardTimers(card);
  card.hide = setTimeout(function () {
    card.classList.add("myd-none");
  }, FILTER_ANIM_MS);
}

function applyFilter(e) {
  if (
    e.target.classList.contains("portfolio-filter") &&
    e.target.getAttribute("aria-pressed") !== "true"
  ) {
    var btn = e.target;
    resetFilterButtons();
    markFilterOn(btn);
    if (btn.getAttribute("data-filter") !== "all") {
      projectCards.forEach(function (card) {
        if (
          card.getAttribute("data-category") !== btn.getAttribute("data-filter")
        ) {
          concealCard(card);
        } else {
          revealCard(card);
        }
      });
    } else {
      projectCards.forEach(function (card) {
        cancelCardTimers(card);
        card.classList.remove("myd-none");
        card.classList.add("mycollapsed");
        card.show = setTimeout(function () {
          card.classList.remove("mycollapsed");
          card.classList.remove("myhidden");
        }, FILTER_ANIM_MS);
      });
    }
  }
}

filtersBar.addEventListener("click", function (e) {
  applyFilter(e);
});

var slider = document.getElementById("testimonials-carousel");
var slides = document.querySelectorAll(".testimonial-card");

var dotsWrap = document.getElementById("carouselIndicators");
var dots = document.querySelectorAll(".carousel-indicator");

var nextSlideBtn = document.getElementById("next-testimonial");
var prevSlideBtn = document.getElementById("prev-testimonial");

var offsetX = 0;

var lastDotIndex = dots.length - 1;

var slideWidth;

var slideIndex = 0;

var lastSlideIndex = slides.length - getVisibleSlides();

function measureSlide() {
  slideWidth = slides[0].offsetWidth;
}

function getVisibleSlides() {
  if (window.innerWidth >= 1024) return 3;
  else if (window.innerWidth >= 768) return 2;
  else return 1;
}

function onSliderResize() {
  lastSlideIndex = slides.length - getVisibleSlides();
  measureSlide();
  if (slideIndex > lastSlideIndex) slideIndex = lastSlideIndex;
  offsetX = slideIndex * slideWidth;
  shiftSlider(offsetX);
}

function refreshDots() {
  dots.forEach(function (dot) {
    dot.classList.remove("active", "bg-accent", "scale-125");
    dot.classList.add("bg-slate-400", "dark:bg-slate-600");
    dot.setAttribute("aria-selected", "false");
  });
  if (slideIndex > lastDotIndex || slideIndex < 0) return;
  dots[slideIndex].classList.add("active", "bg-accent", "scale-125");
  dots[slideIndex].classList.remove("bg-slate-400", "dark:bg-slate-600");
  dots[slideIndex].setAttribute("aria-selected", "true");
}

function shiftSlider(offset) {
  slider.style.transform = `translateX(${offset}px)`;
  refreshDots();
}

function goNext() {
  measureSlide();

  slideIndex++;

  if (slideIndex > lastSlideIndex) {
    slideIndex = 0;
  }
  offsetX = slideIndex * slideWidth;

  shiftSlider(offsetX);
}

function goPrev() {
  measureSlide();

  slideIndex--;

  if (slideIndex < 0) {
    slideIndex = lastSlideIndex;
  }
  offsetX = slideIndex * slideWidth;
  shiftSlider(offsetX);
}

function onDotClick(e) {
  if (!e.target.classList.contains("carousel-indicator")) return;
  else if (slideIndex === +e.target.getAttribute("data-index")) return;
  measureSlide();
  slideIndex = +e.target.getAttribute("data-index");
  if (slideIndex > lastSlideIndex) slideIndex = lastSlideIndex;
  offsetX = slideIndex * slideWidth;
  shiftSlider(offsetX);
}

window.addEventListener("resize", onSliderResize);

nextSlideBtn.addEventListener("click", goNext);

prevSlideBtn.addEventListener("click", goPrev);

dotsWrap.addEventListener("click", function (e) {
  onDotClick(e);
});

var EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

var formEl = document.querySelector("form");

var fields = {
  fullName: document.getElementById("full-name"),
  email: document.getElementById("email"),
  projectDetails: document.getElementById("project-details"),
  errormsgs: document.querySelectorAll(".error-msg"),
  msg: {
    fullName: document.getElementById("fullNameErrorMsg"),
    email: document.getElementById("emailErrorMsg"),
    projectDetails: document.getElementById("projectDetailsErrorMsg"),
  },
  inputs: document.querySelectorAll("form input"),
  textarea: document.querySelector("form textarea"),
  selectWrappers: document.querySelectorAll("form .custom-select-wrapper"),
  sendBtn: document.getElementById("sendBtn"),
};

var openDropdown, arrowIcon;

var dropdownDefaults = [];
fields.selectWrappers.forEach(function (wrapper) {
  var textEl = wrapper.children[0].children[0];
  dropdownDefaults.push({
    defaultValue: textEl.innerText,
    element: textEl,
  });
});

function closeDropdown() {
  openDropdown?.classList.add("hidden");
  if (arrowIcon) {
    arrowIcon.style.transform = "rotate(0deg)";
  }
}

function onDropdownClick(e, selectWrapper) {
  e.stopPropagation();
  if (e.target.closest(".custom-select")) {
    var select = e.target.closest(".custom-select");
    for (var i = 0; i < select.children.length; i++) {
      if (select.children[i].classList.contains("fa-chevron-down")) {
        arrowIcon = select.children[i];
        break;
      }
    }
    if (selectWrapper.children[1].classList.contains("custom-options")) {
      if (selectWrapper.children[1].classList.contains("hidden")) {
        closeDropdown();
        openDropdown = selectWrapper.children[1];
        selectWrapper.children[1].classList.remove("hidden");
        arrowIcon.style.transform = "rotate(180deg)";
      } else {
        selectWrapper.children[1].classList.add("hidden");
        arrowIcon.style.transform = "rotate(0deg)";
      }
    } else {
      for (var i = 0; i < selectWrapper.children.length; i++) {
        if (selectWrapper.children[i].classList.contains("custom-options")) {
          if (selectWrapper.children[i].classList.contains("hidden")) {
            openDropdown = selectWrapper.children[i];
            selectWrapper.children[i].classList.remove("hidden");
            arrowIcon.style.transform = "rotate(180deg)";
          } else {
            selectWrapper.children[i].classList.add("hidden");
            arrowIcon.style.transform = "rotate(0deg)";
          }
        }
      }
    }
  } else if (e.target.classList.contains("custom-option")) {
    selectWrapper.children[0].children[0].innerText = e.target.innerText;
    closeDropdown();
  }
}

function showSuccessPopup() {
  var popup = document.createElement("div");
  popup.className =
    "fixed inset-0 flex items-center justify-center z-50 bg-slate-950/80 backdrop-blur-sm";
  popup.innerHTML = `
      <div class="bg-slate-800 rounded-2xl p-8 max-w-md mx-4 text-center border border-slate-700 shadow-2xl transform animate-fade-in">
        <div class="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <i class="fa-solid fa-check text-4xl text-white"></i>
        </div>
        <h3 class="text-2xl font-bold mb-3 text-white">تم إرسال رسالتك بنجاح!</h3>
        <p class="text-slate-400 mb-6">شكراً لتواصلك. سأرد عليك في أقرب وقت ممكن.</p>
        <button class="success-popup-close bg-gradient-to-r from-primary to-secondary px-8 py-3 rounded-xl font-bold text-white hover:shadow-lg transition-all duration-300">
          حسناً
        </button>
      </div>
    `;
  document.body.appendChild(popup);
  popup
    .querySelector(".success-popup-close")
    .addEventListener("click", function () {
      hideAllErrors();
      popup.remove();
    });
  setTimeout(() => {
    popup.remove();
  }, 3000);
}

function hideAllErrors() {
  fields.errormsgs.forEach(function (ele) {
    if (!ele.classList.contains("myd-none")) {
      ele.classList.add("myd-none");
    }
  });
}

function resetForm() {
  hideAllErrors();
  fields.inputs.forEach(function (ele) {
    ele.value = "";
  });

  dropdownDefaults.forEach(function (obj) {
    obj.element.innerText = obj.defaultValue;
  });

  fields.textarea.value = "";
}

function checkName() {
  if (fields.fullName.value.trim() === "") {
    fields.msg.fullName.classList.remove("myd-none");
    fields.msg.fullName.innerText = "يرجى إدخال الاسم الكامل";
    return false;
  } else {
    fields.msg.fullName.classList.add("myd-none");
    return true;
  }
}

function checkEmail() {
  if (fields.email.value.trim() === "") {
    fields.msg.email.classList.remove("myd-none");
    fields.msg.email.innerText = "يرجى إدخال البريد الإلكتروني";
    return false;
  } else if (!EMAIL_PATTERN.test(fields.email.value.trim())) {
    fields.msg.email.classList.remove("myd-none");
    fields.msg.email.innerText = "يرجى إدخال بريد الكتروني صالح";
    return false;
  } else {
    fields.msg.email.classList.add("myd-none");
    return true;
  }
}

function checkDetails() {
  if (fields.projectDetails.value.trim() === "") {
    fields.msg.projectDetails.innerText = "يرجى إدخال تفاصيل المشروع";
    fields.msg.projectDetails.classList.remove("myd-none");
    return false;
  } else if (fields.projectDetails.value.trim().length < 10) {
    fields.msg.projectDetails.innerText = "يرجى إدخال المزيد من التفاصيل";
    fields.msg.projectDetails.classList.remove("myd-none");
    return false;
  } else {
    fields.msg.projectDetails.classList.add("myd-none");
    return true;
  }
}

function submitForm() {
  var nameOk = checkName();
  var emailOk = checkEmail();
  var detailsOk = checkDetails();
  if (nameOk && emailOk && detailsOk) {
    resetForm();
    showSuccessPopup();
  }
}

fields.sendBtn.addEventListener("click", submitForm);
fields.selectWrappers.forEach(function (selectWrapper) {
  selectWrapper.addEventListener("click", function (e) {
    onDropdownClick(e, selectWrapper);
  });
});
document.addEventListener("click", closeDropdown);
formEl.addEventListener("submit", function (e) {
  e.preventDefault();
});
fields.fullName.addEventListener("blur", checkName);
fields.email.addEventListener("blur", checkEmail);
fields.projectDetails.addEventListener("blur", checkDetails);

var THEME_STORAGE_KEY = "theme";
var FONT_STORAGE_KEY = "font";

var rootEl = document.querySelector(":root");

var bodyEl = document.querySelector("body");

var settingsBtn = document.getElementById("settings-toggle");
var settingsCloseBtn = document.getElementById("close-settings");
var settingsPanel = document.getElementById("settings-sidebar");

var fontOnClasses = [
  "active",
  "border-primary",
  "bg-slate-50",
  "dark:bg-slate-800",
];

var fontOffClasses = ["border-slate-200", "dark:border-slate-700"];

var swatchOnClasses = [
  "ring-2",
  "ring-primary",
  "ring-offset-2",
  "ring-offset-white",
  "dark:ring-offset-slate-900",
];

var colorSwatches = [
  `<button class="theme-btn w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 hover:border-primary shadow-sm ring-2 ring-primary ring-offset-2 ring-offset-white dark:ring-offset-slate-900" title="Purple Blue" data-primary="#6366f1" data-secondary="#8b5cf6" style="background: linear-gradient(135deg, rgb(99, 102, 241), rgb(139, 92, 246));"></button>`,
  `<button class="theme-btn w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 hover:border-primary shadow-sm" title="Pink Orange" data-primary="#ec4899" data-secondary="#f97316" style="background: linear-gradient(135deg, rgb(236, 72, 153), rgb(249, 115, 22));"></button>`,
  `<button class="theme-btn w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 hover:border-primary shadow-sm" title="Green Emerald" data-primary="#10b981" data-secondary="#059669" style="background: linear-gradient(135deg, rgb(16, 185, 129), rgb(5, 150, 105));"></button>`,
  `<button class="theme-btn w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 hover:border-primary shadow-sm" title="Blue Cyan" data-primary="#3b82f6" data-secondary="#06b6d4" style="background: linear-gradient(135deg, rgb(59, 130, 246), rgb(6, 182, 212));"></button>`,
  `<button class="theme-btn w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 hover:border-primary shadow-sm" title="Red Rose" data-primary="#ef4444" data-secondary="#f43f5e" style="background: linear-gradient(135deg, rgb(239, 68, 68), rgb(244, 63, 94));"></button>`,
  `<button class="theme-btn w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 hover:border-primary shadow-sm" title="Amber Orange" data-primary="#f59e0b" data-secondary="#ea580c" style="background: linear-gradient(135deg, rgb(245, 158, 11), rgb(234, 88, 12));"></button>`,
];

var fontList = document.getElementById("fontOptions");

var fontOptions = document.querySelectorAll(".font-option");

var settingsResetBtn = document.getElementById("reset-settings");

var swatchGrid = document.getElementById("theme-colors-grid");

var fallbackTheme = {
  title: "Purple Blue",
  primary: "#6366f1",
  secondary: "#8b5cf6",
};

var fallbackFont = "tajawal";

var swatchBtns;

function openSettings() {
  if (settingsPanel.classList.contains("translate-x-full")) {
    var panelWidth = settingsPanel.clientWidth;
    settingsBtn.style = `transform: translate(-${panelWidth}px,-50%)`;
    settingsPanel.classList.remove("translate-x-full");
    settingsPanel.setAttribute("aria-hidden", "false");
    settingsBtn.setAttribute("aria-expanded", "true");
  }
}

function closeSettingsPanel() {
  settingsBtn.style = `transform: translateY(-50%)`;
  settingsPanel.classList.add("translate-x-full");
  if (settingsPanel.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  settingsPanel.setAttribute("aria-hidden", "true");
  settingsBtn.setAttribute("aria-expanded", "false");
}

function onFontClick(e) {
  var fontBtn = e.target.closest(".font-option");

  if (!fontBtn) return;
  if (fontBtn.classList.contains("active")) return;

  resetFontOptions();

  fontBtn.classList.remove(...fontOffClasses);
  fontBtn.classList.add(...fontOnClasses);
  fontBtn.setAttribute("aria-checked", "true");
  saveAndApplyFont(fontBtn.getAttribute("data-font"));
}

function resetFontOptions() {
  fontOptions.forEach(function (ele) {
    ele.classList.remove(...fontOnClasses);
    ele.classList.add(...fontOffClasses);
    ele.setAttribute("aria-checked", "false");
  });
}

function setBodyFont(fontName) {
  var arr = bodyEl.className.split(" ");
  for (var i = 0; i < arr.length; i++) {
    if (arr[i].startsWith("font-")) {
      bodyEl.classList.replace(arr[i], `font-${fontName}`);
      break;
    }
  }
}

function selectFont(fontName) {
  for (var i = 0; i < fontOptions.length; i++) {
    if (fontOptions[i].getAttribute("data-font") === fontName) {
      fontOptions[i].classList.remove(...fontOffClasses);
      fontOptions[i].classList.add(...fontOnClasses);
      fontOptions[i].setAttribute("aria-checked", "true");
      setBodyFont(fontName);
      return;
    }
  }
}

function initFont() {
  var savedFont = localStorage.getItem(FONT_STORAGE_KEY);
  if (savedFont) {
    selectFont(savedFont);
  } else {
    selectFont(fallbackFont);
  }
}

function saveAndApplyFont(newFont) {
  if (localStorage.getItem(FONT_STORAGE_KEY) !== newFont) {
    localStorage.setItem(FONT_STORAGE_KEY, newFont);
  }
  setBodyFont(newFont);
}

function onSwatchClick(e) {
  var swatch = e.target.closest(".theme-btn");
  if (!swatch) return;
  if (swatch.classList.contains("ring-2")) return;
  resetSwatches();
  swatch.classList.add(...swatchOnClasses);
  var themeData = {
    title: swatch.getAttribute("title"),
    primary: swatch.getAttribute("data-primary"),
    secondary: swatch.getAttribute("data-secondary"),
  };
  saveTheme(themeData);
  setThemeColors(themeData);
}

function resetSwatches() {
  swatchBtns.forEach(function (ele) {
    ele.classList.remove(...swatchOnClasses);
  });
}

function selectTheme(theme) {
  resetSwatches();
  for (var i = 0; i < swatchBtns.length; i++) {
    if (swatchBtns[i].getAttribute("title") === theme.title) {
      swatchBtns[i].classList.add(...swatchOnClasses);
      saveTheme(theme);
      setThemeColors(theme);
      return;
    }
  }
}

function initTheme() {
  var savedTheme = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY));
  if (savedTheme) {
    selectTheme(savedTheme);
  } else {
    selectTheme(fallbackTheme);
  }
}

function saveTheme({ title, primary, secondary }) {
  var storedTheme = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY));
  if (storedTheme?.title !== title && title !== fallbackTheme.title) {
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({
        title: title,
        primary: primary,
        secondary: secondary,
      }),
    );
  }
}

function setThemeColors({ primary, secondary }) {
  rootEl.style.setProperty("--color-primary", primary);
  rootEl.style.setProperty("--color-secondary", secondary);
}

function resetSettings() {
  localStorage.removeItem(THEME_STORAGE_KEY);
  localStorage.removeItem(FONT_STORAGE_KEY);
  resetFontOptions();
  initFont();
  resetSwatches();
  initTheme();
}

function initSettings() {
  swatchGrid.innerHTML = colorSwatches.join("");
  swatchBtns = document.querySelectorAll(".theme-btn");
  initFont();
  initTheme();
}

settingsBtn.addEventListener("click", openSettings);

settingsCloseBtn.addEventListener("click", closeSettingsPanel);

fontList.addEventListener("click", function (e) {
  onFontClick(e);
});

swatchGrid.addEventListener("click", function (e) {
  onSwatchClick(e);
});

settingsResetBtn.addEventListener("click", resetSettings);

window.addEventListener("DOMContentLoaded", initSettings);

document.addEventListener("click", function (e) {
  if (e.target.closest("#settings-toggle")) return;
  if (e.target.closest("#settings-sidebar")) return;
  closeSettingsPanel();
});