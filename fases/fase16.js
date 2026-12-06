window.FASES = window.FASES || {};

window.FASES[16] = (function () {
  let containerFase = null;
  let etapaAtual = 0;
  let ultimaFala = '';
  let idFalaAtual = 0;
  let rodadaCorrida = 1;
  let acertosTotais = 0;
  let interacaoBloqueada = false;

  const TOTAL_ETAPAS = 6;

  function faseEstaAtiva() {
    const tela = document.getElementById('tela-fase');
    return Boolean(
      containerFase &&
      document.body.contains(containerFase) &&
      tela &&
      !tela.classList.contains('escondido')
    );
  }

  function ajustarConcordanciaFala(texto) {
    return String(texto)
      .replace(/\b1\s+(centena|dezena|unidade)\b/gi, 'uma $1')
      .replace(/\b2\s+(centenas|dezenas|unidades)\b/gi, 'duas $1');
  }

  function pararFala() {
    idFalaAtual++;
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) {
      mascoteFase.classList.remove('falando');
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function falar(texto, aoTerminar) {
    if (!faseEstaAtiva()) return;
    ultimaFala = texto;
    const meuId = ++idFalaAtual;

    const mascoteFase = document.getElementById('mascote-fase');
    const textoFalado = ajustarConcordanciaFala(texto);

    if (!('speechSynthesis' in window)) {
      if (mascoteFase) mascoteFase.classList.add('falando');
      if (typeof aoTerminar === 'function') {
        setTimeout(() => {
          if (meuId !== idFalaAtual) return;
          if (mascoteFase) mascoteFase.classList.remove('falando');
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

        if (typeof aoTerminar === 'function' && faseEstaAtiva()) {
          aoTerminar();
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
    } catch (_) {
      if (mascoteFase) mascoteFase.classList.remove('falando');
      if (typeof aoTerminar === 'function' && meuId === idFalaAtual) {
        setTimeout(() => {
          if (faseEstaAtiva()) aoTerminar();
        }, 1800);
      }
    }
  }

  function bloquearInteracao() {
    interacaoBloqueada = true;
  }

  function liberarInteracao() {
    interacaoBloqueada = false;
  }

  function montarCabecalhoHTML() {
    let bolinhas = '';
    for (let i = 0; i < TOTAL_ETAPAS; i++) {
      let classe = 'f16-bolinha';
      if (i < etapaAtual) classe += ' concluida';
      else if (i === etapaAtual) classe += ' atual';
      bolinhas += `<span class="${classe}"></span>`;
    }

    return `
      <div class="f16-topo-interno">
        <div class="f16-bolinhas">${bolinhas}</div>
        <button type="button" class="f16-btn-repetir" id="f16-btn-repetir">
          🔊 Ouvir de novo
        </button>
      </div>
    `;
  }

  function vincularBotaoRepetir() {
    const btnRepetir = document.getElementById('f16-btn-repetir');
    if (btnRepetir) {
      btnRepetir.onclick = () => {
        if (ultimaFala) {
          falar(ultimaFala);
        }
      };
    }
  }

  function criarSvgDado(valor) {
    const pontosPorFace = {
      1: [[50, 50]],
      2: [[28, 28], [72, 72]],
      3: [[28, 28], [50, 50], [72, 72]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
      6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]
    };
    const pontos = pontosPorFace[valor] || pontosPorFace[1];
    const circulos = pontos
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="8.5" fill="#1A237E" />`)
      .join('');

    return `
      <svg class="svg-dado-face" viewBox="0 0 100 100" aria-hidden="true">
        <rect x="6" y="6" width="88" height="88" rx="18" fill="#FFFFFF" stroke="#1E88E5" stroke-width="6"/>
        ${circulos}
      </svg>
    `;
  }

  function reconhecerAlgarismoDesenhado(canvas) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, w, h).data;

    let minX = w, minY = h, maxX = 0, maxY = 0;
    let pixelsPintados = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (imgData[idx + 3] > 80) {
          pixelsPintados++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const largura = maxX - minX;
    const altura = maxY - minY;
    return pixelsPintados >= 35 && (largura >= 8 || altura >= 14);
  }

  // ========================================================================
  // ETAPA 1: CORRIDA DAS CASAS (C, D, U COM DADO E LOUSA)
  // ========================================================================
  function renderizarEtapaCorrida() {
    liberarInteracao();

    const casas = [
      { id: 'c', nome: 'Centena', sigla: 'Centena (C)', classe: 'col-c', ordem: '1º' },
      { id: 'd', nome: 'Dezena', sigla: 'Dezena (D)', classe: 'col-d', ordem: '2º' },
      { id: 'u', nome: 'Unidade', sigla: 'Unidade (U)', classe: 'col-u', ordem: '3º' }
    ];

    const estado = {
      indiceCasa: 0,
      valoresJogador: [null, null, null],
      girando: false,
      aguardandoEscrita: false,
      tracos: [false, false, false]
    };

    const colunasHTML = casas
      .map(
        (casa, idx) => `
        <div class="corrida-col-lousa ${idx === 0 ? 'ativa' : ''}" id="corrida-col-${idx}">
          <div class="corrida-cabecalho ${casa.classe}">${casa.sigla}</div>
          <div class="corrida-sorteado" id="corrida-num-${idx}">?</div>
          <div class="corrida-canvas-box">
            <canvas class="corrida-canvas" id="corrida-canvas-${idx}"></canvas>
          </div>
          <div class="corrida-acoes-col">
            <button type="button" class="corrida-btn-mini limpar" id="corrida-limpar-${idx}" disabled title="Apagar">🧹</button>
            <button type="button" class="corrida-btn-mini ok" id="corrida-ok-${idx}" disabled title="Confirmar">✓</button>
          </div>
        </div>
      `
      )
      .join('');

    containerFase.innerHTML = `
      <div class="f16-wrapper">
        <div class="f16-cartao f16-cartao-corrida">
          ${montarCabecalhoHTML()}
          <div class="f16-enunciado">🎲 Corrida das Casas: Forme o maior número!</div>

          <div class="corrida-arena-superior">
            <div class="dado-moldura-box" id="dado-moldura-box" role="button" tabindex="0">
              <div class="dado-placa-topo" id="dado-placa-topo">Jogar o Dado (1º: Centena)</div>
              <div class="dado-palco-interno">
                <div class="dado-chamada" id="dado-chamada">Toque no dado</div>
                <div class="dado-cubo-3d" id="dado-cubo-3d">${criarSvgDado(1)}</div>
                <div class="dado-base-verde"></div>
              </div>
            </div>

            <div class="corrida-placar-vs">
              <div class="placar-lado">
                <span class="placar-rotulo">Você</span>
                <strong id="placar-jogador">---</strong>
              </div>
              <span class="placar-x">VS</span>
              <div class="placar-lado">
                <span class="placar-rotulo">Corujinha</span>
                <strong id="placar-maquina">???</strong>
              </div>
            </div>
          </div>

          <div class="corrida-lousa-3col" id="corrida-lousa-3col">
            ${colunasHTML}
          </div>

          <div class="corrida-barra-status" id="corrida-status">
            Toque no dado para sortear o algarismo da Centena!
          </div>
        </div>
      </div>
    `;

    vincularBotaoRepetir();

    const dadoBox = document.getElementById('dado-moldura-box');
    const dadoPlaca = document.getElementById('dado-placa-topo');
    const dadoChamada = document.getElementById('dado-chamada');
    const dadoCubo = document.getElementById('dado-cubo-3d');
    const statusEl = document.getElementById('corrida-status');
    const lousaContainer = document.getElementById('corrida-lousa-3col');
    const placarJogadorEl = document.getElementById('placar-jogador');
    const placarMaquinaEl = document.getElementById('placar-maquina');

    const canvases = [0, 1, 2].map((i) => document.getElementById(`corrida-canvas-${i}`));
    const btnsLimpar = [0, 1, 2].map((i) => document.getElementById(`corrida-limpar-${i}`));
    const btnsOk = [0, 1, 2].map((i) => document.getElementById(`corrida-ok-${i}`));

    function atualizarPlacarJogador() {
      placarJogadorEl.textContent = estado.valoresJogador
        .map((v) => (v === null ? '-' : v))
        .join('');
    }

    function redimensionarCanvasColuna(idx) {
      const canvas = canvases[idx];
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const temp = document.createElement('canvas');
        temp.width = canvas.width || rect.width;
        temp.height = canvas.height || rect.height;
        if (canvas.width > 0 && canvas.height > 0) {
          temp.getContext('2d').drawImage(canvas, 0, 0);
        }
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
        const ctx = canvas.getContext('2d');
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#1A237E';
        if (temp.width > 0 && temp.height > 0) {
          ctx.drawImage(temp, 0, 0, canvas.width, canvas.height);
        }
      }
    }

    function definirModoEscritaAmpliada(ativar) {
      if (!lousaContainer) return;
      const ehCelularOuTablet = window.innerWidth <= 960 || window.innerHeight <= 680;
      if (ativar && ehCelularOuTablet) {
        lousaContainer.classList.add('modo-escrita-ampliada');
      } else {
        lousaContainer.classList.remove('modo-escrita-ampliada');
      }
      setTimeout(() => {
        redimensionarCanvasColuna(estado.indiceCasa);
      }, 40);
    }

    [0, 1, 2].forEach((idx) => {
      redimensionarCanvasColuna(idx);
      const canvas = canvases[idx];
      const ctx = canvas.getContext('2d');
      let desenhando = false;

      function obterPosicao(ev) {
        const rect = canvas.getBoundingClientRect();
        const ponto = ev.touches ? ev.touches[0] : ev;
        return {
          x: ((ponto.clientX - rect.left) / rect.width) * canvas.width,
          y: ((ponto.clientY - rect.top) / rect.height) * canvas.height
        };
      }

      function iniciarTraco(ev) {
        if (!estado.aguardandoEscrita || estado.indiceCasa !== idx || interacaoBloqueada) return;
        ev.preventDefault();
        desenhando = true;
        estado.tracos[idx] = true;
        const pos = obterPosicao(ev);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#1A237E';
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
      }

      function moverTraco(ev) {
        if (!desenhando) return;
        ev.preventDefault();
        const pos = obterPosicao(ev);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }

      function finalizarTraco() {
        desenhando = false;
      }

      canvas.addEventListener('mousedown', iniciarTraco);
      canvas.addEventListener('mousemove', moverTraco);
      window.addEventListener('mouseup', finalizarTraco);

      canvas.addEventListener('touchstart', iniciarTraco, { passive: false });
      canvas.addEventListener('touchmove', moverTraco, { passive: false });
      canvas.addEventListener('touchend', finalizarTraco);

      btnsLimpar[idx].onclick = () => {
        if (!estado.aguardandoEscrita || estado.indiceCasa !== idx || interacaoBloqueada) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        estado.tracos[idx] = false;
      };

      btnsOk[idx].onclick = () => {
        if (!estado.aguardandoEscrita || estado.indiceCasa !== idx || interacaoBloqueada) return;

        const numeroEsperado = estado.valoresJogador[idx];
        const desenhouAlgo = estado.tracos[idx] && reconhecerAlgarismoDesenhado(canvas);

        if (!desenhouAlgo) {
          statusEl.innerHTML = `Ops! Escreva o número <strong>${numeroEsperado}</strong> na lousa antes de confirmar!`;
          falar(`Ops! Escreva o número ${numeroEsperado} na lousa antes de confirmar!`);
          return;
        }

        definirModoEscritaAmpliada(false);
        estado.aguardandoEscrita = false;
        btnsLimpar[idx].disabled = true;
        btnsOk[idx].disabled = true;

        const colEl = document.getElementById(`corrida-col-${idx}`);
        colEl.classList.remove('ativa');
        colEl.classList.add('concluida');

        atualizarPlacarJogador();

        if (idx < 2) {
          estado.indiceCasa++;
          const proxima = casas[estado.indiceCasa];
          const proxColEl = document.getElementById(`corrida-col-${estado.indiceCasa}`);
          proxColEl.classList.add('ativa');

          dadoBox.classList.remove('desativado');
          dadoPlaca.textContent = `Jogar o Dado (${proxima.ordem}: ${proxima.nome})`;
          dadoChamada.textContent = 'Toque no dado';
          statusEl.innerHTML = `Muito bem! Agora toque no dado para sortear a <strong>${proxima.nome}</strong>!`;
          falar(`Muito bem! Agora toque no dado para sortear a ${proxima.nome}!`);
        } else {
          const numJogador =
            estado.valoresJogador[0] * 100 +
            estado.valoresJogador[1] * 10 +
            estado.valoresJogador[2];

          let cMaq = Math.floor(Math.random() * 6) + 1;
          let dMaq = Math.floor(Math.random() * 6) + 1;
          let uMaq = Math.floor(Math.random() * 6) + 1;

          if (rodadaCorrida >= 2 && cMaq * 100 + dMaq * 10 + uMaq > numJogador) {
            cMaq = Math.max(1, estado.valoresJogador[0] - 1);
            dMaq = Math.floor(Math.random() * 6) + 1;
            uMaq = Math.floor(Math.random() * 6) + 1;
          }

          const numMaquina = cMaq * 100 + dMaq * 10 + uMaq;
          placarMaquinaEl.textContent = String(numMaquina);

          if (numJogador >= numMaquina) {
            bloquearInteracao();
            acertosTotais++;
            statusEl.innerHTML = `🏆 Você formou <strong>${numJogador}</strong> e a Corujinha <strong>${numMaquina}</strong>. <strong>${numJogador} é maior! Você venceu!</strong>`;

            falar(`Incrível! Você formou ${numJogador} e a Corujinha formou ${numMaquina}.`, () => {
              if (!faseEstaAtiva()) return;
              falar(`${numJogador} é maior que ${numMaquina}! Você venceu a corrida das casas!`, () => {
                setTimeout(() => {
                  if (!faseEstaAtiva()) return;
                  etapaAtual++;
                  renderizarEtapa();
                }, 900);
              });
            });
          } else {
            bloquearInteracao();
            rodadaCorrida++;
            statusEl.innerHTML = `A Corujinha formou <strong>${numMaquina}</strong> e você <strong>${numJogador}</strong>. Vamos jogar mais uma rodada!`;

            falar(`Você formou ${numJogador} e a Corujinha formou ${numMaquina}.`, () => {
              if (!faseEstaAtiva()) return;
              falar(`Vamos tentar mais uma rodada para formar um número maior!`, () => {
                setTimeout(() => {
                  if (!faseEstaAtiva()) return;
                  renderizarEtapa();
                }, 900);
              });
            });
          }
        }
      };
    });

    dadoBox.onclick = () => {
      if (estado.girando || estado.aguardandoEscrita || interacaoBloqueada) return;

      estado.girando = true;
      dadoBox.classList.add('desativado');
      dadoCubo.classList.add('girando');
      dadoChamada.textContent = 'Sorteando...';

      let ticks = 0;
      const intervalo = setInterval(() => {
        const tempVal = Math.floor(Math.random() * 6) + 1;
        dadoCubo.innerHTML = criarSvgDado(tempVal);
        ticks++;

        if (ticks >= 10) {
          clearInterval(intervalo);
          estado.girando = false;
          dadoCubo.classList.remove('girando');

          const valorSorteado = Math.floor(Math.random() * 6) + 1;
          const idx = estado.indiceCasa;
          const casaAtual = casas[idx];

          estado.valoresJogador[idx] = valorSorteado;
          dadoCubo.innerHTML = criarSvgDado(valorSorteado);
          dadoPlaca.textContent = `Saiu ${valorSorteado}! (${casaAtual.nome})`;
          dadoChamada.textContent = `Número ${valorSorteado}`;

          const numSorteadoEl = document.getElementById(`corrida-num-${idx}`);
          numSorteadoEl.textContent = String(valorSorteado);

          estado.aguardandoEscrita = true;
          btnsLimpar[idx].disabled = false;
          btnsOk[idx].disabled = false;

          definirModoEscritaAmpliada(true);

          statusEl.innerHTML = `Saiu <strong>${valorSorteado}</strong>! Escreva o número <strong>${valorSorteado}</strong> na lousa da ${casaAtual.nome} e toque em ✓.`;
          falar(`Saiu ${valorSorteado}! Escreva o número ${valorSorteado} na lousa da ${casaAtual.nome} e toque no botão verde.`);
        }
      }, 75);
    };

    const enunciadoInicial =
      'Corrida das Casas! Toque no dado para sortear os algarismos da centena, dezena e unidade e formar um número maior que o da Corujinha!';
    falar(enunciadoInicial);
  }

  // ========================================================================
  // ETAPA 2: DECOMPOSIÇÃO EM CENTENAS, DEZENAS E UNIDADES (QVL)
  // ========================================================================
  function renderizarEtapaDecomposicao() {
    liberarInteracao();

    const desafios = [
      { numero: 342, c: 3, d: 4, u: 2 },
      { numero: 528, c: 5, d: 2, u: 8 },
      { numero: 461, c: 4, d: 6, u: 1 }
    ];
    const desafio = desafios[Math.floor(Math.random() * desafios.length)];
    const valores = { c: 0, d: 0, u: 0 };

    containerFase.innerHTML = `
      <div class="f16-wrapper">
        <div class="f16-cartao">
          ${montarCabecalhoHTML()}
          <div class="f16-enunciado">
            Decomponha o número <span class="f16-destaque-num">${desafio.numero}</span> em Centenas, Dezenas e Unidades:
          </div>

          <div class="f16-qvl">
            <div class="f16-qvl-col">
              <div class="f16-qvl-sigla col-c">Centenas (C)</div>
              <div class="f16-qvl-visor" id="visor-c">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-casa="c" data-delta="-1">-</button>
                <button type="button" class="f16-btn-ajuste" data-casa="c" data-delta="1">+</button>
              </div>
              <div class="f16-qvl-valor" id="valor-c">0</div>
            </div>

            <div class="f16-qvl-mais">+</div>

            <div class="f16-qvl-col">
              <div class="f16-qvl-sigla col-d">Dezenas (D)</div>
              <div class="f16-qvl-visor" id="visor-d">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-casa="d" data-delta="-1">-</button>
                <button type="button" class="f16-btn-ajuste" data-casa="d" data-delta="1">+</button>
              </div>
              <div class="f16-qvl-valor" id="valor-d">0</div>
            </div>

            <div class="f16-qvl-mais">+</div>

            <div class="f16-qvl-col">
              <div class="f16-qvl-sigla col-u">Unidades (U)</div>
              <div class="f16-qvl-visor" id="visor-u">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-casa="u" data-delta="-1">-</button>
                <button type="button" class="f16-btn-ajuste" data-casa="u" data-delta="1">+</button>
              </div>
              <div class="f16-qvl-valor" id="valor-u">0</div>
            </div>
          </div>

          <button type="button" class="f16-btn-confirmar" id="f16-btn-confirmar-qvl">
            Confirmar resposta ✓
          </button>
        </div>
      </div>
    `;

    vincularBotaoRepetir();

    function atualizarVisores() {
      document.getElementById('visor-c').textContent = valores.c;
      document.getElementById('visor-d').textContent = valores.d;
      document.getElementById('visor-u').textContent = valores.u;

      document.getElementById('valor-c').textContent = valores.c * 100;
      document.getElementById('valor-d').textContent = valores.d * 10;
      document.getElementById('valor-u').textContent = valores.u;
    }

    containerFase.querySelectorAll('.f16-btn-ajuste').forEach((btn) => {
      btn.onclick = () => {
        if (interacaoBloqueada) return;
        const casa = btn.getAttribute('data-casa');
        const delta = Number(btn.getAttribute('data-delta'));
        valores[casa] = Math.max(0, Math.min(9, valores[casa] + delta));
        atualizarVisores();
      };
    });

    document.getElementById('f16-btn-confirmar-qvl').onclick = () => {
      if (interacaoBloqueada) return;

      if (valores.c === desafio.c && valores.d === desafio.d && valores.u === desafio.u) {
        bloquearInteracao();
        acertosTotais++;
        const textoAcerto = `Isso mesmo! ${desafio.numero} tem ${desafio.c} centenas, ${desafio.d} dezenas e ${desafio.u} unidades!`;
        falar(textoAcerto, () => {
          setTimeout(() => {
            if (!faseEstaAtiva()) return;
            etapaAtual++;
            renderizarEtapa();
          }, 700);
        });
      } else {
        falar(
          `Quase lá! Observe cada algarismo do número ${desafio.numero}: quantas centenas, dezenas e unidades ele tem?`
        );
      }
    };

    falar(
      `Decomponha o número ${desafio.numero} em centenas, dezenas e unidades usando os botões de mais e menos.`
    );
  }

  // ========================================================================
  // ETAPA 3: LEITURA POR EXTENSO
  // ========================================================================
  function renderizarEtapaExtenso() {
    liberarInteracao();

    const questoes = [
      { extenso: 'Quatrocentos e setenta e cinco', correta: 475, opcoes: [457, 475, 745, 574] },
      { extenso: 'Trezentos e nove', correta: 309, opcoes: [390, 309, 903, 319] },
      { extenso: 'Seiscentos e oitenta e dois', correta: 682, opcoes: [628, 862, 682, 286] }
    ];
    const q = questoes[Math.floor(Math.random() * questoes.length)];

    const botoesHTML = q.opcoes
      .map(
        (num) => `
        <button type="button" class="f16-btn-opcao" data-valor="${num}">${num}</button>
      `
      )
      .join('');

    containerFase.innerHTML = `
      <div class="f16-wrapper">
        <div class="f16-cartao">
          ${montarCabecalhoHTML()}
          <div class="f16-enunciado">Qual número está escrito na placa?</div>
          <div class="f16-placa-extenso">${q.extenso}</div>
          <div class="f16-opcoes">${botoesHTML}</div>
        </div>
      </div>
    `;

    vincularBotaoRepetir();

    containerFase.querySelectorAll('.f16-btn-opcao').forEach((btn) => {
      btn.onclick = () => {
        if (interacaoBloqueada) return;
        const escolhido = Number(btn.getAttribute('data-valor'));

        if (escolhido === q.correta) {
          bloquearInteracao();
          acertosTotais++;
          btn.classList.add('correta');
          falar(`Parabéns! ${q.extenso} é o número ${q.correta}!`, () => {
            setTimeout(() => {
              if (!faseEstaAtiva()) return;
              etapaAtual++;
              renderizarEtapa();
            }, 700);
          });
        } else {
          btn.classList.add('errada');
          setTimeout(() => btn.classList.remove('errada'), 700);
          falar(`Ainda não! Leia com atenção: ${q.extenso}.`);
        }
      };
    });

    falar(`Qual número está escrito na placa? ${q.extenso}.`);
  }

  // ========================================================================
  // ETAPA 4: EXPLICAÇÃO DOS SINAIS DE COMPARAÇÃO (<, =, >)
  // ========================================================================
  function renderizarEtapaExplicacaoSinais() {
    liberarInteracao();

    containerFase.innerHTML = `
      <div class="f16-wrapper">
        <div class="f16-cartao">
          ${montarCabecalhoHTML()}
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
            <button type="button" class="f16-btn-duvida" id="f16-btn-ouvir-dica">
              🤔 Ouvir explicação
            </button>
            <button type="button" class="f16-btn-entendi" id="f16-btn-entendi">
              Entendi! Vamos jogar ▶
            </button>
          </div>
        </div>
      </div>
    `;

    vincularBotaoRepetir();

    const textoDica =
      'O segredo dos sinais de comparação é fácil: a boca do jacaré sempre abre para o número maior! Por exemplo, 120 é menor que 350, 240 é igual a 240, e 480 é maior que 210.';

    document.getElementById('f16-btn-ouvir-dica').onclick = () => {
      falar(textoDica);
    };

    document.getElementById('f16-btn-entendi').onclick = () => {
      if (interacaoBloqueada) return;
      bloquearInteracao();
      pararFala();
      etapaAtual++;
      renderizarEtapa();
    };

    falar(textoDica);
  }

  // ========================================================================
  // ETAPAS 5 E 6: COMPARAÇÃO DE NÚMEROS (<, =, >)
  // ========================================================================
  function renderizarEtapaComparacao(indiceDesafio) {
    liberarInteracao();

    const pares = [
      { a: 528, b: 582, sinal: '<', cduA: '5C 2D 8U', cduB: '5C 8D 2U' },
      { a: 760, b: 670, sinal: '>', cduA: '7C 6D 0U', cduB: '6C 7D 0U' }
    ];
    const par = pares[indiceDesafio] || pares[0];

    containerFase.innerHTML = `
      <div class="f16-wrapper">
        <div class="f16-cartao">
          ${montarCabecalhoHTML()}
          <div class="f16-enunciado">Compare os dois números e toque no sinal correto:</div>

          <div class="f16-duelo">
            <div class="f16-card-num">
              <span class="f16-num-grande">${par.a}</span>
              <span class="f16-cdu-dica">${par.cduA}</span>
            </div>

            <div class="f16-slot-sinal" id="f16-slot-sinal">?</div>

            <div class="f16-card-num">
              <span class="f16-num-grande">${par.b}</span>
              <span class="f16-cdu-dica">${par.cduB}</span>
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

    vincularBotaoRepetir();

    const slotEl = document.getElementById('f16-slot-sinal');

    containerFase.querySelectorAll('.f16-btn-sinal').forEach((btn) => {
      btn.onclick = () => {
        if (interacaoBloqueada) return;
        const sinalEscolhido = btn.getAttribute('data-sinal');

        if (sinalEscolhido === par.sinal) {
          bloquearInteracao();
          acertosTotais++;
          btn.classList.add('correta');
          slotEl.textContent = sinalEscolhido;
          slotEl.classList.add('preenchido');

          const nomeSinal =
            par.sinal === '<' ? 'menor que' : par.sinal === '>' ? 'maior que' : 'igual a';

          falar(`Excelente! ${par.a} é ${nomeSinal} ${par.b}!`, () => {
            setTimeout(() => {
              if (!faseEstaAtiva()) return;
              etapaAtual++;
              renderizarEtapa();
            }, 750);
          });
        } else {
          btn.classList.add('errada');
          setTimeout(() => btn.classList.remove('errada'), 700);
          falar(
            `Tente novamente! Compare primeiro as centenas e depois as dezenas de ${par.a} e ${par.b}.`
          );
        }
      };
    });

    falar(`Compare os números ${par.a} e ${par.b} e toque no sinal correto.`);
  }

  function finalizarFase() {
    pararFala();
    if (typeof window.concluirFase === 'function') {
      window.concluirFase(16, { acertos: acertosTotais, total: TOTAL_ETAPAS });
    } else if (typeof window.voltarParaMapa === 'function') {
      window.voltarParaMapa();
    }
  }

  function renderizarEtapa() {
    if (!faseEstaAtiva()) return;

    if (etapaAtual === 0) {
      renderizarEtapaCorrida();
    } else if (etapaAtual === 1) {
      renderizarEtapaDecomposicao();
    } else if (etapaAtual === 2) {
      renderizarEtapaExtenso();
    } else if (etapaAtual === 3) {
      renderizarEtapaExplicacaoSinais();
    } else if (etapaAtual === 4) {
      renderizarEtapaComparacao(0);
    } else if (etapaAtual === 5) {
      renderizarEtapaComparacao(1);
    } else {
      finalizarFase();
    }
  }

  function iniciar(container) {
    containerFase = container;
    etapaAtual = 0;
    rodadaCorrida = 1;
    acertosTotais = 0;
    ultimaFala = '';
    interacaoBloqueada = false;

    document.body.classList.add('fundo-2ano', 'f16-fundo-2ano');
    renderizarEtapa();
  }

  function limpar() {
    pararFala();
    document.body.classList.remove('f16-fundo-2ano');
    if (containerFase) {
      containerFase.innerHTML = '';
    }
    containerFase = null;
  }

  return {
    iniciar,
    limpar
  };
})();