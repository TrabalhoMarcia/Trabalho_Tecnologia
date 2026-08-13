/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA INDIVIDUAL DE DISCIPLINA
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;

  const qs = EDUCORE.qs;
  const params = new URLSearchParams(window.location.search);
  const discId = params.get("id") || "mat";
  const disc = EDUCORE.getDisciplina(discId);

  if (!disc) {
    qs("#main-content").insertAdjacentHTML("afterbegin", `<header class="topbar"><h1 class="topbar__title">Disciplina não encontrada</h1></header>`);
    qs("#disc-hero").innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h3>Disciplina não encontrada</h3><p>Volte para a lista de disciplinas e escolha uma opção válida.</p></div>`;
    return;
  }

  EDUCORE.initLayout(disc.nome);
  const prof = EDUCORE.getProfessor(disc.professorId);
  const badgeVariant = { pendente: "warning", "em-andamento": "info", concluida: "success", atrasada: "danger" };

  /* ---------- Hero ---------- */
  qs("#disc-hero").innerHTML = `
    <span class="disc-hero__icon" style="background:${disc.cor}1F; color:${disc.cor}"><i class="fa-solid ${disc.icone}" aria-hidden="true"></i></span>
    <div class="disc-hero__info">
      <h2>${disc.nome}</h2>
      <p class="disc-hero__teacher"><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i> ${prof.nome}</p>
      <p class="disc-hero__desc">${disc.descricao}</p>
    </div>
    <div class="disc-hero__progress">
      <div class="disc-hero__progress-label"><span>Progresso do bimestre</span><strong>${disc.progresso}%</strong></div>
      <div class="progress-bar"><div class="progress-bar__fill" style="width:${disc.progresso}%; background:${disc.cor}"></div></div>
    </div>`; 

  /* ---------- Dados relacionados ---------- */
  const atividadesDisc = EDUCORE.getAllActivities().filter((a) => a.disciplinaId === discId);
  const aulasDisc = EDUCORE_DATA.aulas.filter((a) => a.disciplinaId === discId);
  const materiaisDisc = EDUCORE_DATA.materiais.filter((m) => m.disciplinaId === discId);
  const notasDisc = EDUCORE_DATA.notas[discId] || {};

  /* ---------- Visão geral ---------- */
  function renderVisao() {
    const proxima = atividadesDisc.filter((a) => a.status !== "concluida").sort((a, b) => new Date(a.prazo) - new Date(b.prazo))[0];
    const ultimasAulas = aulasDisc.slice(0, 3);
    const materiaisRecentes = materiaisDisc.slice(0, 3);
    const notasValidas = Object.values(notasDisc).filter((v) => v !== null);
    const media = notasValidas.length ? (notasValidas.reduce((s, v) => s + v, 0) / notasValidas.length).toFixed(1) : "—";

    qs("#tab-visao").innerHTML = `
      <div class="tab-panel-grid">
        <div>
          <div class="card card__pad overview-block">
            <h3><i class="fa-solid fa-star" aria-hidden="true"></i> Próxima atividade</h3>
            ${proxima ? `
              <a class="dash-item" href="atividade.html?id=${proxima.id}">
                <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid fa-file-pen" aria-hidden="true"></i></span>
                <span class="dash-item__body">
                  <span class="dash-item__title">${proxima.titulo}</span>
                  <span class="dash-item__meta">Entrega em ${EDUCORE.formatDate(proxima.prazo)} · Vale ${proxima.valor} pts</span>
                </span>
                <span class="badge badge--${badgeVariant[proxima.status]}">${EDUCORE.STATUS_LABEL[proxima.status]}</span>
              </a>` : `<p class="field-hint">Nenhuma atividade pendente nesta disciplina. 🎉</p>`}
          </div>

          <div class="card card__pad overview-block">
            <h3><i class="fa-solid fa-timeline" aria-hidden="true"></i> Conteúdo estudado</h3>
            <div class="timeline">
              ${aulasDisc.concat([{ titulo: "Início do bimestre", data: "2026-07-01", horario: "", modalidade: "", sala: "" }])
                .sort((a, b) => (b.data + (b.horario || "")).localeCompare(a.data + (a.horario || "")))
                .map((a) => `
                  <div class="timeline-item">
                    <div class="timeline-item__date">${EDUCORE.formatDate(a.data)}</div>
                    <div class="timeline-item__title">${a.titulo}</div>
                    ${a.modalidade ? `<div class="timeline-item__meta">${a.modalidade}${a.sala ? " · " + a.sala : ""}</div>` : ""}
                  </div>`).join("")}
            </div>
          </div>
        </div>

        <div>
          <div class="card card__pad overview-block">
            <h3><i class="fa-solid fa-chalkboard" aria-hidden="true"></i> Últimas aulas</h3>
            ${ultimasAulas.length ? ultimasAulas.map((a) => `
              <div class="dash-item" style="margin-bottom:8px;">
                <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid fa-chalkboard" aria-hidden="true"></i></span>
                <span class="dash-item__body">
                  <span class="dash-item__title">${a.titulo}</span>
                  <span class="dash-item__meta">${EDUCORE.formatDate(a.data)} às ${a.horario}</span>
                </span>
              </div>`).join("") : `<p class="field-hint">Nenhuma aula registrada ainda.</p>`}
          </div>

          <div class="card card__pad overview-block">
            <h3><i class="fa-solid fa-folder-open" aria-hidden="true"></i> Materiais recentes</h3>
            ${materiaisRecentes.length ? materiaisRecentes.map((m) => `
              <div class="dash-material" style="margin-bottom:8px;">
                <span class="dash-material__icon"><i class="fa-solid fa-file" aria-hidden="true"></i></span>
                <span><span class="dash-material__title">${m.titulo}</span><span class="dash-material__meta">${EDUCORE.formatDate(m.data)}</span></span>
              </div>`).join("") : `<p class="field-hint">Nenhum material publicado ainda.</p>`}
          </div>

          <div class="card card__pad overview-block">
            <h3><i class="fa-solid fa-chart-simple" aria-hidden="true"></i> Seu desempenho</h3>
            <div class="dash-stat" style="border:0; padding:0; box-shadow:none;">
              <span class="dash-stat__icon" style="background:${disc.cor}1F; color:${disc.cor}"><i class="fa-solid fa-chart-simple" aria-hidden="true"></i></span>
              <div><div class="dash-stat__value">${media}</div><div class="dash-stat__label">Média atual na disciplina</div></div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---------- Aulas ---------- */
  function renderAulas() {
    qs("#tab-aulas").innerHTML = `
      <div class="card card__pad">
        <div class="dash-list">
          ${aulasDisc.length ? aulasDisc.map((a) => `
            <div class="dash-item">
              <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid fa-chalkboard" aria-hidden="true"></i></span>
              <span class="dash-item__body">
                <span class="dash-item__title">${a.titulo}</span>
                <span class="dash-item__meta">${a.modalidade} · ${a.sala}</span>
              </span>
              <span class="dash-item__aside"><span class="dash-item__time">${EDUCORE.formatDateShort(a.data)}</span><div class="dash-item__meta">${a.horario}</div></span>
            </div>`).join("") : `<div class="empty-state"><i class="fa-solid fa-chalkboard"></i><h3>Nenhuma aula cadastrada</h3><p>As próximas aulas desta disciplina aparecerão aqui.</p></div>`}
        </div>
      </div>`;
  }

  /* ---------- Atividades ---------- */
  function renderAtividades() {
    qs("#tab-atividades").innerHTML = `
      <div class="card card__pad">
        <div class="dash-list">
          ${atividadesDisc.length ? atividadesDisc.map((a) => `
            <a class="dash-item" href="atividade.html?id=${a.id}">
              <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid fa-file-pen" aria-hidden="true"></i></span>
              <span class="dash-item__body">
                <span class="dash-item__title">${a.titulo}</span>
                <span class="dash-item__meta">Entrega ${EDUCORE.formatDate(a.prazo)} · Vale ${a.valor} pts</span>
              </span>
              <span class="badge badge--${badgeVariant[a.status]}"><i class="fa-solid ${EDUCORE.STATUS_ICON[a.status]}" aria-hidden="true"></i>${EDUCORE.STATUS_LABEL[a.status]}</span>
            </a>`).join("") : `<div class="empty-state"><i class="fa-solid fa-list-check"></i><h3>Nenhuma atividade</h3><p>Ainda não há atividades cadastradas para esta disciplina.</p></div>`}
        </div>
      </div>`;
  }

  /* ---------- Materiais ---------- */
  const tipoIcon = { pdf: "fa-file-pdf", video: "fa-circle-play", apresentacao: "fa-display", exercicio: "fa-pen-ruler", livro: "fa-book", link: "fa-link" };
  function renderMateriais() {
    qs("#tab-materiais").innerHTML = `
      <div class="card card__pad">
        <div class="dash-list">
          ${materiaisDisc.length ? materiaisDisc.map((m) => `
            <div class="dash-item">
              <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid ${tipoIcon[m.tipo]}" aria-hidden="true"></i></span>
              <span class="dash-item__body">
                <span class="dash-item__title">${m.titulo}</span>
                <span class="dash-item__meta">${EDUCORE.formatDate(m.data)} · ${m.tamanho}</span>
              </span>
              <button class="btn btn-secondary btn-sm" type="button" data-open-material="${m.titulo}">Abrir</button>
            </div>`).join("") : `<div class="empty-state"><i class="fa-solid fa-folder-open"></i><h3>Nenhum material</h3><p>Ainda não há materiais publicados para esta disciplina.</p></div>`}
        </div>
      </div>`;

    qs("#tab-materiais").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-material]");
      if (btn) EDUCORE.toast(`Abrindo "${btn.dataset.openMaterial}" (simulação).`, "info");
    });
  }

  /* ---------- Notas ---------- */
  function renderNotas() {
    const bimestres = ["b1", "b2", "b3", "b4"];
    const labels = ["1º Bim.", "2º Bim.", "3º Bim.", "4º Bim."];
    const valores = bimestres.map((b) => notasDisc[b]);
    const media = valores.filter((v) => v !== null).reduce((s, v, _i, arr) => s + v / arr.length, 0);

    qs("#tab-notas").innerHTML = `
      <div class="card card__pad">
        <div class="table-scroll">
          <table class="grade-mini-table">
            <thead><tr>${labels.map((l) => `<th>${l}</th>`).join("")}<th>Média</th></tr></thead>
            <tbody><tr>${valores.map((v) => `<td>${v !== null ? v.toFixed(1) : "—"}</td>`).join("")}<td><strong>${media ? media.toFixed(1) : "—"}</strong></td></tr></tbody>
          </table>
        </div>
        <p class="field-hint" style="margin-top:14px;">Veja o histórico completo e o comparativo entre disciplinas na página <a href="notas.html" style="color:var(--color-primary); font-weight:600;">Notas</a>.</p>
      </div>`;
  }

  renderVisao();
  renderAulas();
  renderAtividades();
  renderMateriais();
  renderNotas();

  /* ---------- Alternância de abas ---------- */
  EDUCORE.qsa("#disc-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      EDUCORE.qsa("#disc-tabs button").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      EDUCORE.qsa(".tab-panel").forEach((p) => (p.hidden = true));
      qs(`#tab-${btn.dataset.tab}`).hidden = false;
    });
  });
})();
