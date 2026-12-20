window.Fases[1] = {
  indiceDesafio: 0,
  ultimaFala: 'Vamos conhecer cinco formas e suas cores!',
  apresentacao: [
    { 
      id: 'circulo', 
      texto: 'Este é o círculo vermelho. Ele é bem redondinho como uma bola!' 
    },
    { 
      id: 'quadrado', 
      texto: 'Este é o quadrado azul. Ele tem quatro lados iguais.' 
    },
    { 
      id: 'retangulo', 
      texto: 'Este é o retângulo preto. Ele parece um quadrado esticado, porque tem dois lados mais compridos!' 
    },
    { 
      id: 'triangulo', 
      texto: 'Este é o triângulo amarelo. Ele tem três pontinhas!' 
    },
    { 
      id: 'losango', 
      texto: 'E este é o losango branco! Ele parece um balãozinho de festa ou uma pipa no céu!' 
    }
  ],
  desafios: [
    { id: 'circulo', instrucao: 'Agora é a sua vez! Toque no círculo vermelho!' },
    { id: 'quadrado', instrucao: 'Muito bem! Agora toque no quadrado azul!' },
    { id: 'retangulo', instrucao: 'Isso aí! Agora toque no retângulo preto!' },
    { id: 'triangulo', instrucao: 'Perfeito! Agora toque no triângulo amarelo!' },
    { id: 'losango', instrucao: 'Para terminar, toque no losango branco, que parece um balão!' }
  ],

  iniciar(areaJogo) {
    this.indiceDesafio = 0;
    this.ultimaFala = 'Vamos conhecer cinco formas e suas cores!';
    areaJogo.innerHTML = `
      <div class="palco-padrao-wrapper">
        <div class="card-fase-padrao">
          <div class="card-fase-header">
            <h2 class="card-fase-titulo">Formas e Cores</h2>
            <button type="button" class="btn-ouvir-card" onclick="window.Fases[1].ouvirNovamente()">
              🔊 Ouvir de novo
            </button>
          </div>
          <div class="card-fase-conteudo">
            <div class="grade-formas-f1">
              <div class="forma circulo" data-id="circulo" onclick="window.Fases[1].verificar('circulo')"></div>
              <div class="forma quadrado" data-id="quadrado" onclick="window.Fases[1].verificar('quadrado')"></div>
              <div class="forma retangulo" data-id="retangulo" onclick="window.Fases[1].verificar('retangulo')"></div>
              <div class="forma triangulo" data-id="triangulo" onclick="window.Fases[1].verificar('triangulo')"></div>
              <div class="forma losango" data-id="losango" onclick="window.Fases[1].verificar('losango')"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    Jogo.definirInstrucao(this.ultimaFala, true, () => this.apresentar(0));
  },

  ouvirNovamente() {
    if (Jogo.estado === 'jogando') {
      const alvo = this.desafios[this.indiceDesafio];
      if (alvo) Jogo.falar(alvo.instrucao);
    } else if (this.ultimaFala) {
      Jogo.falar(this.ultimaFala);
    }
  },

  apresentar(index) {
    if (Jogo.faseAtual !== 1) return;
    document.querySelectorAll('[data-id]').forEach(el => el.classList.remove('destaque'));

    if (index < this.apresentacao.length) {
      const item = this.apresentacao[index];
      const el = document.querySelector(`[data-id="${item.id}"]`);
      if (el) el.classList.add('destaque');
      this.ultimaFala = item.texto;

      Jogo.definirInstrucao(item.texto, true, () => {
        if (el) el.classList.remove('destaque');
        setTimeout(() => this.apresentar(index + 1), 400);
      });
    } else {
      Jogo.estado = 'jogando';
      document.getElementById('area-jogo').classList.remove('bloqueado');
      this.ultimaFala = this.desafios[0].instrucao;
      Jogo.definirInstrucao(this.desafios[0].instrucao, true);
    }
  },

  verificar(escolha) {
    if (Jogo.estado !== 'jogando') return;
    const alvo = this.desafios[this.indiceDesafio];

    if (escolha === alvo.id) {
      this.indiceDesafio++;
      if (this.indiceDesafio < this.desafios.length) {
        this.ultimaFala = this.desafios[this.indiceDesafio].instrucao;
        Jogo.definirInstrucao(this.ultimaFala, true);
      } else {
        Jogo.concluirFase();
      }
    } else {
      const el = document.querySelector(`[data-id="${escolha}"]`);
      if (el) {
        el.classList.add('erro');
        setTimeout(() => el.classList.remove('erro'), 300);
      }
      Jogo.falar('Quase lá! Ouça com atenção e tente tocar na forma certa.');
    }
  }
};