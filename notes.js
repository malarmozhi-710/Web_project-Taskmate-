(() => {
  const STORAGE_KEY = "notes";

  function now() {
    return Date.now();
  }

  function safeText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function getJSON(key, fallback) {
    if (window.PTM && typeof PTM.getJSON === "function") return PTM.getJSON(key, fallback);
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function setJSON(key, value) {
    if (window.PTM && typeof PTM.setJSON === "function") {
      PTM.setJSON(key, value);
      return;
    }
    localStorage.setItem(key, JSON.stringify(value));
  }

  function loadNotes() {
    const notes = getJSON(STORAGE_KEY, []);
    return Array.isArray(notes) ? notes : [];
  }

  function saveNotes(notes) {
    setJSON(STORAGE_KEY, notes);
    window.dispatchEvent(new Event("ptm:dataChanged"));
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString();
    } catch {
      return "";
    }
  }

  function createNote() {
    const id = String(now()) + "-" + Math.random().toString(16).slice(2);
    return {
      id,
      title: "Untitled",
      body: "",
      template: "classic",
      createdAt: now(),
      updatedAt: now()
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    const welcome = document.getElementById("welcomeMessage");
    if (welcome) {
      const name = (window.PTM && typeof PTM.getActiveUserName === "function")
        ? String(PTM.getActiveUserName() || "").trim()
        : String(localStorage.getItem("userName") || "").trim();
      welcome.textContent = name ? `Welcome, ${name} 👋` : "Welcome 👋";
    }

    const listEl = document.getElementById("notesList");
    const newBtn = document.getElementById("newNoteBtn");
    const delBtn = document.getElementById("deleteNoteBtn");

    const titleEl = document.getElementById("noteTitle");
    const templateEl = document.getElementById("noteTemplate");
    const bodyEl = document.getElementById("noteBody");
    const surfaceEl = document.getElementById("editorSurface");
    const saveStateEl = document.getElementById("saveState");

    if (!listEl || !newBtn || !delBtn || !titleEl || !templateEl || !bodyEl || !surfaceEl) return;

    let notes = loadNotes().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (notes.length === 0) {
      const first = createNote();
      notes = [first];
      saveNotes(notes);
    }

    let activeId = notes[0].id;
    let saveTimer = null;

    function setSaveState(text) {
      if (!saveStateEl) return;
      saveStateEl.textContent = text || "";
    }

    function setTemplateClass(template) {
      const map = {
        classic: "template-classic",
        paper: "template-paper",
        dark: "template-dark",
        grid: "template-grid"
      };
      surfaceEl.classList.remove("template-classic", "template-paper", "template-dark", "template-grid");
      surfaceEl.classList.add(map[template] || "template-classic");
    }

    function getActiveNote() {
      return notes.find((n) => n.id === activeId) || notes[0];
    }

    function renderList() {
      listEl.innerHTML = "";

      notes
        .slice()
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        .forEach((note) => {
          const item = document.createElement("div");
          item.className = "note-item" + (note.id === activeId ? " active" : "");
          item.setAttribute("role", "listitem");
          item.dataset.noteId = note.id;

          const title = safeText(note.title) || "Untitled";
          const meta = note.updatedAt ? `Updated: ${formatDate(note.updatedAt)}` : "";

          item.innerHTML = `
            <div class="note-title">${title}</div>
            <div class="note-meta">${meta}</div>
          `;

          item.addEventListener("click", () => {
            if (activeId === note.id) return;
            activeId = note.id;
            loadEditorFromActive();
            renderList();
          });

          listEl.appendChild(item);
        });
    }

    function loadEditorFromActive() {
      const note = getActiveNote();
      titleEl.value = note.title || "";
      templateEl.value = note.template || "classic";
      bodyEl.value = note.body || "";
      setTemplateClass(templateEl.value);
      setSaveState("");
    }

    function scheduleSave() {
      setSaveState("Saving...");
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        const note = getActiveNote();
        if (!note) return;

        note.title = safeText(titleEl.value) || "Untitled";
        note.template = templateEl.value || "classic";
        note.body = String(bodyEl.value || "");
        note.updatedAt = now();

        saveNotes(notes);
        setSaveState("Saved");
        renderList();
      }, 250);
    }

    newBtn.addEventListener("click", () => {
      const note = createNote();
      notes.unshift(note);
      activeId = note.id;
      saveNotes(notes);
      renderList();
      loadEditorFromActive();
      titleEl.focus();
      titleEl.select();
    });

    delBtn.addEventListener("click", () => {
      if (notes.length === 1) {
        const fresh = createNote();
        notes = [fresh];
        activeId = fresh.id;
        saveNotes(notes);
        renderList();
        loadEditorFromActive();
        return;
      }

      const note = getActiveNote();
      const ok = window.confirm(`Delete "${safeText(note.title) || "Untitled"}"?`);
      if (!ok) return;

      notes = notes.filter((n) => n.id !== activeId);
      activeId = notes[0].id;
      saveNotes(notes);
      renderList();
      loadEditorFromActive();
    });

    titleEl.addEventListener("input", scheduleSave);
    bodyEl.addEventListener("input", scheduleSave);
    templateEl.addEventListener("change", () => {
      setTemplateClass(templateEl.value);
      scheduleSave();
    });

    window.addEventListener("storage", () => {
      notes = loadNotes();
      if (!notes.some((n) => n.id === activeId)) activeId = notes[0] ? notes[0].id : "";
      renderList();
      loadEditorFromActive();
    });

    renderList();
    loadEditorFromActive();
  });
})();
