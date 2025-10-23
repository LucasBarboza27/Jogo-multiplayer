const meta = 200;

const jogadores = [
  { nome: "", vida: 100, ouro: 0 },
  { nome: "", vida: 100, ouro: 0 },
];

let turno = 0;

const nomeJogador1Input = document.getElementById("nomeJogador1");
const nomeJogador2Input = document.getElementById("nomeJogador2");
const btnIniciar = document.getElementById("btnIniciar");

const entradaNomesDiv = document.getElementById("entrada-nomes");
const jogoDiv = document.getElementById("jogo");

const nomeEls = [document.getElementById("nome1"), document.getElementById("nome2")];
const vidaEls = [document.getElementById("vida1"), document.getElementById("vida2")];
const ouroEls = [document.getElementById("ouro1"), document.getElementById("ouro2")];

const barraOuro1 = document.getElementById("barraOuro1");
const barraOuro2 = document.getElementById("barraOuro2");

const turnoNomeEl = document.getElementById("turnoNome");
const resultadoEl = document.getElementById("resultado");

const opcoesBtns = {
  baú: document.getElementById("opcaoBaú"),
  ponte: document.getElementById("opcaoPonte"),
  caverna: document.getElementById("opcaoCaverna"),
};

const barrasProbabilidade = {
  baú: document.getElementById("fillBaú"),
  ponte: document.getElementById("fillPonte"),
  caverna: document.getElementById("fillCaverna"),
};

const percentsProbabilidade = {
  baú: document.getElementById("percentBaú"),
  ponte: document.getElementById("percentPonte"),
  caverna: document.getElementById("percentCaverna"),
};

const btnReiniciar = document.getElementById("btnReiniciar");

const hudEls = [document.getElementById("jogador1"), document.getElementById("jogador2")];

// Probabilidades dinâmicas por jogador para as opções (0 a 100)
let probabilidades = [
  { baú: 30, ponte: 90, caverna: 20 }, // jogador 1 - inicial
  { baú: 25, ponte: 85, caverna: 15 }, // jogador 2 - inicial
];

// Função para gerar probabilidades aleatórias (dentro de limites razoáveis)
function gerarProbabilidades() {
  return {
    baú: Math.floor(Math.random() * 40) + 20, // 20 a 59%
    ponte: Math.floor(Math.random() * 30) + 60, // 60 a 89%
    caverna: Math.floor(Math.random() * 30) + 10, // 10 a 39%
  };
}

// Atualiza as barras e % para o jogador atual
function atualizarProbabilidades() {
  const p = probabilidades[turno];
  Object.keys(p).forEach((opcao) => {
    const valor = p[opcao];
    barrasProbabilidade[opcao].style.width = valor + "%";
    percentsProbabilidade[opcao].textContent = valor + "%";
  });
}

// Atualiza HUD e barras de ouro, destaca jogador atual
function iniciarTurno(jogadorIndex) {
  turno = jogadorIndex;

  // Gera novas probabilidades para o jogador da vez
  probabilidades[turno] = gerarProbabilidades();

  atualizarProbabilidades();

  nomeEls[0].textContent = jogadores[0].nome;
  nomeEls[1].textContent = jogadores[1].nome;

  vidaEls[0].textContent = jogadores[0].vida;
  vidaEls[1].textContent = jogadores[1].vida;

  ouroEls[0].textContent = jogadores[0].ouro;
  ouroEls[1].textContent = jogadores[1].ouro;

  barraOuro1.style.width = Math.min((jogadores[0].ouro / meta) * 100, 100) + "%";
  barraOuro2.style.width = Math.min((jogadores[1].ouro / meta) * 100, 100) + "%";

  hudEls.forEach((h, i) => h.classList.toggle("ativo", i === turno));
  turnoNomeEl.textContent = jogadores[turno].nome;

  resultadoEl.textContent = "";
}

