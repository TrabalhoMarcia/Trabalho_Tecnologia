/* ==========================================================================
   EDUCORE — LÓGICA DA PÁGINA INDIVIDUAL DE ATIVIDADE
   ========================================================================== */

(() => {
  if (!EDUCORE.requireAuth()) return;

  const qs = EDUCORE.qs;
  const root = qs("#atividade-root");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const atividade = id ? EDUCORE.getActivity(id) : null;

  if (!atividade) {
    EDUCORE.initLayout("Atividade");
    root.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h3>Atividade não encontrada</h3><p>Volte para a lista de atividades e selecione uma atividade válida.</p></div>`;
    return;
  }

  const disc = EDUCORE.getDisciplina(atividade.disciplinaId);
  const prof = EDUCORE.getProfessor(atividade.professorId);
  EDUCORE.initLayout(atividade.titulo);

  const badgeVariant = { pendente: "warning", "em-andamento": "info", concluida: "success", atrasada: "danger" };
  const respostasSalvas = atividade.respostas || {};

  function renderHero() {
    return `
      <div class="atv-hero">
        <div class="atv-hero__main">
          <span class="atv-hero__icon" style="background:${disc.cor}22; color:${disc.cor}"><i class="fa-solid ${disc.icone}" aria-hidden="true"></i></span>
          <div>
            <h2 class="atv-hero__title">${atividade.titulo}</h2>
            <div class="atv-hero__meta">
              <span><i class="fa-solid fa-book" aria-hidden="true"></i>${disc.nome}</span>
              <span><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>${prof.nome}</span>
              <span><i class="fa-solid fa-clock" aria-hidden="true"></i>Prazo: ${EDUCORE.formatDate(atividade.prazo)} às ${EDUCORE.formatTime(atividade.prazo)}</span>
              <span><i class="fa-solid fa-star" aria-hidden="true"></i>Vale ${atividade.valor} pts</span>
            </div>
          </div>
        </div>
        <div class="atv-hero__actions">
          <span class="badge badge--${badgeVariant[atividade.status]}"><i class="fa-solid ${EDUCORE.STATUS_ICON[atividade.status]}" aria-hidden="true"></i>${EDUCORE.STATUS_LABEL[atividade.status]}</span>
        </div>
      </div>`;
  }

  function renderResultBanner() {
    if (atividade.status !== "concluida") return "";
    const nota = atividade.nota != null ? atividade.nota : "—";
    return `
      <div class="result-banner result-banner--success">
        <i class="fa-solid fa-circle-check result-banner__icon" aria-hidden="true"></i>
        <div>
          <div class="result-banner__title">Atividade enviada com sucesso</div>
          <div class="result-banner__sub">${atividade.nota != null ? `Sua nota: <strong>${nota}</strong> de ${atividade.valor} pts` : "Sua atividade foi recebida e está aguardando correção do professor."}</div>
        </div>
      </div>`;
  }

  function renderDescricaoArquivos() {
    return `
      <div class="card card__pad atv-desc">
        <h3 style="margin-bottom:10px; font-size:0.98rem;">Descrição</h3>
        <p>${atividade.descricao}</p>
        ${atividade.arquivos && atividade.arquivos.length ? `
          <div class="atv-files">
            ${atividade.arquivos.map((f) => `
              <div class="atv-file">
                <i class="fa-solid fa-paperclip" aria-hidden="true"></i>
                <span class="atv-file__name">${f.nome}</span>
                <span class="atv-file__size">${f.tamanho}</span>
                <button class="btn btn-ghost btn-sm" type="button" data-download="${f.nome}">Baixar</button>
              </div>`).join("")}
          </div>` : ""}
      </div>`;
  }

  function renderQuestao(qz, index, readOnly) {
    const respostaSalva = respostasSalvas[qz.id];
    let corpo = "";

    if (qz.tipo === "multipla") {
      corpo = `
        <div class="option-list" data-qid="${qz.id}" data-tipo="multipla">
          ${qz.opcoes.map((op, i) => {
            let cls = "option-item";
            if (readOnly) {
              if (i === qz.correta) cls += " is-correct";
              else if (respostaSalva == i) cls += " is-incorrect";
            }
            return `
            <label class="${cls}">
              <input type="radio" name="${qz.id}" value="${i}" ${respostaSalva == i ? "checked" : ""} ${readOnly ? "disabled" : ""}>
              <span>${op}</span>
            </label>`;
          }).join("")}
        </div>`;
    } else if (qz.tipo === "vf") {
      const vfClass = (valorOpcao) => {
        if (!readOnly) return "";
        if (valorOpcao === qz.correta) return "is-correct";
        if (respostaSalva === valorOpcao) return "is-incorrect";
        return "";
      };
      corpo = `
        <div class="vf-options" data-qid="${qz.id}" data-tipo="vf">
          <label class="${vfClass(true)}">
            <input type="radio" name="${qz.id}" value="true" ${respostaSalva === true ? "checked" : ""} ${readOnly ? "disabled" : ""}>
            <span><i class="fa-solid fa-check" aria-hidden="true"></i> Verdadeiro</span>
          </label>
          <label class="${vfClass(false)}">
            <input type="radio" name="${qz.id}" value="false" ${respostaSalva === false ? "checked" : ""} ${readOnly ? "disabled" : ""}>
            <span><i class="fa-solid fa-xmark" aria-hidden="true"></i> Falso</span>
          </label>
        </div>`;
    } else {
      corpo = `
        <div data-qid="${qz.id}" data-tipo="discursiva">
          <textarea class="field-input" rows="4" placeholder="Digite sua resposta..." ${readOnly ? "disabled" : ""}>${respostaSalva || ""}</textarea>
        </div>`;
    }

    return ` 
      <div class="card card__pad question-card">
        <div class="question-card__head">
          <span class="question-number">${index + 1}</span>
          <span class="badge badge--neutral">${qz.tipo === "multipla" ? "Múltipla escolha" : qz.tipo === "vf" ? "Verdadeiro ou falso" : "Discursiva"}</span>
        </div>
        <p class="question-card__enunciado">${qz.enunciado}</p>
        ${corpo}
      </div>`;
  }

  function renderQuestoes(readOnly) {
    return atividade.questoes.map((qz, i) => renderQuestao(qz, i, readOnly)).join("");
  }

  function renderSubmitBar() {
    if (atividade.status === "concluida") return "";
    return `
      <div class="atv-submit-bar">
        <p><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Suas respostas serão salvas neste dispositivo. Revise antes de enviar.</p>
        <button class="btn btn-primary" id="btn-enviar" type="button"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Enviar atividade</button>
      </div>`;
  }

  function render() {
    const readOnly = atividade.status === "concluida";
    root.innerHTML = `
      ${renderHero()}
      ${renderResultBanner()}
      ${renderDescricaoArquivos()}
      <div id="questoes-wrap">${renderQuestoes(readOnly)}</div>
      ${renderSubmitBar()}
    `;

    root.querySelectorAll("[data-download]").forEach((btn) => {
      btn.addEventListener("click", () => EDUCORE.toast(`Baixando "${btn.dataset.download}" (simulação).`, "info"));
    });

    const enviarBtn = qs("#btn-enviar");
    if (enviarBtn) enviarBtn.addEventListener("click", abrirConfirmacao);
  }

  function coletarRespostas() {
    const respostas = {};
    atividade.questoes.forEach((qz) => {
      if (qz.tipo === "multipla" || qz.tipo === "vf") {
        const checked = root.querySelector(`input[name="${qz.id}"]:checked`);
        if (checked) respostas[qz.id] = qz.tipo === "vf" ? checked.value === "true" : Number(checked.value);
      } else {
        const textarea = root.querySelector(`[data-qid="${qz.id}"] textarea`);
        if (textarea) respostas[qz.id] = textarea.value.trim();
      }
    });
    return respostas;
  }

  function calcularNota(respostas) {
    const objetivas = atividade.questoes.filter((q) => q.tipo === "multipla" || q.tipo === "vf");
    if (!objetivas.length) return null; // depende de correção manual (discursiva)
    let acertos = 0;
    objetivas.forEach((qz) => {
      const resp = respostas[qz.id];
      if (resp === qz.correta) acertos++;
    });
    const proporcao = acertos / objetivas.length;
    return Math.round(proporcao * atividade.valor * 10) / 10;
  }

  function abrirConfirmacao() {
    const respostas = coletarRespostas();
    const totalQuestoes = atividade.questoes.length;
    const respondidas = Object.keys(respostas).filter((k) => respostas[k] !== "" && respostas[k] !== undefined).length;

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal__header">
          <h3 id="modal-title">Confirmar envio</h3>
          <button class="modal__close" id="modal-close" aria-label="Fechar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.6;">
          Você respondeu <strong>${respondidas} de ${totalQuestoes}</strong> questões. Após o envio, não será possível alterar suas respostas. Deseja continuar?
        </p>
        ${respondidas < totalQuestoes ? `<p style="font-size:0.82rem; color:var(--color-warning); margin-top:10px;"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Há questões não respondidas.</p>` : ""}
        <div class="modal__actions">
          <button class="btn btn-secondary" id="modal-cancel">Revisar respostas</button>
          <button class="btn btn-primary" id="modal-confirm"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Confirmar envio</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const close = () => overlay.remove();
    overlay.querySelector("#modal-close").addEventListener("click", close);
    overlay.querySelector("#modal-cancel").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

    overlay.querySelector("#modal-confirm").addEventListener("click", () => {
      const nota = calcularNota(respostas);
      EDUCORE.setActivityState(atividade.id, { status: "concluida", respostas, nota });
      close();
      EDUCORE.toast("Atividade enviada com sucesso!", "sucesso");
      const atualizada = EDUCORE.getActivity(atividade.id);
      Object.assign(atividade, atualizada);
      render();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  render();
})();
