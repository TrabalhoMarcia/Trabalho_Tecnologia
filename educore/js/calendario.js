/* ==========================================================================
   EDUCORE — LÓGICA DO CALENDÁRIO
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Calendário");

  const qs = EDUCORE.qs;
  const TIPO_COR = { aula: "var(--color-primary)", prova: "var(--color-danger)", trabalho: "var(--color-warning)", atividade: "var(--color-info)", evento: "var(--color-purple)" };
  const TIPO_LABEL = { aula: "Aula", prova: "Prova", trabalho: "Trabalho", atividade: "Atividade", evento: "Evento escolar" };

  let cursor = new Date(); 
  cursor.setDate(1);

  qs("#cal-weekdays").innerHTML = EDUCORE.DIAS_SEMANA.map((d) => `<span>${d.slice(0, 3)}</span>`).join("");

  function eventosDoDia(dateStr) {
    return EDUCORE_DATA.eventos.filter((e) => e.data === dateStr);
  }

  function renderGrid() {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    qs("#cal-month-label").textContent = cursor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay(); // 0 = domingo
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const todayStr = new Date().toISOString().slice(0, 10);
    let html = "";

    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - startOffset + 1;
      let cellDate, outside = false;
      if (dayNum < 1) { cellDate = new Date(year, month - 1, daysInPrevMonth + dayNum); outside = true; }
      else if (dayNum > daysInMonth) { cellDate = new Date(year, month + 1, dayNum - daysInMonth); outside = true; }
      else { cellDate = new Date(year, month, dayNum); }

      const dateStr = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, "0")}-${String(cellDate.getDate()).padStart(2, "0")}`;
      const eventos = eventosDoDia(dateStr);
      const isToday = dateStr === todayStr;
      const visiveis = eventos.slice(0, 3);
      const resto = eventos.length - visiveis.length;

      html += `
        <div class="cal-cell ${outside ? "is-outside" : ""} ${isToday ? "is-today" : ""}" data-date="${dateStr}">
          <span class="cal-cell__num">${cellDate.getDate()}</span>
          <div class="cal-cell__events">
            ${visiveis.map((ev) => `<button type="button" class="cal-event-pill" data-id="${ev.id}" style="background:${TIPO_COR[ev.tipo]}22; color:${TIPO_COR[ev.tipo]}">${ev.titulo}</button>`).join("")}
            ${resto > 0 ? `<button type="button" class="cal-more" data-date="${dateStr}">+${resto} mais</button>` : ""}
          </div>
        </div>`;
    }
    qs("#cal-grid").innerHTML = html;
  }

  function renderUpcoming() {
    const todayStr = new Date().toISOString().slice(0, 10);
    const proximos = EDUCORE_DATA.eventos
      .filter((e) => e.data >= todayStr)
      .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario))
      .slice(0, 6);

    qs("#cal-upcoming").innerHTML = proximos.length ? proximos.map((ev) => `
      <button type="button" class="dash-item" data-id="${ev.id}" style="width:100%; text-align:left; border:1px solid var(--border-color); background:none;">
        <span class="dash-item__icon" style="background:${TIPO_COR[ev.tipo]}22; color:${TIPO_COR[ev.tipo]}"><i class="fa-solid fa-calendar-day" aria-hidden="true"></i></span>
        <span class="dash-item__body">
          <span class="dash-item__title">${ev.titulo}</span>
          <span class="dash-item__meta">${TIPO_LABEL[ev.tipo]} · ${EDUCORE.formatDate(ev.data)}</span>
        </span>
        <span class="dash-item__time">${ev.horario}</span>
      </button>`).join("") : `<div class="empty-state"><i class="fa-solid fa-calendar-check"></i><h3>Nenhum evento futuro</h3><p>Você está em dia com o calendário.</p></div>`;
  }

  function showEventModal(eventos, dataRef) {
    const host = qs("#event-modal-host");
    host.innerHTML = `
      <div class="modal-overlay" id="ev-overlay">
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal__header">
            <h3>${dataRef ? EDUCORE.formatDate(dataRef) : "Detalhes do evento"}</h3>
            <button class="modal__close" id="ev-close" aria-label="Fechar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
          </div>
          <div class="event-modal-list">
            ${eventos.map((ev) => `
              <div class="event-modal-item">
                <span class="event-modal-item__dot" style="background:${TIPO_COR[ev.tipo]}"></span>
                <div>
                  <div class="event-modal-item__title">${ev.titulo}</div>
                  <div class="event-modal-item__meta">${TIPO_LABEL[ev.tipo]} · ${EDUCORE.formatDate(ev.data)} às ${ev.horario}${ev.disciplinaId ? " · " + EDUCORE.getDisciplina(ev.disciplinaId).nome : ""}</div>
                </div>
              </div>`).join("")}
          </div>
        </div>
      </div>`;
    const close = () => { host.innerHTML = ""; };
    qs("#ev-close").addEventListener("click", close);
    qs("#ev-overlay").addEventListener("click", (e) => { if (e.target.id === "ev-overlay") close(); });
  }

  qs("#cal-grid").addEventListener("click", (e) => {
    const pill = e.target.closest(".cal-event-pill");
    if (pill) { showEventModal(EDUCORE_DATA.eventos.filter((ev) => ev.id === pill.dataset.id), null); return; }
    const more = e.target.closest(".cal-more");
    if (more) { showEventModal(eventosDoDia(more.dataset.date), more.dataset.date); }
  });

  qs("#cal-upcoming").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-id]");
    if (btn) showEventModal(EDUCORE_DATA.eventos.filter((ev) => ev.id === btn.dataset.id), null);
  });

  qs("#cal-prev").addEventListener("click", () => { cursor.setMonth(cursor.getMonth() - 1); renderGrid(); });
  qs("#cal-next").addEventListener("click", () => { cursor.setMonth(cursor.getMonth() + 1); renderGrid(); });
  qs("#cal-today").addEventListener("click", () => { cursor = new Date(); cursor.setDate(1); renderGrid(); });

  renderGrid();
  renderUpcoming();
})();
