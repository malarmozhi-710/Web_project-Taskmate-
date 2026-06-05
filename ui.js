(() => {
  const THEME_KEY = "ptm:theme";

  function normalizeUserName(name) {
    return String(name || "").trim();
  }

  function encodeKeyPart(part) {
    return encodeURIComponent(String(part));
  }

  function userScopedKey(userName, key) {
    return `ptm:user:${encodeKeyPart(userName)}:${key}`;
  }

  function safeParseJSON(value, fallback) {
    if (value == null || value === "") return fallback;
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  function getActiveUserName() {
    if (window.PTM && PTM.getActiveUserName) return normalizeUserName(PTM.getActiveUserName());
    return normalizeUserName(localStorage.getItem("userName"));
  }

  function getCompletedCount(userName) {
    const name = normalizeUserName(userName);
    if (!name) return 0;

    const daily = safeParseJSON(localStorage.getItem(userScopedKey(name, "dailyTasks")), []);
    const weekly = safeParseJSON(localStorage.getItem(userScopedKey(name, "weeklyTasks")), []);
    const monthly = safeParseJSON(localStorage.getItem(userScopedKey(name, "monthlyTasks")), []);

    const all = []
      .concat(Array.isArray(daily) ? daily : [])
      .concat(Array.isArray(weekly) ? weekly : [])
      .concat(Array.isArray(monthly) ? monthly : []);

    let count = 0;
    for (const task of all) {
      if (task && task.completed) count++;
    }
    return count;
  }

  function getInitials(name) {
    const parts = normalizeUserName(name).split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    const first = parts[0][0] || "";
    const last = (parts[parts.length - 1][0] || "");
    return (first + last).toUpperCase();
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    root.classList.add("theme-transition");

    if (theme === "dark") root.dataset.theme = "dark";
    else if (theme === "light") root.dataset.theme = "light";
    else {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = prefersDark ? "dark" : "light";
    }

    window.setTimeout(() => root.classList.remove("theme-transition"), 220);
  }

  function initThemeToggle() {
    const switchEl = document.getElementById("themeToggleSwitch");
    const saved = localStorage.getItem(THEME_KEY) || "system";

    applyTheme(saved);

    if (!switchEl) return;
    switchEl.checked = (document.documentElement.dataset.theme === "dark");

    switchEl.addEventListener("change", () => {
      const next = switchEl.checked ? "dark" : "light";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  function initProfilePopover() {
    const btn = document.querySelector("[data-profile-btn]");
    const pop = document.getElementById("profilePopover");
    if (!btn || !pop) return;

    const userName = getActiveUserName();
    const nameEl = pop.querySelector("#profileName");
    const completedEl = pop.querySelector("#profileCompleted");
    const avatarImg = pop.querySelector("#profileAvatar");
    const avatarFallback = pop.querySelector("#profileAvatarFallback");
    const avatarBtn = pop.querySelector("#avatarBtn");
    const photoInput = pop.querySelector("#profilePhotoInput");

    if (nameEl) nameEl.textContent = userName || "Guest";
    if (completedEl) completedEl.textContent = String(getCompletedCount(userName));
    if (avatarFallback) avatarFallback.textContent = getInitials(userName);

    function loadAvatar() {
      if (!userName) return;
      const key = userScopedKey(userName, "avatar");
      const src = localStorage.getItem(key);
      if (src && avatarImg) {
        avatarImg.src = src;
        avatarImg.style.display = "block";
        if (avatarFallback) avatarFallback.style.display = "none";
      }
    }

    loadAvatar();

    function openPopover() {
      pop.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      if (completedEl) completedEl.textContent = String(getCompletedCount(userName));
      loadAvatar();
    }

    function closePopover() {
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (pop.hidden) openPopover();
      else closePopover();
    });

    document.addEventListener("click", (e) => {
      if (pop.hidden) return;
      if (pop.contains(e.target) || btn.contains(e.target)) return;
      closePopover();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closePopover();
    });

    const logoutLink = pop.querySelector("[data-logout-link]");
    if (logoutLink) {
      logoutLink.addEventListener("click", (e) => {
        e.preventDefault();
        closePopover();
        localStorage.removeItem("userName");
        localStorage.removeItem("ptm:lastActiveUser");
        const href = logoutLink.getAttribute("href") || "signup page.html";
        try {
          window.location.assign(new URL(href, window.location.href).toString());
        } catch {
          window.location.href = "signup page.html";
        }
      });
    }

    if (avatarBtn && photoInput) {
      avatarBtn.addEventListener("click", () => photoInput.click());
      photoInput.addEventListener("change", () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file || !userName) return;
        const reader = new FileReader();
        reader.onload = () => {
          const key = userScopedKey(userName, "avatar");
          localStorage.setItem(key, String(reader.result || ""));
          loadAvatar();
        };
        reader.readAsDataURL(file);
      });
    }

    window.addEventListener("storage", () => {
      if (completedEl) completedEl.textContent = String(getCompletedCount(userName));
    });
    window.addEventListener("ptm:dataChanged", () => {
      if (completedEl) completedEl.textContent = String(getCompletedCount(userName));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const userName = getActiveUserName();
    const welcomeName = document.getElementById("welcomeName");
    const welcomeMessage = document.getElementById("welcomeMessage");
    const welcomeText = userName ? `Welcome, ${userName} \u{1F44B}` : "";
    if (welcomeName && welcomeText) welcomeName.textContent = welcomeText;
    if (welcomeMessage && welcomeText) welcomeMessage.textContent = welcomeText;

    initThemeToggle();
    initProfilePopover();
  });
})();
