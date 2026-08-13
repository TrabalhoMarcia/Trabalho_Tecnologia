/* ==========================================================================
   EDUCORE — LÓGICA DA TELA DE LOGIN
   ========================================================================== */

(() => {
  // Se já estiver autenticado, vai direto para o dashboard.
  const auth = EDUCORE.getAuth();
  if (auth && auth.logado) {
    window.location.href = "dashboard.html";
    return;
  }

  const qs = EDUCORE.qs;
  let perfilSelecionado = "aluno";

  const roleAluno = qs("#role-aluno");
  const roleProfessor = qs("#role-professor");

  function setRole(role) {
    perfilSelecionado = role;
    const isAluno = role === "aluno";
    roleAluno.classList.toggle("is-active", isAluno);
    roleAluno.setAttribute("aria-selected", String(isAluno));
    roleProfessor.classList.toggle("is-active", !isAluno); 
    roleProfessor.setAttribute("aria-selected", String(!isAluno));
  }
  roleAluno.addEventListener("click", () => setRole("aluno"));
  roleProfessor.addEventListener("click", () => {
    setRole("professor");
    EDUCORE.toast("Login de professores em breve. Você seguirá como aluno demonstrativo.", "info", 4200);
  });

  // Mostrar/ocultar senha
  const toggleSenha = qs("#toggle-senha");
  const senhaInput = qs("#senha");
  toggleSenha.addEventListener("click", () => {
    const isText = senhaInput.type === "text";
    senhaInput.type = isText ? "password" : "text";
    toggleSenha.setAttribute("aria-pressed", String(!isText));
    toggleSenha.innerHTML = `<i class="fa-solid ${isText ? "fa-eye" : "fa-eye-slash"}" aria-hidden="true"></i>`;
  });

  // Validação e envio
  const form = qs("#login-form");
  const submitBtn = qs("#login-submit");
  const emailField = qs("#field-email");
  const senhaField = qs("#field-senha");
  const emailInput = qs("#email");

  function validate() {
    let valid = true;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
    emailField.classList.toggle("has-error", !emailOk);
    if (!emailOk) valid = false;

    const senhaOk = senhaInput.value.trim().length >= 6;
    senhaField.classList.toggle("has-error", !senhaOk);
    if (!senhaOk) valid = false;

    return valid;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) {
      EDUCORE.toast("Verifique os campos destacados antes de continuar.", "erro");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Entrando...</span>`;

    setTimeout(() => {
      EDUCORE.login(perfilSelecionado, emailInput.value.trim());
      window.location.href = "dashboard.html";
    }, 700);
  });

  qs("#esqueci-senha").addEventListener("click", (e) => {
    e.preventDefault();
    EDUCORE.toast("Um link de redefinição seria enviado ao seu e-mail.", "info", 4000);
  });
  qs("#link-suporte").addEventListener("click", (e) => {
    e.preventDefault();
    EDUCORE.toast("Nosso suporte responde em até 24h úteis. Em breve: chat ao vivo.", "info", 4000);
  });
})();
