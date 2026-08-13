/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA DE ATIVIDADES
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Atividades");

  const qs = EDUCORE.qs;
  const listEl = qs("#atv-list");
  const emptyEl = qs("#atv-empty");
  const discSelect = qs("#filter-disciplina");
  const dateSelect = qs("#filter-data");

  let statusFiltro = "todas"; 

  discSelect.innerHTML += EDUCORE_DATA.disciplinas.map((d) => `<option value="${d.id}">${d.nome}</option>`).join("");

  const badgeVariant = { pendente: "warning", "em-andamento": "info", concluida: "success", atrasada: "danger" };

  function render() {
    let list = EDUCORE.getAllActivities();

    if (statusFiltro !== "todas") list = list.filter((a) => a.status === statusFiltro);
    if (discSelect.value) list = list.filter((a) => a.disciplinaId === discSelect.value);

    if (dateSelect.value === "7" || dateSelect.value === "30") {
      const dias = Number(dateSelect.value);
      list = list.filter((a) => {
        const restantes = EDUCORE.diasRestantes(a.prazo);
        return restantes >= 0 && restantes <= dias;
      });
    } else if (dateSelect.value === "passado") {
      list = list.filter((a) => EDUCORE.diasRestantes(a.prazo) < 0);
    }

    list.sort((a, b) => new Date(a.prazo) - new Date(b.prazo));

    if (!list.length) {
      listEl.hidden = true;
      emptyEl.hidden = false;
      emptyEl.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-inbox" aria-hidden="true"></i>
          <h3>Nenhuma atividade encontrada</h3>
          <p>Ajuste os filtros acima ou volte para "Todas" para ver o restante das atividades.</p>
        </div>`;
      return;
    }
    listEl.hidden = false;
    emptyEl.hidden = true;

    listEl.innerHTML = list.map((a) => {
      const disc = EDUCORE.getDisciplina(a.disciplinaId);
      const restantes = EDUCORE.diasRestantes(a.prazo);
      let prazoTexto = EDUCORE.formatDate(a.prazo);
      if (a.status !== "concluida") {
        if (restantes === 0) prazoTexto += " · Vence hoje";
        else if (restantes > 0) prazoTexto += ` · em ${restantes} dia${restantes > 1 ? "s" : ""}`;
        else prazoTexto += ` · atrasada há ${Math.abs(restantes)} dia${Math.abs(restantes) > 1 ? "s" : ""}`;
      }
      return `
        <a class="atv-card" href="atividade.html?id=${a.id}">
          <span class="atv-card__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid ${disc.icone}" aria-hidden="true"></i></span>
          <span class="atv-card__body">
            <span class="atv-card__title">${a.titulo}</span>
            <span class="atv-card__meta">
              <span><i class="fa-solid fa-book" aria-hidden="true"></i>${disc.nome}</span>
              <span><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>${EDUCORE.getProfessor(a.professorId).nome}</span>
              <span><i class="fa-solid fa-clock" aria-hidden="true"></i>${prazoTexto}</span>
            </span>
          </span>
          <span class="atv-card__aside">
            <span class="atv-card__value">Valor<strong>${a.status === "concluida" && a.nota != null ? a.nota.toFixed(1) + "/" + a.valor : a.valor + " pts"}</strong></span>
            <span class="badge badge--${badgeVariant[a.status]}"><i class="fa-solid ${EDUCORE.STATUS_ICON[a.status]}" aria-hidden="true"></i>${EDUCORE.STATUS_LABEL[a.status]}</span>
          </span>
        </a>`;
    }).join("");
  }

  EDUCORE.qsa("#status-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      EDUCORE.qsa("#status-tabs button").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      statusFiltro = btn.dataset.status;
      render();
    });
  });

  discSelect.addEventListener("change", render);
  dateSelect.addEventListener("change", render);
  qs("#clear-filters").addEventListener("click", () => {
    discSelect.value = "";
    dateSelect.value = "";
    statusFiltro = "todas";
    EDUCORE.qsa("#status-tabs button").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
    qs('#status-tabs button[data-status="todas"]').classList.add("is-active");
    qs('#status-tabs button[data-status="todas"]').setAttribute("aria-selected", "true");
    render();
  });

  render();
})();
