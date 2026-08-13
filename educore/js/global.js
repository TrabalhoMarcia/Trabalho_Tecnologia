/* ==========================================================================
   EDUCORE — NÚCLEO GLOBAL
   Autenticação simulada, layout (sidebar/topbar), estado persistente,
   toasts, modo escuro, notificações e pesquisa global.
   ========================================================================== */

const EDUCORE = (() => {
  const STORAGE = {
    auth: "educore_auth",
    theme: "educore_theme",
    activities: "educore_activities_state",
    notifications: "educore_notifications_read",
    profile: "educore_profile_overrides",
    favorites: "educore_favorites"
  };

  /* ---------- Helpers básicos ---------- */
  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const readJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  };
  const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  const MESES_ABREV = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

  function parseDate(str) {
    // Aceita "YYYY-MM-DD" ou ISO com hora
    return new Date(str.length === 10 ? str + "T00:00:00" : str);
  }

  function formatDate(str) {
    const d = parseDate(str);
    return `${String(d.getDate()).padStart(2, "0")} ${MESES_ABREV[d.getMonth()]}. ${d.getFullYear()}`;
  }

  function formatDateShort(str) {
    const d = parseDate(str);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  function formatTime(str) {
    const d = parseDate(str);
    if (!str.includes("T")) return "";
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function timeAgo(str) {
    const d = parseDate(str);
    const diffMs = Date.now() - d.getTime();
    const min = Math.floor(diffMs / 60000);
    if (min < 1) return "agora mesmo";
    if (min < 60) return `há ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `há ${h}h`;
    const day = Math.floor(h / 24);
    if (day < 7) return `há ${day}d`;
    return formatDate(str);
  }

  function diasRestantes(str) {
    const alvo = parseDate(str);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const alvoZero = new Date(alvo);
    alvoZero.setHours(0, 0, 0, 0);
    return Math.round((alvoZero - hoje) / 86400000);
  }

  /* ---------- Autenticação simulada ---------- */
  function getAuth() {
    return readJSON(STORAGE.auth, null);
  }
  function login(perfil, email) {
    writeJSON(STORAGE.auth, { logado: true, perfil, email, desde: new Date().toISOString() });
  }
  function logout() { 
    localStorage.removeItem(STORAGE.auth);
    window.location.href = "index.html";
  }
  function requireAuth() {
    const auth = getAuth();
    if (!auth || !auth.logado) {
      window.location.href = "index.html";
      return false;
    }
    return true;
  }

  /* ---------- Perfil (com overrides salvos) ---------- */
  function getProfile() {
    const overrides = readJSON(STORAGE.profile, {});
    return { ...EDUCORE_DATA.aluno, ...overrides, preferencias: { ...EDUCORE_DATA.aluno.preferencias, ...(overrides.preferencias || {}) } };
  }
  function updateProfile(patch) {
    const overrides = readJSON(STORAGE.profile, {});
    const merged = { ...overrides, ...patch };
    if (patch.preferencias) {
      merged.preferencias = { ...(overrides.preferencias || {}), ...patch.preferencias };
    }
    writeJSON(STORAGE.profile, merged);
    return getProfile();
  }

  /* ---------- Tema (modo escuro) ---------- */
  function getTheme() {
    const profile = getProfile();
    return localStorage.getItem(STORAGE.theme) || profile.preferencias.tema || "claro";
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme === "escuro" ? "escuro" : "claro");
  }
  function setTheme(theme) {
    localStorage.setItem(STORAGE.theme, theme);
    updateProfile({ preferencias: { tema: theme } });
    applyTheme(theme);
  }
  function toggleTheme() {
    const next = getTheme() === "escuro" ? "claro" : "escuro";
    setTheme(next);
    return next;
  }
  // Aplica o tema o quanto antes, para evitar "flash" de tema claro.
  applyTheme(getTheme());

  /* ---------- Estado de atividades ---------- */
  function getActivitiesState() {
    return readJSON(STORAGE.activities, {});
  }
  function getActivity(id) {
    const base = EDUCORE_DATA.atividades.find((a) => a.id === id);
    if (!base) return null;
    const overrides = getActivitiesState()[id] || {};
    return { ...base, ...overrides };
  }
  function getAllActivities() {
    const overrides = getActivitiesState();
    return EDUCORE_DATA.atividades.map((a) => ({ ...a, ...(overrides[a.id] || {}) }));
  }
  function setActivityState(id, patch) {
    const state = getActivitiesState();
    state[id] = { ...(state[id] || {}), ...patch };
    writeJSON(STORAGE.activities, state);
  }

  /* ---------- Notificações ---------- */
  function getReadNotifications() {
    return readJSON(STORAGE.notifications, []);
  }
  function getNotifications() {
    const read = getReadNotifications();
    return EDUCORE_DATA.notificacoes
      .map((n) => ({ ...n, lida: n.lida || read.includes(n.id) }))
      .sort((a, b) => new Date(b.data) - new Date(a.data));
  }
  function markNotificationRead(id) {
    const read = getReadNotifications();
    if (!read.includes(id)) {
      read.push(id);
      writeJSON(STORAGE.notifications, read);
    }
  }
  function markAllNotificationsRead() {
    writeJSON(STORAGE.notifications, EDUCORE_DATA.notificacoes.map((n) => n.id));
  }
  function unreadCount() {
    return getNotifications().filter((n) => !n.lida).length;
  }

  /* ---------- Favoritos (materiais) ---------- */
  function getFavorites() {
    return readJSON(STORAGE.favorites, []);
  }
  function toggleFavorite(id) {
    const favs = getFavorites();
    const idx = favs.indexOf(id);
    if (idx >= 0) favs.splice(idx, 1);
    else favs.push(id);
    writeJSON(STORAGE.favorites, favs);
    return favs.includes(id);
  }

  /* ---------- Lookups ---------- */
  const getDisciplina = (id) => EDUCORE_DATA.disciplinas.find((d) => d.id === id);
  const getProfessor = (id) => EDUCORE_DATA.professores.find((p) => p.id === id);

  const STATUS_LABEL = {
    pendente: "Pendente",
    "em-andamento": "Em andamento",
    concluida: "Concluída",
    atrasada: "Atrasada"
  };
  const STATUS_ICON = {
    pendente: "fa-circle-exclamation",
    "em-andamento": "fa-spinner",
    concluida: "fa-circle-check",
    atrasada: "fa-triangle-exclamation"
  };

  /* ---------- Toasts ---------- */
  function ensureToastHost() {
    let host = qs("#toast-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "toast-host";
      host.className = "toast-host";
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    return host;
  }
  function toast(message, type = "sucesso", timeout = 3600) {
    const host = ensureToastHost();
    const icons = { sucesso: "fa-circle-check", erro: "fa-circle-xmark", info: "fa-circle-info", aviso: "fa-triangle-exclamation" };
    const el = document.createElement("div");
    el.className = `toast toast--${type}`;
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}" aria-hidden="true"></i><span>${message}</span>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add("toast--show"));
    setTimeout(() => {
      el.classList.remove("toast--show");
      setTimeout(() => el.remove(), 250);
    }, timeout);
  }

  /* ---------- Navegação da sidebar ---------- */
  const NAV_ITEMS = [
    { href: "dashboard.html", icon: "fa-house", label: "Início" },
    { href: "disciplinas.html", icon: "fa-book", label: "Disciplinas" },
    { href: "atividades.html", icon: "fa-list-check", label: "Atividades" },
    { href: "calendario.html", icon: "fa-calendar-days", label: "Calendário" },
    { href: "notas.html", icon: "fa-chart-simple", label: "Notas" },
    { href: "materiais.html", icon: "fa-book-open-reader", label: "Materiais" },
    { href: "perfil.html", icon: "fa-user", label: "Meu perfil" }
  ];

  function currentPage() {
    return window.location.pathname.split("/").pop() || "dashboard.html";
  }

  function buildSidebar() {
    const page = currentPage();
    const items = NAV_ITEMS.map((item) => {
      const active = item.href === page || (item.href === "disciplinas.html" && page === "disciplina.html") || (item.href === "atividades.html" && page === "atividade.html");
      return `
        <a class="sidebar__link ${active ? "is-active" : ""}" href="${item.href}" ${active ? 'aria-current="page"' : ""}>
          <i class="fa-solid ${item.icon}" aria-hidden="true"></i>
          <span>${item.label}</span>
        </a>`;
    }).join("");

    return `
      <div class="sidebar__brand">
        <a href="dashboard.html" class="brand" aria-label="EDUCORE — Início">
          <span class="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="30" height="30"><path d="M16 3 28 9v14L16 29 4 23V9Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 3v26M4 9l12 6 12-6M4 23l12-6 12 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" opacity="0.55"/></svg>
          </span>
          <span class="brand__text">EDUCORE</span>
        </a>
        <button class="sidebar__close" id="sidebar-close" aria-label="Fechar menu">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <nav class="sidebar__nav" aria-label="Navegação principal">${items}</nav>
      <div class="sidebar__footer">
        <button class="theme-toggle" id="theme-toggle" type="button" aria-pressed="false">
          <i class="fa-solid fa-sun" aria-hidden="true"></i>
          <span class="theme-toggle__track"><span class="theme-toggle__thumb"></span></span>
          <i class="fa-solid fa-moon" aria-hidden="true"></i>
        </button>
        <button class="sidebar__logout" id="logout-btn" type="button">
          <i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
          <span>Sair</span>
        </button>
      </div>`;
  }

  function buildTopbar(pageTitle) {
    const profile = getProfile();
    return `
      <button class="topbar__menu-btn" id="menu-toggle" aria-label="Abrir menu" aria-expanded="false">
        <i class="fa-solid fa-bars" aria-hidden="true"></i>
      </button>
      <h1 class="topbar__title">${pageTitle || ""}</h1>
      <div class="topbar__search" role="search">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input type="search" id="global-search" placeholder="Pesquisar disciplinas, atividades, materiais..." aria-label="Pesquisa global" autocomplete="off">
        <div class="search-results" id="search-results" hidden></div>
      </div>
      <div class="topbar__actions">
        <div class="notif" id="notif-wrap">
          <button class="topbar__icon-btn" id="notif-btn" aria-haspopup="true" aria-expanded="false" aria-label="Notificações">
            <i class="fa-solid fa-bell" aria-hidden="true"></i>
            <span class="notif__badge" id="notif-badge" hidden>0</span>
          </button>
          <div class="notif__panel" id="notif-panel" hidden></div>
        </div>
        <div class="user-menu" id="user-menu-wrap">
          <button class="user-menu__btn" id="user-menu-btn" aria-haspopup="true" aria-expanded="false">
            <span class="avatar" style="--avatar-color:${profile.corAvatar}">${profile.avatar}</span>
            <span class="user-menu__name">${profile.primeiroNome}</span>
            <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
          </button>
          <div class="user-menu__panel" id="user-menu-panel" hidden>
            <a href="perfil.html"><i class="fa-solid fa-user" aria-hidden="true"></i> Meu perfil</a>
            <a href="perfil.html#seguranca"><i class="fa-solid fa-gear" aria-hidden="true"></i> Configurações</a>
            <button type="button" id="user-menu-logout"><i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i> Sair</button>
          </div>
        </div>
      </div>`;
  }

  function renderNotifPanel() {
    const list = getNotifications();
    const badge = qs("#notif-badge");
    const count = list.filter((n) => !n.lida).length;
    if (badge) {
      badge.textContent = count > 9 ? "9+" : String(count);
      badge.hidden = count === 0;
    }
    const panel = qs("#notif-panel");
    if (!panel) return;
    const iconFor = { atividade: "fa-file-pen", nota: "fa-chart-simple", lembrete: "fa-clock", material: "fa-book", evento: "fa-calendar-star" };
    panel.innerHTML = `
      <div class="notif__header">
        <span>Notificações</span>
        <button type="button" id="notif-mark-all">Marcar tudo como lida</button>
      </div>
      <div class="notif__list">
        ${list.map((n) => `
          <button type="button" class="notif__item ${n.lida ? "" : "is-unread"}" data-id="${n.id}">
            <span class="notif__icon"><i class="fa-solid ${iconFor[n.tipo] || "fa-bell"}" aria-hidden="true"></i></span>
            <span class="notif__body">
              <span class="notif__text">${n.texto}</span>
              <span class="notif__time">${timeAgo(n.data)}</span>
            </span>
            ${n.lida ? "" : '<span class="notif__dot" aria-hidden="true"></span>'}
          </button>
        `).join("") || '<p class="notif__empty">Nenhuma notificação por aqui.</p>'}
      </div>`;
  }

  function wireNotifications() {
    renderNotifPanel();
    const btn = qs("#notif-btn"), panel = qs("#notif-panel");
    if (!btn || !panel) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !panel.hidden;
      closeAllPanels();
      panel.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
    });
    panel.addEventListener("click", (e) => {
      const markAll = e.target.closest("#notif-mark-all");
      if (markAll) {
        markAllNotificationsRead();
        renderNotifPanel();
        toast("Todas as notificações foram marcadas como lidas.", "sucesso");
        return;
      }
      const item = e.target.closest(".notif__item");
      if (item) {
        markNotificationRead(item.dataset.id);
        renderNotifPanel();
      }
    });
  }

  function closeAllPanels() {
    [["#notif-panel", "#notif-btn"], ["#user-menu-panel", "#user-menu-btn"], ["#search-results"]].forEach(([panelSel, btnSel]) => {
      const p = qs(panelSel);
      if (p) p.hidden = true;
      if (btnSel) { const b = qs(btnSel); if (b) b.setAttribute("aria-expanded", "false"); }
    });
  }

  function wireUserMenu() {
    const btn = qs("#user-menu-btn"), panel = qs("#user-menu-panel");
    if (!btn || !panel) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !panel.hidden;
      closeAllPanels();
      panel.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
    });
    const logoutBtn = qs("#user-menu-logout");
    if (logoutBtn) logoutBtn.addEventListener("click", logout);
  }

  function wireSearch() {
    const input = qs("#global-search");
    const results = qs("#search-results");
    if (!input || !results) return;
    input.addEventListener("input", () => {
      const term = input.value.trim().toLowerCase();
      if (term.length < 2) { results.hidden = true; results.innerHTML = ""; return; }

      const matches = [];
      getDisciplinasComProfessor().forEach((d) => {
        if (d.nome.toLowerCase().includes(term)) matches.push({ tipo: "Disciplina", label: d.nome, sub: d.professor.nome, href: `disciplina.html?id=${d.id}`, icon: "fa-book" });
        if (d.professor.nome.toLowerCase().includes(term)) matches.push({ tipo: "Professor", label: d.professor.nome, sub: d.nome, href: `disciplina.html?id=${d.id}`, icon: "fa-chalkboard-user" });
      });
      EDUCORE_DATA.atividades.forEach((a) => {
        if (a.titulo.toLowerCase().includes(term)) matches.push({ tipo: "Atividade", label: a.titulo, sub: getDisciplina(a.disciplinaId).nome, href: `atividade.html?id=${a.id}`, icon: "fa-list-check" });
      });
      EDUCORE_DATA.materiais.forEach((m) => {
        if (m.titulo.toLowerCase().includes(term)) matches.push({ tipo: "Material", label: m.titulo, sub: getDisciplina(m.disciplinaId).nome, href: "materiais.html", icon: "fa-book-open-reader" });
      });

      const unique = matches.slice(0, 8);
      results.hidden = false;
      results.innerHTML = unique.length
        ? unique.map((m) => `
            <a class="search-results__item" href="${m.href}">
              <i class="fa-solid ${m.icon}" aria-hidden="true"></i>
              <span class="search-results__text"><strong>${m.label}</strong><small>${m.tipo} · ${m.sub}</small></span>
            </a>`).join("")
        : `<p class="search-results__empty">Nenhum resultado para "${input.value}".</p>`;
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".topbar__search")) { results.hidden = true; }
    });
  }

  function getDisciplinasComProfessor() {
    return EDUCORE_DATA.disciplinas.map((d) => ({ ...d, professor: getProfessor(d.professorId) }));
  }

  function wireThemeToggle() {
    const btn = qs("#theme-toggle");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(getTheme() === "escuro"));
    btn.addEventListener("click", () => {
      const next = toggleTheme();
      btn.setAttribute("aria-pressed", String(next === "escuro"));
      toast(next === "escuro" ? "Modo escuro ativado." : "Modo claro ativado.", "info", 1800);
    });
  }

  function wireMobileMenu() {
    const toggle = qs("#menu-toggle");
    const sidebar = qs("#sidebar");
    const closeBtn = qs("#sidebar-close");
    const overlay = qs("#sidebar-overlay");
    if (!toggle || !sidebar) return;
    const open = () => { sidebar.classList.add("is-open"); overlay.hidden = false; toggle.setAttribute("aria-expanded", "true"); };
    const close = () => { sidebar.classList.remove("is-open"); overlay.hidden = true; toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => (sidebar.classList.contains("is-open") ? close() : open()));
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) overlay.addEventListener("click", close);
  }

  /* ---------- Inicialização do layout de páginas internas ---------- */
  function initLayout(pageTitle) {
    if (!requireAuth()) return;
    const app = qs("#app");
    if (!app) return;

    const sidebarHTML = `
      <aside class="sidebar" id="sidebar">${buildSidebar()}</aside>
      <div class="sidebar-overlay" id="sidebar-overlay" hidden></div>`;
    const topbarHTML = `<header class="topbar">${buildTopbar(pageTitle)}</header>`;

    app.insertAdjacentHTML("afterbegin", sidebarHTML);
    const main = qs("#main-content");
    if (main) main.insertAdjacentHTML("afterbegin", topbarHTML);

    wireMobileMenu();
    wireThemeToggle();
    wireNotifications();
    wireUserMenu();
    wireSearch();

    document.addEventListener("click", () => closeAllPanels());
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllPanels(); });

    const logoutBtn = qs("#logout-btn");
    if (logoutBtn) logoutBtn.addEventListener("click", logout);
  }

  return {
    qs, qsa, readJSON, writeJSON,
    formatDate, formatDateShort, formatTime, timeAgo, diasRestantes, DIAS_SEMANA, MESES_ABREV, parseDate,
    getAuth, login, logout, requireAuth,
    getProfile, updateProfile,
    getTheme, setTheme, toggleTheme, applyTheme,
    getActivity, getAllActivities, setActivityState,
    getNotifications, markNotificationRead, markAllNotificationsRead, unreadCount,
    getFavorites, toggleFavorite,
    getDisciplina, getProfessor, getDisciplinasComProfessor,
    STATUS_LABEL, STATUS_ICON,
    toast, initLayout, closeAllPanels
  };
})();
