(() => {
  function isSidebarOpen(sidebar) {
    return sidebar.classList.contains("open") || sidebar.classList.contains("active");
  }

  function setSidebarOpen(sidebar, menuBtn, open) {
    sidebar.classList.toggle("open", open);
    sidebar.classList.toggle("active", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const menuBtn = document.querySelector(".menu-btn");
    const sidebar = document.querySelector(".sidebar");
    if (!menuBtn || !sidebar) return;

    if (!menuBtn.hasAttribute("aria-expanded")) menuBtn.setAttribute("aria-expanded", "false");

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setSidebarOpen(sidebar, menuBtn, !isSidebarOpen(sidebar));
    });

    document.addEventListener("click", (e) => {
      if (!isSidebarOpen(sidebar)) return;
      if (sidebar.contains(e.target) || menuBtn.contains(e.target)) return;
      setSidebarOpen(sidebar, menuBtn, false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!isSidebarOpen(sidebar)) return;
      setSidebarOpen(sidebar, menuBtn, false);
    });

    sidebar.addEventListener("click", (e) => {
      const link = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!link) return;
      if (window.matchMedia && window.matchMedia("(max-width: 768px)").matches) {
        setSidebarOpen(sidebar, menuBtn, false);
      }
    });
  });
})();

