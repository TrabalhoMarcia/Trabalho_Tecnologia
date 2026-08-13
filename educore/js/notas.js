/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA DE NOTAS
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;
  EDUCORE.initLayout("Notas");

  const qs = EDUCORE.qs;
  const profile = EDUCORE.getProfile();
  const disciplinas = EDUCORE.getDisciplinasComProfessor();

  const mediasPorDisciplina = disciplinas.map((d) => {
    const notas = EDUCORE_DATA.notas[d.id] || {};
    const valores = Object.values(notas).filter((v) => v !== null);
    const media = valores.length ? valores.reduce((s, v) => s + v, 0) / valores.length : null;
    return { ...d, notas, media };
  });

  const todasNotas = mediasPorDisciplina.flatMap((d) => Object.values(d.notas).filter((v) => v !== null));
  const mediaGeral = (todasNotas.reduce((s, v) => s + v, 0) / todasNotas.length).toFixed(1);
  const maiorNota = Math.max(...todasNotas).toFixed(1);
  const menorNota = Math.min(...todasNotas).toFixed(1); 

  /* ---------- Cards resumo ---------- */
  qs("#notas-stats").innerHTML = [
    { icon: "fa-chart-simple", label: "Média geral", value: mediaGeral, color: "var(--color-primary)", bg: "var(--color-primary-100)" },
    { icon: "fa-arrow-trend-up", label: "Maior nota", value: maiorNota, color: "var(--color-success)", bg: "var(--color-success-bg)" },
    { icon: "fa-arrow-trend-down", label: "Menor nota", value: menorNota, color: "var(--color-danger)", bg: "var(--color-danger-bg)" },
    { icon: "fa-calendar-check", label: "Frequência", value: profile.frequencia + "%", color: "var(--color-info)", bg: "var(--color-info-bg)" }
  ].map((s) => `
    <div class="dash-stat">
      <span class="dash-stat__icon" style="background:${s.bg}; color:${s.color}"><i class="fa-solid ${s.icon}" aria-hidden="true"></i></span>
      <div><div class="dash-stat__value">${s.value}</div><div class="dash-stat__label">${s.label}</div></div>
    </div>`).join("");

  /* ---------- Tabela de boletim ---------- */
  qs("#notas-table").innerHTML = `
    <thead><tr><th>Disciplina</th><th>1º Bim.</th><th>2º Bim.</th><th>3º Bim.</th><th>4º Bim.</th><th>Média</th></tr></thead>
    <tbody>
      ${mediasPorDisciplina.map((d) => `
        <tr>
          <td class="notas-disc"><span class="disc-dot" style="background:${d.cor}"></span>${d.nome}</td>
          ${["b1", "b2", "b3", "b4"].map((b) => {
            const v = d.notas[b];
            const cls = v === null ? "" : v >= 7 ? "nota-value nota-value--high" : v < 6 ? "nota-value nota-value--low" : "nota-value";
            return `<td><span class="${cls}">${v !== null ? v.toFixed(1) : "—"}</span></td>`;
          }).join("")}
          <td class="notas-media">${d.media !== null ? d.media.toFixed(1) : "—"}</td>
        </tr>`).join("")}
    </tbody>`;

  /* ---------- Gráfico de barras por disciplina ---------- */
  qs("#notas-chart").innerHTML = mediasPorDisciplina.map((d) => {
    const pct = d.media !== null ? (d.media / 10) * 100 : 0;
    return `
      <div class="notas-bar-row">
        <span class="notas-bar-row__label" title="${d.nome}">${d.nome}</span>
        <span class="notas-bar-row__track"><span class="notas-bar-row__fill" style="width:${pct}%; background:${d.cor}"></span></span>
        <span class="notas-bar-row__value">${d.media !== null ? d.media.toFixed(1) : "—"}</span>
      </div>`;
  }).join("");

  /* ---------- Insights automáticos ---------- */
  const insights = [];
  mediasPorDisciplina.forEach((d) => {
    const { b1, b3 } = d.notas;
    if (b1 !== null && b3 !== null) {
      if (b3 - b1 >= 0.6) insights.push({ tipo: "positive", icon: "fa-arrow-trend-up", texto: `Você apresentou evolução em <strong>${d.nome}</strong> nas últimas avaliações.` });
      else if (b1 - b3 >= 0.6) insights.push({ tipo: "warning", icon: "fa-triangle-exclamation", texto: `Sua nota em <strong>${d.nome}</strong> caiu em relação ao início do bimestre. Vale revisar o conteúdo recente.` });
    }
    if (d.media !== null && d.media < 6) insights.push({ tipo: "warning", icon: "fa-circle-exclamation", texto: `Sua média em <strong>${d.nome}</strong> está abaixo de 6,0. Considere buscar reforço nessa disciplina.` });
    if (d.media !== null && d.media >= 9) insights.push({ tipo: "positive", icon: "fa-star", texto: `Excelente desempenho em <strong>${d.nome}</strong>, com média de ${d.media.toFixed(1)}!` });
  });
  insights.push({ tipo: "info", icon: "fa-lightbulb", texto: `Sua frequência geral está em <strong>${profile.frequencia}%</strong>, acima do mínimo exigido de 75%.` });

  qs("#notas-insights").innerHTML = insights.slice(0, 6).map((i) => `
    <div class="insight-item insight-item--${i.tipo}">
      <i class="fa-solid ${i.icon}" aria-hidden="true"></i>
      <span>${i.texto}</span>
    </div>`).join("");
})();
