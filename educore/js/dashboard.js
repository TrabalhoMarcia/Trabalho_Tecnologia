/* ==========================================================================
   EDUCORE — LÓGICA DO DASHBOARD
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Início");

  const qs = EDUCORE.qs;
  const profile = EDUCORE.getProfile();
 
  qs("#saudacao").textContent = `Olá, ${profile.primeiroNome}! 👋`;
  qs("#dash-data").textContent = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });

  /* ---------- Estado de carregamento (skeleton) ---------- */
  const skeletonBlock = (h) => `<div class="skeleton" style="height:${h}px; border-radius:12px; margin-bottom:10px;"></div>`;
  qs("#dash-stats").innerHTML = Array.from({ length: 4 }).map(() => `<div class="skeleton" style="height:78px; border-radius:18px;"></div>`).join("");
  qs("#dash-atividades").innerHTML = skeletonBlock(56) + skeletonBlock(56) + skeletonBlock(56);
  qs("#dash-aulas").innerHTML = skeletonBlock(56) + skeletonBlock(56) + skeletonBlock(56);
  qs("#dash-chart").innerHTML = `<div class="skeleton" style="height:220px; border-radius:12px;"></div>`;
  qs("#dash-materiais").innerHTML = skeletonBlock(50) + skeletonBlock(50) + skeletonBlock(50);

  setTimeout(montarDashboard, 380);

  function montarDashboard() {

  /* ---------- Estatísticas ---------- */
  const atividades = EDUCORE.getAllActivities();
  const concluidas = atividades.filter((a) => a.status === "concluida");
  const pendentes = atividades.filter((a) => a.status === "pendente" || a.status === "em-andamento");
  const mediaGeral = (
    Object.values(EDUCORE_DATA.notas).flatMap((n) => Object.values(n).filter((v) => v !== null))
      .reduce((sum, v, _i, arr) => sum + v / arr.length, 0)
  ).toFixed(1);

  const stats = [
    { icon: "fa-chart-simple", label: "Média geral", value: mediaGeral, color: "var(--color-primary)", bg: "var(--color-primary-100)" },
    { icon: "fa-circle-check", label: "Atividades concluídas", value: concluidas.length, color: "var(--color-success)", bg: "var(--color-success-bg)" },
    { icon: "fa-circle-exclamation", label: "Atividades pendentes", value: pendentes.length, color: "var(--color-warning)", bg: "var(--color-warning-bg)" },
    { icon: "fa-calendar-check", label: "Frequência", value: profile.frequencia + "%", color: "var(--color-info)", bg: "var(--color-info-bg)" }
  ];
  qs("#dash-stats").innerHTML = stats.map((s) => `
    <div class="dash-stat">
      <span class="dash-stat__icon" style="background:${s.bg}; color:${s.color}"><i class="fa-solid ${s.icon}" aria-hidden="true"></i></span>
      <div>
        <div class="dash-stat__value">${s.value}</div>
        <div class="dash-stat__label">${s.label}</div>
      </div>
    </div>`).join("");

  /* ---------- Próximas atividades ---------- */
  const proximasAtividades = atividades
    .filter((a) => a.status !== "concluida")
    .sort((a, b) => new Date(a.prazo) - new Date(b.prazo))
    .slice(0, 4);

  const badgeVariant = { pendente: "warning", "em-andamento": "info", concluida: "success", atrasada: "danger" };

  qs("#dash-atividades").innerHTML = proximasAtividades.length
    ? proximasAtividades.map((a) => {
        const disc = EDUCORE.getDisciplina(a.disciplinaId);
        return `
        <a class="dash-item" href="atividade.html?id=${a.id}">
          <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid ${disc.icone}" aria-hidden="true"></i></span>
          <span class="dash-item__body">
            <span class="dash-item__title">${a.titulo}</span>
            <span class="dash-item__meta">${disc.nome} · Entrega ${EDUCORE.formatDate(a.prazo)}</span>
          </span>
          <span class="dash-item__aside">
            <span class="badge badge--${badgeVariant[a.status]}"><i class="fa-solid ${EDUCORE.STATUS_ICON[a.status]}" aria-hidden="true"></i>${EDUCORE.STATUS_LABEL[a.status]}</span>
          </span>
        </a>`;
      }).join("")
    : `<div class="empty-state"><i class="fa-solid fa-champagne-glasses"></i><h3>Tudo em dia!</h3><p>Você não tem atividades pendentes no momento.</p></div>`;

  /* ---------- Próximas aulas ---------- */
  const hojeStr = new Date().toISOString().slice(0, 10);
  const proximasAulas = EDUCORE_DATA.aulas
    .filter((a) => a.data >= hojeStr)
    .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario))
    .slice(0, 4);

  qs("#dash-aulas").innerHTML = proximasAulas.length
    ? proximasAulas.map((a) => {
        const disc = EDUCORE.getDisciplina(a.disciplinaId);
        const prof = EDUCORE.getProfessor(disc.professorId);
        return `
        <div class="dash-item">
          <span class="dash-item__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid ${disc.icone}" aria-hidden="true"></i></span>
          <span class="dash-item__body">
            <span class="dash-item__title">${disc.nome}</span>
            <span class="dash-item__meta">${prof.nome} · ${a.modalidade} · ${a.sala}</span>
          </span>
          <span class="dash-item__aside">
            <span class="dash-item__time">${EDUCORE.formatDateShort(a.data)}</span>
            <div class="dash-item__meta">${a.horario}</div>
          </span>
        </div>`;
      }).join("")
    : `<div class="empty-state"><i class="fa-solid fa-mug-hot"></i><h3>Sem aulas agendadas</h3><p>Nenhuma aula futura encontrada no seu calendário.</p></div>`;

  /* ---------- Gráfico de evolução das notas ---------- */
  renderChart();
  function renderChart() {
    const data = EDUCORE_DATA.evolucaoNotas;
    const W = 640, H = 220, padL = 32, padR = 16, padT = 20, padB = 30;
    const minV = 0, maxV = 10;
    const stepX = (W - padL - padR) / (data.length - 1);
    const y = (v) => padT + (H - padT - padB) * (1 - (v - minV) / (maxV - minV));
    const points = data.map((d, i) => [padL + i * stepX, y(d.media)]);
    const pathD = points.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    const areaD = pathD + ` L${points[points.length - 1][0]},${H - padB} L${points[0][0]},${H - padB} Z`;

    const gridLines = [0, 2.5, 5, 7.5, 10].map((v) => `
      <line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="var(--border-color)" stroke-width="1" />
      <text x="4" y="${y(v) + 4}" font-size="10" fill="var(--text-muted)" font-family="var(--font-body)">${v}</text>
    `).join("");

    const dots = points.map((p, i) => `
      <circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--color-primary)" stroke="var(--bg-surface)" stroke-width="2">
        <title>${data[i].mes}: ${data[i].media}</title>
      </circle>
      <text x="${p[0]}" y="${H - padB + 18}" font-size="11" fill="var(--text-secondary)" text-anchor="middle" font-family="var(--font-body)">${data[i].mes}</text>
    `).join("");

    qs("#dash-chart").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaD}" fill="url(#areaFill)" />
        <path d="${pathD}" fill="none" stroke="var(--color-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${dots}
      </svg>`;
  }

  /* ---------- Continue estudando ---------- */
  const recomendados = EDUCORE_DATA.materiais.slice(0, 4);
  const tipoIcon = { pdf: "fa-file-pdf", video: "fa-circle-play", apresentacao: "fa-display", exercicio: "fa-pen-ruler", livro: "fa-book", link: "fa-link" };
  qs("#dash-materiais").innerHTML = recomendados.map((m) => {
    const disc = EDUCORE.getDisciplina(m.disciplinaId);
    return `
      <a class="dash-material" href="materiais.html">
        <span class="dash-material__icon"><i class="fa-solid ${tipoIcon[m.tipo]}" aria-hidden="true"></i></span>
        <span>
          <span class="dash-material__title">${m.titulo}</span>
          <span class="dash-material__meta">${disc.nome}</span>
        </span>
      </a>`;
  }).join("");

  } // fim de montarDashboard()
})();
