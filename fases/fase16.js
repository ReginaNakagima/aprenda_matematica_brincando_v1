// =========================================================================
// FASE 16 (2º ANO): SISTEMA DE NUMERAÇÃO DECIMAL ATÉ 1.000
// 1. Corrida das Casas (Dado 3D SVG + Lousa Limpa com Validação da Fase 8)
// 2. Decomposição (C, D, U)
// 3. Leitura e Escrita por Extenso
// 4. Explicação dos Sinais (<, =, >)
// 5 e 6. Comparação de números até 1.000
// =========================================================================

window.Fases[16] = {
  etapaAtual: 0,
  container: null,
  bloqueado: true,

  corrida: {
    lancamentoAtual: 0, // 0 = Centena, 1 = Dezena, 2 = Unidade, 3 = Concluído
    dadosJogador: [null, null, null],
    escritosJogador: [false, false, false],
    dadoAtualValor: null,
    aguardandoEscrita: false,
    dadosMaquina: [0, 0, 0],
    tracosPorColuna: [[], [], []]
  },

  decompAtual: { c: 0, d: 0, u: 0 },

  etapas: [
    // ETAPA 1: JOGO CORRIDA DAS CASAS (DADO 3D + LOUSA DIGITAL LIMPA)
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

  // Desenha a face real do dado (1 a 6 bolinhas) em SVG 3D estilo cartoon
  gerarFaceDadoSvg(valor) {
    const posicoes = {
      1: [[50, 50]],
      2: [[30, 30], [70, 70]],
      3: [[28, 28], [50, 50], [72, 72]],
      4: [[30, 30], [70, 30], [30, 70], [70, 70]],
      5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]],
      6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]]
    };

    const pontos = (posicoes[valor] || posicoes[1])
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="9.5" fill="#1A365D" />`)
      .join('');

    return `
      <svg viewBox="0 0 100 100" class="svg-dado-face" aria-hidden="true">
        <defs>
          <linearGradient id="gradDado" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="100%" stop-color="#E3F2FD" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="88" height="88" rx="20" fill="url(#gradDado)" stroke="#42A5F5" stroke-width="6" />
        ${pontos}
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
  // LÓGICA DO JOGO 1: CORRIDA DAS CASAS (DADO 3D + LOUSA LIMPA C/D/U)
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

        <div class="corrida-arena-superior">
          <!-- Moldura verde-água do Dado -->
          <div class="dado-moldura-box" id="btn-jogar-dado" role="button" tabindex="0" aria-label="Jogar o Dado">
            <div class="dado-placa-topo" id="dado-texto">Jogar o Dado (1º: Centena)</div>
            <div class="dado-palco-interno">
              <span class="dado-chamada" id="dado-chamada">Toque no dado</span>
              <div class="dado-cubo-3d" id="dado-face">
                ${this.gerarFaceDadoSvg(1)}
              </div>
              <div class="dado-base-verde"></div>
            </div>
          </div>

          <!-- Placar Você x Corujinha -->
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

        <!-- Lousa grande com 3 colunas para escrever -->
        <div class="corrida-lousa-3col">
          ${[0, 1, 2].map(idx => `
            <div class="corrida-col-lousa ${idx === 0 ? 'ativa' : ''}" id="corrida-col-${idx}">
              <div class="corrida-cabecalho ${classesCor[idx]}">
                ${nomesCasas[idx]} (${siglas[idx]})
              </div>
              <div class="corrida-sorteado" id="sorteado-${idx}">?</div>
              <div class="corrida-canvas-box">
                <canvas id="canvas-cdu-${idx}" class="corrida-canvas"></canvas>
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

    canvas.style.touchAction = 'none';
    const ctx = canvas.getContext('2d');

    const redesenharTracosSalvos = () => {
      const tracos = this.corrida.tracosPorColuna[idx] || [];
      if (tracos.length === 0) return;

      ctx.save();
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1A237E';

      tracos.forEach(traco => {
        if (traco.length === 0) return;
        ctx.beginPath();
        traco.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      });
      ctx.restore();
    };

    const ajustarResolucao = () => {
      const rect = canvas.getBoundingClientRect();
      const novaLargura = Math.round(rect.width);
      const novaAltura = Math.round(rect.height);

      if (novaLargura > 0 && novaAltura > 0 && (canvas.width !== novaLargura || canvas.height !== novaAltura)) {
        const larguraAntiga = canvas.width;
        const alturaAntiga = canvas.height;

        canvas.width = novaLargura;
        canvas.height = novaAltura;

        // Reproporciona os pontos já desenhados se o celular girar entre retrato e paisagem
        if (larguraAntiga > 0 && alturaAntiga > 0) {
          const escalaX = novaLargura / larguraAntiga;
          const escalaY = novaAltura / alturaAntiga;
          (this.corrida.tracosPorColuna[idx] || []).forEach(traco => {
            traco.forEach(p => {
              p.x *= escalaX;
              p.y *= escalaY;
            });
          });
          redesenharTracosSalvos();
        }
      }
    };
    ajustarResolucao();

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
      if (e.pointerId !== undefined && canvas.setPointerCapture) {
        canvas.setPointerCapture(e.pointerId);
      }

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

    const finalizarTraco = (e) => {
      if (e && e.pointerId !== undefined && canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      desenhando = false;
    };

    canvas.addEventListener('pointerdown', iniciarTraco);
    canvas.addEventListener('pointermove', moverTraco);
    canvas.addEventListener('pointerup', finalizarTraco);
    canvas.addEventListener('pointercancel', finalizarTraco);
    window.addEventListener('resize', ajustarResolucao);
  },

  // =========================================================================
  // MOLDES BÉZIER E VALIDAÇÃO DA FASE 8 (COM 4 ABERTO/FECHADO)
  // =========================================================================
  bezierCubica(p0, p1, p2, p3, passos = 36) {
    const pts = [];
    for (let i = 0; i <= passos; i++) {
      const t = i / passos;
      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;
      const uuu = uu * u;
      const ttt = tt * t;

      pts.push({
        x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
        y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
      });
    }
    return pts;
  },

  linhaReta(p0, p1, passos = 20) {
    const pts = [];
    for (let i = 0; i <= passos; i++) {
      const t = i / passos;
      pts.push({
        x: p0.x + (p1.x - p0.x) * t,
        y: p0.y + (p1.y - p0.y) * t
      });
    }
    return pts;
  },

  gerarVariantesNormalizadas(numero) {
    switch (numero) {
      case 0:
        return [[[
          ...this.bezierCubica({ x: 0.50, y: 0.15 }, { x: 0.22, y: 0.15 }, { x: 0.22, y: 0.85 }, { x: 0.50, y: 0.85 }, 32),
          ...this.bezierCubica({ x: 0.50, y: 0.85 }, { x: 0.78, y: 0.85 }, { x: 0.78, y: 0.15 }, { x: 0.50, y: 0.15 }, 32)
        ]]];

      case 1:
        return [
          // 1 com narizinho (idêntico à Fase 8)
          [[
            ...this.linhaReta({ x: 0.35, y: 0.32 }, { x: 0.52, y: 0.15 }, 14),
            ...this.linhaReta({ x: 0.52, y: 0.15 }, { x: 0.52, y: 0.85 }, 28)
          ]],
          // 1 traço reto vertical
          [[
            ...this.linhaReta({ x: 0.50, y: 0.15 }, { x: 0.50, y: 0.85 }, 28)
          ]]
        ];

      case 2:
        return [[[
          ...this.bezierCubica({ x: 0.30, y: 0.31 }, { x: 0.30, y: 0.11 }, { x: 0.70, y: 0.11 }, { x: 0.70, y: 0.33 }, 28),
          ...this.bezierCubica({ x: 0.70, y: 0.33 }, { x: 0.70, y: 0.52 }, { x: 0.42, y: 0.66 }, { x: 0.28, y: 0.85 }, 24),
          ...this.linhaReta({ x: 0.28, y: 0.85 }, { x: 0.73, y: 0.85 }, 18)
        ]]];

      case 3:
        return [
          // 3 padrão da Fase 8
          [[
            ...this.bezierCubica({ x: 0.30, y: 0.24 }, { x: 0.40, y: 0.12 }, { x: 0.68, y: 0.14 }, { x: 0.68, y: 0.32 }, 24),
            ...this.bezierCubica({ x: 0.68, y: 0.32 }, { x: 0.68, y: 0.44 }, { x: 0.56, y: 0.48 }, { x: 0.46, y: 0.48 }, 16),
            ...this.bezierCubica({ x: 0.46, y: 0.48 }, { x: 0.60, y: 0.48 }, { x: 0.71, y: 0.55 }, { x: 0.71, y: 0.69 }, 20),
            ...this.bezierCubica({ x: 0.71, y: 0.69 }, { x: 0.71, y: 0.87 }, { x: 0.38, y: 0.88 }, { x: 0.28, y: 0.75 }, 24)
          ]],
          // 3 com barriga inferior um pouco maior (escrita natural)
          [[
            ...this.bezierCubica({ x: 0.30, y: 0.24 }, { x: 0.42, y: 0.12 }, { x: 0.66, y: 0.14 }, { x: 0.66, y: 0.30 }, 24),
            ...this.bezierCubica({ x: 0.66, y: 0.30 }, { x: 0.66, y: 0.40 }, { x: 0.56, y: 0.43 }, { x: 0.46, y: 0.43 }, 16),
            ...this.bezierCubica({ x: 0.46, y: 0.43 }, { x: 0.62, y: 0.43 }, { x: 0.73, y: 0.52 }, { x: 0.73, y: 0.68 }, 20),
            ...this.bezierCubica({ x: 0.73, y: 0.68 }, { x: 0.73, y: 0.87 }, { x: 0.38, y: 0.88 }, { x: 0.28, y: 0.75 }, 24)
          ]]
        ];

      case 4:
        return [
          // 4 fechado (idêntico à Fase 8)
          [
            [
              ...this.linhaReta({ x: 0.58, y: 0.15 }, { x: 0.25, y: 0.62 }, 22),
              ...this.linhaReta({ x: 0.25, y: 0.62 }, { x: 0.75, y: 0.62 }, 20)
            ],
            [
              ...this.linhaReta({ x: 0.58, y: 0.15 }, { x: 0.58, y: 0.85 }, 28)
            ]
          ],
          // 4 aberto (cadeirinha escolar)
          [
            [
              ...this.linhaReta({ x: 0.30, y: 0.15 }, { x: 0.30, y: 0.56 }, 20),
              ...this.linhaReta({ x: 0.30, y: 0.56 }, { x: 0.74, y: 0.56 }, 20)
            ],
            [
              ...this.linhaReta({ x: 0.66, y: 0.15 }, { x: 0.66, y: 0.85 }, 28)
            ]
          ]
        ];

      case 5:
        return [[[
          ...this.linhaReta({ x: 0.68, y: 0.15 }, { x: 0.34, y: 0.15 }, 16),
          ...this.linhaReta({ x: 0.34, y: 0.15 }, { x: 0.32, y: 0.46 }, 16),
          ...this.bezierCubica({ x: 0.32, y: 0.46 }, { x: 0.48, y: 0.40 }, { x: 0.71, y: 0.47 }, { x: 0.71, y: 0.66 }, 24),
          ...this.bezierCubica({ x: 0.71, y: 0.66 }, { x: 0.71, y: 0.86 }, { x: 0.40, y: 0.88 }, { x: 0.29, y: 0.77 }, 24)
        ]]];

      case 6:
        return [[[
          ...this.bezierCubica({ x: 0.64, y: 0.20 }, { x: 0.44, y: 0.10 }, { x: 0.27, y: 0.28 }, { x: 0.27, y: 0.62 }, 28),
          ...this.bezierCubica({ x: 0.27, y: 0.62 }, { x: 0.27, y: 0.87 }, { x: 0.71, y: 0.87 }, { x: 0.71, y: 0.66 }, 26),
          ...this.bezierCubica({ x: 0.71, y: 0.66 }, { x: 0.71, y: 0.46 }, { x: 0.34, y: 0.46 }, { x: 0.28, y: 0.63 }, 24)
        ]]];

      case 7:
        return [[[
          ...this.linhaReta({ x: 0.28, y: 0.15 }, { x: 0.72, y: 0.15 }, 18),
          ...this.linhaReta({ x: 0.72, y: 0.15 }, { x: 0.42, y: 0.85 }, 30)
        ]]];

      case 8:
        return [[[
          ...this.bezierCubica({ x: 0.50, y: 0.48 }, { x: 0.27, y: 0.42 }, { x: 0.29, y: 0.15 }, { x: 0.50, y: 0.15 }, 24),
          ...this.bezierCubica({ x: 0.50, y: 0.15 }, { x: 0.71, y: 0.15 }, { x: 0.73, y: 0.42 }, { x: 0.50, y: 0.48 }, 24),
          ...this.bezierCubica({ x: 0.50, y: 0.48 }, { x: 0.24, y: 0.55 }, { x: 0.26, y: 0.85 }, { x: 0.50, y: 0.85 }, 26),
          ...this.bezierCubica({ x: 0.50, y: 0.85 }, { x: 0.74, y: 0.85 }, { x: 0.76, y: 0.55 }, { x: 0.50, y: 0.48 }, 26)
        ]]];

      case 9:
        return [[[
          ...this.bezierCubica({ x: 0.70, y: 0.34 }, { x: 0.66, y: 0.52 }, { x: 0.29, y: 0.52 }, { x: 0.29, y: 0.33 }, 24),
          ...this.bezierCubica({ x: 0.29, y: 0.33 }, { x: 0.29, y: 0.13 }, { x: 0.71, y: 0.13 }, { x: 0.71, y: 0.38 }, 26),
          ...this.bezierCubica({ x: 0.71, y: 0.38 }, { x: 0.71, y: 0.72 }, { x: 0.54, y: 0.88 }, { x: 0.34, y: 0.80 }, 26)
        ]]];

      default:
        return [];
    }
  },

  obterVariantesEmPixels(numero, largura, altura) {
    const variantesNorm = this.gerarVariantesNormalizadas(numero);
    return variantesNorm.map(variante =>
      variante.map(stroke =>
        stroke.map(p => ({ x: p.x * largura, y: p.y * altura }))
      )
    );
  },

  verificarAssinaturaEstrutural(numeroAlvo, todosPontos, minX, maxX, minY, maxY) {
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);

    const norm = todosPontos.map(p => ({
      x: (p.x - minX) / w,
      y: (p.y - minY) / h
    }));

    const supDir = norm.filter(p => p.y < 0.45 && p.x > 0.55).length;
    const infDir = norm.filter(p => p.y > 0.55 && p.x > 0.55).length;

    if (numeroAlvo === 1) {
      return (w / h) <= 0.65;
    }

    if (numeroAlvo === 2) {
      const baseBaixa = norm.filter(p => p.y > 0.82).length;
      const meioEsq = norm.filter(p => p.y >= 0.35 && p.y <= 0.65 && p.x < 0.35).length;
      if (baseBaixa < 4 || meioEsq > 3) {
        return false;
      }
    }

    if (numeroAlvo === 3) {
      const centroEsq = norm.filter(p => p.y >= 0.36 && p.y <= 0.64 && p.x < 0.28).length;
      if (centroEsq > 1 || supDir < 2 || infDir < 2) {
        return false;
      }
    }

    if (numeroAlvo === 4) {
      const travessaoMeio = norm.filter(p => p.y >= 0.40 && p.y <= 0.72 && p.x >= 0.25 && p.x <= 0.75).length;
      const hasteDireitaBaixo = norm.filter(p => p.y > 0.68 && p.x > 0.45).length;
      if (travessaoMeio < 3 || hasteDireitaBaixo < 2) {
        return false;
      }
    }

    if (numeroAlvo === 5) {
      const faixaSupEsq = norm.filter(p => p.y >= 0.18 && p.y <= 0.44 && p.x < 0.48).length;
      const faixaSupDir = norm.filter(p => p.y >= 0.18 && p.y <= 0.44 && p.x > 0.62).length;
      const paredeInfEsq = norm.filter(p => p.y >= 0.50 && p.y <= 0.72 && p.x < 0.28).length;
      if (faixaSupEsq < 2 || faixaSupDir > faixaSupEsq || paredeInfEsq > 0) {
        return false;
      }
    }

    if (numeroAlvo === 6) {
      const paredeSupEsq = norm.filter(p => p.y >= 0.22 && p.y <= 0.48 && p.x < 0.45).length;
      const paredeInfEsq = norm.filter(p => p.y >= 0.52 && p.y <= 0.82 && p.x < 0.45).length;
      const lacoSupDir = norm.filter(p => p.y >= 0.22 && p.y <= 0.45 && p.x > 0.65).length;
      if (paredeSupEsq < 2 || paredeInfEsq < 2 || lacoSupDir > 2) {
        return false;
      }
    }

    return true;
  },

  rasterizarNormalizado(listaTracos, tamanhoGrade, espessuraLinha) {
    const pts = listaTracos.flat();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    const margem = 10;
    const areaUtil = tamanhoGrade - margem * 2;
    const escala = areaUtil / Math.max(w, h);

    const offsetX = (tamanhoGrade - w * escala) / 2;
    const offsetY = (tamanhoGrade - h * escala) / 2;

    const c = document.createElement('canvas');
    c.width = tamanhoGrade;
    c.height = tamanhoGrade;
    const g = c.getContext('2d');

    g.lineWidth = espessuraLinha;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#000';

    listaTracos.forEach(traco => {
      if (traco.length === 0) return;
      g.beginPath();
      traco.forEach((p, i) => {
        const nx = (p.x - minX) * escala + offsetX;
        const ny = (p.y - minY) * escala + offsetY;
        if (i === 0) g.moveTo(nx, ny);
        else g.lineTo(nx, ny);
      });
      g.stroke();
    });

    const data = g.getImageData(0, 0, tamanhoGrade, tamanhoGrade).data;
    const matriz = new Uint8Array(tamanhoGrade * tamanhoGrade);
    for (let i = 0; i < matriz.length; i++) {
      matriz[i] = data[i * 4 + 3] > 60 ? 1 : 0;
    }
    return matriz;
  },

  calcularSimilaridadeGrade(a, b) {
    let intersecao = 0;
    let totalA = 0;
    let totalB = 0;

    for (let i = 0; i < a.length; i++) {
      if (a[i]) totalA++;
      if (b[i]) totalB++;
      if (a[i] && b[i]) intersecao++;
    }

    if (totalA === 0 || totalB === 0) return 0;
    return (2 * intersecao) / (totalA + totalB);
  },

  validarAlgarismoDesenhado(idx, numeroAlvo) {
    const tracosUsuario = this.corrida.tracosPorColuna[idx] || [];
    const todosPontos = tracosUsuario.flat();
    if (todosPontos.length < 10) return false;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    todosPontos.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const larguraUser = maxX - minX;
    const alturaUser = maxY - minY;

    if (alturaUser < 28) return false;

    if (![4, 5].includes(numeroAlvo) && tracosUsuario.length > 2) {
      return false;
    }
    if ([2, 3, 5, 6].includes(numeroAlvo) && larguraUser < alturaUser * 0.28) {
      return false;
    }

    // 1º filtro: assinatura estrutural (impede 3 passar por 5/8, 6 por 5, 8 por 6)
    if (!this.verificarAssinaturaEstrutural(numeroAlvo, todosPontos, minX, maxX, minY, maxY)) {
      return false;
    }

    // 2º filtro: comparação visual normalizada com curvas de Bézier da Fase 8
    const espessura = 8.4;
    const gradeUsuario = this.rasterizarNormalizado(tracosUsuario, 64, espessura);

    let melhorNumero = -1;
    let melhorPontuacao = -1;
    let pontuacaoAlvo = 0;

    for (let candidato = 0; candidato <= 9; candidato++) {
      const variantes = this.obterVariantesEmPixels(candidato, 320, 360);
      let melhorScoreCand = 0;

      for (const caminhosCand of variantes) {
        const gradeCand = this.rasterizarNormalizado(caminhosCand, 64, espessura);
        const score = this.calcularSimilaridadeGrade(gradeUsuario, gradeCand);
        if (score > melhorScoreCand) melhorScoreCand = score;
      }

      if (candidato === numeroAlvo) {
        pontuacaoAlvo = melhorScoreCand;
      }
      if (melhorScoreCand > melhorPontuacao) {
        melhorPontuacao = melhorScoreCand;
        melhorNumero = candidato;
      }
    }

    const limiarMinimo = numeroAlvo === 1 ? 0.42 : 0.46;
    return pontuacaoAlvo >= limiarMinimo && (melhorNumero === numeroAlvo || (melhorPontuacao - pontuacaoAlvo) <= 0.04);
  },

  vincularEventosCorridaCasas(etapa) {
    [0, 1, 2].forEach(idx => this.configurarCanvasCorrida(idx));

    const btnDado = document.getElementById('btn-jogar-dado');
    const dadoFace = document.getElementById('dado-face');
    const dadoTexto = document.getElementById('dado-texto');
    const dadoChamada = document.getElementById('dado-chamada');
    const statusEl = document.getElementById('corrida-status');
    const nomesCasas = ['Centena', 'Dezena', 'Unidade'];
    const ordensTexto = ['1º', '2º', '3º'];

    const acionarDado = () => {
      if (this.bloqueado || this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual > 2) return;
      if (btnDado.dataset.rolando === '1') return;

      const idx = this.corrida.lancamentoAtual;
      btnDado.dataset.rolando = '1';
      btnDado.classList.add('desativado');
      dadoFace.classList.add('girando');
      if (dadoChamada) dadoChamada.textContent = 'Sorteando...';

      let giros = 0;
      const animDado = setInterval(() => {
        const temp = Math.floor(Math.random() * 6) + 1;
        dadoFace.innerHTML = this.gerarFaceDadoSvg(temp);
        giros++;

        if (giros >= 9) {
          clearInterval(animDado);
          dadoFace.classList.remove('girando');
          btnDado.dataset.rolando = '0';

          let valorSorteado = Math.floor(Math.random() * 6) + 1;
          if (idx === 0 && valorSorteado < this.corrida.dadosMaquina[0]) {
            valorSorteado = Math.min(6, this.corrida.dadosMaquina[0] + 1);
          }

          dadoFace.innerHTML = this.gerarFaceDadoSvg(valorSorteado);
          this.corrida.dadosJogador[idx] = valorSorteado;
          this.corrida.dadoAtualValor = valorSorteado;
          this.corrida.aguardandoEscrita = true;

          document.getElementById(`sorteado-${idx}`).textContent = valorSorteado;

          const colEl = document.getElementById(`corrida-col-${idx}`);
          colEl.querySelector('.limpar').disabled = false;
          colEl.querySelector('.ok').disabled = false;

          dadoTexto.textContent = `Saiu ${valorSorteado}! (${nomesCasas[idx]})`;
          if (dadoChamada) dadoChamada.textContent = `Número ${valorSorteado}`;
          statusEl.innerHTML = `Saiu <strong>${valorSorteado}</strong>! Escreva o número <strong>${valorSorteado}</strong> na lousa da <strong>${nomesCasas[idx]}</strong> e toque em ✔.`;

          Jogo.definirInstrucao(`Saiu ${valorSorteado}! Escreva o número ${valorSorteado} na lousa da ${nomesCasas[idx]} e toque no botão verde!`, true);
        }
      }, 75);
    };

    btnDado.addEventListener('click', acionarDado);
    btnDado.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        acionarDado();
      }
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
          statusEl.innerHTML = `Ops! Esse traço não parece o número <strong>${esperado}</strong>. Escreva o <strong>${esperado}</strong> novamente!`;
          Jogo.falar(`Esse traço não parece o número ${esperado}. Apaguei a lousa para você tentar novamente!`);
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
          btnDado.classList.remove('desativado');
          if (dadoChamada) dadoChamada.textContent = 'Toque no dado';
          dadoTexto.textContent = `Jogar o Dado (${ordensTexto[proxIdx]}: ${nomesCasas[proxIdx]})`;
          statusEl.innerHTML = `Muito bem! Agora jogue o dado para a <strong>${nomesCasas[proxIdx]}</strong>!`;

          Jogo.definirInstrucao(`Ótimo! Agora jogue o dado para a ${nomesCasas[proxIdx]}!`, true);
        } else {
          const numJogador = Number(`${this.corrida.dadosJogador[0]}${this.corrida.dadosJogador[1]}${this.corrida.dadosJogador[2]}`);
          const numMaquina = Number(`${this.corrida.dadosMaquina[0]}${this.corrida.dadosMaquina[1]}${this.corrida.dadosMaquina[2]}`);

          document.getElementById('placar-maquina').textContent = numMaquina;
          dadoTexto.textContent = `Você: ${numJogador} × Corujinha: ${numMaquina}`;
          if (dadoChamada) dadoChamada.textContent = 'Fim da rodada!';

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