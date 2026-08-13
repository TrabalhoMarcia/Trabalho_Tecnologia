/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA DE PERFIL
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Meu perfil");

  const qs = EDUCORE.qs;
  const AVATAR_COLORS = ["#2F5CFF", "#17A673", "#F5A524", "#E5484D", "#8B5CF6", "#3B82F6"];

  function renderHero() {
    const p = EDUCORE.getProfile();
    qs("#perfil-hero").innerHTML = `
      <div class="perfil-avatar">
        <span class="avatar" style="--avatar-color:${p.corAvatar}; width:84px; height:84px; font-size:1.8rem;">${p.avatar}</span>
      </div>
      <div class="perfil-hero__info">
        <h2>${p.nome}</h2>
        <p style="color:var(--text-secondary); font-size:0.88rem;">${p.email}</p>
        <div class="perfil-hero__meta">
          <span><i class="fa-solid fa-users-rectangle" aria-hidden="true"></i>${p.turma}</span>
          <span><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>${p.serie}</span>
          <span><i class="fa-solid fa-school" aria-hidden="true"></i>${p.escola}</span>
          <span><i class="fa-solid fa-id-card" aria-hidden="true"></i>Matrícula ${p.matricula}</span>
        </div>
      </div>`;
  }

  function renderInfo() {
    const p = EDUCORE.getProfile();
    qs("#tab-info").innerHTML = `
      <h3 class="section-title"><i class="fa-solid fa-id-badge" aria-hidden="true"></i> Informações pessoais</h3>

      <p class="field-hint" style="margin-bottom:14px;">Escolha uma cor para seu avatar:</p>
      <div class="avatar-picker" id="avatar-picker">
        ${AVATAR_COLORS.map((c) => `<button type="button" class="avatar-option ${c === p.corAvatar ? "is-selected" : ""}" data-color="${c}" style="background:${c}">${p.avatar}</button>`).join("")}
      </div>

      <form id="form-info"> 
        <div class="form-grid">
          <div class="field">
            <label for="info-nome">Nome completo</label>
            <input class="field-input" type="text" id="info-nome" value="${p.nome}" required>
          </div>
          <div class="field">
            <label for="info-email">E-mail</label>
            <input class="field-input" type="email" id="info-email" value="${p.email}" required>
          </div>
          <div class="field">
            <label for="info-turma">Turma</label>
            <input class="field-input" type="text" id="info-turma" value="${p.turma}" disabled>
          </div>
          <div class="field">
            <label for="info-serie">Série</label>
            <input class="field-input" type="text" id="info-serie" value="${p.serie}" disabled>
          </div>
          <div class="field">
            <label for="info-escola">Escola</label>
            <input class="field-input" type="text" id="info-escola" value="${p.escola}" disabled>
          </div>
          <div class="field">
            <label for="info-matricula">Matrícula</label>
            <input class="field-input" type="text" id="info-matricula" value="${p.matricula}" disabled>
          </div>
        </div>
        <p class="field-hint" style="margin-bottom:18px;">Turma, série, escola e matrícula são gerenciadas pela secretaria escolar.</p>
        <button class="btn btn-primary" type="submit"><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i> Salvar alterações</button>
      </form>`;

    let corSelecionada = p.corAvatar;
    qs("#avatar-picker").addEventListener("click", (e) => {
      const btn = e.target.closest(".avatar-option");
      if (!btn) return;
      corSelecionada = btn.dataset.color;
      EDUCORE.qsa(".avatar-option").forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
    });

    qs("#form-info").addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = qs("#info-nome").value.trim();
      const email = qs("#info-email").value.trim();
      if (!nome || !email) { EDUCORE.toast("Preencha nome e e-mail para continuar.", "erro"); return; }
      const iniciais = nome.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join("") || "AL";
      EDUCORE.updateProfile({ nome, primeiroNome: nome.split(" ")[0], email, avatar: iniciais, corAvatar: corSelecionada });
      EDUCORE.toast("Perfil atualizado com sucesso.", "sucesso");
      renderHero();
      renderInfo();
      renderTopbarAvatar();
    });
  }

  function renderTopbarAvatar() {
    const p = EDUCORE.getProfile();
    const avatarEl = qs(".user-menu__btn .avatar");
    if (avatarEl) { avatarEl.textContent = p.avatar; avatarEl.style.setProperty("--avatar-color", p.corAvatar); }
    const nameEl = qs(".user-menu__name");
    if (nameEl) nameEl.textContent = p.primeiroNome;
  }

  function renderPreferencias() {
    const p = EDUCORE.getProfile();
    qs("#tab-preferencias").innerHTML = `
      <h3 class="section-title"><i class="fa-solid fa-sliders" aria-hidden="true"></i> Preferências</h3>
      <div class="settings-row">
        <div>
          <div class="settings-row__label">Modo escuro</div>
          <div class="settings-row__desc">Alterne entre os temas claro e escuro da plataforma.</div>
        </div>
        <label class="switch">
          <input type="checkbox" id="pref-tema" ${EDUCORE.getTheme() === "escuro" ? "checked" : ""}>
          <span class="switch__track"></span><span class="switch__thumb"></span>
        </label>
      </div>
      <div class="field" style="margin-top:20px; max-width:280px;">
        <label for="pref-idioma">Idioma</label>
        <select class="field-input" id="pref-idioma">
          <option value="pt-BR" ${p.preferencias.idioma === "pt-BR" ? "selected" : ""}>Português (Brasil)</option>
          <option value="en-US" ${p.preferencias.idioma === "en-US" ? "selected" : ""}>English (US)</option>
          <option value="es-ES" ${p.preferencias.idioma === "es-ES" ? "selected" : ""}>Español</option>
        </select>
        <span class="field-hint">Apenas o português está totalmente disponível nesta demonstração.</span>
      </div>`;

    qs("#pref-tema").addEventListener("change", (e) => {
      EDUCORE.setTheme(e.target.checked ? "escuro" : "claro");
      const sidebarToggle = qs("#theme-toggle");
      if (sidebarToggle) sidebarToggle.setAttribute("aria-pressed", String(e.target.checked));
    });
    qs("#pref-idioma").addEventListener("change", (e) => {
      EDUCORE.updateProfile({ preferencias: { idioma: e.target.value } });
      EDUCORE.toast("Preferência de idioma salva.", "sucesso");
    });
  }

  function renderSeguranca() {
    qs("#tab-seguranca").innerHTML = `
      <h3 class="section-title"><i class="fa-solid fa-lock" aria-hidden="true"></i> Segurança</h3>
      <form id="form-senha" style="max-width:420px;">
        <div class="field">
          <label for="senha-atual">Senha atual</label>
          <input class="field-input" type="password" id="senha-atual" placeholder="Digite sua senha atual" required>
        </div>
        <div class="field">
          <label for="senha-nova">Nova senha</label>
          <input class="field-input" type="password" id="senha-nova" placeholder="Mínimo de 6 caracteres" required minlength="6">
        </div>
        <div class="field">
          <label for="senha-confirma">Confirmar nova senha</label>
          <input class="field-input" type="password" id="senha-confirma" placeholder="Repita a nova senha" required minlength="6">
        </div>
        <button class="btn btn-primary" type="submit"><i class="fa-solid fa-key" aria-hidden="true"></i> Atualizar senha</button>
      </form>
      <div class="settings-row" style="margin-top:10px;">
        <div>
          <div class="settings-row__label">Autenticação em duas etapas</div>
          <div class="settings-row__desc">Adicione uma camada extra de segurança à sua conta.</div>
        </div>
        <label class="switch">
          <input type="checkbox" id="pref-2fa">
          <span class="switch__track"></span><span class="switch__thumb"></span>
        </label>
      </div>`;

    qs("#form-senha").addEventListener("submit", (e) => {
      e.preventDefault();
      const nova = qs("#senha-nova").value;
      const confirma = qs("#senha-confirma").value;
      if (nova !== confirma) { EDUCORE.toast("As senhas não coincidem.", "erro"); return; }
      if (nova.length < 6) { EDUCORE.toast("A nova senha deve ter ao menos 6 caracteres.", "erro"); return; }
      EDUCORE.toast("Senha atualizada com sucesso.", "sucesso");
      e.target.reset();
    });
    qs("#pref-2fa").addEventListener("change", (e) => {
      EDUCORE.toast(e.target.checked ? "Autenticação em duas etapas ativada." : "Autenticação em duas etapas desativada.", "info");
    });
  }

  function renderNotificacoes() {
    const p = EDUCORE.getProfile();
    const opts = [
      { key: "notificacoesEmail", label: "Notificações por e-mail", desc: "Receba um resumo diário das novidades por e-mail." },
      { key: "notificacoesPush", label: "Notificações push", desc: "Alertas em tempo real no navegador e no aplicativo." },
      { key: "notificacoesAtividades", label: "Novas atividades", desc: "Avisar quando um professor publicar uma nova atividade." },
      { key: "notificacoesNotas", label: "Correções e notas", desc: "Avisar quando uma atividade for corrigida ou uma nota for lançada." }
    ];
    qs("#tab-notificacoes").innerHTML = `
      <h3 class="section-title"><i class="fa-solid fa-bell" aria-hidden="true"></i> Notificações</h3>
      ${opts.map((o) => `
        <div class="settings-row">
          <div>
            <div class="settings-row__label">${o.label}</div>
            <div class="settings-row__desc">${o.desc}</div>
          </div>
          <label class="switch">
            <input type="checkbox" data-pref="${o.key}" ${p.preferencias[o.key] ? "checked" : ""}>
            <span class="switch__track"></span><span class="switch__thumb"></span>
          </label>
        </div>`).join("")}`;

    EDUCORE.qsa("#tab-notificacoes input[type=checkbox]").forEach((input) => {
      input.addEventListener("change", () => {
        EDUCORE.updateProfile({ preferencias: { [input.dataset.pref]: input.checked } });
        EDUCORE.toast("Preferência de notificação salva.", "sucesso", 2200);
      });
    });
  }

  function switchTab(tabName) {
    EDUCORE.qsa("#perfil-tabs button").forEach((b) => {
      const active = b.dataset.tab === tabName;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    EDUCORE.qsa(".tab-panel").forEach((p) => (p.hidden = true));
    qs(`#tab-${tabName}`).hidden = false;
  }

  EDUCORE.qsa("#perfil-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  renderHero();
  renderInfo();
  renderPreferencias();
  renderSeguranca();
  renderNotificacoes();

  if (window.location.hash === "#seguranca") switchTab("seguranca");
})();
