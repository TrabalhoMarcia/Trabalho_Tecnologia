/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA DE DISCIPLINAS
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Disciplinas");

  const qs = EDUCORE.qs;
  const grid = qs("#disc-grid");
  const emptyEl = qs("#disc-empty");
  const searchInput = qs("#disc-search-input");
  const sortSelect = qs("#disc-sort");

  function render() {
    const term = searchInput.value.trim().toLowerCase();
    const sortBy = sortSelect.value;

    let list = EDUCORE.getDisciplinasComProfessor();
    if (term) { 
      list = list.filter((d) => d.nome.toLowerCase().includes(term) || d.professor.nome.toLowerCase().includes(term));
    }

    if (sortBy === "nome") list = list.slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    if (sortBy === "progresso") list = list.slice().sort((a, b) => b.progresso - a.progresso);
    if (sortBy === "pendencias") list = list.slice().sort((a, b) => b.atividadesPendentes - a.atividadesPendentes);

    if (!list.length) {
      grid.hidden = true;
      emptyEl.hidden = false;
      emptyEl.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <h3>Nenhuma disciplina encontrada</h3>
          <p>Tente buscar por outro nome de disciplina ou professor.</p>
        </div>`;
      return;
    }
    grid.hidden = false;
    emptyEl.hidden = true;

    grid.innerHTML = list.map((d) => `
      <article class="card card--hover disc-card">
        <div class="disc-card__top">
          <span class="disc-card__icon" style="background:${d.cor}1F; color:${d.cor}"><i class="fa-solid ${d.icone}" aria-hidden="true"></i></span>
          ${d.atividadesPendentes > 0
            ? `<span class="badge badge--warning disc-card__pending"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>${d.atividadesPendentes} pendente${d.atividadesPendentes > 1 ? "s" : ""}</span>`
            : `<span class="badge badge--success disc-card__pending"><i class="fa-solid fa-circle-check" aria-hidden="true"></i>Em dia</span>`}
        </div>
        <div>
          <h3 class="disc-card__name">${d.nome}</h3>
          <p class="disc-card__teacher"><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>${d.professor.nome}</p>
        </div>
        <div>
          <div class="disc-card__progress-row"><span>Progresso</span><strong>${d.progresso}%</strong></div>
          <div class="progress-bar"><div class="progress-bar__fill" style="width:${d.progresso}%; background:${d.cor}"></div></div>
        </div>
        <div class="disc-card__footer">
          <a class="btn btn-primary" href="disciplina.html?id=${d.id}">Acessar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        </div>
      </article>
    `).join("");
  }

  searchInput.addEventListener("input", render);
  sortSelect.addEventListener("change", render);
  render();
})();
