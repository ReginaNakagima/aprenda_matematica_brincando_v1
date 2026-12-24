window.Fases = window.Fases || {};

window.Fases[16] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const tituloFase = 'Sistema de Numeração Decimal até 1.000';
    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase16Token = sessaoToken;

    let etapaAtual = 0;
    const totalEtapas = 6;
    let bloqueado = false;
    let ultimaFala = '';
    let audioCtx = null;
    let sessaoEncerrada = false;
    const limpadoresSessao = [];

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

    const faseEstaAtiva = () => !sessaoEncerrada && area && area.dataset.fase16Token === sessaoToken;

    function registrarLimpeza(fn) {
      if (typeof fn === 'function') {
        limpadoresSessao.push(fn);
      }
    }

    function executarLimpezaSessao() {
      while (limpadoresSessao.length > 0) {
        const fn = limpadoresSessao.pop();
        try {
          fn();
        } catch (_) {}
      }
    }

    /* Aplica o plano de fundo do 2º Ano */
    function aplicarFundoFase16() {
      document.body.classList.add('f16-fundo-2ano');
    }

    /* Remove o plano de fundo específico da Fase 16 e encerra a sessão */
    function removerFundoFase16() {
      if (sessaoEncerrada) return;
      sessaoEncerrada = true;
      document.body.classList.remove('f16-fundo-2ano');
      executarLimpezaSessao();
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    aplicarFundoFase16();

    const observadorSaida = new MutationObserver(() => {
      if (!area.dataset.fase16Token || area.dataset.fase16Token !== sessaoToken || !area.querySelector('.f16-wrapper')) {
        removerFundoFase16();
        observadorSaida.disconnect();
      }
    });

    observadorSaida.observe(area, { childList: true });
    registrarLimpeza(() => observadorSaida.disconnect());

    let idFalaAtual = 0;

    function ajustarConcordanciaFala(texto) {
      return String(texto)
        .replace(/\b1\s+(centena|dezena|unidade)\b/gi, 'uma $1')
        .replace(/\b2\s+(centenas|dezenas|unidades)\b/gi, 'duas $1');
    }

    let aoTerminarPendente = null; // coloque essa linha fora da função, junto de idFalaAtual

    function falar(texto, aoTerminar) {
      if (!faseEstaAtiva()) return;

      // Se a fala anterior foi interrompida e tinha uma ação pendente (ex.: avançar etapa),
      // executa ela imediatamente antes de iniciar a nova fala
      if (typeof aoTerminarPendente === 'function') {
        const pendente = aoTerminarPendente;
        aoTerminarPendente = null;
        pendente();
        if (!faseEstaAtiva()) return;
      }

      ultimaFala = texto;
      const meuId = ++idFalaAtual;
      aoTerminarPendente = typeof aoTerminar === 'function' ? aoTerminar : null;

      const mascoteFase = document.getElementById('mascote-fase');
      const textoFalado = ajustarConcordanciaFala(texto);

      if (!('speechSynthesis' in window)) {
        if (mascoteFase) mascoteFase.classList.add('falando');
        if (typeof aoTerminar === 'function') {
          setTimeout(() => {
            if (meuId !== idFalaAtual) return;
            if (mascoteFase) mascoteFase.classList.remove('falando');
            aoTerminarPendente = null;
            if (faseEstaAtiva()) aoTerminar();
          }, 1800);
        }
        return;
      }

      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        if (mascoteFase) mascoteFase.classList.remove('falando');

        let finalizado = false;
        let timerSeguranca = null;

        const concluir = () => {
          if (finalizado || meuId !== idFalaAtual) return;
          finalizado = true;

          if (timerSeguranca) clearTimeout(timerSeguranca);
          if (mascoteFase) mascoteFase.classList.remove('falando');

          const callback = aoTerminarPendente;
          aoTerminarPendente = null;
          if (typeof callback === 'function' && faseEstaAtiva()) {
            callback();
          }
        };

        const tempoSeguranca = Math.min(22000, Math.max(4500, textoFalado.length * 130));
        timerSeguranca = setTimeout(concluir, tempoSeguranca);

        setTimeout(() => {
          if (meuId !== idFalaAtual || !faseEstaAtiva()) return;

          const fala = new SpeechSynthesisUtterance(textoFalado);
          fala.lang = 'pt-BR';
          fala.rate = 0.96;
          fala.pitch = 1.08;

          fala.onstart = () => {
            if (meuId === idFalaAtual && mascoteFase && faseEstaAtiva()) {
              mascoteFase.classList.add('falando');
            }
          };

          fala.onend = concluir;
          fala.onerror = concluir;

          window.speechSynthesis.speak(fala);
        }, 50);
      } catch (erro) {
        console.warn('Erro na síntese de voz:', erro);
        if (mascoteFase) mascoteFase.classList.remove('falando');
        const callback = aoTerminarPendente;
        aoTerminarPendente = null;
        if (typeof callback === 'function' && meuId === idFalaAtual) {
          setTimeout(() => {
            if (faseEstaAtiva()) callback();
          }, 1800);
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

    function renderizarTituloFase() {
      return `<div class="f16-titulo-fase">${tituloFase}</div>`;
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
       DESENHO DO PONTILHADO CINZA DE APOIO NA 3ª TENTATIVA
       ======================================================================== */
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

      ctx.beginPath();
      switch (digito) {
        case 0:
          ctx.ellipse(32, 32, 16, 23, 0, 0, Math.PI * 2);
          break;
        case 1:
          ctx.moveTo(23, 19); ctx.lineTo(34, 9); ctx.lineTo(34, 55);
          break;
        case 2:
          ctx.moveTo(19, 20);
          ctx.bezierCurveTo(22, 8, 45, 8, 45, 21);
          ctx.bezierCurveTo(45, 33, 18, 44, 18, 55);
          ctx.lineTo(46, 55);
          break;
        case 3:
          ctx.moveTo(19, 14);
          ctx.bezierCurveTo(34, 8, 46, 15, 42, 26);
          ctx.bezierCurveTo(39, 31, 30, 32, 27, 32);
          ctx.bezierCurveTo(40, 32, 47, 40, 44, 49);
          ctx.bezierCurveTo(40, 56, 24, 56, 18, 50);
          break;
        case 4:
          ctx.moveTo(21, 10); ctx.lineTo(19, 36); ctx.lineTo(46, 36);
          ctx.moveTo(40, 10); ctx.lineTo(40, 55);
          break;
        case 5:
          ctx.moveTo(44, 10); ctx.lineTo(22, 10); ctx.lineTo(20, 29);
          ctx.bezierCurveTo(33, 25, 47, 32, 45, 45);
          ctx.bezierCurveTo(43, 55, 26, 57, 18, 50);
          break;
        case 6:
          ctx.moveTo(41, 11);
          ctx.bezierCurveTo(24, 10, 16, 26, 17, 42);
          ctx.bezierCurveTo(18, 55, 39, 57, 45, 46);
          ctx.bezierCurveTo(49, 36, 35, 29, 19, 38);
          break;
        case 7:
          ctx.moveTo(18, 11); ctx.lineTo(46, 11); ctx.lineTo(27, 55);
          break;
        case 8:
          ctx.moveTo(32, 31);
          ctx.bezierCurveTo(18, 28, 19, 10, 32, 10);
          ctx.bezierCurveTo(45, 10, 46, 28, 32, 31);
          ctx.bezierCurveTo(16, 34, 16, 55, 32, 55);
          ctx.bezierCurveTo(48, 55, 48, 34, 32, 31);
          break;
        case 9:
          ctx.moveTo(44, 24);
          ctx.bezierCurveTo(44, 11, 21, 10, 20, 23);
          ctx.bezierCurveTo(19, 34, 37, 35, 44, 25);
          ctx.lineTo(42, 55);
          break;
      }
      ctx.stroke();
      ctx.restore();
    }

    /* ========================================================================
       RECONHECEDOR DE DÍGITOS PARA LOUSA INFANTIL (MULTI-TRAÇO + REGRAS DE FORMA)
       ======================================================================== */
    const NumPoints = 64;
    const SquareSize = 250;

    class Point {
      constructor(x, y, strokeId = 0) {
        this.x = x;
        this.y = y;
        this.strokeId = strokeId;
      }
    }

    class Template {
      constructor(name, strokes) {
        this.name = name;
        this.points = normalizeStrokes(strokes);
      }
    }

    class DigitRecognizer {
      constructor() {
        this.templates = [];
      }

      addTemplate(name, strokes) {
        this.templates.push(new Template(name, strokes));
      }

      recognize(strokes) {
        const validStrokes = (strokes || []).filter(s => s && s.length > 0);
        const totalRawPoints = validStrokes.reduce((acc, s) => acc + s.length, 0);

        if (totalRawPoints < 5) {
          return { name: null, score: 0, allScores: {}, normPoints: [] };
        }

        const points = normalizeStrokes(validStrokes);
        const bestByDigit = {};
        const halfDiagonal = 0.5 * Math.sqrt(SquareSize * SquareSize + SquareSize * SquareSize);

        for (const template of this.templates) {
          const d = cloudDistance(points, template.points);
          const score = Math.max(0, 1 - (d / halfDiagonal));

          if (bestByDigit[template.name] === undefined || score > bestByDigit[template.name]) {
            bestByDigit[template.name] = score;
          }
        }

        let bestName = null;
        let bestScore = 0;

        for (const [name, score] of Object.entries(bestByDigit)) {
          if (score > bestScore) {
            bestScore = score;
            bestName = name;
          }
        }

        return {
          name: bestName,
          score: bestScore,
          allScores: bestByDigit,
          normPoints: points
        };
      }
    }

    function normalizeStrokes(strokes) {
      let pts = resampleStrokes(strokes, NumPoints);
      pts = scaleProportional(pts);
      pts = translateToOrigin(pts);
      return pts;
    }

    function resampleStrokes(strokes, n) {
      let totalLen = 0;
      for (const stroke of strokes) {
        totalLen += pathLength(stroke);
      }

      if (totalLen === 0) {
        const p0 = strokes[0][0];
        return Array.from({ length: n }, () => new Point(p0.x, p0.y, 0));
      }

      const I = totalLen / (n - 1);
      const newPoints = [];

      strokes.forEach((stroke, strokeIdx) => {
        const pts = stroke.map(p => new Point(p.x, p.y, strokeIdx));
        newPoints.push(new Point(pts[0].x, pts[0].y, strokeIdx));
        let D = 0;

        for (let i = 1; i < pts.length; i++) {
          const d = distance(pts[i - 1], pts[i]);
          if (d === 0) continue;

          if ((D + d) >= I) {
            const qx = pts[i - 1].x + ((I - D) / d) * (pts[i].x - pts[i - 1].x);
            const qy = pts[i - 1].y + ((I - D) / d) * (pts[i].y - pts[i - 1].y);
            const q = new Point(qx, qy, strokeIdx);
            newPoints.push(q);
            pts.splice(i, 0, q);
            D = 0;
          } else {
            D += d;
          }
        }
      });

      while (newPoints.length < n) {
        const last = newPoints[newPoints.length - 1];
        newPoints.push(new Point(last.x, last.y, last.strokeId));
      }

      return newPoints.slice(0, n);
    }

    function scaleProportional(points) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of points) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }

      const maxSide = Math.max(maxX - minX, maxY - minY, 1);

      return points.map(p => new Point(
        (p.x - minX) * (SquareSize / maxSide),
        (p.y - minY) * (SquareSize / maxSide),
        p.strokeId
      ));
    }

    function translateToOrigin(points) {
      let x = 0, y = 0;
      for (const p of points) {
        x += p.x;
        y += p.y;
      }
      const cx = x / points.length;
      const cy = y / points.length;
      return points.map(p => new Point(p.x - cx, p.y - cy, p.strokeId));
    }

    function pathLength(points) {
      let d = 0;
      for (let i = 1; i < points.length; i++) {
        d += distance(points[i - 1], points[i]);
      }
      return d;
    }

    function distance(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    function cloudDistance(ptsA, ptsB) {
      const dir1 = directedCloudDistance(ptsA, ptsB);
      const dir2 = directedCloudDistance(ptsB, ptsA);
      return Math.max(dir1, dir2);
    }

    function directedCloudDistance(src, dst) {
      const used = new Array(dst.length).fill(false);
      let sum = 0;

      for (let i = 0; i < src.length; i++) {
        let minDist = Infinity;
        let bestIdx = -1;

        for (let j = 0; j < dst.length; j++) {
          if (used[j]) continue;
          const d = distance(src[i], dst[j]);
          if (d < minDist) {
            minDist = d;
            bestIdx = j;
          }
        }

        if (bestIdx !== -1) {
          used[bestIdx] = true;
          sum += minDist;
        }
      }

      return sum / src.length;
    }

    const recognizer = new DigitRecognizer();

    recognizer.addTemplate('0', [[
      new Point(50, 10), new Point(25, 25), new Point(20, 50), new Point(25, 75),
      new Point(50, 90), new Point(75, 75), new Point(80, 50), new Point(75, 25), new Point(50, 10)
    ]]);
    recognizer.addTemplate('1', [[new Point(50, 10), new Point(50, 50), new Point(50, 90)]]);
    recognizer.addTemplate('1', [[new Point(35, 25), new Point(50, 10), new Point(50, 50), new Point(50, 90)]]);
    recognizer.addTemplate('2', [[
      new Point(25, 25), new Point(50, 10), new Point(75, 25),
      new Point(65, 55), new Point(25, 90), new Point(80, 90)
    ]]);
    recognizer.addTemplate('2', [[
      new Point(25, 25), new Point(50, 10), new Point(75, 25),
      new Point(60, 60), new Point(35, 85), new Point(25, 80),
      new Point(40, 70), new Point(70, 88), new Point(85, 80)
    ]]);
    recognizer.addTemplate('3', [[
      new Point(25, 20), new Point(55, 10), new Point(75, 25),
      new Point(50, 48), new Point(78, 70), new Point(55, 90), new Point(25, 80)
    ]]);
    recognizer.addTemplate('4', [[
      new Point(65, 10), new Point(20, 62), new Point(82, 62),
      new Point(65, 62), new Point(65, 10), new Point(65, 92)
    ]]);
    recognizer.addTemplate('4', [
      [new Point(65, 10), new Point(20, 62), new Point(82, 62)],
      [new Point(65, 10), new Point(65, 50), new Point(65, 92)]
    ]);
    recognizer.addTemplate('4', [
      [new Point(28, 12), new Point(28, 62), new Point(82, 62)],
      [new Point(65, 12), new Point(65, 52), new Point(65, 92)]
    ]);
    recognizer.addTemplate('5', [[
      new Point(75, 10), new Point(30, 10), new Point(28, 45),
      new Point(60, 42), new Point(78, 65), new Point(55, 90), new Point(25, 80)
    ]]);
    recognizer.addTemplate('5', [
      [new Point(30, 12), new Point(28, 45), new Point(62, 42), new Point(78, 68), new Point(52, 90), new Point(25, 80)],
      [new Point(30, 12), new Point(78, 12)]
    ]);
    recognizer.addTemplate('6', [[
      new Point(70, 15), new Point(35, 45), new Point(28, 75),
      new Point(55, 90), new Point(78, 70), new Point(55, 50), new Point(30, 65)
    ]]);
    recognizer.addTemplate('7', [[
      new Point(22, 12), new Point(78, 12), new Point(42, 90)
    ]]);
    recognizer.addTemplate('8', [[
      new Point(50, 48), new Point(28, 30), new Point(50, 10), new Point(72, 30),
      new Point(50, 48), new Point(24, 70), new Point(50, 90), new Point(76, 70), new Point(50, 48)
    ]]);
    recognizer.addTemplate('9', [[
      new Point(72, 32), new Point(50, 10), new Point(26, 28),
      new Point(50, 46), new Point(72, 32), new Point(68, 90)
    ]]);

    function analisarGeometriaTracos(tracos) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const todos = [];

      tracos.forEach(t => t.forEach(p => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
        todos.push(p);
      }));

      const larg = Math.max(10, maxX - minX);
      const alt = Math.max(24, maxY - minY);
      const proporcao = larg / alt;

      let supDir = 0, supEsq = 0, infDir = 0, infEsq = 0, infEsqExtremo = 0;
      let somaXTopo = 0, qtdTopo = 0, somaXBase = 0, qtdBase = 0;

      todos.forEach(p => {
        const nx = (p.x - minX) / larg;
        const ny = (p.y - minY) / alt;

        if (ny < 0.25) {
          somaXTopo += p.x;
          qtdTopo++;
        }
        if (ny > 0.75) {
          somaXBase += p.x;
          qtdBase++;
        }

        if (ny < 0.45) {
          if (nx > 0.55) supDir++;
          else if (nx < 0.45) supEsq++;
        } else if (ny > 0.55) {
          if (nx > 0.55) infDir++;
          else if (nx < 0.45) infEsq++;
          if (nx < 0.35) infEsqExtremo++;
        }
      });

      const total = Math.max(1, todos.length);
      const xTopo = qtdTopo > 0 ? somaXTopo / qtdTopo : (minX + maxX) / 2;
      const xBase = qtdBase > 0 ? somaXBase / qtdBase : (minX + maxX) / 2;
      const inclinacaoTotal = Math.abs(xTopo - xBase) / alt;

      return {
        proporcao,
        inclinacaoTotal,
        taxaSupDir: supDir / total,
        taxaSupEsq: supEsq / total,
        taxaInfDir: infDir / total,
        taxaInfEsq: infEsq / total,
        taxaInfEsqExtremo: infEsqExtremo / total
      };
    }

    function validarAlgarismoDesenhado(idx, algarismoEsperado) {
      const tracos = corrida.tracosPorColuna[idx] || [];
      let comprimentoTotal = 0;

      tracos.forEach(traco => {
        for (let i = 1; i < traco.length; i++) {
          comprimentoTotal += Math.hypot(traco[i].x - traco[i - 1].x, traco[i].y - traco[i - 1].y);
        }
      });

      if (comprimentoTotal < 22) return false;

      const geo = analisarGeometriaTracos(tracos);
      const resultado = recognizer.recognize(tracos);
      const esperadoStr = String(algarismoEsperado);
      const scoreEsperado = resultado.allScores[esperadoStr] || 0;

      if (algarismoEsperado === 1) {
        if (geo.proporcao > 0.48) return false;
        if (geo.inclinacaoTotal > 0.34) return false;
        if (geo.taxaInfEsqExtremo > 0.06) return false;
      } else {
        if (geo.proporcao < 0.28) return false;
      }

      if (algarismoEsperado === 6) {
        if (geo.taxaSupDir > 0.14) return false;
        const scoreOito = resultado.allScores['8'] || 0;
        const scoreZero = resultado.allScores['0'] || 0;
        if (scoreOito > scoreEsperado + 0.02 || scoreZero > scoreEsperado + 0.02) return false;
      }

      if (algarismoEsperado === 3) {
        if (geo.taxaSupEsq > 0.24 && geo.taxaInfEsq > 0.24) return false;
      }

      if (algarismoEsperado === 5) {
        if (geo.taxaSupDir > 0.24) return false;
      }

      return (
        (resultado.name === esperadoStr && resultado.score >= 0.61) ||
        (scoreEsperado >= 0.64 && (resultado.score - scoreEsperado) <= 0.04)
      );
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
      let timerResizePosLayout = null;

      const redesenharTudo = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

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
        if (!faseEstaAtiva() || desenhando) return;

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

      const agendarSincronizacaoLayout = () => {
        if (!faseEstaAtiva()) return;
        requestAnimationFrame(ajustarResolucao);
        if (timerResizePosLayout) clearTimeout(timerResizePosLayout);
        timerResizePosLayout = setTimeout(() => {
          if (faseEstaAtiva()) ajustarResolucao();
        }, 120);
      };

      canvas._redesenharTudo = redesenharTudo;
      agendarSincronizacaoLayout();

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
        if (bloqueado || !faseEstaAtiva()) return;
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
        if (!desenhando || !faseEstaAtiva()) return;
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
      window.addEventListener('resize', agendarSincronizacaoLayout);

      registrarLimpeza(() => {
        if (timerResizePosLayout) clearTimeout(timerResizePosLayout);
        window.removeEventListener('resize', agendarSincronizacaoLayout);
        canvas.removeEventListener('pointerdown', iniciarTraco);
        canvas.removeEventListener('pointermove', moverTraco);
        canvas.removeEventListener('pointerup', finalizarTraco);
        canvas.removeEventListener('pointercancel', finalizarTraco);
      });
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
      let timerSegurancaDado = null;

      const limparTimersDado = () => {
        if (timerAnimDado) {
          clearInterval(timerAnimDado);
          timerAnimDado = null;
        }
        if (timerSegurancaDado) {
          clearTimeout(timerSegurancaDado);
          timerSegurancaDado = null;
        }
      };

      registrarLimpeza(limparTimersDado);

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
            ${renderizarTituloFase()}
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
        limparTimersDado();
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
        window.dispatchEvent(new Event('resize'));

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
        if (bloqueado || !faseEstaAtiva() || rolandoDado || corrida.aguardandoEscrita || corrida.lancamentoAtual > 2) return;

        tocarSom('dado');
        const idx = corrida.lancamentoAtual;
        rolandoDado = true;
        btnDado.classList.add('desativado');
        dadoFace.classList.add('girando');
        if (dadoChamada) dadoChamada.textContent = 'Sorteando...';

        let giros = 0;
        limparTimersDado();

        timerAnimDado = setInterval(() => {
          if (!faseEstaAtiva()) {
            limparTimersDado();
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

        timerSegurancaDado = setTimeout(() => {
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
        if (bloqueado || !faseEstaAtiva()) return;
        if (!corrida.aguardandoEscrita || corrida.lancamentoAtual !== idx) return;
        limparCanvasCorrida(idx);
      };

      const acionarConfirmarColuna = (idx) => {
        if (bloqueado || !faseEstaAtiva()) return;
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
        window.dispatchEvent(new Event('resize'));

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

          if (numJogador > numMaquina) {
            bloquearInteracao();
            statusEl.innerHTML = `🏆 Você formou <strong>${numJogador}</strong> e a Corujinha <strong>${numMaquina}</strong>. <strong>${numJogador} é maior! Você venceu!</strong>`;

            falar(`Incrível! Você formou ${numJogador} e a Corujinha formou ${numMaquina}. ${numJogador} é maior que ${numMaquina}! Você venceu a corrida das casas!`, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                etapaAtual++;
                renderizarEtapa();
              }, 1100);
            });
          } else if (numJogador === numMaquina) {
            bloquearInteracao();
            statusEl.innerHTML = `🤝 Empate! Você e a Corujinha formaram <strong>${numJogador}</strong>. Vamos avançar para a próxima etapa!`;

            falar(`Empate! Vocês dois formaram ${numJogador}. Vamos para a próxima etapa!`, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                etapaAtual++;
                renderizarEtapa();
              }, 1100);
            });
          } else {
            statusEl.innerHTML = `A Corujinha formou <strong>${numMaquina}</strong> e você <strong>${numJogador}</strong>. Vamos jogar mais uma rodada!`;
            falar(`Você formou ${numJogador} e a Corujinha formou ${numMaquina}. Vamos tentar mais uma rodada para formar um número maior!`, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                renderizarEtapa();
              }, 1100);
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
            ${renderizarTituloFase()}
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
            ${renderizarTituloFase()}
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
            area.querySelectorAll('.f16-btn-opcao').forEach(b => b.classList.remove('errada'));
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
            ${renderizarTituloFase()}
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
            ${renderizarTituloFase()}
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
            area.querySelectorAll('.f16-btn-sinal').forEach(b => b.classList.remove('errada'));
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
        if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
          Jogo.concluirFase();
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