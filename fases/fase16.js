// =========================================================================
// FASE 16 (2º ANO): SISTEMA DE NUMERAÇÃO DECIMAL ATÉ 1.000
// 1. Corrida das Casas (Dado + Lousa C/D/U com validação de escrita vs Máquina)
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
    dadosMaquina: [0, 0, 0],
    tracosPorColuna: [[], [], []]
  },

  // Estado da etapa de decomposição
  decompAtual: { c: 0, d: 0, u: 0 },

  etapas: [
    // ETAPA 1: JOGO CORRIDA DAS CASAS (DADO + LOUSA DIGITAL)
    {
      tipo: 'corrida_casas',
      falaIntro: 'Bem-vindo ao 2º ano! Vamos jogar a Corrida das Casas! Jogue o dado três vezes para formar o maior número. Toque no dado para o primeiro lançamento, na casa da Centena!',
      falaAcerto: 'Muito bem! Você escreveu cada número certinho e venceu a corrida das casas!'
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

  // Gera SVG pontilhado/guia no padrão escolar do 1º Ano (especialmente o 4 fechado em cima!)
  gerarGuiaEscolarSvg(num) {
    if (!num) return '';
    const caminhos = {
      1: `<path d="M 38 35 L 54 20 L 54 82 M 36 82 L 70 82" />`,
      2: `<path d="M 34 34 C 34 18, 68 18, 68 36 C 68 52, 34 66, 32 82 L 70 82" />`,
      3: `<path d="M 34 26 C 46 16, 68 20, 66 35 C 65 45, 52 49, 45 50 C 56 51, 68 56, 67 69 C 66 83, 44 85, 33 76" />`,
      // 4 fechado em cima (mesmo padrão ensinado no 1º Ano)
      4: `<path d="M 60 82 L 60 20 L 32 60 L 70 60" />`,
      5: `<path d="M 66 22 L 38 22 L 36 47 C 46 42, 68 45, 68 64 C 68 80, 46 85, 34 76" />`,
      6: `<path d="M 63 24 C 46 18, 33 34, 33 58 C 33 77, 46 84, 58 82 C 69 80, 70 64, 59 56 C 48 49, 36 55, 34 63" />`
    };
    return `
      <svg viewBox="0 0 100 100" class="svg-guia-numero" aria-hidden="true">
        ${caminhos[num] || ''}
      </svg>
    `;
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
            </div>

            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-grande">700</span>
                <span class="sinal-destaque maior">&gt;</span>
                <span class="num-pequeno">300</span>
              </div>
              <span class="f16-nome-sinal">Maior que (&gt;)</span>
            </div>

            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-medio">400</span>
                <span class="sinal-destaque igual">=</span>
                <span class="num-medio">400</span>
              </div>
              <span class="f16-nome-sinal">Igual a (=)</span>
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
    const mC = Math.floor(Math.random() * 4) + 2; // 2 a 5
    const mD = Math.floor(Math.random() * 5) + 1; // 1 a 5
    const mU = Math.floor(Math.random() * 5) + 1; // 1 a 5

    this.corrida = {
      lancamentoAtual: 0,
      dadosJogador: [null, null, null],
      escritosJogador: [false, false, false],
      dadoAtualValor: null,
      aguardandoEscrita: false,
      dadosMaquina: [mC, mD, mU],
      tracosPorColuna: [[], [], []]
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

        <div class="corrida-lousa-3col">
          ${[0, 1, 2].map(idx => `
            <div class="corrida-col-lousa ${idx === 0 ? 'ativa' : ''}" id="corrida-col-${idx}">
              <div class="corrida-cabecalho ${classesCor[idx]}">
                ${nomesCasas[idx]} (${siglas[idx]})
              </div>
              <div class="corrida-sorteado" id="sorteado-${idx}">?</div>
              <div class="corrida-canvas-box">
                <canvas id="canvas-cdu-${idx}" class="corrida-canvas"></canvas>
                <div class="corrida-marca-dagua" id="guia-${idx}"></div>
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
      if (rect.width > 0 && rect.height > 0 && canvas.width !== Math.round(rect.width)) {
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
      }
    };
    ajustarResolucao();

    const ctx = canvas.getContext('2d');
    let desenhando = false;
    let tracoAtual = [];

    const obterPos = (e) => {
      ajustarResolucao();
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
      const pos = obterPos(e);
      tracoAtual = [pos];
      this.corrida.tracosPorColuna[idx].push(tracoAtual);

      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1A237E';
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    };

    const moverTraco = (e) => {
      if (!desenhando) return;
      e.preventDefault();
      const pos = obterPos(e);
      tracoAtual.push(pos);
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
    this.corrida.tracosPorColuna[idx] = [];
  },

  // Valida se o traçado na lousa corresponde ao algarismo sorteado (1 a 6)
  validarAlgarismoDesenhado(idx, numeroEsperado) {
    const tracos = this.corrida.tracosPorColuna[idx] || [];
    const pontos = tracos.flat();
    if (pontos.length < 8) return false;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pontos) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    const largura = Math.max(1, maxX - minX);
    const altura = Math.max(1, maxY - minY);

    // O traço precisa ter um tamanho mínimo legível
    if (altura < 28) return false;

    const norm = pontos.map(p => ({
      x: (p.x - minX) / largura,
      y: (p.y - minY) / altura
    }));

    const inicio = norm[0];
    const fim = norm[norm.length - 1];
    const ratio = largura / altura;

    // Mede distância entre início e fim (laço fechado como 0, 6 ou 8)
    const distInicioFim = Math.hypot(fim.x - inicio.x, fim.y - inicio.y);

    // Verifica se há segmento horizontal próximo à base (y > 0.78)
    const pontosBase = norm.filter(p => p.y > 0.78);
    const larguraBase = pontosBase.length
      ? Math.max(...pontosBase.map(p => p.x)) - Math.min(...pontosBase.map(p => p.x))
      : 0;

    // Verifica se há segmento horizontal no topo (y < 0.22)
    const pontosTopo = norm.filter(p => p.y < 0.22);
    const larguraTopo = pontosTopo.length
      ? Math.max(...pontosTopo.map(p => p.x)) - Math.min(...pontosTopo.map(p => p.x))
      : 0;

    // Verifica se termina à esquerda ou à direita no meio/baixo
    switch (numeroEsperado) {
      case 1:
        // O 1 é estreito (ratio < 0.68) e começa na metade superior terminando embaixo
        return ratio < 0.68 && inicio.y < 0.45 && fim.y > 0.75;

      case 2:
        // Começa em cima (y < 0.4), termina embaixo à direita (x > 0.6, y > 0.75) com base horizontal
        return inicio.y < 0.42 && fim.y > 0.75 && fim.x > 0.55 && larguraBase > 0.5;

      case 3:
        // Começa em cima, termina embaixo à esquerda (x < 0.55) e não é fechado
        return inicio.y < 0.35 && fim.y > 0.72 && fim.x < 0.55 && distInicioFim > 0.45;

      case 4:
        // Aceita tanto o 4 fechado em cima (1 traço contínuo) quanto em 2 traços
        return ratio >= 0.42 && inicio.y < 0.88 && fim.y > 0.45 && fim.x > 0.45;

      case 5:
        // Começa no topo, tem barra superior e termina na curva inferior à esquerda/centro
        return inicio.y < 0.35 && larguraTopo > 0.42 && fim.y > 0.68 && fim.x < 0.62;

      case 6:
        // Começa no topo (y < 0.32), desce até embaixo e fecha a barriga no meio (fim.y entre 0.35 e 0.78)
        return inicio.y < 0.32 && fim.y > 0.35 && fim.y < 0.82 && ratio >= 0.38;

      default:
        return true;
    }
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

          let valorSorteado = Math.floor(Math.random() * 6) + 1;
          if (idx === 0 && valorSorteado < this.corrida.dadosMaquina[0]) {
            valorSorteado = Math.min(6, this.corrida.dadosMaquina[0] + 1);
          }

          dadoFace.textContent = facesDado[valorSorteado - 1];
          this.corrida.dadosJogador[idx] = valorSorteado;
          this.corrida.dadoAtualValor = valorSorteado;
          this.corrida.aguardandoEscrita = true;

          document.getElementById(`sorteado-${idx}`).textContent = valorSorteado;
          document.getElementById(`guia-${idx}`).innerHTML = this.gerarGuiaEscolarSvg(valorSorteado);

          const colEl = document.getElementById(`corrida-col-${idx}`);
          colEl.querySelector('.limpar').disabled = false;
          colEl.querySelector('.ok').disabled = false;

          dadoTexto.textContent = `Saiu ${valorSorteado}! Escreva na ${nomesCasas[idx]}`;
          statusEl.innerHTML = `Saiu <strong>${valorSorteado}</strong>! Cubra o número <strong>${valorSorteado}</strong> na lousa da <strong>${nomesCasas[idx]}</strong> e toque em ✔.`;

          Jogo.definirInstrucao(`Saiu ${valorSorteado}! Escreva o número ${valorSorteado} na lousa da ${nomesCasas[idx]} seguindo o pontilhado e toque no botão verde!`, true);
        }
      }, 75);
    });

    this.container.querySelectorAll('.corrida-btn-mini.limpar').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.col);
        if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;
        this.limparCanvasCorrida(idx);
      });
    });

    this.container.querySelectorAll('.corrida-btn-mini.ok').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.col);
        if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;

        const esperado = this.corrida.dadoAtualValor;
        const acertouEscrita = this.validarAlgarismoDesenhado(idx, esperado);

        if (!acertouEscrita) {
          this.limparCanvasCorrida(idx);
          statusEl.innerHTML = `Ops! Esse traço não ficou parecido com o <strong>${esperado}</strong>. Cubra o desenho cinza na lousa!`;
          Jogo.falar(`Esse número não ficou parecido com o ${esperado}. Olhe o desenho cinza na lousa e escreva o número ${esperado} bem caprichado!`);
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
            statusEl.innerHTML = `A Corujinha formou <strong>${numMaquina}</strong> e você <strong>${numJogador}</strong>. Vamos jogar mais uma rodada!`;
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