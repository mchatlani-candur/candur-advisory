const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;
const themeKey = "candur-theme";

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.dataset.theme = savedTheme;
  }
} catch {
  // The current page can still switch themes when storage is unavailable.
}

document.addEventListener("DOMContentLoaded", () => {
  const policyLanguage = document.querySelector(".policy-language");
  if (policyLanguage) {
    const languageButtons = policyLanguage.querySelectorAll("button");
    const policies = document.querySelectorAll(".policy-text");
    const homeLink = document.querySelector(".policy-home-label");

    function showPolicy(language) {
      root.lang = language;
      policyLanguage.setAttribute("aria-label", language === "fr" ? "Langue de la politique" : "Policy language");
      homeLink.textContent = language === "fr" ? "Accueil" : "Home";
      for (const policy of policies) {
        policy.hidden = policy.lang !== language;
        if (!policy.hidden) document.title = `${policy.querySelector("h1").textContent} | Candur Advisory`;
      }
      for (const button of languageButtons) {
        button.setAttribute("aria-pressed", String(button.lang === language));
      }
    }

    for (const button of languageButtons) {
      button.addEventListener("click", () => showPolicy(button.lang));
    }
    showPolicy("fr");
    policyLanguage.hidden = false;
    return;
  }

  const themeToggle = document.querySelector(".theme-toggle");
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : systemTheme.matches;
  const themeLabel = themeToggle.querySelector(".theme-label");
  const syncToggle = () => {
    const dark = isDark();
    themeLabel.textContent = dark ? "Light mode" : "Dark mode";
    themeToggle.dataset.currentTheme = dark ? "dark" : "light";
  };

  themeToggle.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try {
      localStorage.setItem(themeKey, root.dataset.theme);
    } catch {
      // The choice remains active on the current page.
    }
    syncToggle();
  });

  systemTheme.addEventListener("change", syncToggle);
  syncToggle();
  themeToggle.hidden = false;

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#main-navigation");
  const compactHeader = window.matchMedia("(max-width: 880px)");
  const closeMenu = (restoreFocus = false) => {
    if (restoreFocus && navigation.contains(document.activeElement)) menuToggle.focus();
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.hidden = compactHeader.matches;
  };
  const syncMenuLayout = () => {
    if (!compactHeader.matches && document.activeElement === menuToggle) {
      navigation.querySelector("a").focus();
    }
    menuToggle.hidden = !compactHeader.matches;
    closeMenu(true);
  };
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(expanded));
    navigation.hidden = !expanded;
  });
  navigation.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !compactHeader.matches) return;
    closeMenu();
    const destination = document.querySelector(link.hash);
    destination.setAttribute("tabindex", "-1");
    destination.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });
  compactHeader.addEventListener("change", syncMenuLayout);
  syncMenuLayout();

  const header = document.querySelector(".site-header");
  const menuSections = Array.from(document.querySelectorAll("nav a"), (link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  let activeLink;
  let scrollFrame;
  const syncMenu = () => {
    scrollFrame = null;
    const readingLine = header.offsetHeight + Math.min(innerHeight * .15, 105);
    const atBottom = Math.ceil(scrollY + innerHeight) >= root.scrollHeight;
    let current;
    for (const { link, section } of menuSections) {
      const { top } = section.getBoundingClientRect();
      if (top <= readingLine || (atBottom && top < innerHeight)) current = link;
    }
    if (current !== activeLink) {
      activeLink?.removeAttribute("aria-current");
      current?.setAttribute("aria-current", "location");
      activeLink = current;
    }
  };
  const scheduleMenuUpdate = () => {
    if (scrollFrame == null) scrollFrame = requestAnimationFrame(syncMenu);
  };
  const navLayout = new ResizeObserver(() => {
    root.style.setProperty("--header-height", `${header.offsetHeight}px`);
    scheduleMenuUpdate();
  });
  navLayout.observe(header);
  navLayout.observe(document.querySelector("main"));
  window.addEventListener("scroll", scheduleMenuUpdate, { passive: true });
  window.addEventListener("resize", scheduleMenuUpdate);
  window.addEventListener("pageshow", scheduleMenuUpdate);
  scheduleMenuUpdate();

  const closePreview = (preview) => {
    if (preview.hasAttribute("data-hover-preview")) {
      preview.open = false;
      preview.removeAttribute("data-hover-preview");
    }
  };

  for (const preview of document.querySelectorAll(".service-preview")) {
    const summary = preview.querySelector("summary");
    preview.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && !preview.open) {
        preview.setAttribute("data-hover-preview", "");
        preview.open = true;
      }
    });
    preview.addEventListener("pointerleave", () => closePreview(preview));
    summary.addEventListener("click", (event) => {
      if (preview.hasAttribute("data-hover-preview")) {
        preview.removeAttribute("data-hover-preview");
        if (event.detail > 0) event.preventDefault();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const preview of document.querySelectorAll("[data-hover-preview]")) {
      closePreview(preview);
    }
  });

  const experienceOpener = document.querySelector("#experience-opener");
  const experienceDialog = document.querySelector("#experience-details");
  const testimonials = document.querySelector("#testimonials-details");
  const canRoute = /^https?:$/.test(location.protocol);
  // Cloudflare Web Analytics uses path changes for single-page views.
  const openView = (view) => {
    if (!canRoute || history.state?.view === view) return;
    history.pushState({ view, expanded: testimonials.open }, "", view + ".html" + location.search);
  };
  const closeView = (view) => {
    if (history.state?.view === view) history.back();
  };

  testimonials.addEventListener("toggle", () => {
    if (testimonials.open) openView("testimonials");
    else closeView("testimonials");
  });
  if (experienceOpener && typeof experienceDialog?.showModal === "function") {
    experienceOpener.addEventListener("click", () => {
      experienceDialog.showModal();
      experienceDialog.scrollTop = 0;
      openView("experience");
    });
    experienceDialog.addEventListener("close", () => {
      if (experienceDialog.open) return;
      experienceOpener.focus({ preventScroll: true });
      closeView("experience");
    });
    experienceOpener.hidden = false;
  }

  if (!canRoute) return;
  window.addEventListener("popstate", () => {
    const view = history.state?.view;
    // A homepage anchor followed from the expanded testimonials is a normal section.
    if (!view && location.hash && location.pathname.endsWith("/testimonials.html")) {
      history.replaceState(null, "", "./" + location.search + location.hash);
    }
    if (view === "experience") {
      if (!experienceDialog.open) experienceDialog.showModal();
    } else if (experienceDialog.open) experienceDialog.close();
    testimonials.open = Boolean(history.state?.expanded);
  });

  // Reloading or sharing a view on GitHub Pages returns via a static entry page.
  if (location.hash === "#open-experience" || location.hash === "#open-testimonials") {
    const view = location.hash.slice(6);
    history.replaceState(null, "", location.pathname + location.search + "#" + view);
    document.getElementById(view).scrollIntoView({ behavior: "instant" });
    if (view === "experience") experienceOpener.click();
    else {
      testimonials.open = true;
      openView(view);
    }
  }
});
