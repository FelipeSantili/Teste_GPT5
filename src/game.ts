type Pos = `${number},${number}`;

interface Sons {
  fundo: HTMLAudioElement;
  clique: HTMLAudioElement;
  movimento: HTMLAudioElement;
  vitoria: HTMLAudioElement;
  derrota: HTMLAudioElement;
}

export class Game {
  DIMENSAO = 8;
  NUM_BURACOS = 10;

  vetMovimento: number[] = [];
  posRobo!: Pos;
  posCasa!: Pos;
  posBuracos: Pos[] = [];

  robo: HTMLImageElement;
  casa: HTMLImageElement;

  pos = 0;
  intervaloID: number | null = null;

  sons: Sons;

  constructor() {
    this.sons = {
      fundo: new Audio('/sounds/musica-fundo.mp3'),
      clique: new Audio('/sounds/som-clique.mp3'),
      movimento: new Audio('/sounds/som-movimento.mp3'),
      vitoria: new Audio('/sounds/som-vitoria.mp3'),
      derrota: new Audio('/sounds/som-derrota.mp3'),
    };
    this.sons.fundo.loop = true;
    this.sons.fundo.volume = 0.3; // volume inicial
    this.robo = document.createElement("img");
    this.robo.className = "imagens";
    this.robo.src = "/img/robo.png";
    this.robo.title = "Clique para iniciar!";
    this.robo.onclick = () => this.iniciar();
    
    this.casa = document.createElement("img");
    this.casa.className = "imagens";
    this.casa.id = "casa-img";
    this.casa.src = "/img/casa.png";
  }

  registrarPassos(el: HTMLButtonElement) {
    this.vetMovimento.push(Number(el.id));
    const nomes: Record<number, string> = {0: "Direita", 1: "Esquerda", 2: "Acima", 3: "Abaixo"};
    const passosSpan = document.getElementById("passos");
    if (passosSpan) {
      passosSpan.innerHTML += nomes[Number(el.id)] + ", ";
    }
    this.sons.clique.play();
  }

  criarTabela() {
    const container = document.getElementById('conteiner');
    if (!container) return;
    container.innerHTML = '';
    const tabela = document.createElement('table');
    for (let i = 0; i < this.DIMENSAO; i++) {
      const linha = document.createElement('tr');
      for (let j = 0; j < this.DIMENSAO; j++) {
        const celula = document.createElement('td');
        celula.id = `${i},${j}`;
        linha.appendChild(celula);
      }
      tabela.appendChild(linha);
    }
    container.appendChild(tabela);
  }

  posicionaImagens() {
    // Posiciona robo
    let l = Math.floor(Math.random() * 4);
    let c = Math.floor(Math.random() * 8);
    this.posRobo = `${l},${c}`;
    const celRobo = document.getElementById(this.posRobo);
    if (celRobo) celRobo.appendChild(this.robo);

    // Posiciona casa
    do {
      l = Math.floor(Math.random() * 4) + 4;
      c = Math.floor(Math.random() * 8);
      this.posCasa = `${l},${c}`;
    } while (this.posCasa === this.posRobo);
    const celCasa = document.getElementById(this.posCasa);
    if (celCasa) celCasa.appendChild(this.casa);

    // Posiciona buracos
    this.posBuracos = [];
    for (let i = 0; i < this.NUM_BURACOS; i++) {
      let posBuracoAtual: Pos;
      do {
        l = Math.floor(Math.random() * this.DIMENSAO);
        c = Math.floor(Math.random() * this.DIMENSAO);
        posBuracoAtual = `${l},${c}`;
      } while (posBuracoAtual === this.posRobo || posBuracoAtual === this.posCasa || this.posBuracos.includes(posBuracoAtual));

      this.posBuracos.push(posBuracoAtual);
      const celBuraco = document.getElementById(posBuracoAtual);
      if (celBuraco) {
        const buracoImg = document.createElement("img");
        buracoImg.className = "imagens";
        buracoImg.src = "/img/buraco.png";
        celBuraco.appendChild(buracoImg);
      }
    }
  }

  moverRobo() {
    if (this.pos >= this.vetMovimento.length) return;
    const oldPos = this.posRobo;
    let [l, c] = this.posRobo.split(",").map(Number);
    let el = this.vetMovimento[this.pos++];
    switch (el) {
      case 0: c++; break;
      case 1: c--; break;
      case 2: l--; break;
      case 3: l++; break;
    }
    const novaPos = `${l},${c}`;

    if (this.posBuracos.includes(novaPos)) {
      this.sons.movimento.play();
      this.sons.derrota.play();
      this.limparCelula(oldPos);
      this.posRobo = novaPos;
      this.colocarRobo(novaPos);
      this.dispararDerrota("buraco");
      return;
    }

    if (l >= 0 && l < this.DIMENSAO && c >= 0 && c < this.DIMENSAO) {
      this.sons.movimento.play();
      this.limparCelula(oldPos);
      this.posRobo = novaPos;
      this.colocarRobo(novaPos);
    } else {
      // Movimento inválido (fora do tabuleiro)
      this.pos--; // desfaz incremento pois movimento inválido
    }
  }

