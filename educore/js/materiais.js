/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA DE MATERIAIS
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Materiais");

  const qs = EDUCORE.qs;
  const grid = qs("#mat-grid");
  const emptyEl = qs("#mat-empty");
  const searchInput = qs("#mat-search");
  const discSelect = qs("#mat-filter-disciplina");
  let tipoFiltro = "";

  discSelect.innerHTML += EDUCORE_DATA.disciplinas.map((d) => `<option value="${d.id}">${d.nome}</option>`).join("");

  const tipoIcon = { pdf: "fa-file-pdf", video: "fa-circle-play", apresentacao: "fa-display", exercicio: "fa-pen-ruler", livro: "fa-book", link: "fa-link" };
  const tipoLabel = { pdf: "PDF", video: "Vídeo", apresentacao: "Apresentação", exercicio: "Exercício", livro: "Livro digital", link: "Link" };

  function render() {
    const term = searchInput.value.trim().toLowerCase(); 
    let list = EDUCORE_DATA.materiais.filter((m) => {
      const disc = EDUCORE.getDisciplina(m.disciplinaId);
      const matchTerm = !term || m.titulo.toLowerCase().includes(term) || disc.nome.toLowerCase().includes(term);
      const matchTipo = !tipoFiltro || m.tipo === tipoFiltro;
      const matchDisc = !discSelect.value || m.disciplinaId === discSelect.value;
      return matchTerm && matchTipo && matchDisc;
    });

    if (!list.length) {
      grid.hidden = true;
      emptyEl.hidden = false;
      emptyEl.innerHTML = `<div class="empty-state"><i class="fa-solid fa-folder-open"></i><h3>Nenhum material encontrado</h3><p>Tente ajustar a busca ou os filtros selecionados.</p></div>`;
      return;
    }
    grid.hidden = false;
    emptyEl.hidden = true;

    const favoritos = EDUCORE.getFavorites();

    grid.innerHTML = list.map((m) => {
      const disc = EDUCORE.getDisciplina(m.disciplinaId);
      const prof = EDUCORE.getProfessor(m.professorId);
      const isFav = favoritos.includes(m.id);
      return `
      <article class="card card--hover mat-card">
        <div class="mat-card__top">
          <span class="mat-card__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid ${tipoIcon[m.tipo]}" aria-hidden="true"></i></span>
          <h3 class="mat-card__title">${m.titulo}</h3>
          <button class="mat-card__fav ${isFav ? "is-active" : ""}" type="button" data-fav="${m.id}" aria-label="Favoritar material">
            <i class="fa-solid fa-star" aria-hidden="true"></i>
          </button>
        </div>
        <div class="mat-card__meta">
          <span><i class="fa-solid fa-book" aria-hidden="true"></i>${disc.nome}</span>
          <span><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>${prof.nome}</span>
        </div>
        <div class="mat-card__meta">
          <span><i class="fa-solid fa-calendar" aria-hidden="true"></i>${EDUCORE.formatDate(m.data)}</span>
          <span class="badge badge--neutral">${tipoLabel[m.tipo]} · ${m.tamanho}</span>
        </div>
        <div class="mat-card__footer">
          <button class="btn btn-primary btn-sm btn-block" type="button" data-open="${m.titulo}"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Abrir</button>
        </div>
      </article>`;
    }).join("");
  }

  grid.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      const active = EDUCORE.toggleFavorite(favBtn.dataset.fav);
      favBtn.classList.toggle("is-active", active);
      EDUCORE.toast(active ? "Material adicionado aos favoritos." : "Material removido dos favoritos.", "sucesso", 2200);
      return;
    }
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) EDUCORE.toast(`Abrindo "${openBtn.dataset.open}" (simulação).`, "info");
  });

  searchInput.addEventListener("input", render);
  discSelect.addEventListener("change", render);
  EDUCORE.qsa("#mat-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      EDUCORE.qsa("#mat-tabs button").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      tipoFiltro = btn.dataset.tipo;
      render();
    });
  });

  render();
})();
