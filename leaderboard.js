(() => {
  const USERS_KEY = "ptm:users";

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

  function render() {
    const tbody = document.getElementById("leaderboardBody");
    if (!tbody) return;

    const activeUser = normalizeUserName(localStorage.getItem("userName"));
    const users = getUsers();
    const rows = users
      .map((name) => ({ name, completed: getCompletedCount(name) }))
      .sort((a, b) => b.completed - a.completed || a.name.localeCompare(b.name));

    tbody.innerHTML = "";

    if (rows.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="3">No users yet</td>`;
      tbody.appendChild(tr);
      return;
    }

    rows.forEach((row, index) => {
      const tr = document.createElement("tr");
      if (activeUser && row.name === activeUser) tr.classList.add("lb-me");
      tr.innerHTML = `
        <td class="lb-rank">${index + 1}</td>
        <td>${row.name}</td>
        <td class="lb-score">${row.completed}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  document.addEventListener("DOMContentLoaded", render);
  window.addEventListener("storage", render);
  window.addEventListener("ptm:dataChanged", render);
})();

