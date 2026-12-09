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
  const themeToggle = document.querySelector(".theme-toggle");
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : systemTheme.matches;
  const syncToggle = () => themeToggle.setAttribute("aria-pressed", String(isDark()));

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
  if (experienceOpener && typeof experienceDialog?.showModal === "function") {
    experienceOpener.addEventListener("click", () => {
      experienceDialog.showModal();
      experienceDialog.scrollTop = 0;
    });
    experienceDialog.addEventListener("close", () => experienceOpener.focus({ preventScroll: true }));
    experienceOpener.hidden = false;
  }

  const form = document.querySelector("#inquiry");
  if (!form) return;
  form.hidden = false;

  // Set a verified form endpoint in index.html to enable direct delivery.
  const endpoint = form.dataset.formEndpoint.trim();
  const isFormspree = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint);
  const isWeb3Forms = /^https:\/\/api\.web3forms\.com\/submit\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(endpoint);
  if (isFormspree || isWeb3Forms) {
    form.action = endpoint;
    form.querySelector(".submit-label").textContent = "Send message";
    form.querySelector(".form-note").hidden = true;
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const body = [
      `Name: ${fields.get("name")}`,
      `Company or organization: ${fields.get("company")}`,
      `Phone: ${fields.get("phone")}`,
      `Email: ${fields.get("email")}`,
      "",
      fields.get("message"),
    ].join("\r\n");
    window.location.href = `mailto:MChatlani@CandurAdvisory.com?subject=Candur%20Advisory%20inquiry&body=${encodeURIComponent(body)}`;
  });
});
