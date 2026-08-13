/* ==========================================================================
   EDUCORE — DADOS MOCKADOS
   Fonte única de dados fictícios utilizada por todas as páginas.
   ========================================================================== */

const EDUCORE_DATA = {
  aluno: {
    id: "al-001",
    nome: "Karen Yumi",
    primeiroNome: "Karen",
    email: "colegioguararapes@gmail.com",
    turma: "2º Ano B",
    serie: "2º Ano — Ensino Médio",
    escola: "Colégio Guararapes",
    matricula: "2026034219",
    avatar: "KY",
    corAvatar: "#FFA9CB",
    frequencia: 96,
    preferencias: {
      tema: "claro",
      notificacoesEmail: true,
      notificacoesPush: true,
      notificacoesAtividades: true,
      notificacoesNotas: true,
      idioma: "pt-BR"
    }
  },

  professores: [
    {
      id: "pr-01", nome: "Flavio José Oliveira", disciplina: "Matemática", avatar: "FJ", cor: "#2F5CFF" },
    { id: "pr-02", nome: "Ariane Fróes", disciplina: "Literatura", avatar: "AF", cor: "#17A673" },
    { id: "pr-03", nome: "Mauricio Passine", disciplina: "História", avatar: "MP", cor: "#F5A524" },
    { id: "pr-04", nome: "Marcia Rebelo", disciplina: "Geografia", avatar: "MR", cor: "#3B82F6" },
    { id: "pr-05", nome: "Adriana Pechi", disciplina: "Biologia", avatar: "AP", cor: "#17A673" },
    { id: "pr-06", nome: "Fernanda Nunes", disciplina: "Física", avatar: "FN", cor: "#8B5CF6" },
    { id: "pr-07", nome: "Tomas Albuquerque", disciplina: "Química", avatar: "TA", cor: "#E5484D" },
    { id: "pr-08", nome: "Fernanda Braga", disciplina: "Inglês", avatar: "FB", cor: "#2F5CFF" },
    { id: "pr-09", nome: "Gabriel Lourenço", disciplina: "Filosofia", avatar: "GL", cor: "#F5A524" },
    { id: "pr-10", nome: "Gabriel Lourenço", disciplina: "Sociologia", avatar: "GL", cor: "#17A673" }
  ],

  disciplinas: [
    { id: "mat", nome: "Matemática", icone: "fa-square-root-variable", professorId: "pr-01", cor: "#2F5CFF", progresso: 72, atividadesPendentes: 2, descricao: "Estudo de funções, geometria analítica e estatística aplicada a problemas do cotidiano." },
    { id: "por", nome: "Português", icone: "fa-book-open", professorId: "pr-02", cor: "#17A673", progresso: 65, atividadesPendentes: 1, descricao: "Leitura, produção textual e análise linguística com foco em gêneros contemporâneos." },
    { id: "his", nome: "História", icone: "fa-landmark", professorId: "pr-03", cor: "#F5A524", progresso: 58, atividadesPendentes: 1, descricao: "Processos históricos do Brasil e do mundo, da modernidade aos dias atuais." },
    { id: "geo", nome: "Geografia", icone: "fa-earth-americas", professorId: "pr-04", cor: "#3B82F6", progresso: 80, atividadesPendentes: 0, descricao: "Geopolítica, cartografia e questões ambientais contemporâneas." },
    { id: "bio", nome: "Biologia", icone: "fa-dna", professorId: "pr-05", cor: "#17A673", progresso: 47, atividadesPendentes: 2, descricao: "Citologia, genética e ecologia com experimentos práticos guiados." },
    { id: "fis", nome: "Física", icone: "fa-atom", professorId: "pr-06", cor: "#8B5CF6", progresso: 39, atividadesPendentes: 1, descricao: "Mecânica, termodinâmica e eletromagnetismo aplicados a situações reais." },
    { id: "qui", nome: "Química", icone: "fa-flask", professorId: "pr-07", cor: "#E5484D", progresso: 54, atividadesPendentes: 0, descricao: "Estrutura da matéria, reações químicas e química orgânica introdutória." },
    { id: "ing", nome: "Inglês", icone: "fa-comments", professorId: "pr-08", cor: "#2F5CFF", progresso: 90, atividadesPendentes: 0, descricao: "Desenvolvimento de conversação, escrita e compreensão em nível intermediário-avançado." },
    { id: "fil", nome: "Filosofia", icone: "fa-brain", professorId: "pr-09", cor: "#F5A524", progresso: 62, atividadesPendentes: 0, descricao: "Correntes filosóficas e pensamento crítico aplicado a temas contemporâneos." },
    { id: "soc", nome: "Sociologia", icone: "fa-people-group", professorId: "pr-10", cor: "#17A673", progresso: 70, atividadesPendentes: 1, descricao: "Estrutura social, cultura e cidadania nas sociedades contemporâneas." }
  ],

  aulas: [
    { id: "au-01", disciplinaId: "mat", titulo: "Funções Quadráticas", data: "2026-08-07", horario: "07:30", modalidade: "Presencial", sala: "Sala 12" },
    { id: "au-02", disciplinaId: "por", titulo: "Interpretação de Texto Dissertativo", data: "2026-08-07", horario: "09:20", modalidade: "Presencial", sala: "Sala 08" },
    { id: "au-03", disciplinaId: "bio", titulo: "Genética Mendeliana", data: "2026-08-07", horario: "11:00", modalidade: "Laboratório", sala: "Lab. 02" },
    { id: "au-04", disciplinaId: "his", titulo: "Guerra Fria — Introdução", data: "2026-08-10", horario: "07:30", modalidade: "Presencial", sala: "Sala 12" },
    { id: "au-05", disciplinaId: "fis", titulo: "Leis de Newton", data: "2026-08-10", horario: "09:20", modalidade: "Online", sala: "Meet Educore" },
    { id: "au-06", disciplinaId: "ing", titulo: "Conversation Practice", data: "2026-08-11", horario: "10:10", modalidade: "Presencial", sala: "Sala 05" }
  ],

  atividades: [
    { id: "at-101", titulo: "Lista de Exercícios — Funções do 2º Grau", disciplinaId: "mat", professorId: "pr-01", prazo: "2026-08-09T23:59:00", valor: 10, status: "pendente", descricao: "Resolva os exercícios sobre vértice, raízes e concavidade de funções quadráticas, aplicando os conceitos discutidos em aula.", tipo: "questionario",
      questoes: [
        { id: "q1", tipo: "multipla", enunciado: "Qual é o vértice da função f(x) = x² - 4x + 3?", opcoes: ["(2, -1)", "(-2, 1)", "(4, 3)", "(0, 3)"], correta: 0 },
        { id: "q2", tipo: "vf", enunciado: "Uma parábola com coeficiente 'a' negativo possui concavidade voltada para cima.", correta: false },
        { id: "q3", tipo: "discursiva", enunciado: "Explique, com suas palavras, como o discriminante (Δ) determina o número de raízes reais de uma função quadrática." }
      ],
      arquivos: [{ nome: "lista-funcoes-2grau.pdf", tamanho: "482 KB" }] },
    { id: "at-102", titulo: "Redação — Meio Ambiente e Sociedade", disciplinaId: "por", professorId: "pr-02", prazo: "2026-08-08T23:59:00", valor: 10, status: "pendente", descricao: "Produza um texto dissertativo-argumentativo sobre os impactos das mudanças climáticas na organização das cidades.", tipo: "questionario",
      questoes: [
        { id: "q1", tipo: "discursiva", enunciado: "Escreva sua redação dissertativo-argumentativa (mínimo de 25 linhas) sobre o tema proposto." }
      ],
      arquivos: [{ nome: "proposta-redacao.pdf", tamanho: "210 KB" }] },
    { id: "at-103", titulo: "Estudo Dirigido — Genética Mendeliana", disciplinaId: "bio", professorId: "pr-05", prazo: "2026-08-12T23:59:00", valor: 8, status: "pendente", descricao: "Responda ao estudo dirigido sobre as leis de Mendel e cruzamentos genéticos.", tipo: "questionario",
      questoes: [
        { id: "q1", tipo: "multipla", enunciado: "No cruzamento Aa x Aa, qual a proporção genotípica esperada?", opcoes: ["1 AA : 2 Aa : 1 aa", "1 AA : 1 aa", "3 AA : 1 aa", "2 AA : 2 aa"], correta: 0 },
        { id: "q2", tipo: "vf", enunciado: "A Primeira Lei de Mendel também é conhecida como Lei da Segregação Independente.", correta: false }
      ],
      arquivos: [] },
    { id: "at-104", titulo: "Simulado — Leis de Newton", disciplinaId: "fis", professorId: "pr-06", prazo: "2026-08-15T23:59:00", valor: 10, status: "em-andamento", descricao: "Simulado com questões objetivas sobre as três leis de Newton e suas aplicações.", tipo: "questionario",
      questoes: [
        { id: "q1", tipo: "multipla", enunciado: "Qual lei de Newton explica a ação e reação?", opcoes: ["1ª Lei", "2ª Lei", "3ª Lei", "Nenhuma"], correta: 2 }
      ],
      arquivos: [{ nome: "formulario-fisica.pdf", tamanho: "150 KB" }] },
    { id: "at-105", titulo: "Trabalho — Guerra Fria", disciplinaId: "his", professorId: "pr-03", prazo: "2026-07-30T23:59:00", valor: 10, status: "atrasada", descricao: "Produção de linha do tempo sobre os principais eventos da Guerra Fria.", tipo: "questionario",
      questoes: [{ id: "q1", tipo: "discursiva", enunciado: "Descreva três eventos centrais da Guerra Fria e seus impactos geopolíticos." }],
      arquivos: [] },
    { id: "at-106", titulo: "Questionário — Sociedade e Cultura", disciplinaId: "soc", professorId: "pr-10", prazo: "2026-08-14T23:59:00", valor: 6, status: "pendente", descricao: "Questionário sobre os conceitos de cultura, identidade e diversidade social.", tipo: "questionario",
      questoes: [{ id: "q1", tipo: "vf", enunciado: "Cultura é um conceito estático e imutável ao longo do tempo.", correta: false }],
      arquivos: [] },
    { id: "at-090", titulo: "Prova — Geometria Espacial", disciplinaId: "mat", professorId: "pr-01", prazo: "2026-07-20T23:59:00", valor: 10, status: "concluida", nota: 9.2, descricao: "Avaliação sobre poliedros, prismas e corpos redondos.", tipo: "questionario",
      questoes: [{ id: "q1", tipo: "multipla", enunciado: "Quantas faces possui um icosaedro?", opcoes: ["12", "20", "8", "6"], correta: 1 }],
      arquivos: [] },
    { id: "at-091", titulo: "Exercícios — Verb Tenses", disciplinaId: "ing", professorId: "pr-08", prazo: "2026-07-18T23:59:00", valor: 8, status: "concluida", nota: 8.0, descricao: "Exercícios de fixação sobre tempos verbais em inglês.", tipo: "questionario",
      questoes: [{ id: "q1", tipo: "vf", enunciado: "'I have gone' está no Present Perfect.", correta: true }],
      arquivos: [] },
    { id: "at-092", titulo: "Relatório de Laboratório — Reações Ácido-Base", disciplinaId: "qui", professorId: "pr-07", prazo: "2026-07-25T23:59:00", valor: 10, status: "concluida", nota: 7.5, descricao: "Relatório sobre o experimento de titulação realizado em laboratório.", tipo: "questionario",
      questoes: [{ id: "q1", tipo: "discursiva", enunciado: "Descreva o procedimento experimental utilizado na titulação ácido-base." }],
      arquivos: [] }
  ],

  eventos: [
    { id: "ev-01", titulo: "Aula de Matemática — Funções Quadráticas", tipo: "aula", disciplinaId: "mat", data: "2026-08-07", horario: "07:30" },
    { id: "ev-02", titulo: "Entrega: Redação Dissertativa", tipo: "atividade", disciplinaId: "por", data: "2026-08-08", horario: "23:59" },
    { id: "ev-03", titulo: "Entrega: Lista de Funções do 2º Grau", tipo: "atividade", disciplinaId: "mat", data: "2026-08-09", horario: "23:59" },
    { id: "ev-04", titulo: "Prova de Biologia — Genética", tipo: "prova", disciplinaId: "bio", data: "2026-08-13", horario: "08:00" },
    { id: "ev-05", titulo: "Entrega: Estudo Dirigido de Biologia", tipo: "atividade", disciplinaId: "bio", data: "2026-08-12", horario: "23:59" },
    { id: "ev-06", titulo: "Feira de Ciências — EDUCORE", tipo: "evento", disciplinaId: null, data: "2026-08-20", horario: "13:00" },
    { id: "ev-07", titulo: "Trabalho em Grupo — Guerra Fria", tipo: "trabalho", disciplinaId: "his", data: "2026-08-18", horario: "23:59" },
    { id: "ev-08", titulo: "Simulado de Física", tipo: "prova", disciplinaId: "fis", data: "2026-08-15", horario: "23:59" },
    { id: "ev-09", titulo: "Aula de Inglês — Conversation Practice", tipo: "aula", disciplinaId: "ing", data: "2026-08-11", horario: "10:10" },
    { id: "ev-10", titulo: "Reunião de Pais e Mestres", tipo: "evento", disciplinaId: null, data: "2026-08-22", horario: "19:00" },
    { id: "ev-11", titulo: "Prova de História — Guerra Fria", tipo: "prova", disciplinaId: "his", data: "2026-08-27", horario: "08:00" },
    { id: "ev-12", titulo: "Aula de Geografia — Geopolítica Atual", tipo: "aula", disciplinaId: "geo", data: "2026-08-06", horario: "09:20" }
  ],

  notas: {
    mat: { b1: 10, b2: 10, b3: 10, b4: null },
    por: { b1: 10, b2: 10, b3: 10, b4: null },
    his: { b1: 10, b2: 10, b3: 10, b4: null },
    geo: { b1: 10, b2: 10, b3: 10, b4: null },
    bio: { b1: 10, b2: 10, b3: 10, b4: null },
    fis: { b1: 10, b2: 10, b3: 10, b4: null },
    qui: { b1: 10, b2: 10, b3: 10, b4: null },
    ing: { b1: 10, b2: 10, b3: 10, b4: null },
    fil: { b1: 10, b2: 10, b3: 10, b4: null },
    soc: { b1: 10, b2: 10, b3: 10, b4: null }
  },

  evolucaoNotas: [
    { mes: "Mar", media: 10 },
    { mes: "Abr", media: 10 },
    { mes: "Mai", media: 10 },
    { mes: "Jun", media: 10 },
    { mes: "Jul", media: 10 },
    { mes: "Ago", media: 10 }
  ],

  materiais: [
    { id: "ma-01", titulo: "Apostila — Funções e Gráficos", disciplinaId: "mat", professorId: "pr-01", tipo: "pdf", data: "2026-08-01", tamanho: "3.2 MB" },
    { id: "ma-02", titulo: "Videoaula — Interpretação Textual", disciplinaId: "por", professorId: "pr-02", tipo: "video", data: "2026-08-02", tamanho: "18 min" },
    { id: "ma-03", titulo: "Slides — Guerra Fria", disciplinaId: "his", professorId: "pr-03", tipo: "apresentacao", data: "2026-08-03", tamanho: "2.1 MB" },
    { id: "ma-04", titulo: "Exercícios — Cartografia", disciplinaId: "geo", professorId: "pr-04", tipo: "exercicio", data: "2026-07-29", tamanho: "540 KB" },
    { id: "ma-05", titulo: "Livro Digital — Genética Básica", disciplinaId: "bio", professorId: "pr-05", tipo: "livro", data: "2026-07-20", tamanho: "5.4 MB" },
    { id: "ma-06", titulo: "Link — Simulador de Física Interativo", disciplinaId: "fis", professorId: "pr-06", tipo: "link", data: "2026-08-04", tamanho: "phet.colorado.edu" },
    { id: "ma-07", titulo: "Apostila — Tabela Periódica Comentada", disciplinaId: "qui", professorId: "pr-07", tipo: "pdf", data: "2026-07-15", tamanho: "1.8 MB" },
    { id: "ma-08", titulo: "Videoaula — Verb Tenses Review", disciplinaId: "ing", professorId: "pr-08", tipo: "video", data: "2026-07-22", tamanho: "22 min" },
    { id: "ma-09", titulo: "Slides — Introdução à Filosofia Antiga", disciplinaId: "fil", professorId: "pr-09", tipo: "apresentacao", data: "2026-07-10", tamanho: "1.4 MB" },
    { id: "ma-10", titulo: "Exercícios — Estratificação Social", disciplinaId: "soc", professorId: "pr-10", tipo: "exercicio", data: "2026-08-05", tamanho: "320 KB" },
    { id: "ma-11", titulo: "Apostila — Geometria Espacial", disciplinaId: "mat", professorId: "pr-01", tipo: "pdf", data: "2026-07-05", tamanho: "2.7 MB" },
    { id: "ma-12", titulo: "Livro Digital — Clássicos da Literatura Brasileira", disciplinaId: "por", professorId: "pr-02", tipo: "livro", data: "2026-06-28", tamanho: "4.1 MB" }
  ], 

  notificacoes: [
    { id: "no-01", texto: "Nova atividade de Matemática disponível: Lista de Exercícios — Funções do 2º Grau.", tipo: "atividade", data: "2026-08-07T08:15:00", lida: false },
    { id: "no-02", texto: "Sua atividade de História foi corrigida. Confira sua nota.", tipo: "nota", data: "2026-08-06T17:40:00", lida: false },
    { id: "no-03", texto: "Você possui a prova de Biologia amanhã às 08:00.", tipo: "lembrete", data: "2026-08-06T09:00:00", lida: false },
    { id: "no-04", texto: "Novo material disponibilizado em Biologia: Livro Digital — Genética Básica.", tipo: "material", data: "2026-08-05T14:20:00", lida: true },
    { id: "no-05", texto: "Sua redação de Português foi recebida com sucesso.", tipo: "atividade", data: "2026-08-04T21:05:00", lida: true },
    { id: "no-06", texto: "Lembrete: reunião de pais e mestres em duas semanas.", tipo: "evento", data: "2026-08-03T10:00:00", lida: true }
  ]
};

// Congela os dados-base para evitar mutações acidentais fora do fluxo de estado.
Object.freeze(EDUCORE_DATA.aluno.preferencias);