  limparCelula(pos: Pos) {
    const cel = document.getElementById(pos);
    if (cel) cel.innerHTML = "";
  }

  colocarRobo(pos: Pos) {
    const cel = document.getElementById(pos);
    if (cel) cel.appendChild(this.robo);
  }

  iniciar() {
    document.querySelectorAll(".controles button").forEach(b => (b as HTMLButtonElement).disabled = true);
    this.pos = 0;
    this.sons.fundo.play();
    this.intervaloID = window.setInterval(() => {
      if (this.pos < this.vetMovimento.length) {
        this.moverRobo();
      } else {
        this.gameOver();
      }
    }, 400);
  }

  gameOver() {
    if (this.intervaloID) {
      clearInterval(this.intervaloID);
      this.intervaloID = null;
    }
    this.sons.fundo.pause();
    if (this.posRobo === this.posCasa) {
      this.sons.vitoria.play();
      this.dispararVitoria();
    } else {
      this.sons.derrota.play();
      this.dispararDerrota("perdido");
    }
  }

  dispararVitoria() {
    document.body.classList.add('vitoria-explosao');
    const container = document.querySelector('.jogo-wrapper');
    if (!container) return;
    for (let i = 0; i < 100; i++) {
      const confete = document.createElement('div');
      confete.classList.add('confete');
      confete.style.left = '50%';
      confete.style.top = '50%';
      const cores = ['#3498db', '#2ecc71', '#f1c40f', '#e74c3c', '#9b59b6'];
      confete.style.backgroundColor = cores[Math.floor(Math.random() * cores.length)];
      const x = (Math.random() - 0.5) * 800;
      const y = (Math.random() - 0.5) * 800;
      confete.style.setProperty('--x', `${x}px`);
      confete.style.setProperty('--y', `${y}px`);
      confete.style.animation = `explosao-confete 1.5s ${Math.random() * 0.5}s forwards`;
      container.appendChild(confete);
    }
    setTimeout(() => {
      const telaVitoria = document.getElementById('tela-vitoria');
      if (telaVitoria) telaVitoria.style.display = 'flex';
    }, 500);
  }

  dispararDerrota(motivo: "buraco" | "perdido") {
    if (this.intervaloID) {
      clearInterval(this.intervaloID);
      this.intervaloID = null;
    }
    this.sons.fundo.pause();

    const telaDerrota = document.getElementById('tela-derrota');
    if (!telaDerrota) return;
    const titulo = telaDerrota.querySelector("h2");
    const paragrafo = telaDerrota.querySelector("p");

    if (motivo === "buraco") {
      if (titulo) titulo.innerText = "FIM DE JOGO!";
      if (paragrafo) paragrafo.innerText = "Cuidado! O robô caiu em um buraco e não pode continuar.";
    } else {
      if (titulo) titulo.innerText = "FALHA NA MISSÃO!";
      if (paragrafo) paragrafo.innerText = "O robô seguiu todas as instruções, mas não chegou em casa.";
    }
    telaDerrota.style.display = 'flex';
  }

  resetGame() {
    this.vetMovimento = [];
    this.pos = 0;
    this.posBuracos = [];
    const passosSpan = document.getElementById("passos");
    if (passosSpan) passosSpan.innerHTML = "";

    const container = document.getElementById('conteiner');
    if (container) container.innerHTML = "";

    document.querySelectorAll('.confete').forEach(c => c.remove());

    const telaVitoria = document.getElementById('tela-vitoria');
    if (telaVitoria) telaVitoria.style.display = 'none';
    const telaDerrota = document.getElementById('tela-derrota');
    if (telaDerrota) telaDerrota.style.display = 'none';

    document.body.classList.remove('vitoria-explosao');

    this.criarTabela();
    this.posicionarControles();
    this.posicionaImagens();

    document.querySelectorAll(".controles button").forEach(b => (b as HTMLButtonElement).disabled = false);
  }

  posicionarControles() {
    // Atribui os eventos aos botões
    document.querySelectorAll(".controles button").forEach(btn => {
      btn.removeEventListener('click', this.clickHandler); // remover listener antigo se houver
      btn.addEventListener('click', this.clickHandler);
    });
  }

  private clickHandler = (e: Event) => {
    const target = e.target as HTMLButtonElement;
    this.registrarPassos(target);
  };
}
