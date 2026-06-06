const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const Database = require("better-sqlite3");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ───── BANCO DE DADOS ─────
const db = new Database("quiz.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS perguntas (
    id TEXT PRIMARY KEY,
    tema TEXT NOT NULL,
    dificuldade TEXT NOT NULL,
    pergunta TEXT NOT NULL,
    alt_a TEXT NOT NULL,
    alt_b TEXT NOT NULL,
    alt_c TEXT NOT NULL,
    alt_d TEXT NOT NULL,
    correta INTEGER NOT NULL,
    explicacao TEXT
  );

  CREATE TABLE IF NOT EXISTS pontuacoes (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    tema TEXT NOT NULL,
    pontos INTEGER NOT NULL,
    acertos INTEGER NOT NULL,
    total INTEGER NOT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Popular banco se vazio
const count = db.prepare("SELECT COUNT(*) as c FROM perguntas").get();
if (count.c === 0) {
  const insert = db.prepare(
    `INSERT INTO perguntas VALUES (?,?,?,?,?,?,?,?,?,?)`,
  );
  const perguntas = [
    // ESPÍRITO SANTO
    [
      "es_001",
      "espirito-santo",
      "facil",
      "Qual lenda é famosa nas margens do Rio Doce, no norte do Espírito Santo?",
      "A Caipora do Morro",
      "A Sereia do Rio Doce",
      "O Boto Dourado",
      "A Iara da Cachoeira",
      1,
      "A Sereia do Rio Doce encanta pescadores nas águas do Rio Doce, na região de Linhares e Colatina, no ES!",
    ],
    [
      "es_002",
      "espirito-santo",
      "facil",
      "Qual espírito protetor dos rios e lagos é muito conhecido no interior capixaba?",
      "Saci das Águas",
      "Boto Encantado",
      "Caboclo d'Água",
      "Curupira Aquático",
      2,
      "O Caboclo d'Água é um espírito guardião dos rios e lagoas muito presente no folclore do interior do Espírito Santo!",
    ],
    [
      "es_003",
      "espirito-santo",
      "medio",
      "Em qual região do ES existe a lenda dos Fantasmas da Pedra Azul?",
      "Cachoeiro de Itapemirim",
      "São Mateus",
      "Domingos Martins",
      "Linhares",
      2,
      "A região de Domingos Martins, na Serra Capixaba, guarda histórias de trilhas assombradas ao redor da famosa Pedra Azul!",
    ],
    [
      "es_004",
      "espirito-santo",
      "medio",
      "Qual lenda capixaba fala de uma cobra de fogo que protege as matas?",
      "Bicho-Papão do Mato",
      "Boitatá Capixaba",
      "Serpente da Pedra",
      "Cobra d'Água",
      1,
      "O Boitatá Capixaba é uma versão local da lenda nacional — uma cobra de fogo guardiã das matas da Serra do Espírito Santo!",
    ],
    [
      "es_005",
      "espirito-santo",
      "facil",
      "A cidade de Vitória, capital do ES, fica em cima de quê?",
      "Uma montanha",
      "Uma ilha",
      "Um morro",
      "Uma planície",
      1,
      "Vitória é uma das poucas capitais brasileiras construídas sobre uma ilha! Isso inspirou várias lendas marinhas capixabas.",
    ],
    [
      "es_006",
      "espirito-santo",
      "dificil",
      "Como é chamada a figura assombrada que aparece em cruzamentos de Vitória à meia-noite?",
      "Lobisomem Capixaba",
      "Homem da Meia-noite",
      "Almas das Encruzilhadas",
      "Espírito Vagante",
      1,
      "O Homem da Meia-noite é uma figura do folclore urbano de Vitória — dizem que aparece em cruzamentos para assustar quem passa tarde da noite!",
    ],
    [
      "es_007",
      "espirito-santo",
      "medio",
      "Qual bicho do folclore capixaba é dito como protetor da Mata Atlântica no litoral do ES?",
      "Curupira do Litoral",
      "Caipora Marinha",
      "Espírito da Mata Atlântica",
      "Bicho da Restinga",
      2,
      "O Espírito da Mata Atlântica é uma entidade do folclore local que protege os remanescentes de Mata Atlântica no litoral capixaba!",
    ],
    [
      "es_008",
      "espirito-santo",
      "dificil",
      "Em qual município do ES a lenda da Mula-sem-Cabeça é mais associada às trilhas da serra?",
      "Vila Velha",
      "Afonso Cláudio",
      "Caparaó",
      "Guarapari",
      2,
      "A região de Caparaó, com suas matas densas e trilhas escuras, é onde a Mula-sem-Cabeça capixaba é mais contada pelos moradores mais antigos!",
    ],
    // BRASIL GERAL
    [
      "br_001",
      "brasil",
      "facil",
      "Qual personagem do folclore usa barrete vermelho e tem só uma perna?",
      "Curupira",
      "Boitatá",
      "Saci-Pererê",
      "Caipora",
      2,
      "O Saci-Pererê é um dos personagens mais famosos do folclore! Menino negro, de uma perna só, barrete vermelho e cheio de traquinagens!",
    ],
    [
      "br_002",
      "brasil",
      "facil",
      "O Curupira é famoso por ter os pés virados para onde?",
      "Para frente",
      "Para os lados",
      "Para trás",
      "Para cima",
      2,
      "Os pés do Curupira são virados para trás para confundir caçadores! Quem segue suas pegadas fica perdido na floresta para sempre.",
    ],
    [
      "br_003",
      "brasil",
      "facil",
      "Qual ser do folclore brasileiro vive nos rios e encanta os homens com sua beleza?",
      "Caipora",
      "Iara",
      "Mula-sem-Cabeça",
      "Boitatá",
      1,
      "A Iara é uma sereia do folclore brasileiro — metade mulher, metade peixe — que vive nos rios da Amazônia e encanta os homens com seu canto!",
    ],
    [
      "br_004",
      "brasil",
      "medio",
      "O Boitatá é descrito como uma grande cobra de fogo. O que ele protege?",
      "O mar",
      "As cidades",
      "Os campos e as matas",
      "As montanhas",
      2,
      "O Boitatá é o guardião dos campos e das matas! Ele ataca quem coloca fogo na natureza ou machuca os animais.",
    ],
    [
      "br_005",
      "brasil",
      "facil",
      "Como se chama o boto que vira homem bonito à noite nas festas à beira do rio?",
      "Boto-Cor-de-Rosa",
      "Boto Encantado",
      "Boto Dourado",
      "Boto Mágico",
      0,
      "O Boto-Cor-de-Rosa é uma lenda amazônica! Ele se transforma em um homem elegante para dançar e seduzir as moças nas festas ribeirinhas.",
    ],
    [
      "br_006",
      "brasil",
      "medio",
      "A Caipora é protetora de qual grupo de animais?",
      "Animais marinhos",
      "Animais domésticos",
      "Animais selvagens de caça",
      "Pássaros",
      2,
      "A Caipora protege os animais da caça e pune os caçadores que matam sem necessidade ou sem respeito pela natureza!",
    ],
    [
      "br_007",
      "brasil",
      "facil",
      "O que a Mula-sem-Cabeça carrega no lugar da cabeça?",
      "Chamas de fogo",
      "Uma abóbora",
      "Nada, só pescoço",
      "Uma caveira",
      0,
      "A Mula-sem-Cabeça corre pelas estradas à noite soltando labaredas de fogo no lugar da cabeça — assustando quem passa!",
    ],
    [
      "br_008",
      "brasil",
      "medio",
      "Em qual região do Brasil a lenda do Lobisomem é mais popular?",
      "Norte",
      "Nordeste",
      "Centro-Oeste",
      "Sul e Sudeste",
      3,
      "O Lobisomem é especialmente popular no Sul e Sudeste do Brasil, trazido pelos imigrantes europeus que trouxeram essa lenda de Portugal.",
    ],
    // PERSONAGENS
    [
      "pe_001",
      "personagens",
      "facil",
      "Qual personagem folclórico brasileiro representa o espírito do milho?",
      "Curupira",
      "Saci",
      "Iara",
      "Caapora",
      3,
      "A Caapora (ou Caipora) é uma figura ligada à natureza e às florestas, muito confundida com o espírito protetor do milho em algumas regiões!",
    ],
    [
      "pe_002",
      "personagens",
      "facil",
      "O João-de-Barro é um pássaro famoso por construir o quê?",
      "Ninhos de palha",
      "Tocas na terra",
      "Casinhas de barro",
      "Camas de folhas",
      2,
      "O João-de-Barro constrói sua casinha com barro — e a lenda diz que ele é um ótimo pai de família, tão caprichoso com sua construção!",
    ],
    [
      "pe_003",
      "personagens",
      "medio",
      "Qual é o instrumento mágico do Saci-Pererê?",
      "Sua bolsa",
      "Seu barrete",
      "Sua perna",
      "Seu assobio",
      1,
      "O barrete vermelho do Saci é seu objeto mágico! Se você roubar o barrete, ele fica sob seu controle — mas é melhor não tentar!",
    ],
    [
      "pe_004",
      "personagens",
      "dificil",
      "Como se chama a entidade feminina protetora das florestas, com cabelos verdes, da mitologia Tupi?",
      "Iara",
      "Jaci",
      "Caipora",
      "Uiara",
      3,
      "Uiara (ou Iara) é a senhora das águas na mitologia Tupi-Guarani — uma entidade poderosa com cabelos esverdeados que vive nos rios!",
    ],
    [
      "pe_005",
      "personagens",
      "facil",
      "O Bicho-Papão serve para quê nas histórias do folclore?",
      "Proteger crianças",
      "Ensinar lições",
      "Assustar crianças desobedientes",
      "Anunciar chuva",
      2,
      "O Bicho-Papão é usado para assustar crianças que não obedecem! Mas não se preocupe — ele não existe mesmo, é só história para educar!",
    ],
    // CURIOSIDADES
    [
      "cu_001",
      "curiosidades",
      "facil",
      "O Dia do Folclore no Brasil é comemorado em qual data?",
      "22 de abril",
      "7 de setembro",
      "22 de agosto",
      "15 de novembro",
      2,
      "O Dia do Folclore é em 22 de agosto! Foi escolhido em homenagem a uma carta escrita pelo inglês William Thoms em 1846, criando a palavra folklore.",
    ],
    [
      "cu_002",
      "curiosidades",
      "medio",
      'A palavra "folclore" vem de quais palavras em inglês?',
      "Folk (povo) + Lore (saber)",
      "Folk (campo) + Lore (história)",
      "Full (cheio) + Core (centro)",
      "Folks (família) + Lore (magia)",
      0,
      'Folklore = Folk (povo) + Lore (saber, conhecimento). É literalmente o "saber do povo" — as histórias, tradições e crenças populares!',
    ],
    [
      "cu_003",
      "curiosidades",
      "facil",
      "O bumba-meu-boi é uma festa folclórica de qual região do Brasil?",
      "Sul",
      "Sudeste",
      "Nordeste",
      "Centro-Oeste",
      2,
      "O Bumba-Meu-Boi é a maior festa folclórica do Nordeste, especialmente no Maranhão! Conta a história de um boi que morre e ressuscita.",
    ],
    [
      "cu_004",
      "curiosidades",
      "medio",
      "Como se chama a dança folclórica capixaba mais famosa do Espírito Santo?",
      "Forró Capixaba",
      "Ticumbi",
      "Xaxado Serrano",
      "Baião do Mar",
      1,
      "O Ticumbi é uma dança folclórica afro-brasileira do Espírito Santo, especialmente de São Benedito! É patrimônio cultural capixaba.",
    ],
    [
      "cu_005",
      "curiosidades",
      "dificil",
      "O folclore capixaba tem forte influência de qual povo indígena?",
      "Tupi-Guarani",
      "Botocudo (Krenak)",
      "Guarani",
      "Xavante",
      1,
      "Os Botocudo, hoje chamados Krenak, habitavam o Vale do Rio Doce e influenciaram profundamente as lendas e o folclore do norte do ES!",
    ],
  ];
  perguntas.forEach((p) => insert.run(...p));
  console.log(`✅ ${perguntas.length} perguntas inseridas no banco!`);
}

// ───── SALAS EM MEMÓRIA ─────
const salas = {};
const pendingScores = {};

function gerarCodigo() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ───── ROTAS API ─────
app.get("/api/temas", (req, res) => {
  res.json([
    {
      id: "espirito-santo",
      nome: "🌿 Lendas do ES",
      descricao: "Lendas e mitos do Espírito Santo",
    },
    {
      id: "brasil",
      nome: "🇧🇷 Folclore Brasil",
      descricao: "Personagens do folclore nacional",
    },
    {
      id: "personagens",
      nome: "👣 Personagens",
      descricao: "Saci, Curupira, Iara e mais!",
    },
    {
      id: "curiosidades",
      nome: "💡 Curiosidades",
      descricao: "Fatos curiosos do folclore",
    },
  ]);
});

app.get("/api/perguntas/:tema", (req, res) => {
  const qtd = Math.max(
    1,
    Math.min(parseInt(req.query.qtd || "10", 10) || 10, 20),
  );
  const rows = db
    .prepare("SELECT * FROM perguntas WHERE tema = ? ORDER BY RANDOM() LIMIT ?")
    .all(req.params.tema, qtd);
  res.json(
    rows.map((r) => ({
      id: r.id,
      pergunta: r.pergunta,
      alternativas: [r.alt_a, r.alt_b, r.alt_c, r.alt_d],
      correta: r.correta,
      explicacao: r.explicacao,
      dificuldade: r.dificuldade,
    })),
  );
});

app.get("/api/ranking/:tema", (req, res) => {
  const rows = db
    .prepare(
      "SELECT nome, pontos, acertos, total FROM pontuacoes WHERE tema = ? ORDER BY pontos DESC LIMIT 10",
    )
    .all(req.params.tema);
  res.json(rows);
});

app.post("/api/pontuacao", (req, res) => {
  const { nome, tema, pontos, acertos, total } = req.body;
  db.prepare(
    "INSERT INTO pontuacoes VALUES (?,?,?,?,?,?,CURRENT_TIMESTAMP)",
  ).run(uuidv4(), nome, tema, pontos, acertos, total);
  res.json({ ok: true });
});

// ADMIN CRUD DE PERGUNTAS
app.get("/api/admin/perguntas", (req, res) => {
  const rows = db.prepare("SELECT * FROM perguntas ORDER BY tema, id").all();
  res.json(
    rows.map((r) => ({
      id: r.id,
      tema: r.tema,
      dificuldade: r.dificuldade,
      pergunta: r.pergunta,
      alternativas: [r.alt_a, r.alt_b, r.alt_c, r.alt_d],
      correta: r.correta,
      explicacao: r.explicacao,
    })),
  );
});

app.post("/api/admin/perguntas", (req, res) => {
  const { id, tema, dificuldade, pergunta, alternativas, correta, explicacao } =
    req.body;
  const pid = id || uuidv4();
  db.prepare(
    "INSERT OR REPLACE INTO perguntas VALUES (?,?,?,?,?,?,?,?,?,?)",
  ).run(
    pid,
    tema,
    dificuldade,
    pergunta,
    alternativas[0],
    alternativas[1],
    alternativas[2],
    alternativas[3],
    correta,
    explicacao,
  );
  res.json({ ok: true, id: pid });
});

app.delete("/api/admin/perguntas/:id", (req, res) => {
  db.prepare("DELETE FROM perguntas WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ───── SOCKET.IO — SALAS EM TEMPO REAL ─────
io.on("connection", (socket) => {
  // PROFESSOR cria sala
  socket.on("professor:criar-sala", ({ tema, quantidade }) => {
    const codigo = gerarCodigo();
    const qtd = Math.max(1, Math.min(parseInt(quantidade || 10, 10) || 10, 20));
    const perguntas = db
      .prepare(
        "SELECT * FROM perguntas WHERE tema = ? ORDER BY RANDOM() LIMIT ?",
      )
      .all(tema, qtd);
    salas[codigo] = {
      codigo,
      tema,
      professorId: socket.id,
      alunos: {},
      perguntas: perguntas.map((r) => ({
        id: r.id,
        pergunta: r.pergunta,
        alternativas: [r.alt_a, r.alt_b, r.alt_c, r.alt_d],
        correta: r.correta,
        explicacao: r.explicacao,
        dificuldade: r.dificuldade,
      })),
      perguntaAtual: -1,
      status: "aguardando",
      timer: null,
      startedAt: null,
    };
    socket.join(codigo);
    socket.emit("professor:sala-criada", { codigo });
    console.log(`📚 Sala criada: ${codigo} | Tema: ${tema}`);
  });

  // ALUNO entra na sala
  socket.on("aluno:entrar", ({ codigo, nome }) => {
    const sala = salas[codigo];
    if (!sala) {
      socket.emit("erro", { msg: "Sala não encontrada! Verifique o código." });
      return;
    }
    if (sala.status !== "aguardando") {
      socket.emit("erro", {
        msg: "O quiz já começou! Aguarde a próxima rodada.",
      });
      return;
    }

    sala.alunos[socket.id] = {
      id: socket.id,
      nome,
      pontos: 0,
      acertos: 0,
      respondeu: false,
    };
    socket.join(codigo);
    socket.emit("aluno:entrou", { nome, codigo });
    io.to(codigo).emit("sala:alunos-atualizados", {
      alunos: Object.values(sala.alunos),
    });
    console.log(`👤 ${nome} entrou na sala ${codigo}`);
  });

  // PROFESSOR inicia quiz
  socket.on("professor:iniciar", ({ codigo }) => {
    const sala = salas[codigo];
    if (!sala || sala.professorId !== socket.id) return;
    sala.status = "jogando";
    enviarPergunta(codigo, 0);
  });

  // ALUNO responde
  socket.on("aluno:responder", ({ codigo, resposta, tempo }) => {
    const sala = salas[codigo];
    if (!sala || sala.status !== "jogando") return;
    const aluno = sala.alunos[socket.id];
    if (!aluno || aluno.respondeu) return;

    aluno.respondeu = true;
    const pergunta = sala.perguntas[sala.perguntaAtual];
    const acertou = resposta === pergunta.correta;
    const respostaSeg = tempo;
    const bonus = acertou
      ? Math.max(0, Math.round((15 - respostaSeg) * 12))
      : 0;
    const pontos = acertou ? 100 + bonus : 0;

    aluno.pontos += pontos;
    if (acertou) aluno.acertos++;
    aluno.ultimoTempo = respostaSeg;

    socket.emit("aluno:feedback", {
      acertou,
      pontos,
      correta: pergunta.correta,
      explicacao: pergunta.explicacao,
      tempo: respostaSeg,
    });

    const totalAlunos = Object.keys(sala.alunos).length;
    const jaResponderam = Object.values(sala.alunos).filter(
      (a) => a.respondeu,
    ).length;
    io.to(codigo).emit("sala:progresso", {
      responderam: jaResponderam,
      total: totalAlunos,
    });

    if (jaResponderam === totalAlunos) {
      clearTimeout(sala.timer);
      mostrarRanking(codigo);
    }
  });

  // PROFESSOR avança pergunta
  socket.on("professor:proxima", ({ codigo }) => {
    const sala = salas[codigo];
    if (!sala || sala.professorId !== socket.id) return;
    const proxima = sala.perguntaAtual + 1;
    if (proxima >= sala.perguntas.length) {
      finalizarQuiz(codigo);
    } else {
      enviarPergunta(codigo, proxima);
    }
  });

  // Desconexão
  socket.on("disconnect", () => {
    for (const codigo in salas) {
      const sala = salas[codigo];
      if (sala.alunos[socket.id]) {
        delete sala.alunos[socket.id];
        io.to(codigo).emit("sala:alunos-atualizados", {
          alunos: Object.values(sala.alunos),
        });
      }
    }
  });
});

function enviarPergunta(codigo, idx) {
  const sala = salas[codigo];
  sala.perguntaAtual = idx;
  Object.values(sala.alunos).forEach((a) => (a.respondeu = false));

  const p = sala.perguntas[idx];
  const dados = {
    numero: idx + 1,
    total: sala.perguntas.length,
    pergunta: p.pergunta,
    alternativas: p.alternativas,
    dificuldade: p.dificuldade,
    tempoSegundos: 15,
  };

  io.to(codigo).emit("quiz:pergunta", dados);

  sala.timer = setTimeout(() => {
    mostrarRanking(codigo);
  }, 16000);
}

function mostrarRanking(codigo) {
  const sala = salas[codigo];
  if (!sala) return;
  const ranking = Object.values(sala.alunos).sort((a, b) => {
    if (b.pontos !== a.pontos) return b.pontos - a.pontos;
    return (a.ultimoTempo ?? 999) - (b.ultimoTempo ?? 999);
  });
  io.to(codigo).emit("quiz:ranking-parcial", {
    ranking,
    perguntaAtual: sala.perguntaAtual + 1,
    total: sala.perguntas.length,
  });
}

function finalizarQuiz(codigo) {
  const sala = salas[codigo];
  if (!sala) return;
  const ranking = Object.values(sala.alunos).sort((a, b) => {
    if (b.pontos !== a.pontos) return b.pontos - a.pontos;
    return (a.ultimoTempo ?? 999) - (b.ultimoTempo ?? 999);
  });
  io.to(codigo).emit("quiz:finalizado", { ranking });

  ranking.forEach((a) => {
    db.prepare(
      "INSERT INTO pontuacoes VALUES (?,?,?,?,?,?,CURRENT_TIMESTAMP)",
    ).run(
      uuidv4(),
      a.nome,
      sala.tema,
      a.pontos,
      a.acertos,
      sala.perguntas.length,
    );
  });

  delete salas[codigo];
}

// Rotas para servir as páginas
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "professor.html")),
);
app.get("/professor", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "professor.html")),
);
app.get("/aluno", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "aluno.html")),
);
app.get("/admin", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "admin.html")),
);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log(`🌿 QuizFolclore rodando em http://localhost:${PORT}`),
);
