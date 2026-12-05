/**
 * ============================================================================
 * FASE 16: SISTEMA DE NUMERAÇÃO DECIMAL ATÉ 1.000 (2º ANO)
 * ============================================================================
 * Habilidades BNCC:
 * - EF02MA01: Comparar e ordenar números naturais (até a ordem de centenas).
 * - EF02MA04: Compor e decompor números naturais de até três ordens.
 * ============================================================================
 */
const Fase16 = {
  id: 16,
  titulo: 'Sistema de Numeração Decimal até 1.000',
  container: null,
  etapaAtual: 0,
  bloqueado: false,
  etapas: [],

  corrida: {
    lancamentoAtual: 0,
    dadosJogador: [null, null, null],
    dadosMaquina: [null, null, null],
    escritosJogador: [false, false, false],
    aguardandoEscrita: false,
    dadoAtualValor: null,
    tracosPorColuna: [[], [], []]
  },

  iniciar(container) {
    this.container = container;
    this.etapaAtual = 0;
    this.bloqueado = false;
    this.gerarEtapas();
    this.renderizarEtapa();
  },

  gerarEtapas() {
    this.etapas = [
      { tipo: 'corrida-casas' },
      { tipo: 'decomposicao', numero: 342, c: 3, d: 4, u: 2 },
      { tipo: 'extenso', extenso: 'Quatrocentos e setenta e cinco', correto: 475, opcoes: [457, 475, 745, 405] },
      { tipo: 'explicacao-sinais' },
      { tipo: 'comparacao', a: 528, b: 582, sinalCorreto: '<' },
      { tipo: 'comparacao', a: 840, b: 699, sinalCorreto: '>' }
    ];
  },

  bloquearInteracao() {
    this.bloqueado = true;
    const el = this.container?.querySelector('.fase-container');
    if (el) el.classList.add('bloqueado');
  },

  desbloquearInteracao() {
    this.bloqueado = false;
    const el = this.container?.querySelector('.fase-container');
    if (el) el.classList.remove('bloqueado');
  },

  renderizarTopoProgresso() {
    const pontos = this.etapas.map((_, idx) => {
      let classe = 'f16-ponto';
      if (idx < this.etapaAtual) classe += ' feito';
      else if (idx === this.etapaAtual) classe += ' atual';
      return `<span class="${classe}"></span>`;
    }).join('');

    return `
      <div class="f16-topo-etapa">
        <div class="f16-barra-progresso" aria-label="Progresso da fase">${pontos}</div>
        <button type="button" class="f16-btn-repetir" id="btn-f16-repetir">🔊 Ouvir de novo</button>
      </div>
    `;
  },

  renderizarEtapa() {
    if (!this.container) return;

    if (this.etapaAtual >= this.etapas.length) {
      if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
        Jogo.concluirFase(this.id);
      }
      return;
    }

    this.desbloquearInteracao();
    const etapa = this.etapas[this.etapaAtual];

    if (etapa.tipo === 'corrida-casas') {
      this.renderizarCorridaCasas(etapa);
    } else if (etapa.tipo === 'decomposicao') {
      this.renderizarDecomposicao(etapa);
    } else if (etapa.tipo === 'extenso') {
      this.renderizarExtenso(etapa);
    } else if (etapa.tipo === 'explicacao-sinais') {
      this.renderizarExplicacaoSinais(etapa);
    } else if (etapa.tipo === 'comparacao') {
      this.renderizarComparacao(etapa);
    }

    const btnRepetir = document.getElementById('btn-f16-repetir');
    if (btnRepetir) {
      btnRepetir.addEventListener('click', () => {
        if (typeof Jogo !== 'undefined' && typeof Jogo.repetirInstrucao === 'function') {
          Jogo.repetirInstrucao();
        }
      });
    }
  },

  /* ==========================================================================
     ETAPA 1: CORRIDA DAS CASAS (C, D, U) COM DADO E LOUSA MANUSCRITA
     ========================================================================== */
  renderizarCorridaCasas(etapa) {
    // Sorteia os 3 algarismos da Corujinha (1 a 6), mantendo margem justa para a criança vencer
    const cMaq = Math.floor(Math.random() * 5) + 1;
    const dMaq = Math.floor(Math.random() * 6) + 1;
    const uMaq = Math.floor(Math.random() * 6) + 1;

    this.corrida = {
      lancamentoAtual: 0,
      dadosJogador: [null, null, null],
      dadosMaquina: [cMaq, dMaq, uMaq],
      escritosJogador: [false, false, false],
      aguardandoEscrita: false,
      dadoAtualValor: null,
      tracosPorColuna: [[], [], []]
    };

    const colunas = [
      { sigla: 'Centena (C)', classe: 'col-c' },
      { sigla: 'Dezena (D)', classe: 'col-d' },
      { sigla: 'Unidade (U)', classe: 'col-u' }
    ];

    const htmlColunas = colunas.map((col, idx) => `
      <div class="corrida-col-lousa ${idx === 0 ? 'ativa' : ''}" id="corrida-col-${idx}">
        <div class="corrida-cabecalho ${col.classe}">${col.sigla}</div>
        <div class="corrida-sorteado" id="sorteado-${idx}">?</div>
        <div class="corrida-canvas-box">
          <canvas class="corrida-canvas" id="canvas-cdu-${idx}"></canvas>
        </div>
        <div class="corrida-acoes-col">
          <button type="button" class="corrida-btn-mini limpar" data-col="${idx}" aria-label="Apagar lousa" disabled>🧹</button>
          <button type="button" class="corrida-btn-mini ok" data-col="${idx}" aria-label="Confirmar número" disabled>✔</button>
        </div>
      </div>
    `).join('');

    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${this.renderizarTopoProgresso()}
        <div class="f16-cartao f16-cartao-corrida">
          <div class="f16-enunciado">🎲 Corrida das Casas: Forme o maior número!</div>

          <div class="corrida-arena-superior">
            <div class="dado-moldura-box" id="btn-jogar-dado" role="button" tabindex="0" aria-label="Jogar o dado">
              <div class="dado-placa-topo" id="dado-texto">Jogar o Dado (1º: Centena)</div>
              <div class="dado-palco-interno">
                <span class="dado-chamada" id="dado-chamada">Toque no dado</span>
                <div class="dado-cubo-3d" id="dado-face">${this.gerarFaceDadoSvg(1)}</div>
                <div class="dado-base-verde"></div>
              </div>
            </div>

            <div class="corrida-placar-vs">
              <div class="placar-lado">
                <span class="placar-rotulo">Você</span>
                <strong id="placar-voce">---</strong>
              </div>
              <span class="placar-x">VS</span>
              <div class="placar-lado">
                <span class="placar-rotulo">Corujinha</span>
                <strong id="placar-maquina">???</strong>
              </div>
            </div>
          </div>

          <div class="corrida-lousa-3col">${htmlColunas}</div>

          <div class="corrida-barra-status" id="corrida-status">
            Toque no <strong>dado</strong> para sortear o algarismo da <strong>Centena</strong>!
          </div>
        </div>
      </div>
    `;

    this.vincularEventosCorridaCasas(etapa);

    if (typeof Jogo !== 'undefined') {
      Jogo.definirInstrucao('Corrida das Casas! Toque no dado para sortear o primeiro número e escrevê-lo na casa da Centena!', true);
    }
  },

  gerarFaceDadoSvg(valor) {
    const pontosMapa = {
      1: [[50, 50]],
      2: [[28, 28], [72, 72]],
      3: [[28, 28], [50, 50], [72, 72]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
      6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]]
    };
    const pts = pontosMapa[valor] || pontosMapa[1];
    const circulos = pts.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="8.5" fill="#1A237E" />`).join('');

    return `
      <svg viewBox="0 0 100 100" class="svg-dado-face" aria-hidden="true">
        <rect x="6" y="6" width="88" height="88" rx="18" fill="#FFFFFF" stroke="#42A5F5" stroke-width="6"/>
        ${circulos}
      </svg>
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
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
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
        try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      desenhando = false;
    };

    canvas.addEventListener('pointerdown', iniciarTraco);
    canvas.addEventListener('pointermove', moverTraco);
    canvas.addEventListener('pointerup', finalizarTraco);
    canvas.addEventListener('pointercancel', finalizarTraco);
    window.addEventListener('resize', ajustarResolucao);
  },

  limparCanvasCorrida(idx) {
    const canvas = document.getElementById(`canvas-cdu-${idx}`);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.corrida.tracosPorColuna[idx] = [];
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
          const btnLimpar = colEl.querySelector('.limpar');
          const btnOk = colEl.querySelector('.ok');
          btnLimpar.disabled = false;
          btnLimpar.removeAttribute('disabled');
          btnOk.disabled = false;
          btnOk.removeAttribute('disabled');

          dadoTexto.textContent = `Saiu ${valorSorteado}! (${nomesCasas[idx]})`;
          if (dadoChamada) dadoChamada.textContent = `Número ${valorSorteado}`;
          statusEl.innerHTML = `Saiu <strong>${valorSorteado}</strong>! Escreva o número <strong>${valorSorteado}</strong> na lousa da <strong>${nomesCasas[idx]}</strong> e toque em ✔.`;

          if (typeof Jogo !== 'undefined') {
            Jogo.definirInstrucao(`Saiu ${valorSorteado}! Escreva o número ${valorSorteado} na lousa da ${nomesCasas[idx]} e toque no botão verde!`, true);
          }
          this.desbloquearInteracao();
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

    const acionarLimparColuna = (idx) => {
      if (this.bloqueado) return;
      if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;
      this.limparCanvasCorrida(idx);
    };

    const acionarConfirmarColuna = (idx) => {
      if (this.bloqueado) return;
      if (!this.corrida.aguardandoEscrita || this.corrida.lancamentoAtual !== idx) return;

      const esperado = this.corrida.dadoAtualValor;
      const acertouEscrita = this.validarAlgarismoDesenhado(idx, esperado);

      if (!acertouEscrita) {
        this.limparCanvasCorrida(idx);
        statusEl.innerHTML = `Ops! Esse traço não parece o número <strong>${esperado}</strong>. Escreva o <strong>${esperado}</strong> novamente!`;
        if (typeof Jogo !== 'undefined') {
          Jogo.falar(`Esse traço não parece o número ${esperado}. Apaguei a lousa para você tentar novamente!`);
        }
        return;
      }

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

        if (typeof Jogo !== 'undefined') {
          Jogo.definirInstrucao(`Ótimo! Agora jogue o dado para a ${nomesCasas[proxIdx]}!`, true);
        }
        this.desbloquearInteracao();
      } else {
        const numJogador = Number(`${this.corrida.dadosJogador[0]}${this.corrida.dadosJogador[1]}${this.corrida.dadosJogador[2]}`);
        const numMaquina = Number(`${this.corrida.dadosMaquina[0]}${this.corrida.dadosMaquina[1]}${this.corrida.dadosMaquina[2]}`);

        document.getElementById('placar-maquina').textContent = numMaquina;
        dadoTexto.textContent = `Você: ${numJogador} × Corujinha: ${numMaquina}`;
        if (dadoChamada) dadoChamada.textContent = 'Fim da rodada!';

        if (numJogador >= numMaquina) {
          this.bloquearInteracao();
          statusEl.innerHTML = `🏆 Você formou <strong>${numJogador}</strong> e a Corujinha <strong>${numMaquina}</strong>. <strong>${numJogador} é maior! Você venceu!</strong>`;

          if (typeof Jogo !== 'undefined') {
            Jogo.falar(`Incrível! Você formou ${numJogador} e a Corujinha formou ${numMaquina}. ${numJogador} é maior que ${numMaquina}! Você venceu a corrida das casas!`, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            this.etapaAtual++;
            this.renderizarEtapa();
          }
        } else {
          statusEl.innerHTML = `A Corujinha formou <strong>${numMaquina}</strong> e você <strong>${numJogador}</strong>. Vamos jogar mais uma rodada!`;
          if (typeof Jogo !== 'undefined') {
            Jogo.falar(`Você formou ${numJogador} e a Corujinha formou ${numMaquina}. Vamos tentar mais uma rodada para formar um número maior!`, () => {
              this.renderizarEtapa();
            });
          } else {
            this.renderizarEtapa();
          }
        }
      }
    };

    this.container.querySelectorAll('.corrida-btn-mini.limpar').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        acionarLimparColuna(Number(btn.dataset.col));
      });
    });

    this.container.querySelectorAll('.corrida-btn-mini.ok').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        acionarConfirmarColuna(Number(btn.dataset.col));
      });
    });
  },

  /* ==========================================================================
     RECONHECEDOR DE ESCRITA MANUSCRITA (DERIVADO DA FASE 8 - MOLDES 64x64)
     ========================================================================== */
  validarAlgarismoDesenhado(idx, algarismoEsperado) {
    const tracos = this.corrida.tracosPorColuna[idx] || [];
    const pontos = [];
    let comprimentoTotal = 0;

    tracos.forEach(traco => {
      for (let i = 0; i < traco.length; i++) {
        pontos.push(traco[i]);
        if (i > 0) {
          comprimentoTotal += Math.hypot(traco[i].x - traco[i - 1].x, traco[i].y - traco[i - 1].y);
        }
      }
    });

    if (pontos.length < 6 || comprimentoTotal < 22) return false;

    const reconhecido = this.reconhecerAlgarismoManuscito(tracos);
    if (reconhecido === algarismoEsperado) return true;

    // Tolerância de semelhança geométrica para escrita infantil
    const scores = this.calcularScoresAlgarismos(tracos);
    if (!scores) return false;

    const ordenados = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const melhorScore = ordenados[0][1];
    const scoreEsperado = scores[algarismoEsperado] ?? -Infinity;

    return scoreEsperado >= 0.42 && (melhorScore - scoreEsperado) <= 0.14;
  },

  extrairAssinaturaEstrutural(tracos) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const todos = [];

    tracos.forEach(t => t.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      todos.push(p);
    }));

    if (todos.length < 4) return null;

    const larg = Math.max(12, maxX - minX);
    const alt = Math.max(24, maxY - minY);
    const proporcao = larg / alt;

    const primeiro = tracos[0][0];
    const ultimoTraco = tracos[tracos.length - 1];
    const ultimo = ultimoTraco[ultimoTraco.length - 1];

    const distInicioFim = Math.hypot((ultimo.x - primeiro.x) / larg, (ultimo.y - primeiro.y) / alt);
    const fechado = distInicioFim < 0.34;

    return {
      proporcao,
      fechado,
      numTracos: tracos.length,
      inicioY: (primeiro.y - minY) / alt,
      fimY: (ultimo.y - minY) / alt,
      inicioX: (primeiro.x - minX) / larg,
      fimX: (ultimo.x - minX) / larg
    };
  },

  rasterizarTracosNormalizados(tracos, tamanho = 64) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    tracos.forEach(t => t.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }));

    if (!isFinite(minX)) return null;

    const larg = Math.max(14, maxX - minX);
    const alt = Math.max(26, maxY - minY);
    const margem = 8;
    const areaUtil = tamanho - margem * 2;
    const escala = areaUtil / Math.max(larg, alt);

    const offsetX = (tamanho - larg * escala) / 2;
    const offsetY = (tamanho - alt * escala) / 2;

    const c = document.createElement('canvas');
    c.width = tamanho;
    c.height = tamanho;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, tamanho, tamanho);

    g.strokeStyle = '#FFF';
    g.lineWidth = 5.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    tracos.forEach(t => {
      if (t.length === 0) return;
      g.beginPath();
      t.forEach((p, i) => {
        const nx = (p.x - minX) * escala + offsetX;
        const ny = (p.y - minY) * escala + offsetY;
        if (i === 0) g.moveTo(nx, ny);
        else g.lineTo(nx, ny);
      });
      g.stroke();
    });

    const data = g.getImageData(0, 0, tamanho, tamanho).data;
    const grade = new Float32Array(tamanho * tamanho);
    for (let i = 0; i < tamanho * tamanho; i++) {
      grade[i] = data[i * 4] > 80 ? 1 : 0;
    }
    return grade;
  },

  gerarMoldeDigito(digito, variante = 0, tamanho = 64) {
    const c = document.createElement('canvas');
    c.width = tamanho;
    c.height = tamanho;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, tamanho, tamanho);

    g.strokeStyle = '#FFF';
    g.lineWidth = 5.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    g.beginPath();
    switch (digito) {
      case 0:
        g.ellipse(32, 32, 15, 23, 0, 0, Math.PI * 2);
        break;
      case 1:
        if (variante === 0) {
          g.moveTo(24, 18); g.lineTo(34, 9); g.lineTo(34, 55);
        } else {
          g.moveTo(32, 9); g.lineTo(32, 55);
        }
        break;
      case 2:
        g.moveTo(19, 20);
        g.bezierCurveTo(22, 8, 45, 8, 45, 21);
        g.bezierCurveTo(45, 33, 18, 44, 18, 55);
        g.lineTo(46, 55);
        break;
      case 3:
        if (variante === 0) {
          g.moveTo(19, 14);
          g.bezierCurveTo(34, 8, 46, 15, 42, 26);
          g.bezierCurveTo(39, 31, 30, 32, 27, 32);
          g.bezierCurveTo(40, 32, 47, 40, 44, 49);
          g.bezierCurveTo(40, 56, 24, 56, 18, 50);
        } else {
          g.moveTo(20, 12); g.lineTo(44, 12); g.lineTo(30, 30);
          g.bezierCurveTo(44, 30, 47, 44, 41, 52);
          g.bezierCurveTo(35, 57, 22, 55, 18, 50);
        }
        break;
      case 4:
        if (variante === 0) {
          // 4 aberto
          g.moveTo(22, 10); g.lineTo(20, 36); g.lineTo(46, 36);
          g.moveTo(40, 10); g.lineTo(40, 55);
        } else {
          // 4 fechado triangular
          g.moveTo(39, 55); g.lineTo(39, 10); g.lineTo(17, 38); g.lineTo(47, 38);
        }
        break;
      case 5:
        g.moveTo(44, 10); g.lineTo(22, 10); g.lineTo(20, 29);
        g.bezierCurveTo(33, 25, 47, 32, 45, 45);
        g.bezierCurveTo(43, 55, 26, 57, 18, 50);
        break;
      case 6:
        g.moveTo(41, 12);
        g.bezierCurveTo(25, 10, 17, 26, 18, 42);
        g.bezierCurveTo(19, 55, 38, 57, 44, 46);
        g.bezierCurveTo(48, 37, 35, 30, 20, 38);
        break;
      case 7:
        g.moveTo(18, 11); g.lineTo(46, 11); g.lineTo(27, 55);
        break;
      case 8:
        g.moveTo(32, 31);
        g.bezierCurveTo(18, 28, 19, 10, 32, 10);
        g.bezierCurveTo(45, 10, 46, 28, 32, 31);
        g.bezierCurveTo(16, 34, 16, 55, 32, 55);
        g.bezierCurveTo(48, 55, 48, 34, 32, 31);
        break;
      case 9:
        g.moveTo(44, 24);
        g.bezierCurveTo(44, 11, 21, 10, 20, 23);
        g.bezierCurveTo(19, 34, 37, 35, 44, 25);
        g.lineTo(42, 55);
        break;
    }
    g.stroke();

    const data = g.getImageData(0, 0, tamanho, tamanho).data;
    const grade = new Float32Array(tamanho * tamanho);
    for (let i = 0; i < tamanho * tamanho; i++) {
      grade[i] = data[i * 4] > 80 ? 1 : 0;
    }
    return grade;
  },

  calcularScoresAlgarismos(tracos) {
    const gradeUsuario = this.rasterizarTracosNormalizados(tracos, 64);
    const sig = this.extrairAssinaturaEstrutural(tracos);
    if (!gradeUsuario || !sig) return null;

    const variantesPorDigito = {
      0: [0],
      1: [0, 1],
      2: [0],
      3: [0, 1],
      4: [0, 1],
      5: [0],
      6: [0],
      7: [0],
      8: [0],
      9: [0]
    };

    const scores = {};

    for (let d = 0; d <= 9; d++) {
      let melhorVar = -Infinity;

      for (const v of variantesPorDigito[d]) {
        const molde = this.gerarMoldeDigito(d, v, 64);
        let inter = 0;
        let somaU = 0;
        let somaM = 0;

        for (let y = 0; y < 64; y++) {
          for (let x = 0; x < 64; x++) {
            const idx = y * 64 + x;
            const u = gradeUsuario[idx];
            const m = molde[idx];
            somaU += u;
            somaM += m;

            if (u > 0) {
              // Tolerância espacial de vizinhança 3x3
              let bateu = m > 0;
              if (!bateu) {
                for (let dy = -2; dy <= 2 && !bateu; dy++) {
                  for (let dx = -2; dx <= 2; dx++) {
                    const ny = y + dy;
                    const nx = x + dx;
                    if (ny >= 0 && ny < 64 && nx >= 0 && nx < 64 && molde[ny * 64 + nx] > 0) {
                      bateu = true;
                      break;
                    }
                  }
                }
              }
              if (bateu) inter += 1;
            }
          }
        }

        const precisao = somaU > 0 ? inter / somaU : 0;
        const cobertura = somaM > 0 ? inter / somaM : 0;
        let score = (precisao * 0.58) + (cobertura * 0.42);

        // Ajustes estruturais para evitar confusões clássicas (ex: 1 fino, 4 com 2 traços, 0 fechado)
        if (d === 1 && sig.proporcao < 0.42) score += 0.22;
        if (d !== 1 && sig.proporcao < 0.30) score -= 0.22;
        if (d === 0 && sig.fechado && sig.numTracos === 1) score += 0.12;
        if (d === 4 && sig.numTracos === 2) score += 0.14;
        if (d === 5 && sig.numTracos === 2) score += 0.08;

        if (score > melhorVar) melhorVar = score;
      }

      scores[d] = melhorVar;
    }

    return scores;
  },

  reconhecerAlgarismoManuscito(tracos) {
    const scores = this.calcularScoresAlgarismos(tracos);
    if (!scores) return null;

    let melhorDigito = null;
    let melhorScore = -Infinity;

    for (let d = 0; d <= 9; d++) {
      if (scores[d] > melhorScore) {
        melhorScore = scores[d];
        melhorDigito = d;
      }
    }
    return melhorScore >= 0.38 ? melhorDigito : null;
  },

  /* ==========================================================================
     ETAPA 2: DECOMPOSIÇÃO INTERATIVA (CENTENA, DEZENA E UNIDADE)
     ========================================================================== */
  renderizarDecomposicao(etapa) {
    const estado = { c: 0, d: 0, u: 0 };
    const colunas = [
      { chave: 'c', rotulo: 'Centenas (C)', mult: 100, classe: 'col-c' },
      { chave: 'd', rotulo: 'Dezenas (D)', mult: 10, classe: 'col-d' },
      { chave: 'u', rotulo: 'Unidades (U)', mult: 1, classe: 'col-u' }
    ];

    const htmlColunas = colunas.map((col, idx) => `
      <div class="f16-qvl-col">
        <div class="f16-qvl-sigla ${col.classe}">${col.rotulo}</div>
        <div class="f16-qvl-visor" id="visor-${col.chave}">0</div>
        <div class="f16-qvl-controles">
          <button type="button" class="f16-btn-ajuste" data-chave="${col.chave}" data-delta="-1" aria-label="Diminuir ${col.rotulo}">−</button>
          <button type="button" class="f16-btn-ajuste" data-chave="${col.chave}" data-delta="1" aria-label="Aumentar ${col.rotulo}">+</button>
        </div>
        <div class="f16-qvl-valor" id="valor-${col.chave}">0</div>
      </div>
      ${idx < 2 ? '<div class="f16-qvl-mais">+</div>' : ''}
    `).join('');

    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${this.renderizarTopoProgresso()}
        <div class="f16-cartao">
          <div class="f16-enunciado">Decomponha o número <span class="f16-destaque-num">${etapa.numero}</span> em Centenas, Dezenas e Unidades:</div>
          <div class="f16-qvl">${htmlColunas}</div>
          <button type="button" class="f16-btn-confirmar" id="btn-confirmar-decomposicao">Confirmar Decomposição ✔</button>
        </div>
      </div>
    `;

    this.container.querySelectorAll('.f16-btn-ajuste').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.bloqueado) return;
        const chave = btn.dataset.chave;
        const delta = Number(btn.dataset.delta);
        estado[chave] = Math.max(0, Math.min(9, estado[chave] + delta));

        document.getElementById(`visor-${chave}`).textContent = estado[chave];
        const mult = chave === 'c' ? 100 : chave === 'd' ? 10 : 1;
        document.getElementById(`valor-${chave}`).textContent = estado[chave] * mult;
      });
    });

    const btnConfirmar = document.getElementById('btn-confirmar-decomposicao');
    btnConfirmar.addEventListener('click', () => {
      if (this.bloqueado) return;

      if (estado.c === etapa.c && estado.d === etapa.d && estado.u === etapa.u) {
        this.bloquearInteracao();
        if (typeof Jogo !== 'undefined') {
          Jogo.falar(`Excelente! ${etapa.numero} é igual a ${etapa.c * 100} mais ${etapa.d * 10} mais ${etapa.u}!`, () => {
            this.etapaAtual++;
            this.renderizarEtapa();
          });
        } else {
          this.etapaAtual++;
          this.renderizarEtapa();
        }
      } else {
        btnConfirmar.classList.add('errado');
        setTimeout(() => btnConfirmar.classList.remove('errado'), 450);
        if (typeof Jogo !== 'undefined') {
          Jogo.falar(`Ainda não! Observe cada algarismo do número ${etapa.numero} e ajuste as centenas, dezenas e unidades.`);
        }
      }
    });

    if (typeof Jogo !== 'undefined') {
      Jogo.definirInstrucao(`Decomponha o número ${etapa.numero} usando os botões de mais e menos em cada casa!`, true);
    }
  },

  /* ==========================================================================
     ETAPA 3: LEITURA E ESCRITA POR EXTENSO
     ========================================================================== */
  renderizarExtenso(etapa) {
    const botoes = etapa.opcoes.map(op => `
      <button type="button" class="f16-btn-opcao" data-valor="${op}">${op}</button>
    `).join('');

    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${this.renderizarTopoProgresso()}
        <div class="f16-cartao">
          <div class="f16-enunciado">Qual número está escrito na placa?</div>
          <div class="f16-placa-extenso">${etapa.extenso}</div>
          <div class="f16-opcoes">${botoes}</div>
        </div>
      </div>
    `;

    this.container.querySelectorAll('.f16-btn-opcao').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.bloqueado) return;
        const escolhido = Number(btn.dataset.valor);

        if (escolhido === etapa.correto) {
          btn.classList.add('correto');
          this.bloquearInteracao();
          if (typeof Jogo !== 'undefined') {
            Jogo.falar(`Muito bem! ${etapa.extenso} é o número ${etapa.correto}!`, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            this.etapaAtual++;
            this.renderizarEtapa();
          }
        } else {
          btn.classList.add('errado');
          setTimeout(() => btn.classList.remove('errado'), 450);
          if (typeof Jogo !== 'undefined') {
            Jogo.falar(`Quase! Leia com calma: ${etapa.extenso}. Tente outra opção!`);
          }
        }
      });
    });

    if (typeof Jogo !== 'undefined') {
      Jogo.definirInstrucao(`Qual número representa: ${etapa.extenso}?`, true);
    }
  },

  /* ==========================================================================
     ETAPA 4: EXPLICAÇÃO DOS SINAIS (<, =, >)
     ========================================================================== */
  renderizarExplicacaoSinais() {
    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${this.renderizarTopoProgresso()}
        <div class="f16-cartao">
          <div class="f16-enunciado">🐊 Segredo dos Sinais de Comparação</div>
          <p class="f16-texto-dica">A boca do jacaré sempre abre para comer o <strong>número maior</strong>!</p>

          <div class="f16-grade-sinais-dica">
            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-pequeno">120</span>
                <span class="sinal-destaque">&lt;</span>
                <span class="num-grande">350</span>
              </div>
              <div class="f16-nome-sinal">Menor que (&lt;)</div>
            </div>

            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-medio">240</span>
                <span class="sinal-destaque">=</span>
                <span class="num-medio">240</span>
              </div>
              <div class="f16-nome-sinal">Igual a (=)</div>
            </div>

            <div class="f16-card-dica-sinal">
              <div class="f16-exemplo-sinal">
                <span class="num-grande">480</span>
                <span class="sinal-destaque">&gt;</span>
                <span class="num-pequeno">210</span>
              </div>
              <div class="f16-nome-sinal">Maior que (&gt;)</div>
            </div>
          </div>

          <div class="f16-acoes-explicacao">
            <button type="button" class="f16-btn-duvida" id="btn-f16-duvida">🤔 Ouvir explicação</button>
            <button type="button" class="f16-btn-entendi" id="btn-f16-entendi">Entendi! Vamos jogar ▶</button>
          </div>
        </div>
      </div>
    `;

    const falarDica = () => {
      if (typeof Jogo !== 'undefined') {
        Jogo.falar('Lembre-se do segredo do jacaré: a boca aberta do sinal sempre aponta para o número maior! Quando os números são iguais, usamos o sinal de igual.');
      }
    };

    document.getElementById('btn-f16-duvida').addEventListener('click', falarDica);
    document.getElementById('btn-f16-entendi').addEventListener('click', () => {
      if (this.bloqueado) return;
      this.etapaAtual++;
      this.renderizarEtapa();
    });

    if (typeof Jogo !== 'undefined') {
      Jogo.definirInstrucao('A boca aberta do sinal sempre aponta para o número maior! Toque em Entendi quando estiver pronto.', true);
    }
  },

  /* ==========================================================================
     ETAPAS 5 E 6: COMPARAÇÃO DE NÚMEROS ATÉ 1.000
     ========================================================================== */
  renderizarComparacao(etapa) {
    const decomporTexto = (n) => {
      const c = Math.floor(n / 100);
      const d = Math.floor((n % 100) / 10);
      const u = n % 10;
      return `${c}C ${d}D ${u}U`;
    };

    const botoesSinais = [
      { sinal: '<', legenda: 'Menor que' },
      { sinal: '=', legenda: 'Igual a' },
      { sinal: '>', legenda: 'Maior que' }
    ].map(item => `
      <button type="button" class="f16-btn-sinal" data-sinal="${item.sinal}">
        <span class="simbolo">${item.sinal}</span>
        <span class="legenda">${item.legenda}</span>
      </button>
    `).join('');

    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${this.renderizarTopoProgresso()}
        <div class="f16-cartao">
          <div class="f16-enunciado">Compare os dois números e toque no sinal correto:</div>

          <div class="f16-duelo">
            <div class="f16-card-num">
              <span class="f16-num-grande">${etapa.a}</span>
              <span class="f16-cdu-dica">${decomporTexto(etapa.a)}</span>
            </div>

            <div class="f16-slot-sinal" id="slot-sinal-comparacao">?</div>

            <div class="f16-card-num">
              <span class="f16-num-grande">${etapa.b}</span>
              <span class="f16-cdu-dica">${decomporTexto(etapa.b)}</span>
            </div>
          </div>

          <div class="f16-opcoes-sinais">${botoesSinais}</div>
        </div>
      </div>
    `;

    const slot = document.getElementById('slot-sinal-comparacao');

    this.container.querySelectorAll('.f16-btn-sinal').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.bloqueado) return;
        const escolhido = btn.dataset.sinal;

        if (escolhido === etapa.sinalCorreto) {
          btn.classList.add('correto');
          slot.textContent = escolhido;
          slot.classList.add('preenchido');
          this.bloquearInteracao();

          const relacao = escolhido === '<' ? 'é menor que' : escolhido === '>' ? 'é maior que' : 'é igual a';
          if (typeof Jogo !== 'undefined') {
            Jogo.falar(`Perfeito! ${etapa.a} ${relacao} ${etapa.b}!`, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            this.etapaAtual++;
            this.renderizarEtapa();
          }
        } else {
          btn.classList.add('errado');
          setTimeout(() => btn.classList.remove('errado'), 450);
          if (typeof Jogo !== 'undefined') {
            Jogo.falar(`Ops! Compare primeiro a centena e depois a dezena de ${etapa.a} e ${etapa.b}.`);
          }
        }
      });
    });

    if (typeof Jogo !== 'undefined') {
      Jogo.definirInstrucao(`Compare ${etapa.a} e ${etapa.b} e escolha o sinal correto!`, true);
    }
  }
};