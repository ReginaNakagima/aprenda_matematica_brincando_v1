// =========================================================================
// FASE 16 (2º ANO): SISTEMA DE NUMERAÇÃO DECIMAL ATÉ 1.000
// 1. Corrida das Casas (Dado + Lousa C/D/U vs Máquina)
// 2. Decomposição (C, D, U)
// 3. Leitura e Escrita por Extenso
// 4. Explicação dos Sinais (<, =, >)
// 5 e 6. Comparação de números até 1.000
// =========================================================================

window.Fases[16] = {
  etapaAtual: 0,
  container: null,
  bloqueado: true,

  // Estado do Jogo 1: Corrida das Casas
  corrida: {
    lancamentoAtual: 0, // 0 = Centena, 1 = Dezena, 2 = Unidade, 3 = Concluído
    dadosJogador: [null, null, null],
    escritosJogador: [false, false, false],
    dadoAtualValor: null,
    aguardandoEscrita: false,
    dadosMaquina: [0, 0, 0]
  },

  // Estado da etapa de decomposição
  decompAtual: { c: 0, d: 0, u: 0 },

  etapas: [
    // ETAPA 1: JOGO CORRIDA DAS CASAS (DADO + LOUSA DIGITAL)
    {
      tipo: 'corrida_casas',
      falaIntro: 'Bem-vindo ao 2º ano! Vamos jogar a Corrida das Casas! Jogue o dado três vezes para formar o maior número. Toque no dado para o primeiro lançamento, na casa da Centena!',
      falaAcerto: 'Muito bem! Você formou seu número na lousa e venceu a corrida das casas!'
    },

    // ETAPA 2: DECOMPOSIÇÃO INTERATIVA (C, D, U)
    {
      tipo: 'decomposicao',
      alvo: 352,
      centenas: 3,
      dezenas: 5,
      unidades: 2,
      falaIntro: 'Agora decomponha o número trezentos e cinquenta e dois! Toque nos botões de mais e menos para colocar as centenas, dezenas e unidades.',
      falaAcerto: 'Perfeito! Trezentos e cinquenta e dois tem 3 centenas, 5 dezenas e 2 unidades!'
    },

    // ETAPA 3: LEITURA E ESCRITA POR EXTENSO
    {
      tipo: 'extenso',
      extenso: 'Quatrocentos e setenta e cinco',
      resposta: 475,
      opcoes: [475, 457, 745, 4075],
      falaIntro: 'Leia a placa com atenção: Quatrocentos e setenta e cinco. Qual destes é o número correto?',
      falaAcerto: 'Muito bem! Quatrocentos e setenta e cinco se escreve quatro, sete e cinco: 475!'
    },

    // ETAPA 4: EXPLICAÇÃO DOS SINAIS (<, =, >)
    {
      tipo: 'explicacao_sinais',
      falaIntro: 'Antes de comparar números, conheça um truque super fácil! Pense na boca de um jacaré guloso: a boca aberta sempre vira para comer o número maior, e a pontinha fechada aponta para o menor! Quando os números são iguais, usamos dois tracinhos, o sinal de igual!',
      falaAcerto: 'Ótimo! Agora vamos praticar com os sinais!'
    },

    // ETAPA 5: COMPARAÇÃO (<, =, >)
    {
      tipo: 'comparacao',
      esquerda: 684,
      direita: 846,
      sinalCorreto: '<',
      falaIntro: 'Compare os dois números: seiscentos e oitenta e quatro é menor, igual ou maior que oitocentos e quarenta e seis? Lembre-se: a boca aberta vira para o maior!',
      falaAcerto: 'Excelente! 684 é menor que 846, por isso a boca aberta virou para o 846!'
    },

    // ETAPA 6: DESAFIO FINAL DE COMPARAÇÃO
    {
      tipo: 'comparacao',
      esquerda: 950,
      direita: 905,
      sinalCorreto: '>',
      falaIntro: 'Último desafio! Compare novecentos e cinquenta com novecentos e cinco. Qual sinal devemos usar?',
      falaAcerto: 'Sensacional! 950 é maior que 905! Você dominou os números até mil!'
    }
  ],

  iniciar(areaJogo) {
    this.container = areaJogo;
    this.etapaAtual = 0;
    this.renderizarEtapa();
  },

  desbloquearInteracao() {
    this.bloqueado = false;
    if (this.container) this.container.classList.remove('bloqueado');
  },

  bloquearInteracao() {
    this.bloqueado = true;
    if (this.container) this.container.classList.add('bloqueado');
  },

  renderizarEtapa() {
    const etapa = this.etapas[this.etapaAtual];
    if (!etapa) {
      Jogo.concluirFase();
      return;
    }

    this.bloquearInteracao();

    const cabecalhoSuperior = `
      <div class="f16-topo-etapa">
        <div class="f16-barra-progresso">
          ${this.etapas.map((_, idx) => `
            <span class="f16-ponto ${idx < this.etapaAtual ? 'feito' : idx === this.etapaAtual ? 'atual' : ''}"></span>
          `).join('')}
        </div>
        <button type="button" class="f16-btn-repetir" onclick="repetirFala()" aria-label="Ouvir novamente">
          🔊 Ouvir de novo
        </button>
      </div>
    `;

    let conteudoHtml = '';

    if (etapa.tipo === 'corrida_casas') {
      this.prepararCorridaCasas();
      conteudoHtml = this.montarHtmlCorridaCasas();
    } else if (etapa.tipo === 'decomposicao') {
      this.decompAtual = { c: 0, d: 0, u: 0 };
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Decomponha o número: <strong class="f16-destaque-num">${etapa.alvo}</strong></div>
          <div class="f16-qvl" id="f16-qvl">
            <div class="f16-qvl-col">
              <span class="f16-qvl-sigla col-c">C (100)</span>
              <div class="f16-qvl-visor" id="visor-c">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-ordem="c" data-delta="-1">−</button>
                <button type="button" class="f16-btn-ajuste" data-ordem="c" data-delta="1">+</button>
              </div>
              <span class="f16-qvl-valor" id="valor-c">0</span>
            </div>

            <div class="f16-qvl-mais">+</div>

            <div class="f16-qvl-col">
              <span class="f16-qvl-sigla col-d">D (10)</span>
              <div class="f16-qvl-visor" id="visor-d">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-ordem="d" data-delta="-1">−</button>
                <button type="button" class="f16-btn-ajuste" data-ordem="d" data-delta="1">+</button>
              </div>
              <span class="f16-qvl-valor" id="valor-d">0</span>
            </div>

            <div class="f16-qvl-mais">+</div>

            <div class="f16-qvl-col">
              <span class="f16-qvl-sigla col-u">U (1)</span>
              <div class="f16-qvl-visor" id="visor-u">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-ordem="u" data-delta="-1">−</button>
                <button type="button" class="f16-btn-ajuste" data-ordem="u" data-delta="1">+</button>
              </div>
              <span class="f16-qvl-valor" id="valor-u">0</span>
            </div>
          </div>

          <button type="button" id="f16-btn-conferir" class="f16-btn-confirmar">Conferir Montagem ✔</button>
        </div>
      `;
    } else if (etapa.tipo === 'extenso') {
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Qual número está escrito na placa?</div>
          <div class="f16-placa-extenso">
            <span>📜 ${etapa.extenso}</span>
          </div>
          <div class="f16-opcoes">
            ${etapa.opcoes.map(op => `
              <button type="button" class="f16-btn-opcao" data-valor="${op}">${op}</button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (etapa.tipo === 'explicacao_sinais') {
      conteudoHtml = `
        <div class="f16-cartao f16-cartao-explicacao">
          <div class="f16-enunciado">🐊 O Truque da Boca do Jacaré!</div>
          <p class="f16-texto-dica">
            A <strong>boca aberta</strong> sempre vira para comer o <strong>número MAIOR</strong>!
          </p>

          <div class="f16-grade-sinais-dica">
            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-pequeno">200</span>
                <span class="sinal-destaque menor">&lt;</span>
                <span class="num-grande">500</span>
              </div>
              <span class="f16-nome-sinal">Menor que (&lt;)</span>
              <small>Pontinha no menor, boca aberta no maior</small>
            </div>

            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-grande">700</span>
                <span class="sinal-destaque maior">&gt;</span>
                <span class="num-pequeno">300</span>
              </div>
              <span class="f16-nome-sinal">Maior que (&gt;)</span>
              <small>Boca aberta no maior, pontinha no menor</small>
            </div>

            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-medio">400</span>
                <span class="sinal-destaque igual">=</span>
                <span class="num-medio">400</span>
              </div>
              <span class="f16-nome-sinal">Igual a (=)</span>
              <small>Os dois lados têm o mesmo valor</small>
            </div>
          </div>

          <div class="f16-acoes-explicacao">
            <button type="button" id="f16-btn-repetir-dica" class="f16-btn-duvida" aria-label="Ouvir explicação novamente">❓ Ouvir de novo</button>
            <button type="button" id="f16-btn-entendi" class="f16-btn-entendi" aria-label="Entendi! Vamos jogar">👍 Entendi!</button>
          </div>
        </div>
      `;
    } else if (etapa.tipo === 'comparacao') {
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Compare os dois números:</div>
          <div class="f16-duelo">
            <div class="f16-card-num">
              <span class="f16-num-grande">${etapa.esquerda}</span>
              <small class="f16-cdu-dica">${this.formatarCduCurto(etapa.esquerda)}</small>
            </div>

            <div class="f16-slot-sinal" id="f16-slot-sinal">?</div>

            <div class="f16-card-num">
              <span class="f16-num-grande">${etapa.direita}</span>
              <small class="f16-cdu-dica">${this.formatarCduCurto(etapa.direita)}</small>
            </div>
          </div>

          <div class="f16-opcoes-sinais">
            <button type="button" class="f16-btn-sinal" data-sinal="<">
              <span class="simbolo">&lt;</span>
              <span class="legenda">Menor que</span>
            </button>
            <button type="button" class="f16-btn-sinal" data-sinal="=">
              <span class="simbolo">=</span>
              <span class="legenda">Igual a</span>
            </button>
            <button type="button" class="f16-btn-sinal" data-sinal=">">
              <span class="simbolo">&gt;</span>
              <span class="legenda">Maior que</span>
            </button>
          </div>
        </div>
      `;
    }

    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${cabecalhoSuperior}
        ${conteudoHtml}
      </div>
    `;

    this.vincularEventosEtapa(etapa);

    Jogo.definirInstrucao(etapa.falaIntro, true, () => {
      this.desbloquearInteracao();
    });
  },

  // =========================================================================
  // LÓGICA DO JOGO 1: CORRIDA DAS CASAS (DADO + LOUSA DIGITAL C/D/U)
  // =========================================================================
  prepararCorridaCasas() {
    // Gera dados da máquina garantindo um número entre 211 e 645 para a criança ter ótima chance de vencer
    const mC = Math.floor(Math.random() * 4) + 2; // 2 a 5
    const mD = Math.floor(Math.random() * 5) + 1; // 1 a 5
    const mU = Math.floor(Math.random() * 5) + 1; // 1 a 5

    this.corrida = {
      lancamentoAtual: 0,
      dadosJogador: [null, null, null],
      escritosJogador: [false, false, false],
      dadoAtualValor: null,
      aguardandoEscrita: false,
      dadosMaquina: [mC, mD, mU]
    };
  },

  montarHtmlCorridaCasas() {
    const nomesCasas = ['Centena', 'Dezena', 'Unidade'];
    const siglas = ['C', 'D', 'U'];
    const classesCor = ['col-c', 'col-d', 'col-u'];

    return `
      <div class="f16-cartao f16-cartao-corrida">
        <div class="f16-enunciado">🎲 Corrida das Casas: Forme o maior número!</div>

        <div class="corrida-topo-controles">
          <button type="button" id="btn-jogar-dado" class="corrida-btn-dado">
            <span class="dado-face" id="dado-face">🎲</span>
            <span class="dado-texto" id="dado-texto">Jogar Dado (1º: Centena)</span>
          </button>

          <div class="corrida-placar-vs">
            <div class="placar-lado voce">
              <span class="placar-rotulo">Você</span>
              <strong id="placar-voce">---</strong>
            </div>
            <span class="placar-x">VS</span>
            <div class="placar-lado maquina">
              <span class="placar-rotulo">Corujinha</span>
              <strong id="placar-maquina">???</strong>
            </div>
          </div>
        </div>

        <!-- Tabuleiro Lousa com 3 Colunas: Centena, Dezena, Unidade -->
        <div class="corrida-lousa-3col">
          ${[0, 1, 2].map(idx => `
            <div class="corrida-col-lousa ${idx === 0 ? 'ativa' : ''}" id="corrida-col-${idx}">
              <div class="corrida-cabecalho ${classesCor[idx]}">
                ${nomesCasas[idx]} (${siglas[idx]})
              </div>
              <div class="corrida-sorteado" id="sorteado-${idx}">?</div>
              <div class="corrida-canvas-box">
                <canvas id="canvas-cdu-${idx}" class="corrida-canvas"></canvas>
                <span class="corrida-marca-dagua" id="guia-${idx}"></span>
              </div>
              <div class="corrida-acoes-col">
                <button type="button" class="corrida-btn-mini limpar" data-col="${idx}" disabled>🧹</button>
                <button type="button" class="corrida-btn-mini ok" data-col="${idx}" disabled>✔</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="corrida-barra-status" id="corrida-status">
          Toque no dado para sortear a <strong>Centena</strong>!
        </div>
      </div>
    `;
  },

  configurarCanvasCorrida(idx) {
    const canvas = document.getElementById(`canvas-cdu-${idx}`);
    if (!canvas) return;

    const ajustarResolucao = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };
    ajustarResolucao();

    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1A237E';

    let desenhando = false;
    canvas.dataset.temTraco = '0';

    const obterPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const ponto = e.touches ? e.touches[0] : e;
      return {
        x: ponto.clientX - rect.left,
        y: ponto.clientY - rect.top
      };
    };

    const iniciarTraco = (e) => {
      if (this.bloqueado) return;
      if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;
      e.preventDefault();
      desenhando = true;
      canvas.dataset.temTraco = '1';
      const pos = obterPos(e);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    };

    const moverTraco = (e) => {
      if (!desenhando) return;
      e.preventDefault();
      const pos = obterPos(e);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    };

    const finalizarTraco = () => {
      desenhando = false;
    };

    canvas.addEventListener('pointerdown', iniciarTraco);
    canvas.addEventListener('pointermove', moverTraco);
    window.addEventListener('pointerup', finalizarTraco);
  },

  limparCanvasCorrida(idx) {
    const canvas = document.getElementById(`canvas-cdu-${idx}`);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.dataset.temTraco = '0';
  },

  vincularEventosCorridaCasas(etapa) {
    [0, 1, 2].forEach(idx => this.configurarCanvasCorrida(idx));

    const btnDado = document.getElementById('btn-jogar-dado');
    const dadoFace = document.getElementById('dado-face');
    const dadoTexto = document.getElementById('dado-texto');
    const statusEl = document.getElementById('corrida-status');
    const nomesCasas = ['Centena', 'Dezena', 'Unidade'];
    const ordensTexto = ['1º', '2º', '3º'];
    const facesDado = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    // Botão de jogar o dado
    btnDado.addEventListener('click', () => {
      if (this.bloqueado || this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual > 2) return;

      const idx = this.corrida.lancamentoAtual;
      btnDado.disabled = true;
      dadoFace.classList.add('girando');

      let giros = 0;
      const animDado = setInterval(() => {
        const temp = Math.floor(Math.random() * 6);
        dadoFace.textContent = facesDado[temp];
        giros++;

        if (giros >= 8) {
          clearInterval(animDado);
          dadoFace.classList.remove('girando');

          // Sorteia valor de 1 a 6 (no 1º lançamento garante >= 4 para dar emoção contra a máquina)
          let valorSorteado = Math.floor(Math.random() * 6) + 1;
          if (idx === 0 && valorSorteado < this.corrida.dadosMaquina[0]) {
            valorSorteado = Math.min(6, this.corrida.dadosMaquina[0] + 1);
          }

          dadoFace.textContent = facesDado[valorSorteado - 1];
          this.corrida.dadosJogador[idx] = valorSorteado;
          this.corrida.dadoAtualValor = valorSorteado;
          this.corrida.aguardandoEscrita = true;

          // Mostra o número sorteado e libera a lousa daquela coluna
          document.getElementById(`sorteado-${idx}`).textContent = valorSorteado;
          document.getElementById(`guia-${idx}`).textContent = valorSorteado;

          const colEl = document.getElementById(`corrida-col-${idx}`);
          colEl.querySelector('.limpar').disabled = false;
          colEl.querySelector('.ok').disabled = false;

          dadoTexto.textContent = `Saiu ${valorSorteado}! Escreva na ${nomesCasas[idx]}`;
          statusEl.innerHTML = `Saiu <strong>${valorSorteado}</strong>! Escreva o número <strong>${valorSorteado}</strong> na lousa da <strong>${nomesCasas[idx]}</strong> e toque em ✔.`;

          Jogo.definirInstrucao(`Saiu ${valorSorteado}! Escreva o número ${valorSorteado} na lousa da ${nomesCasas[idx]} e toque no botão verde!`, true);
        }
      }, 75);
    });

    // Botões de limpar lousa
    this.container.querySelectorAll('.corrida-btn-mini.limpar').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.col);
        if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;
        this.limparCanvasCorrida(idx);
      });
    });

    // Botões de confirmar escrita na lousa
    this.container.querySelectorAll('.corrida-btn-mini.ok').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.col);
        if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;

        const canvas = document.getElementById(`canvas-cdu-${idx}`);
        if (!canvas || canvas.dataset.temTraco !== '1') {
          Jogo.falar(`Escreva o número ${this.corrida.dadoAtualValor} com o dedo na lousa da ${nomesCasas[idx]} antes de confirmar!`);
          return;
        }

        // Confirma coluna atual
        this.corrida.escritosJogador[idx] = true;
        this.corrida.aguardandoEscrita = false;

        const colEl = document.getElementById(`corrida-col-${idx}`);
        colEl.classList.remove('ativa');
        colEl.classList.add('concluida');
        colEl.querySelector('.limpar').disabled = true;
        colEl.querySelector('.ok').disabled = true;

        // Atualiza placar parcial do jogador
        const p0 = this.corrida.dadosJogador[0] !== null ? this.corrida.dadosJogador[0] : '-';
        const p1 = this.corrida.dadosJogador[1] !== null ? this.corrida.dadosJogador[1] : '-';
        const p2 = this.corrida.dadosJogador[2] !== null ? this.corrida.dadosJogador[2] : '-';
        document.getElementById('placar-voce').textContent = `${p0}${p1}${p2}`;

        this.corrida.lancamentoAtual++;

        if (this.corrida.lancamentoAtual <= 2) {
          const proxIdx = this.corrida.lancamentoAtual;
          document.getElementById(`corrida-col-${proxIdx}`).classList.add('ativa');
          btnDado.disabled = false;
          dadoFace.textContent = '🎲';
          dadoTexto.textContent = `Jogar Dado (${ordensTexto[proxIdx]}: ${nomesCasas[proxIdx]})`;
          statusEl.innerHTML = `Muito bem! Agora jogue o dado para a <strong>${nomesCasas[proxIdx]}</strong>!`;

          Jogo.definirInstrucao(`Ótimo! Agora jogue o dado para a ${nomesCasas[proxIdx]}!`, true);
        } else {
          // 3 lançamentos concluídos -> Revela resultado da máquina e compara!
          const numJogador = Number(`${this.corrida.dadosJogador[0]}${this.corrida.dadosJogador[1]}${this.corrida.dadosJogador[2]}`);
          const numMaquina = Number(`${this.corrida.dadosMaquina[0]}${this.corrida.dadosMaquina[1]}${this.corrida.dadosMaquina[2]}`);

          document.getElementById('placar-maquina').textContent = numMaquina;
          dadoTexto.textContent = `Você: ${numJogador} × Corujinha: ${numMaquina}`;

          if (numJogador >= numMaquina) {
            this.bloquearInteracao();
            statusEl.innerHTML = `🏆 Você formou <strong>${numJogador}</strong> e a Corujinha <strong>${numMaquina}</strong>. <strong>${numJogador} é maior! Você venceu!</strong>`;

            Jogo.falar(`Incrível! Você formou ${numJogador} e a Corujinha formou ${numMaquina}. ${numJogador} é maior que ${numMaquina}! Você venceu a corrida das casas!`, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            statusEl.innerHTML = `A Corujinha formou <strong>${numMaquina}</strong> e você <strong>${numJogador}</strong>. Vamos jogar mais uma rodada para vencer!`;
            Jogo.falar(`Você formou ${numJogador} e a Corujinha formou ${numMaquina}. Vamos tentar mais uma rodada para formar um número maior!`, () => {
              this.renderizarEtapa();
            });
          }
        }
      });
    });
  },

  formatarCduCurto(num) {
    const c = Math.floor(num / 100);
    const d = Math.floor((num % 100) / 10);
    const u = num % 10;
    return `${c}C · ${d}D · ${u}U`;
  },

  vincularEventosEtapa(etapa) {
    if (etapa.tipo === 'corrida_casas') {
      this.vincularEventosCorridaCasas(etapa);
    } else if (etapa.tipo === 'extenso') {
      this.container.querySelectorAll('.f16-btn-opcao').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.bloqueado) return;
          const escolhido = Number(btn.dataset.valor);

          if (escolhido === etapa.resposta) {
            this.bloquearInteracao();
            btn.classList.add('correto');
            Jogo.falar(etapa.falaAcerto, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            btn.classList.add('errado');
            setTimeout(() => btn.classList.remove('errado'), 600);
            Jogo.falar(`Observe cada palavra: ${etapa.extenso}. Tente outro número!`);
          }
        });
      });
    } else if (etapa.tipo === 'decomposicao') {
      const atualizarVisores = () => {
        const { c, d, u } = this.decompAtual;
        document.getElementById('visor-c').textContent = c;
        document.getElementById('visor-d').textContent = d;
        document.getElementById('visor-u').textContent = u;

        document.getElementById('valor-c').textContent = c * 100;
        document.getElementById('valor-d').textContent = d * 10;
        document.getElementById('valor-u').textContent = u;
      };

      this.container.querySelectorAll('.f16-btn-ajuste').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.bloqueado) return;
          const ordem = btn.dataset.ordem;
          const delta = Number(btn.dataset.delta);
          const novoValor = Math.max(0, Math.min(9, this.decompAtual[ordem] + delta));
          this.decompAtual[ordem] = novoValor;
          atualizarVisores();
        });
      });

      const btnConferir = document.getElementById('f16-btn-conferir');
      if (btnConferir) {
        btnConferir.addEventListener('click', () => {
          if (this.bloqueado) return;
          const totalMontado = (this.decompAtual.c * 100) + (this.decompAtual.d * 10) + this.decompAtual.u;

          if (totalMontado === etapa.alvo) {
            this.bloquearInteracao();
            btnConferir.classList.add('correto');
            Jogo.falar(etapa.falaAcerto, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            btnConferir.classList.add('errado');
            setTimeout(() => btnConferir.classList.remove('errado'), 600);
            Jogo.falar(`Você montou ${totalMontado}, mas queremos o número ${etapa.alvo}. Ajuste as centenas, dezenas e unidades!`);
          }
        });
      }
    } else if (etapa.tipo === 'explicacao_sinais') {
      const btnRepetirDica = document.getElementById('f16-btn-repetir-dica');
      const btnEntendi = document.getElementById('f16-btn-entendi');

      if (btnRepetirDica) {
        btnRepetirDica.addEventListener('click', () => {
          Jogo.falar(etapa.falaIntro);
        });
      }

      if (btnEntendi) {
        btnEntendi.addEventListener('click', () => {
          if (this.bloqueado) return;
          this.bloquearInteracao();
          Jogo.falar(etapa.falaAcerto, () => {
            this.etapaAtual++;
            this.renderizarEtapa();
          });
        });
      }
    } else if (etapa.tipo === 'comparacao') {
      const slotSinal = document.getElementById('f16-slot-sinal');

      this.container.querySelectorAll('.f16-btn-sinal').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.bloqueado) return;
          const sinal = btn.dataset.sinal;

          if (sinal === etapa.sinalCorreto) {
            this.bloquearInteracao();
            btn.classList.add('correto');
            if (slotSinal) {
              slotSinal.textContent = sinal;
              slotSinal.classList.add('preenchido');
            }
            Jogo.falar(etapa.falaAcerto, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            btn.classList.add('errado');
            setTimeout(() => btn.classList.remove('errado'), 600);
            Jogo.falar(`Lembre-se do jacaré: a boca aberta vira para o número maior entre ${etapa.esquerda} e ${etapa.direita}. Tente outro sinal!`);
          }
        });
      });
    }
  }
};