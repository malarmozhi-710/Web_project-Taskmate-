(() => {
  const REWARDS = [
    { id: "coupon-5", title: "10% Discount", code: "TASK10", required: 5 },
    { id: "coupon-10", title: "Free Shipping", code: "SHIPFREE", required: 10 },
    { id: "coupon-20", title: "25% Discount", code: "TASK25", required: 20 },
    { id: "coupon-35", title: "50% Discount", code: "TASK50", required: 35 }
  ];

  function normalizeUserName(name) {
    return String(name || "").trim();
  }

  function getActiveUserName() {
    if (window.PTM && typeof PTM.getActiveUserName === "function") return normalizeUserName(PTM.getActiveUserName());
    return normalizeUserName(localStorage.getItem("userName"));
  }

  function safeParseJSON(value, fallback) {
    if (value == null || value === "") return fallback;
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  function getJSON(key, fallback) {
    if (window.PTM && typeof PTM.getJSON === "function") return PTM.getJSON(key, fallback);
    return safeParseJSON(localStorage.getItem(key), fallback);
  }

  function rewardsRedeemKey(rewardId) {
    const userName = encodeURIComponent(getActiveUserName() || "guest");
    return `ptm:rewards:redeemed:${userName}:${rewardId}`;
  }

  function isRewardRedeemed(rewardId) {
    return localStorage.getItem(rewardsRedeemKey(rewardId)) === "1";
  }

  function setRewardRedeemed(rewardId) {
    localStorage.setItem(rewardsRedeemKey(rewardId), "1");
  }

  function getCompletedTasksCount() {
    const daily = getJSON("dailyTasks", []);
    const weekly = getJSON("weeklyTasks", []);
    const monthly = getJSON("monthlyTasks", []);

    const allTasks = []
      .concat(Array.isArray(daily) ? daily : [])
      .concat(Array.isArray(weekly) ? weekly : [])
      .concat(Array.isArray(monthly) ? monthly : []);

    let count = 0;
    for (const task of allTasks) {
      if (task && task.completed) count++;
    }
    return count;
  }

  async function copyTextToClipboard(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // ignore and fall back
    }

    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function ensureRewardsMarkup() {
    let overlay = document.getElementById("rewardsOverlay");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.className = "rewards-overlay";
    overlay.id = "rewardsOverlay";
    overlay.hidden = true;
    overlay.innerHTML = `
      <section class="rewards-panel" role="dialog" aria-modal="true" aria-labelledby="rewardsTitle" tabindex="-1">
        <header class="rewards-header">
          <div>
            <h3 id="rewardsTitle">Rewards</h3>
            <p class="rewards-sub">Unlock coupons by completing tasks.</p>
          </div>
          <button class="icon-btn rewards-close" type="button" data-rewards-close aria-label="Close rewards" title="Close">
            &times;
          </button>
        </header>

        <div class="rewards-body">
          <div class="rewards-summary">
            <div class="summary-pill">
              <span class="summary-label">Completed</span>
              <span id="rewardsCompleted" class="summary-value">0</span>
            </div>
            <div class="summary-pill">
              <span class="summary-label">Next reward</span>
              <span id="rewardsNext" class="summary-value">-</span>
            </div>
          </div>

          <div class="coupon-grid" id="couponGrid" aria-label="Coupons"></div>
        </div>
      </section>
    `;

    document.body.appendChild(overlay);
    return overlay;
  }

  function renderRewards() {
    const completed = getCompletedTasksCount();

    const completedEl = document.getElementById("rewardsCompleted");
    const nextEl = document.getElementById("rewardsNext");
    const grid = document.getElementById("couponGrid");

    if (completedEl) completedEl.textContent = String(completed);

    const upcoming = REWARDS
      .filter((r) => !isRewardRedeemed(r.id) && completed < r.required)
      .sort((a, b) => a.required - b.required)[0];

    if (nextEl) {
      nextEl.textContent = upcoming
        ? `${Math.max(0, upcoming.required - completed)} task(s) to unlock`
        : "All rewards unlocked";
    }

    if (!grid) return;
    grid.innerHTML = "";

    REWARDS
      .slice()
      .sort((a, b) => a.required - b.required)
      .forEach((reward) => {
        const redeemed = isRewardRedeemed(reward.id);
        const unlocked = completed >= reward.required;
        const locked = !unlocked;

        const card = document.createElement("div");
        card.className = "coupon-card" + (locked ? " is-locked" : "");

        const badgeText = redeemed ? "Redeemed" : (unlocked ? "Unlocked" : "Locked");

        card.innerHTML = `
          <div class="coupon-top">
            <div>
              <h4 class="coupon-title">${reward.title}</h4>
              <p class="coupon-req">Requires ${reward.required} completed task(s)</p>
            </div>
            <span class="coupon-badge">${badgeText}</span>
          </div>
          <div class="coupon-code" aria-label="Coupon code">${reward.code}</div>
          <div class="coupon-actions">
            <button type="button" data-action="copy">Copy code</button>
            <button type="button" data-action="redeem">${redeemed ? "Used" : "Mark used"}</button>
          </div>
        `;

        const copyBtn = card.querySelector('[data-action="copy"]');
        const redeemBtn = card.querySelector('[data-action="redeem"]');

        if (copyBtn) {
          copyBtn.disabled = locked || redeemed;
          copyBtn.addEventListener("click", async () => {
            const ok = await copyTextToClipboard(reward.code);
            copyBtn.textContent = ok ? "Copied" : "Copy failed";
            window.setTimeout(() => { copyBtn.textContent = "Copy code"; }, 1200);
          });
        }

        if (redeemBtn) {
          redeemBtn.disabled = locked || redeemed;
          redeemBtn.addEventListener("click", () => {
            setRewardRedeemed(reward.id);
            renderRewards();
          });
        }

        if (locked) {
          const needed = Math.max(0, reward.required - completed);
          if (copyBtn) copyBtn.textContent = `Need ${needed}`;
          if (redeemBtn) redeemBtn.textContent = "Locked";
        }

        grid.appendChild(card);
      });
  }

  function initRewardsModal() {
    const openBtn = document.querySelector("[data-rewards-btn]") || document.querySelector(".reward-btn");
    if (!openBtn) return;

    const overlay = ensureRewardsMarkup();
    const panel = overlay.querySelector(".rewards-panel");
    const closeBtn = overlay.querySelector("[data-rewards-close]");

    function openRewards() {
      renderRewards();
      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      if (panel) panel.focus();
    }

    function closeRewards() {
      overlay.hidden = true;
      document.body.style.overflow = "";
      openBtn.focus();
    }

    openBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openRewards();
    });

    if (closeBtn) closeBtn.addEventListener("click", closeRewards);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeRewards();
    });

    if (panel) panel.addEventListener("click", (e) => e.stopPropagation());

    document.addEventListener("keydown", (e) => {
      if (overlay.hidden) return;
      if (e.key === "Escape") closeRewards();
    });

    window.addEventListener("ptm:dataChanged", () => {
      if (!overlay.hidden) renderRewards();
    });
  }

  document.addEventListener("DOMContentLoaded", initRewardsModal);
})();

