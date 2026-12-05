window.Fases = window.Fases || {};

window.Fases[16] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase16Token = sessaoToken;

    let etapaAtual = 0;
    const totalEtapas = 6;
    let bloqueado = false;
    let ultimaFala = '';
    let audioCtx = null;

    const corrida = {
      lancamentoAtual: 0,
      dadosJogador: [null, null, null],
      dadosMaquina: [null, null, null],
      escritosJogador: [false, false, false],
      tentativasColuna: [0, 0, 0],
      aguardandoEscrita: false,
      dadoAtualValor: null,
      tracosPorColuna: [[], [], []]
    };

    const faseEstaAtiva = () => area && area.dataset.fase16Token === sessaoToken;

    /* Aplica o plano de fundo img/fundo_2ano.png com enquadramento mostrando "2º Ano" */
    function aplicarFundoFase16() {
      const telaFase = document.getElementById('tela-fase');
      const aplicarEstilos = (el) => {
        if (!el) return;
        el.classList.add('f16-fundo-2ano');
        el.style.setProperty('background-image', "url('img/fundo_2ano.png')", 'important');
        el.style.setProperty('background-size', 'cover', 'important');
        el.style.setProperty('background-position', 'center top', 'important');
        el.style.setProperty('background-repeat', 'no-repeat', 'important');
      };

      aplicarEstilos(document.body);
      aplicarEstilos(telaFase);
    }

    function removerFundoFase16() {
      const telaFase = document.getElementById('tela-fase');
      const limparEstilos = (el) => {
        if (!el) return;
        el.classList.remove('f16-fundo-2ano');
        el.style.removeProperty('background-image');
        el.style.removeProperty('background-size');
        el.style.removeProperty('background-position');
        el.style.removeProperty('background-repeat');
      };

      limparEstilos(document.body);
      limparEstilos(telaFase);
    }

    aplicarFundoFase16();

    const observadorSaida = new MutationObserver(() => {
      if (!faseEstaAtiva() || !area.querySelector('.f16-wrapper')) {
        removerFundoFase16();
        observadorSaida.disconnect();
      }
    });
    observadorSaida.observe(area, { childList: true });

    function falar(texto, aoTerminar) {
      if (!faseEstaAtiva()) return;
      ultimaFala = texto;

      if (!('speechSynthesis' in window)) {
        if (typeof aoTerminar === 'function') {
          setTimeout(() => { if (faseEstaAtiva()) aoTerminar(); }, 1800);
        }
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const fala = new SpeechSynthesisUtterance(texto);
        fala.lang = 'pt-BR';
        fala.rate = 0.96;
        fala.pitch = 1.08;

        let finalizado = false;
        let timerSeguranca = null;

        const concluir = () => {
          if (finalizado) return;
          finalizado = true;
          if (timerSeguranca) clearTimeout(timerSeguranca);
          if (typeof aoTerminar === 'function' && faseEstaAtiva()) {
            aoTerminar();
          }
        };

        fala.onend = concluir;
        fala.onerror = concluir;

        const tempoSeguranca = Math.min(22000, Math.max(4500, texto.length * 130));
        timerSeguranca = setTimeout(concluir, tempoSeguranca);

        window.speechSynthesis.speak(fala);
      } catch (_) {
        if (typeof aoTerminar === 'function') {
          setTimeout(() => { if (faseEstaAtiva()) aoTerminar(); }, 2500);
        }
      }
    }

    function tocarSom(tipo) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const agora = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const ganho = audioCtx.createGain();
        osc.connect(ganho);
        ganho.connect(audioCtx.destination);

        if (tipo === 'acerto') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, agora);
          osc.frequency.setValueAtTime(659.25, agora + 0.11);
          osc.frequency.setValueAtTime(783.99, agora + 0.22);
          ganho.gain.setValueAtTime(0.22, agora);
          ganho.gain.exponentialRampToValueAtTime(0.01, agora + 0.42);
          osc.start(agora);
          osc.stop(agora + 0.42);
        } else if (tipo === 'erro') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, agora);
          osc.frequency.linearRampToValueAtTime(155, agora + 0.28);
          ganho.gain.setValueAtTime(0.18, agora);
          ganho.gain.exponentialRampToValueAtTime(0.01, agora + 0.30);
          osc.start(agora);
          osc.stop(agora + 0.30);
        } else if (tipo === 'dado') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(340, agora);
          osc.frequency.setValueAtTime(460, agora + 0.08);
          ganho.gain.setValueAtTime(0.12, agora);
          ganho.gain.exponentialRampToValueAtTime(0.01, agora + 0.18);
          osc.start(agora);
          osc.stop(agora + 0.18);
        } else {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, agora);
          ganho.gain.setValueAtTime(0.12, agora);
          ganho.gain.exponentialRampToValueAtTime(0.01, agora + 0.10);
          osc.start(agora);
          osc.stop(agora + 0.10);
        }
      } catch (_) {}
    }

    function desbloquearInteracao() {
      bloqueado = false;
    }

    function bloquearInteracao() {
      bloqueado = true;
    }

    function renderizarTopoInterno() {
      let bolinhas = '';
      for (let i = 0; i < totalEtapas; i++) {
        let cls = 'f16-bolinha';
        if (i < etapaAtual) cls += ' concluida';
        else if (i === etapaAtual) cls += ' atual';
        bolinhas += `<span class="${cls}"></span>`;
      }

      return `
        <div class="f16-topo-interno">
          <div class="f16-bolinhas" aria-label="Progresso da fase">${bolinhas}</div>
          <button type="button" class="f16-btn-repetir" id="f16-btn-ouvir">🔊 Ouvir de novo</button>
        </div>
      `;
    }

    function vincularBotaoOuvir() {
      const btn = document.getElementById('f16-btn-ouvir');
      if (btn) {
        btn.addEventListener('click', () => {
          tocarSom('clique');
          if (ultimaFala) falar(ultimaFala);
        });
      }
    }

    /* ========================================================================
       DESENHO DO MOLDE E PONTILHADO CINZA DE APOIO NA 3ª TENTATIVA
       ======================================================================== */
    function tracarDigitoNoContexto(g, digito, variante = 0) {
      g.beginPath();
      switch (digito) {
        case 0:
          g.ellipse(32, 32, 16, 23, 0, 0, Math.PI * 2);
          break;

        case 1:
          if (variante === 0) {
            g.moveTo(23, 19); g.lineTo(34, 9); g.lineTo(34, 55);
          } else {
            g.moveTo(32, 9); g.lineTo(32, 55);
          }
          break;

        case 2:
          if (variante === 0) {
            g.moveTo(19, 20);
            g.bezierCurveTo(22, 8, 45, 8, 45, 21);
            g.bezierCurveTo(45, 33, 18, 44, 18, 55);
            g.lineTo(46, 55);
          } else {
            g.moveTo(20, 19);
            g.bezierCurveTo(23, 8, 44, 8, 44, 21);
            g.bezierCurveTo(44, 33, 24, 42, 19, 51);
            g.bezierCurveTo(16, 56, 25, 57, 28, 52);
            g.bezierCurveTo(30, 48, 23, 47, 25, 52);
            g.bezierCurveTo(28, 56, 40, 56, 47, 52);
          }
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
            g.moveTo(21, 10); g.lineTo(19, 36); g.lineTo(46, 36);
            g.moveTo(40, 10); g.lineTo(40, 55);
          } else {
            g.moveTo(39, 55); g.lineTo(39, 10); g.lineTo(17, 38); g.lineTo(47, 38);
          }
          break;

        case 5:
          g.moveTo(44, 10); g.lineTo(22, 10); g.lineTo(20, 29);
          g.bezierCurveTo(33, 25, 47, 32, 45, 45);
          g.bezierCurveTo(43, 55, 26, 57, 18, 50);
          break;

        case 6:
          if (variante === 0) {
            g.moveTo(41, 11);
            g.bezierCurveTo(24, 10, 16, 26, 17, 42);
            g.bezierCurveTo(18, 55, 39, 57, 45, 46);
            g.bezierCurveTo(49, 36, 35, 29, 19, 38);
          } else {
            g.moveTo(26, 10);
            g.bezierCurveTo(18, 22, 15, 38, 19, 49);
            g.bezierCurveTo(24, 57, 43, 56, 46, 45);
            g.bezierCurveTo(48, 35, 33, 30, 19, 37);
          }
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
    }

    function desenharPontilhadoGuia(canvas, digito) {
      if (!canvas || digito === null || digito === undefined) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      if (w <= 0 || h <= 0) return;

      const escala = Math.min(w / 64, h / 64) * 0.86;
      const offsetX = (w - 64 * escala) / 2;
      const offsetY = (h - 64 * escala) / 2;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(escala, escala);
      ctx.strokeStyle = '#B0BEC5';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([4, 6]);
      tracarDigitoNoContexto(ctx, digito, 0);
      ctx.restore();
    }

    /* ========================================================================
       RECONHECEDOR DE ESCRITA MANUSCRITA (EQUILIBRADO + PONTILHADO NA 3ª)
       ======================================================================== */
    function extrairAssinaturaEstrutural(tracos) {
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

      const larg = Math.max(10, maxX - minX);
      const alt = Math.max(24, maxY - minY);
      const proporcao = larg / alt;

      const primeiro = tracos[0][0];
      const ultimoTraco = tracos[tracos.length - 1];
      const ultimo = ultimoTraco[ultimoTraco.length - 1];

      const distInicioFim = Math.hypot((ultimo.x - primeiro.x) / larg, (ultimo.y - primeiro.y) / alt);
      const fechado = distInicioFim < 0.28;

      let fechouEmbaixo = false;
      if (tracos.length === 1 && todos.length > 10) {
        const inicioNormY = (primeiro.y - minY) / alt;
        const fimNormY = (ultimo.y - minY) / alt;
        if (inicioNormY < 0.32 && fimNormY > 0.42 && fimNormY < 0.80) {
          for (let i = Math.floor(todos.length * 0.30); i < Math.floor(todos.length * 0.78); i++) {
            const d = Math.hypot((todos[i].x - ultimo.x) / larg, (todos[i].y - ultimo.y) / alt);
            if (d < 0.26) {
              fechouEmbaixo = true;
              break;
            }
          }
        }
      }

      return {
        proporcao,
        fechado,
        fechouEmbaixo,
        numTracos: tracos.length
      };
    }

    function rasterizarTracosNormalizados(tracos, tamanho = 64) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      tracos.forEach(t => t.forEach(p => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }));

      if (!isFinite(minX)) return null;

      const larg = Math.max(12, maxX - minX);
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
      g.lineWidth = 6;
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
    }

    function gerarMoldeDigito(digito, variante = 0, tamanho = 64) {
      const c = document.createElement('canvas');
      c.width = tamanho;
      c.height = tamanho;
      const g = c.getContext('2d');
      g.fillStyle = '#000';
      g.fillRect(0, 0, tamanho, tamanho);

      g.strokeStyle = '#FFF';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.lineJoin = 'round';

      tracarDigitoNoContexto(g, digito, variante);

      const data = g.getImageData(0, 0, tamanho, tamanho).data;
      const grade = new Float32Array(tamanho * tamanho);
      for (let i = 0; i < tamanho * tamanho; i++) {
        grade[i] = data[i * 4] > 80 ? 1 : 0;
      }
      return grade;
    }

    function calcularScoresAlgarismos(tracos) {
      const gradeUsuario = rasterizarTracosNormalizados(tracos, 64);
      const sig = extrairAssinaturaEstrutural(tracos);
      if (!gradeUsuario || !sig) return null;

      const variantesPorDigito = {
        0: [0],
        1: [0, 1],
        2: [0, 1],
        3: [0, 1],
        4: [0, 1],
        5: [0],
        6: [0, 1],
        7: [0],
        8: [0],
        9: [0]
      };

      const scores = {};

      for (let d = 0; d <= 9; d++) {
        let melhorVar = -Infinity;

        for (const v of variantesPorDigito[d]) {
          const molde = gerarMoldeDigito(d, v, 64);
          let interUsuario = 0;
          let interMolde = 0;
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
                let bateuMolde = m > 0;
                for (let dy = -3; dy <= 3 && !bateuMolde; dy++) {
                  for (let dx = -3; dx <= 3; dx++) {
                    const ny = y + dy;
                    const nx = x + dx;
                    if (ny >= 0 && ny < 64 && nx >= 0 && nx < 64 && molde[ny * 64 + nx] > 0) {
                      bateuMolde = true;
                      break;
                    }
                  }
                }
                if (bateuMolde) interUsuario += 1;
              }

              if (m > 0) {
                let bateuUsuario = u > 0;
                for (let dy = -3; dy <= 3 && !bateuUsuario; dy++) {
                  for (let dx = -3; dx <= 3; dx++) {
                    const ny = y + dy;
                    const nx = x + dx;
                    if (ny >= 0 && ny < 64 && nx >= 0 && nx < 64 && gradeUsuario[ny * 64 + nx] > 0) {
                      bateuUsuario = true;
                      break;
                    }
                  }
                }
                if (bateuUsuario) interMolde += 1;
              }
            }
          }

          const precisao = somaU > 0 ? interUsuario / somaU : 0;
          const cobertura = somaM > 0 ? interMolde / somaM : 0;
          let score = (precisao + cobertura) > 0 ? (2 * precisao * cobertura) / (precisao + cobertura) : 0;

          // Bloqueio suave de espelhamento horizontal
          let uSupDir = 0, uSupEsq = 0, uInfDir = 0, uInfEsq = 0;
          let mSupDir = 0, mSupEsq = 0, mInfDir = 0, mInfEsq = 0;
          for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
              const idx = y * 64 + x;
              if (gradeUsuario[idx] > 0) {
                if (y < 32) { x < 32 ? uSupEsq++ : uSupDir++; }
                else { x < 32 ? uInfEsq++ : uInfDir++; }
              }
              if (molde[idx] > 0) {
                if (y < 32) { x < 32 ? mSupEsq++ : mSupDir++; }
                else { x < 32 ? mInfEsq++ : mInfDir++; }
              }
            }
          }
          const balancoUSup = (uSupDir - uSupEsq) / Math.max(1, uSupDir + uSupEsq);
          const balancoMSup = (mSupDir - mSupEsq) / Math.max(1, mSupDir + mSupEsq);
          const balancoUInf = (uInfDir - uInfEsq) / Math.max(1, uInfDir + uInfEsq);
          const balancoMInf = (mInfDir - mInfEsq) / Math.max(1, mInfDir + mInfEsq);

          const erroEspelho = Math.abs(balancoUSup - balancoMSup) + Math.abs(balancoUInf - balancoMInf);
          if (erroEspelho > 0.85) {
            score -= 0.24;
          }

          if (d === 1) {
            if (sig.proporcao < 0.36) score += 0.14;
            else if (sig.proporcao > 0.52) score -= 0.28;
          } else {
            if (sig.proporcao < 0.30) score -= 0.36;
          }

          if (d === 4 && sig.numTracos === 2) score += 0.12;
          if (d === 0 && sig.fechado && !sig.fechouEmbaixo && sig.numTracos === 1) score += 0.12;
          if (d === 8 && sig.fechado) score += 0.12;
          if (d === 5 && (sig.fechado || sig.fechouEmbaixo)) score -= 0.22;
          if (d === 6 && sig.fechouEmbaixo) score += 0.14;

          if (score > melhorVar) melhorVar = score;
        }

        scores[d] = melhorVar;
      }

      return scores;
    }

    function validarAlgarismoDesenhado(idx, algarismoEsperado) {
      const tracos = corrida.tracosPorColuna[idx] || [];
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

      const scores = calcularScoresAlgarismos(tracos);
      if (!scores) return false;

      let melhorDigito = null;
      let melhorScore = -Infinity;

      for (let d = 0; d <= 9; d++) {
        if (scores[d] > melhorScore) {
          melhorScore = scores[d];
          melhorDigito = d;
        }
      }

      const scoreEsperado = scores[algarismoEsperado] ?? -Infinity;

      if (melhorDigito === algarismoEsperado && melhorScore >= 0.46) {
        return true;
      }

      return scoreEsperado >= 0.50 && (melhorScore - scoreEsperado) <= 0.08;
    }

    /* ========================================================================
       ETAPA 1: CORRIDA DAS CASAS (C, D, U) COM DADO E LOUSA MANUSCRITA
       ======================================================================== */
    function gerarFaceDadoSvg(valor) {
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
    }

    function configurarCanvasCorrida(idx) {
      const canvas = document.getElementById(`canvas-cdu-${idx}`);
      if (!canvas) return;

      canvas.style.touchAction = 'none';
      const ctx = canvas.getContext('2d');
      let desenhando = false;
      let tracoAtual = [];

      const redesenharTudo = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Se já errou 2 vezes nesta coluna (3ª tentativa em diante), exibe o pontilhado guia
        if (
          corrida.aguardandoEscrita &&
          corrida.lancamentoAtual === idx &&
          corrida.tentativasColuna[idx] >= 2 &&
          corrida.dadoAtualValor !== null
        ) {
          desenharPontilhadoGuia(canvas, corrida.dadoAtualValor);
        }

        const tracos = corrida.tracosPorColuna[idx] || [];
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
        if (desenhando) return;

        const rect = canvas.getBoundingClientRect();
        const novaLargura = Math.round(rect.width);
        const novaAltura = Math.round(rect.height);

        if (
          novaLargura > 0 &&
          novaAltura > 0 &&
          (Math.abs(canvas.width - novaLargura) > 2 || Math.abs(canvas.height - novaAltura) > 2)
        ) {
          const larguraAntiga = canvas.width;
          const alturaAntiga = canvas.height;

          canvas.width = novaLargura;
          canvas.height = novaAltura;

          if (larguraAntiga > 0 && alturaAntiga > 0) {
            const escalaX = novaLargura / larguraAntiga;
            const escalaY = novaAltura / alturaAntiga;
            (corrida.tracosPorColuna[idx] || []).forEach(traco => {
              traco.forEach(p => {
                p.x *= escalaX;
                p.y *= escalaY;
              });
            });
          }
          redesenharTudo();
        }
      };

      canvas._redesenharTudo = redesenharTudo;
      requestAnimationFrame(ajustarResolucao);

      const obterPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const ponto = e.touches ? e.touches[0] : e;
        const escalaX = rect.width > 0 ? canvas.width / rect.width : 1;
        const escalaY = rect.height > 0 ? canvas.height / rect.height : 1;
        return {
          x: (ponto.clientX - rect.left) * escalaX,
          y: (ponto.clientY - rect.top) * escalaY
        };
      };

      const iniciarTraco = (e) => {
        if (bloqueado) return;
        if (!corrida.aguardandoEscrita || corrida.lancamentoAtual !== idx) return;
        e.preventDefault();
        ajustarResolucao();

        if (e.pointerId !== undefined && canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }

        desenhando = true;
        const pos = obterPos(e);
        tracoAtual = [pos];
        corrida.tracosPorColuna[idx].push(tracoAtual);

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
    }

    function limparCanvasCorrida(idx) {
      const canvas = document.getElementById(`canvas-cdu-${idx}`);
      if (!canvas) return;
      corrida.tracosPorColuna[idx] = [];
      if (typeof canvas._redesenharTudo === 'function') {
        canvas._redesenharTudo();
      } else {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (corrida.tentativasColuna[idx] >= 2 && corrida.dadoAtualValor !== null) {
          desenharPontilhadoGuia(canvas, corrida.dadoAtualValor);
        }
      }
    }

    function renderizarCorridaCasas() {
      const cMaq = Math.floor(Math.random() * 5) + 1;
      const dMaq = Math.floor(Math.random() * 6) + 1;
      const uMaq = Math.floor(Math.random() * 6) + 1;

      corrida.lancamentoAtual = 0;
      corrida.dadosJogador = [null, null, null];
      corrida.dadosMaquina = [cMaq, dMaq, uMaq];
      corrida.escritosJogador = [false, false, false];
      corrida.tentativasColuna = [0, 0, 0];
      corrida.aguardandoEscrita = false;
      corrida.dadoAtualValor = null;
      corrida.tracosPorColuna = [[], [], []];

      let rolandoDado = false;
      let timerAnimDado = null;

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

      area.innerHTML = `
        <div class="fase-container f16-wrapper">
          <div class="f16-cartao f16-cartao-corrida">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🎲 Corrida das Casas: Forme o maior número!</div>

            <div class="corrida-arena-superior">
              <div class="dado-moldura-box" id="btn-jogar-dado" role="button" tabindex="0" aria-label="Jogar o dado">
                <div class="dado-placa-topo" id="dado-texto">Jogar o Dado (1º: Centena)</div>
                <div class="dado-palco-interno">
                  <span class="dado-chamada" id="dado-chamada">Toque no dado</span>
                  <div class="dado-cubo-3d" id="dado-face">${gerarFaceDadoSvg(1)}</div>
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

      vincularBotaoOuvir();
      [0, 1, 2].forEach(idx => configurarCanvasCorrida(idx));

      const btnDado = document.getElementById('btn-jogar-dado');
      const dadoFace = document.getElementById('dado-face');
      const dadoTexto = document.getElementById('dado-texto');
      const dadoChamada = document.getElementById('dado-chamada');
      const statusEl = document.getElementById('corrida-status');
      const nomesCasas = ['Centena', 'Dezena', 'Unidade'];
      const ordensTexto = ['1º', '2º', '3º'];

      const concluirSorteioDado = (idx) => {
        if (timerAnimDado) {
          clearInterval(timerAnimDado);
          timerAnimDado = null;
        }
        rolandoDado = false;
        dadoFace.classList.remove('girando');

        if (!faseEstaAtiva() || corrida.aguardandoEscrita || corrida.lancamentoAtual !== idx) return;

        let valorSorteado = Math.floor(Math.random() * 6) + 1;
        if (idx === 0 && valorSorteado < corrida.dadosMaquina[0]) {
          valorSorteado = Math.min(6, corrida.dadosMaquina[0] + 1);
        }

        dadoFace.innerHTML = gerarFaceDadoSvg(valorSorteado);
        corrida.dadosJogador[idx] = valorSorteado;
        corrida.dadoAtualValor = valorSorteado;
        corrida.tentativasColuna[idx] = 0;
        corrida.aguardandoEscrita = true;

        const containerLousas = area.querySelector('.corrida-lousa-3col');
        if (containerLousas) containerLousas.classList.add('modo-escrita-ampliada');
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));

        const sorteadoEl = document.getElementById(`sorteado-${idx}`);
        if (sorteadoEl) sorteadoEl.textContent = valorSorteado;

        const colEl = document.getElementById(`corrida-col-${idx}`);
        if (colEl) {
          const btnLimpar = colEl.querySelector('.limpar');
          const btnOk = colEl.querySelector('.ok');
          if (btnLimpar) {
            btnLimpar.disabled = false;
            btnLimpar.removeAttribute('disabled');
          }
          if (btnOk) {
            btnOk.disabled = false;
            btnOk.removeAttribute('disabled');
          }
        }

        dadoTexto.textContent = `Saiu ${valorSorteado}! (${nomesCasas[idx]})`;
        if (dadoChamada) dadoChamada.textContent = `Número ${valorSorteado}`;
        statusEl.innerHTML = `Saiu <strong>${valorSorteado}</strong>! Escreva o número <strong>${valorSorteado}</strong> na lousa da <strong>${nomesCasas[idx]}</strong> e toque em ✔.`;

        falar(`Saiu ${valorSorteado}! Escreva o número ${valorSorteado} na lousa da ${nomesCasas[idx]} e toque no botão verde!`);
        desbloquearInteracao();
      };

      const acionarDado = () => {
        if (bloqueado || rolandoDado || corrida.aguardandoEscrita || corrida.lancamentoAtual > 2) return;

        tocarSom('dado');
        const idx = corrida.lancamentoAtual;
        rolandoDado = true;
        btnDado.classList.add('desativado');
        dadoFace.classList.add('girando');
        if (dadoChamada) dadoChamada.textContent = 'Sorteando...';

        let giros = 0;
        if (timerAnimDado) clearInterval(timerAnimDado);

        timerAnimDado = setInterval(() => {
          if (!faseEstaAtiva()) {
            clearInterval(timerAnimDado);
            timerAnimDado = null;
            rolandoDado = false;
            return;
          }

          const temp = Math.floor(Math.random() * 6) + 1;
          dadoFace.innerHTML = gerarFaceDadoSvg(temp);
          giros++;

          if (giros >= 8) {
            concluirSorteioDado(idx);
          }
        }, 70);

        setTimeout(() => {
          if (rolandoDado && corrida.lancamentoAtual === idx && !corrida.aguardandoEscrita) {
            concluirSorteioDado(idx);
          }
        }, 950);
      };

      let ultimoToqueDado = 0;
      const dispararDadoSeguro = (e) => {
        if (e) e.preventDefault();
        const agora = Date.now();
        if (agora - ultimoToqueDado < 350) return;
        ultimoToqueDado = agora;
        acionarDado();
      };

      btnDado.style.touchAction = 'manipulation';
      btnDado.addEventListener('pointerup', dispararDadoSeguro);
      btnDado.addEventListener('click', dispararDadoSeguro);
      btnDado.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dispararDadoSeguro();
        }
      });

      const acionarLimparColuna = (idx) => {
        if (bloqueado) return;
        if (!corrida.aguardandoEscrita || corrida.lancamentoAtual !== idx) return;
        limparCanvasCorrida(idx);
      };

      const acionarConfirmarColuna = (idx) => {
        if (bloqueado) return;
        if (!corrida.aguardandoEscrita || corrida.lancamentoAtual !== idx) return;

        const esperado = corrida.dadoAtualValor;
        const acertouEscrita = validarAlgarismoDesenhado(idx, esperado);

        if (!acertouEscrita) {
          tocarSom('erro');
          corrida.tentativasColuna[idx] = (corrida.tentativasColuna[idx] || 0) + 1;
          limparCanvasCorrida(idx);

          if (corrida.tentativasColuna[idx] >= 2) {
            statusEl.innerHTML = `Veja o pontilhado do número <strong>${esperado}</strong> na lousa! Cubra por cima e toque em ✔.`;
            falar(`Coloquei o pontilhado do número ${esperado} para ajudar você! Cubra os pontinhos e toque no botão verde!`);
          } else {
            statusEl.innerHTML = `Ops! Tente escrever o número <strong>${esperado}</strong> mais uma vez!`;
            falar(`Quase! Tente escrever o número ${esperado} novamente!`);
          }
          return;
        }

        tocarSom('acerto');
        corrida.escritosJogador[idx] = true;
        corrida.aguardandoEscrita = false;
        rolandoDado = false;

        const containerLousas = area.querySelector('.corrida-lousa-3col');
        if (containerLousas) containerLousas.classList.remove('modo-escrita-ampliada');
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));

        const colEl = document.getElementById(`corrida-col-${idx}`);
        colEl.classList.remove('ativa');
        colEl.classList.add('concluida');
        colEl.querySelector('.limpar').disabled = true;
        colEl.querySelector('.ok').disabled = true;

        const p0 = corrida.dadosJogador[0] !== null ? corrida.dadosJogador[0] : '-';
        const p1 = corrida.dadosJogador[1] !== null ? corrida.dadosJogador[1] : '-';
        const p2 = corrida.dadosJogador[2] !== null ? corrida.dadosJogador[2] : '-';
        document.getElementById('placar-voce').textContent = `${p0}${p1}${p2}`;

        corrida.lancamentoAtual++;

        if (corrida.lancamentoAtual <= 2) {
          const proxIdx = corrida.lancamentoAtual;
          document.getElementById(`corrida-col-${proxIdx}`).classList.add('ativa');
          btnDado.classList.remove('desativado');
          if (dadoChamada) dadoChamada.textContent = 'Toque no dado';
          dadoTexto.textContent = `Jogar o Dado (${ordensTexto[proxIdx]}: ${nomesCasas[proxIdx]})`;
          statusEl.innerHTML = `Muito bem! Agora jogue o dado para a <strong>${nomesCasas[proxIdx]}</strong>!`;

          falar(`Ótimo! Agora jogue o dado para a ${nomesCasas[proxIdx]}!`);
          desbloquearInteracao();
        } else {
          const numJogador = Number(`${corrida.dadosJogador[0]}${corrida.dadosJogador[1]}${corrida.dadosJogador[2]}`);
          const numMaquina = Number(`${corrida.dadosMaquina[0]}${corrida.dadosMaquina[1]}${corrida.dadosMaquina[2]}`);

          document.getElementById('placar-maquina').textContent = numMaquina;
          dadoTexto.textContent = `Você: ${numJogador} × Corujinha: ${numMaquina}`;
          if (dadoChamada) dadoChamada.textContent = 'Fim da rodada!';

          if (numJogador >= numMaquina) {
            bloquearInteracao();
            statusEl.innerHTML = `🏆 Você formou <strong>${numJogador}</strong> e a Corujinha <strong>${numMaquina}</strong>. <strong>${numJogador} é maior! Você venceu!</strong>`;

            falar(`Incrível! Você formou ${numJogador} e a Corujinha formou ${numMaquina}. ${numJogador} é maior que ${numMaquina}! Você venceu a corrida das casas!`, () => {
              etapaAtual++;
              renderizarEtapa();
            });
          } else {
            statusEl.innerHTML = `A Corujinha formou <strong>${numMaquina}</strong> e você <strong>${numJogador}</strong>. Vamos jogar mais uma rodada!`;
            falar(`Você formou ${numJogador} e a Corujinha formou ${numMaquina}. Vamos tentar mais uma rodada para formar um número maior!`, () => {
              renderizarEtapa();
            });
          }
        }
      };

      area.querySelectorAll('.corrida-btn-mini.limpar').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          acionarLimparColuna(Number(btn.dataset.col));
        });
      });

      area.querySelectorAll('.corrida-btn-mini.ok').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          acionarConfirmarColuna(Number(btn.dataset.col));
        });
      });

      falar('Corrida das Casas! Toque no dado para sortear o primeiro número e escrevê-lo na casa da Centena!');
    }

    /* ========================================================================
       ETAPA 2: DECOMPOSIÇÃO EM CENTENAS, DEZENAS E UNIDADES (QVL)
       ======================================================================== */
    function renderizarDecomposicao() {
      const numeroAlvo = 342;
      const esperado = [3, 4, 2];
      const valores = [0, 0, 0];
      const multiplicadores = [100, 10, 1];
      const colunas = [
        { sigla: 'Centenas (C)', classe: 'col-c' },
        { sigla: 'Dezenas (D)', classe: 'col-d' },
        { sigla: 'Unidades (U)', classe: 'col-u' }
      ];

      const htmlColunas = colunas.map((col, idx) => `
        <div class="f16-qvl-col">
          <div class="f16-qvl-sigla ${col.classe}">${col.sigla}</div>
          <div class="f16-qvl-visor" id="qvl-digito-${idx}">0</div>
          <div class="f16-qvl-controles">
            <button type="button" class="f16-btn-ajuste" data-idx="${idx}" data-delta="-1" aria-label="Diminuir">-</button>
            <button type="button" class="f16-btn-ajuste" data-idx="${idx}" data-delta="1" aria-label="Aumentar">+</button>
          </div>
          <div class="f16-qvl-valor" id="qvl-valor-${idx}">0</div>
        </div>
        ${idx < 2 ? '<div class="f16-qvl-mais">+</div>' : ''}
      `).join('');

      area.innerHTML = `
        <div class="fase-container f16-wrapper">
          <div class="f16-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">
              Decomponha o número <span class="f16-destaque-num">${numeroAlvo}</span> em Centenas, Dezenas e Unidades:
            </div>
            <div class="f16-qvl">${htmlColunas}</div>
            <button type="button" class="f16-btn-confirmar" id="btn-confirmar-qvl">Confirmar Decomposição ✔</button>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      area.querySelectorAll('.f16-btn-ajuste').forEach(btn => {
        btn.addEventListener('click', () => {
          if (bloqueado) return;
          tocarSom('clique');
          const idx = Number(btn.dataset.idx);
          const delta = Number(btn.dataset.delta);
          valores[idx] = Math.max(0, Math.min(9, valores[idx] + delta));
          document.getElementById(`qvl-digito-${idx}`).textContent = valores[idx];
          document.getElementById(`qvl-valor-${idx}`).textContent = valores[idx] * multiplicadores[idx];
        });
      });

      document.getElementById('btn-confirmar-qvl').addEventListener('click', () => {
        if (bloqueado) return;
        const acertou = valores[0] === esperado[0] && valores[1] === esperado[1] && valores[2] === esperado[2];

        if (acertou) {
          bloquearInteracao();
          tocarSom('acerto');
          falar('Muito bem! 342 tem 3 centenas, 4 dezenas e 2 unidades. 300 mais 40 mais 2!', () => {
            etapaAtual++;
            renderizarEtapa();
          });
        } else {
          tocarSom('erro');
          falar('Quase lá! Observe cada algarismo do número 342: quantas centenas, quantas dezenas e quantas unidades ele tem?');
        }
      });

      falar('Decomponha o número 342 usando os botões de mais e menos nas casas de Centenas, Dezenas e Unidades!');
    }

    /* ========================================================================
       ETAPA 3: LEITURA POR EXTENSO
       ======================================================================== */
    function renderizarExtenso() {
      const extenso = 'Quatrocentos e setenta e cinco';
      const correta = '475';
      const opcoes = ['457', '475', '745', '405'];

      area.innerHTML = `
        <div class="fase-container f16-wrapper">
          <div class="f16-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">Qual número está escrito na placa?</div>
            <div class="f16-placa-extenso">${extenso}</div>
            <div class="f16-opcoes">
              ${opcoes.map(op => `<button type="button" class="f16-btn-opcao" data-val="${op}">${op}</button>`).join('')}
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      area.querySelectorAll('.f16-btn-opcao').forEach(btn => {
        btn.addEventListener('click', () => {
          if (bloqueado) return;
          if (btn.dataset.val === correta) {
            bloquearInteracao();
            btn.classList.add('correta');
            tocarSom('acerto');
            falar('Perfeito! Quatrocentos e setenta e cinco é o número 475!', () => {
              etapaAtual++;
              renderizarEtapa();
            });
          } else {
            btn.classList.add('errada');
            tocarSom('erro');
            falar('Ainda não! Ouça com atenção: quatrocentos e setenta e cinco.');
          }
        });
      });

      falar('Qual número está escrito na placa? Quatrocentos e setenta e cinco.');
    }

    /* ========================================================================
       ETAPA 4: EXPLICAÇÃO DOS SINAIS DE COMPARAÇÃO (<, =, >)
       ======================================================================== */
    function renderizarExplicacaoSinais() {
      const textoExplicacao = 'Segredo dos sinais de comparação! A boca do jacaré sempre abre para comer o número maior! O sinal menor que aponta para a esquerda, como em 120 menor que 350. O sinal igual a mostra quantidades iguais, como 240 igual a 240. E o sinal maior que abre para o número maior à esquerda, como 480 maior que 210.';

      area.innerHTML = `
        <div class="fase-container f16-wrapper">
          <div class="f16-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🐊 Segredo dos Sinais de Comparação</div>
            <div class="f16-texto-dica">A boca do jacaré sempre abre para comer o número maior!</div>

            <div class="f16-grade-sinais-dica">
              <div class="f16-card-dica-sinal">
                <div class="f16-exemplo-num">120 <span class="f16-sinal-destaque">&lt;</span> <strong>350</strong></div>
                <div class="f16-legenda-sinal">Menor que (&lt;)</div>
              </div>
              <div class="f16-card-dica-sinal">
                <div class="f16-exemplo-num">240 <span class="f16-sinal-destaque">=</span> 240</div>
                <div class="f16-legenda-sinal">Igual a (=)</div>
              </div>
              <div class="f16-card-dica-sinal">
                <div class="f16-exemplo-num"><strong>480</strong> <span class="f16-sinal-destaque">&gt;</span> 210</div>
                <div class="f16-legenda-sinal">Maior que (&gt;)</div>
              </div>
            </div>

            <div class="f16-acoes-explicacao">
              <button type="button" class="f16-btn-duvida" id="btn-ouvir-explicacao">🤔 Ouvir explicação</button>
              <button type="button" class="f16-btn-entendi" id="btn-entendi-sinais">Entendi! Vamos jogar ▶</button>
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      document.getElementById('btn-ouvir-explicacao').addEventListener('click', () => {
        if (bloqueado) return;
        tocarSom('clique');
        falar(textoExplicacao);
      });

      document.getElementById('btn-entendi-sinais').addEventListener('click', () => {
        if (bloqueado) return;
        bloquearInteracao();
        tocarSom('acerto');
        etapaAtual++;
        renderizarEtapa();
      });

      falar(textoExplicacao);
    }

    /* ========================================================================
       ETAPAS 5 E 6: COMPARAÇÃO DE NÚMEROS ATÉ 1.000
       ======================================================================== */
    function renderizarComparacao(desafio) {
      area.innerHTML = `
        <div class="fase-container f16-wrapper">
          <div class="f16-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">Compare os dois números e toque no sinal correto:</div>

            <div class="f16-duelo">
              <div class="f16-card-num">
                <span class="f16-num-grande">${desafio.esq}</span>
                <span class="f16-cdu-dica">${desafio.dicaEsq}</span>
              </div>
              <div class="f16-slot-sinal" id="slot-sinal">?</div>
              <div class="f16-card-num">
                <span class="f16-num-grande">${desafio.dir}</span>
                <span class="f16-cdu-dica">${desafio.dicaDir}</span>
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
        </div>
      `;

      vincularBotaoOuvir();

      area.querySelectorAll('.f16-btn-sinal').forEach(btn => {
        btn.addEventListener('click', () => {
          if (bloqueado) return;
          const sinalEscolhido = btn.dataset.sinal;

          if (sinalEscolhido === desafio.correto) {
            bloquearInteracao();
            btn.classList.add('correta');
            const slot = document.getElementById('slot-sinal');
            slot.textContent = sinalEscolhido;
            slot.classList.add('preenchido');
            tocarSom('acerto');

            falar(desafio.falaAcerto, () => {
              etapaAtual++;
              renderizarEtapa();
            });
          } else {
            btn.classList.add('errada');
            tocarSom('erro');
            falar(desafio.falaErro);
          }
        });
      });

      falar(desafio.falaInicial);
    }

    /* ========================================================================
       CONTROLE DE FLUXO DAS 6 ETAPAS
       ======================================================================== */
    function renderizarEtapa() {
      if (!faseEstaAtiva()) return;
      desbloquearInteracao();

      if (etapaAtual === 0) {
        renderizarCorridaCasas();
      } else if (etapaAtual === 1) {
        renderizarDecomposicao();
      } else if (etapaAtual === 2) {
        renderizarExtenso();
      } else if (etapaAtual === 3) {
        renderizarExplicacaoSinais();
      } else if (etapaAtual === 4) {
        renderizarComparacao({
          esq: 528,
          dir: 582,
          dicaEsq: '5C 2D 8U',
          dicaDir: '5C 8D 2U',
          correto: '<',
          falaInicial: 'Compare 528 e 582! Qual sinal devemos colocar no meio?',
          falaAcerto: 'Isso mesmo! 528 é menor que 582, porque 2 dezenas é menor que 8 dezenas!',
          falaErro: 'Observe as dezenas: 528 tem 2 dezenas e 582 tem 8 dezenas. A boca do jacaré abre para o maior!'
        });
      } else if (etapaAtual === 5) {
        renderizarComparacao({
          esq: 760,
          dir: 670,
          dicaEsq: '7C 6D 0U',
          dicaDir: '6C 7D 0U',
          correto: '>',
          falaInicial: 'Agora compare 760 e 670! Toque no sinal correto.',
          falaAcerto: 'Parabéns! 760 é maior que 670, porque 7 centenas é maior que 6 centenas! Você concluiu a fase!',
          falaErro: 'Compare primeiro as centenas: 760 tem 7 centenas e 670 tem 6 centenas.'
        });
      } else {
        removerFundoFase16();
        if (typeof window.concluirFase === 'function') {
          window.concluirFase(16);
        } else {
          const btnMapa = document.querySelector('#btn-mapa, .btn-mapa, [onclick*="mapa"], [onclick*="Mapa"]');
          if (btnMapa) {
            btnMapa.click();
          } else {
            area.innerHTML = '';
          }
        }
      }
    }

    renderizarEtapa();
  }
};