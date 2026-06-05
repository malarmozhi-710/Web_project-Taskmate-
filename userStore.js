(() => {
  const USERS_KEY = "ptm:users";
  const LAST_ACTIVE_USER_KEY = "ptm:lastActiveUser";

  const LEGACY_KEYS = [
    "dailyTasks",
    "weeklyTasks",
    "monthlyTasks",
    "taskHistory",
    "daily_timer_start_date",
    "dailyRewardGiven",
    "taskTimers",
    "monthly_start_date"
  ];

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

  function getUsers() {
    const users = safeParseJSON(localStorage.getItem(USERS_KEY), []);
    return Array.isArray(users) ? users : [];
  }

  function setUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function registerUser(userName) {
    const name = normalizeUserName(userName);
    if (!name) return;

    const users = getUsers();
    if (!users.includes(name)) {
      users.push(name);
      setUsers(users);
    }
  }

  function getActiveUserName() {
    return normalizeUserName(localStorage.getItem("userName"));
  }

  function migrateLegacyKeysToUser(userName) {
    const name = normalizeUserName(userName);
    if (!name) return;

    for (const legacyKey of LEGACY_KEYS) {
      const legacyValue = localStorage.getItem(legacyKey);
      if (legacyValue == null) continue;

      const targetKey = userScopedKey(name, legacyKey);
      const alreadyHasScoped = localStorage.getItem(targetKey) != null;

      // Only migrate if the user doesn't already have namespaced data.
      if (!alreadyHasScoped) {
        localStorage.setItem(targetKey, legacyValue);
      }

      localStorage.removeItem(legacyKey);
    }
  }

  function getUserJSON(userName, key, fallback) {
    const name = normalizeUserName(userName);
    if (!name) return fallback;
    return safeParseJSON(localStorage.getItem(userScopedKey(name, key)), fallback);
  }

  function setUserJSON(userName, key, value) {
    const name = normalizeUserName(userName);
    if (!name) return;
    localStorage.setItem(userScopedKey(name, key), JSON.stringify(value));
  }

  function removeUserKey(userName, key) {
    const name = normalizeUserName(userName);
    if (!name) return;
    localStorage.removeItem(userScopedKey(name, key));
  }

  // Expose a tiny API for page scripts.
  window.PTM = window.PTM || {};
  window.PTM.getActiveUserName = getActiveUserName;
  window.PTM.registerUser = registerUser;
  window.PTM.migrateLegacyKeysToUser = migrateLegacyKeysToUser;
  window.PTM.userKey = (key) => userScopedKey(getActiveUserName(), key);
  window.PTM.getJSON = (key, fallback) => getUserJSON(getActiveUserName(), key, fallback);
  window.PTM.setJSON = (key, value) => setUserJSON(getActiveUserName(), key, value);
  window.PTM.remove = (key) => removeUserKey(getActiveUserName(), key);

  function init() {
    const active = getActiveUserName();
    if (!active) return;

    registerUser(active);
    localStorage.setItem(LAST_ACTIVE_USER_KEY, active);

    // If any old global keys are still present, move them into the active user.
    migrateLegacyKeysToUser(active);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