// Função para processar a escolha do jogador
function jogar(opcao) {
  const chance = probabilidades[turno][opcao];
  const sucesso = Math.random() * 100 < chance;

  let ouroGanho = 0;
  let vidaPerdida = 0;
  let mensagem = "";

  if (sucesso) {
    switch (opcao) {
      case "baú":
        ouroGanho = 40;
        mensagem = `${jogadores[turno].nome} abriu o baú com sucesso e ganhou ${ouroGanho} de ouro!`;
        break;
      case "ponte":
        ouroGanho = 10;
        mensagem = `${jogadores[turno].nome} atravessou a ponte e ganhou ${ouroGanho} de ouro.`;
        break;
      case "caverna":
        ouroGanho = 80;
        mensagem = `${jogadores[turno].nome} entrou na caverna escura e ganhou ${ouroGanho} de ouro!`;
        break;
    }
    jogadores[turno].ouro += ouroGanho;
  } else {
    switch (opcao) {
      case "baú":
        vidaPerdida = 20;
        mensagem = `${jogadores[turno].nome} falhou ao abrir o baú e perdeu ${vidaPerdida} de vida.`;
        break;
      case "ponte":
        vidaPerdida = 5;
        mensagem = `${jogadores[turno].nome} quase caiu da ponte e perdeu ${vidaPerdida} de vida.`;
        break;
      case "caverna":
        vidaPerdida = 40;
        mensagem = `${jogadores[turno].nome} foi atacado na caverna e perdeu ${vidaPerdida} de vida!`;
        break;
    }
    jogadores[turno].vida -= vidaPerdida;
    if (jogadores[turno].vida < 0) jogadores[turno].vida = 0;
  }

  resultadoEl.textContent = mensagem;

  // Atualiza HUD e barras de ouro
  vidaEls[turno].textContent = jogadores[turno].vida;
  ouroEls[turno].textContent = jogadores[turno].ouro;

  barraOuro1.style.width = Math.min((jogadores[0].ouro / meta) * 100, 100) + "%";
  barraOuro2.style.width = Math.min((jogadores[1].ouro / meta) * 100, 100) + "%";

  checarFimDeJogo();
}

// Checa se alguém venceu (atingiu ouro meta ou morreu)
function checarFimDeJogo() {
  if (jogadores[turno].ouro >= meta) {
    resultadoEl.textContent = `🏆 ${jogadores[turno].nome} atingiu ${meta} de ouro e venceu a rodada!`;
    desabilitarOpcoes();
    btnReiniciar.classList.remove("oculto");
  } else if (jogadores[turno].vida <= 0) {
    resultadoEl.textContent = `☠️ ${jogadores[turno].nome} morreu! ${jogadores[1 - turno].nome} venceu a rodada!`;
    desabilitarOpcoes();
    btnReiniciar.classList.remove("oculto");
  } else {
    // Trocar turno
    iniciarTurno(1 - turno);
  }
}

function desabilitarOpcoes() {
  Object.values(opcoesBtns).forEach((btn) => (btn.disabled = true));
}

function habilitarOpcoes() {
  Object.values(opcoesBtns).forEach((btn) => (btn.disabled = false));
}

// Reiniciar o jogo
function reiniciarJogo() {
  jogadores[0].vida = 100;
  jogadores[0].ouro = 0;
  jogadores[1].vida = 100;
  jogadores[1].ouro = 0;

  btnReiniciar.classList.add("oculto");
  habilitarOpcoes();
  resultadoEl.textContent = "";
  iniciarTurno(0);
}

// Evento para iniciar o jogo após inserir nomes
btnIniciar.addEventListener("click", () => {
  const nome1 = nomeJogador1Input.value.trim();
  const nome2 = nomeJogador2Input.value.trim();

  if (!nome1 || !nome2) {
    alert("Por favor, insira os nomes dos dois jogadores.");
    return;
  }

  jogadores[0].nome = nome1;
  jogadores[1].nome = nome2;

  entradaNomesDiv.classList.add("oculto");
  jogoDiv.classList.remove("oculto");

  reiniciarJogo();
});

// Eventos para as opções
opcoesBtns.baú.addEventListener("click", () => jogar("baú"));
opcoesBtns.ponte.addEventListener("click", () => jogar("ponte"));
opcoesBtns.caverna.addEventListener("click", () => jogar("caverna"));

// Evento botão reiniciar
btnReiniciar.addEventListener("click", () => {
  reiniciarJogo();
});
