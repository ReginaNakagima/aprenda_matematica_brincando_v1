window.Fases = window.Fases || {};

window.Fases[17] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase17Token = sessaoToken;

    let etapaAtual = 0;
    const totalEtapas = 6;
    let bloqueado = false;
    let ultimaFala = '';
    let audioCtx = null;
    let idFalaAtual = 0;
    let limpezaEtapaAtual = null;

    const faseEstaAtiva = () => area && area.dataset.fase17Token === sessaoToken;

    function aplicarFundoFase17() {
      document.body.classList.add('fundo-2ano', 'f17-fundo-2ano');
    }

    function removerFundoFase17() {
      document.body.classList.remove('f17-fundo-2ano');
    }

    aplicarFundoFase17();

    const observadorSaida = new MutationObserver(() => {
      if (!faseEstaAtiva() || !area.querySelector('.f17-wrapper')) {
        if (typeof limpezaEtapaAtual === 'function') {
          limpezaEtapaAtual();
          limpezaEtapaAtual = null;
        }
        pararFala();
        removerFundoFase17();
        observadorSaida.disconnect();
      }
    });

    observadorSaida.observe(area, { childList: true });

    /* ========================================================================
       ÁUDIO SINTETIZADO E VOZ (COM CONCORDÂNCIA E PROTEÇÃO CONTRA ATROPELO)
       ======================================================================== */
    function tocarSom(tipo) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const agora = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (tipo === 'acerto') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, agora);
          osc.frequency.setValueAtTime(659.25, agora + 0.09);
          osc.frequency.setValueAtTime(783.99, agora + 0.18);
          gain.gain.setValueAtTime(0.16, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.36);
          osc.start(agora);
          osc.stop(agora + 0.36);
        } else if (tipo === 'erro') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, agora);
          osc.frequency.linearRampToValueAtTime(165, agora + 0.25);
          gain.gain.setValueAtTime(0.12, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.28);
          osc.start(agora);
          osc.stop(agora + 0.28);
        } else if (tipo === 'mordida') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, agora);
          osc.frequency.exponentialRampToValueAtTime(620, agora + 0.14);
          gain.gain.setValueAtTime(0.15, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.16);
          osc.start(agora);
          osc.stop(agora + 0.16);
        } else if (tipo === 'turbo') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, agora);
          osc.frequency.exponentialRampToValueAtTime(880, agora + 0.18);
          gain.gain.setValueAtTime(0.1, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.2);
          osc.start(agora);
          osc.stop(agora + 0.2);
        }
      } catch (_) {}
    }

    function ajustarConcordanciaFala(texto) {
      return String(texto)
        .replace(/\b1\s+(centena|dezena|unidade)\b/gi, 'uma $1')
        .replace(/\b2\s+(centenas|dezenas|unidades)\b/gi, 'duas $1');
    }

    function pararFala() {
      idFalaAtual++;
      const mascoteFase = document.getElementById('mascote-fase');
      if (mascoteFase) mascoteFase.classList.remove('falando');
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
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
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
      bloqueado = true;
    }

    function desbloquearInteracao() {
      bloqueado = false;
    }

    function ehPar(numero) {
      return numero % 2 === 0;
    }

    function formatarNumeroDestaqueUnidade(numero) {
      const str = String(numero);
      if (str.length === 1) {
        return `<span class="f17-digito-unidade">${str}</span>`;
      }
      const inicio = str.slice(0, -1);
      const unidade = str.slice(-1);
      return `${inicio}<span class="f17-digito-unidade">${unidade}</span>`;
    }

    function embaralhar(lista) {
      const copia = [...lista];
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    }

    function renderizarTopoInterno() {
      let bolinhas = '';
      for (let i = 0; i < totalEtapas; i++) {
        let classe = 'f16-bolinha';
        if (i < etapaAtual) classe += ' concluida';
        else if (i === etapaAtual) classe += ' atual';
        bolinhas += `<span class="${classe}"></span>`;
      }

      return `
        <div class="f16-topo-interno">
          <div class="f16-bolinhas">${bolinhas}</div>
          <button type="button" class="f16-btn-repetir" id="btn-ouvir-novamente">
            🔊 Ouvir de novo
          </button>
        </div>
      `;
    }

    function vincularBotaoOuvir() {
      const btn = document.getElementById('btn-ouvir-novamente');
      if (btn) {
        btn.onclick = () => {
          if (ultimaFala) falar(ultimaFala);
        };
      }
    }

    function prepararNovaEtapa() {
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
      desbloquearInteracao();
    }

    /* ========================================================================
       ETAPA 1: EXPLICAÇÃO INTERATIVA (O SEGREDO DA UNIDADE)
       ======================================================================== */
    function renderizarExplicacaoParidade() {
      prepararNovaEtapa();

      area.innerHTML = `
        <div class="fase-container f16-wrapper f17-wrapper">
          <div class="f16-cartao f17-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🔢 O Segredo dos Números Pares e Ímpares</div>
            <div class="f17-subtitulo-explicacao">
              Para saber se qualquer número é <strong>Par</strong> ou <strong>Ímpar</strong>, basta olhar apenas o último algarismo: a casa da <strong class="f17-destaque-u">Unidade</strong>!
            </div>

            <div class="f17-grade-explicacao">
              <div class="f17-card-regra par">
                <div class="f17-regra-titulo">🟦 Números Pares</div>
                <div class="f17-regra-sub">Formam duplas exatas e terminam em:</div>
                <div class="f17-bolinhas-finais">
                  <span>0</span><span>2</span><span>4</span><span>6</span><span>8</span>
                </div>
                <div class="f17-exemplo-regra">
                  Ex.: 2<strong>4</strong> &nbsp;•&nbsp; 13<strong>6</strong> &nbsp;•&nbsp; 52<strong>0</strong>
                </div>
              </div>

              <div class="f17-card-regra impar">
                <div class="f17-regra-titulo">🟥 Números Ímpares</div>
                <div class="f17-regra-sub">Sempre sobra 1 sozinho e terminam em:</div>
                <div class="f17-bolinhas-finais">
                  <span>1</span><span>3</span><span>5</span><span>7</span><span>9</span>
                </div>
                <div class="f17-exemplo-regra">
                  Ex.: 7<strong>1</strong> &nbsp;•&nbsp; 19<strong>3</strong> &nbsp;•&nbsp; 84<strong>9</strong>
                </div>
              </div>
            </div>

            <div class="f16-acoes-explicacao">
              <button type="button" class="f16-btn-duvida" id="f17-btn-ouvir-explicacao">
                🤔 Ouvir explicação
              </button>
              <button type="button" class="f16-btn-entendi" id="f17-btn-comecar-jogos">
                Entendi! Vamos jogar ▶
              </button>
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const textoExplicacao =
        'Descobrir se um número é par ou ímpar é muito fácil! Olhe sempre para o último algarismo, que é a Unidade. Se terminar em 0, 2, 4, 6 ou 8, o número é Par. Se terminar em 1, 3, 5, 7 ou 9, o número é Ímpar, mesmo em números bem grandes!';

      document.getElementById('f17-btn-ouvir-explicacao').onclick = () => {
        falar(textoExplicacao);
      };

      document.getElementById('f17-btn-comecar-jogos').onclick = () => {
        if (bloqueado) return;
        bloquearInteracao();
        pararFala();
        etapaAtual++;
        renderizarEtapa();
      };

      falar(textoExplicacao);
    }

    /* ========================================================================
       ETAPA 2: JOGO 1 - MONSTRO COMILÃO 👾
       ======================================================================== */
    function renderizarMonstroComilao() {
      prepararNovaEtapa();

      const filaNumeros = embaralhar([24, 71, 136, 85, 40, 219, 308, 63]);
      let indiceAtual = 0;
      let pontos = 0;
      let posY = 4;
      let timerQueda = null;
      let arrastando = false;
      let offsetX = 0;
      let offsetY = 0;

      area.innerHTML = `
        <div class="fase-container f16-wrapper f17-wrapper">
          <div class="f16-cartao f17-cartao f17-cartao-monstro">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">👾 Monstro Comilão: Alimente o monstro certo!</div>

            <div class="f17-hud-monstro">
              <span class="f17-badge-hud">Número: <strong id="f17-monstro-prog">1 / ${filaNumeros.length}</strong></span>
              <span class="f17-badge-hud pontos">⭐ Pontos: <strong id="f17-monstro-pontos">0</strong></span>
            </div>

            <div class="f17-arena-monstros" id="f17-arena-monstros">
              <div class="f17-numero-caindo" id="f17-numero-caindo" role="button" tabindex="0">24</div>

              <div class="f17-linha-monstros">
                <button type="button" class="f17-monstro-box par" id="f17-monstro-par" data-tipo="par">
                  <div class="f17-monstro-emoji">👾</div>
                  <div class="f17-monstro-nome">🟦 Monstro Par</div>
                  <div class="f17-monstro-dica">Termina em 0, 2, 4, 6, 8</div>
                </button>

                <button type="button" class="f17-monstro-box impar" id="f17-monstro-impar" data-tipo="impar">
                  <div class="f17-monstro-emoji">👹</div>
                  <div class="f17-monstro-nome">🟥 Monstro Ímpar</div>
                  <div class="f17-monstro-dica">Termina em 1, 3, 5, 7, 9</div>
                </button>
              </div>
            </div>

            <div class="corrida-barra-status" id="f17-monstro-status">
              Arraste o número que está caindo ou toque no monstro correto!
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const arenaEl = document.getElementById('f17-arena-monstros');
      const numEl = document.getElementById('f17-numero-caindo');
      const monstroParEl = document.getElementById('f17-monstro-par');
      const monstroImparEl = document.getElementById('f17-monstro-impar');
      const statusEl = document.getElementById('f17-monstro-status');
      const progEl = document.getElementById('f17-monstro-prog');
      const pontosEl = document.getElementById('f17-monstro-pontos');

      limpezaEtapaAtual = () => {
        if (timerQueda) {
          clearInterval(timerQueda);
          timerQueda = null;
        }
      };

      function resetarPosicaoNumero() {
        posY = 6;
        numEl.style.left = '50%';
        numEl.style.top = `${posY}%`;
        numEl.style.transform = 'translateX(-50%)';
      }

      function iniciarProximoNumero() {
        if (!faseEstaAtiva()) return;

        if (indiceAtual >= filaNumeros.length) {
          if (timerQueda) clearInterval(timerQueda);
          bloquearInteracao();
          statusEl.innerHTML = `🎉 Os monstros estão satisfeitos! Você fez <strong>${pontos} pontos</strong>!`;
          falar(`Incrível! Você alimentou os monstros direitinho e fez ${pontos} pontos!`, () => {
            setTimeout(() => {
              if (!faseEstaAtiva()) return;
              etapaAtual++;
              renderizarEtapa();
            }, 850);
          });
          return;
        }

        const atual = filaNumeros[indiceAtual];
        progEl.textContent = `${indiceAtual + 1} / ${filaNumeros.length}`;
        numEl.textContent = atual;
        resetarPosicaoNumero();
        desbloquearInteracao();

        if (timerQueda) clearInterval(timerQueda);
        timerQueda = setInterval(() => {
          if (!faseEstaAtiva()) {
            clearInterval(timerQueda);
            return;
          }
          if (arrastando || bloqueado) return;

          posY += 0.85;
          numEl.style.top = `${posY}%`;

          if (posY >= 52) {
            posY = 10;
            numEl.style.top = `${posY}%`;
          }
        }, 55);
      }

      function avaliarEscolhaMonstro(tipoEscolhido) {
        if (bloqueado || indiceAtual >= filaNumeros.length) return;

        const numero = filaNumeros[indiceAtual];
        const correto = ehPar(numero) ? 'par' : 'impar';
        const monstroAlvo = tipoEscolhido === 'par' ? monstroParEl : monstroImparEl;
        const ultimoDigito = String(numero).slice(-1);

        if (tipoEscolhido === correto) {
          bloquearInteracao();
          if (timerQueda) clearInterval(timerQueda);
          tocarSom('mordida');

          const bonusVelocidade = Math.max(10, Math.round((55 - posY) * 0.6));
          pontos += bonusVelocidade;
          pontosEl.textContent = pontos;

          monstroAlvo.classList.add('comendo');
          setTimeout(() => monstroAlvo.classList.remove('comendo'), 420);

          const nomeGrupo = correto === 'par' ? 'Par' : 'Ímpar';
          statusEl.innerHTML = `😋 Nhac! <strong>${numero}</strong> termina em <strong>${ultimoDigito}</strong>, então é <strong>${nomeGrupo}</strong> (+${bonusVelocidade} pts)!`;

          indiceAtual++;
          setTimeout(() => {
            iniciarProximoNumero();
          }, 620);
        } else {
          tocarSom('erro');
          monstroAlvo.classList.add('recusando');
          setTimeout(() => monstroAlvo.classList.remove('recusando'), 450);
          resetarPosicaoNumero();

          const dica = ehPar(numero)
            ? `O número ${numero} termina em ${ultimoDigito}, então ele vai para o Monstro Par!`
            : `O número ${numero} termina em ${ultimoDigito}, então ele vai para o Monstro Ímpar!`;

          statusEl.innerHTML = `🤢 Opa! Olhe o último algarismo de <strong>${numero}</strong> (<strong>${ultimoDigito}</strong>)!`;
          falar(dica);
        }
      }

      monstroParEl.addEventListener('click', () => avaliarEscolhaMonstro('par'));
      monstroImparEl.addEventListener('click', () => avaliarEscolhaMonstro('impar'));

      function iniciarArrasto(ev) {
        if (bloqueado) return;
        const ponto = ev.touches ? ev.touches[0] : ev;
        const rectNum = numEl.getBoundingClientRect();
        arrastando = true;
        offsetX = ponto.clientX - rectNum.left;
        offsetY = ponto.clientY - rectNum.top;
        numEl.classList.add('arrastando');
      }

      function moverArrasto(ev) {
        if (!arrastando) return;
        ev.preventDefault();
        const ponto = ev.touches ? ev.touches[0] : ev;
        const rectArena = arenaEl.getBoundingClientRect();
        const novoLeft = ponto.clientX - rectArena.left - offsetX + numEl.offsetWidth / 2;
        const novoTop = ponto.clientY - rectArena.top - offsetY;

        numEl.style.left = `${Math.max(45, Math.min(rectArena.width - 45, novoLeft))}px`;
        numEl.style.top = `${Math.max(8, Math.min(rectArena.height - 60, novoTop))}px`;
      }

      function finalizarArrasto() {
        if (!arrastando) return;
        arrastando = false;
        numEl.classList.remove('arrastando');

        const rectNum = numEl.getBoundingClientRect();
        const centroX = rectNum.left + rectNum.width / 2;
        const centroY = rectNum.top + rectNum.height / 2;

        const rectPar = monstroParEl.getBoundingClientRect();
        const rectImpar = monstroImparEl.getBoundingClientRect();

        const dentroPar =
          centroX >= rectPar.left &&
          centroX <= rectPar.right &&
          centroY >= rectPar.top &&
          centroY <= rectPar.bottom;

        const dentroImpar =
          centroX >= rectImpar.left &&
          centroX <= rectImpar.right &&
          centroY >= rectImpar.top &&
          centroY <= rectImpar.bottom;

        if (dentroPar) {
          avaliarEscolhaMonstro('par');
        } else if (dentroImpar) {
          avaliarEscolhaMonstro('impar');
        } else {
          resetarPosicaoNumero();
        }
      }

      numEl.addEventListener('mousedown', iniciarArrasto);
      window.addEventListener('mousemove', moverArrasto);
      window.addEventListener('mouseup', finalizarArrasto);

      numEl.addEventListener('touchstart', iniciarArrasto, { passive: true });
      arenaEl.addEventListener('touchmove', moverArrasto, { passive: false });
      window.addEventListener('touchend', finalizarArrasto);

      const limpezaAnterior = limpezaEtapaAtual;
      limpezaEtapaAtual = () => {
        if (limpezaAnterior) limpezaAnterior();
        window.removeEventListener('mousemove', moverArrasto);
        window.removeEventListener('mouseup', finalizarArrasto);
        window.removeEventListener('touchend', finalizarArrasto);
      };

      iniciarProximoNumero();
      falar('Monstro Comilão! Arraste cada número para o Monstro Par ou para o Monstro Ímpar, ou toque direto no monstro certo!');
    }

    /* ========================================================================
       ETAPAS 3 E 4: JOGO 2 - CAÇA-PARIDADE 🔍 (CRESCENTE: 1-20 E ATÉ 999)
       ======================================================================== */
    function renderizarCacaParidade(config) {
      prepararNovaEtapa();

      const numerosGrade = embaralhar(config.numeros);
      const totalAlvos = numerosGrade.filter((n) =>
        config.buscar === 'par' ? ehPar(n) : !ehPar(n)
      ).length;
      let encontrados = 0;

      const rotuloMissao = config.buscar === 'par' ? 'PARES 🟦' : 'ÍMPARES 🟥';
      const corMissao = config.buscar === 'par' ? 'par' : 'impar';

      const cartoesHTML = numerosGrade
        .map(
          (num, idx) => `
          <button type="button" class="f17-bolha-caca" data-num="${num}" data-idx="${idx}">
            <span class="f17-bolha-valor">${num}</span>
            <span class="f17-bolha-tag" id="f17-tag-${idx}"></span>
          </button>
        `
        )
        .join('');

      area.innerHTML = `
        <div class="fase-container f16-wrapper f17-wrapper">
          <div class="f16-cartao f17-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">
              🔍 Caça-Paridade (${config.nivelTitulo}): Encontre todos os números <span class="f17-pill-missao ${corMissao}">${rotuloMissao}</span>!
            </div>

            <div class="f17-progresso-caca" id="f17-progresso-caca">
              Encontrados: <strong>0 de ${totalAlvos}</strong>
            </div>

            <div class="f17-grade-caca">
              ${cartoesHTML}
            </div>

            <div class="corrida-barra-status" id="f17-caca-status">
              Toque em todos os números <strong>${config.buscar === 'par' ? 'pares' : 'ímpares'}</strong> espalhados no quadro!
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const progressoEl = document.getElementById('f17-progresso-caca');
      const statusEl = document.getElementById('f17-caca-status');

      area.querySelectorAll('.f17-bolha-caca').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (bloqueado || btn.classList.contains('encontrado')) return;

          const num = Number(btn.dataset.num);
          const idx = btn.dataset.idx;
          const corresponde = config.buscar === 'par' ? ehPar(num) : !ehPar(num);
          const ultimo = String(num).slice(-1);

          if (corresponde) {
            tocarSom('acerto');
            encontrados++;
            btn.classList.add('encontrado', corMissao);
            btn.querySelector('.f17-bolha-valor').innerHTML = formatarNumeroDestaqueUnidade(num);

            const tagEl = document.getElementById(`f17-tag-${idx}`);
            if (tagEl) tagEl.textContent = config.buscar === 'par' ? 'PAR ✓' : 'ÍMPAR ✓';

            progressoEl.innerHTML = `Encontrados: <strong>${encontrados} de ${totalAlvos}</strong>`;
            statusEl.innerHTML = `Boa! <strong>${num}</strong> termina em <strong>${ultimo}</strong>, é <strong>${config.buscar === 'par' ? 'Par' : 'Ímpar'}</strong>!`;

            if (encontrados >= totalAlvos) {
              bloquearInteracao();
              const falaFinal =
                config.buscar === 'par'
                  ? 'Excelente! Você encontrou todos os números pares observando a unidade!'
                  : 'Muito bem! Você encontrou todos os números ímpares observando a unidade!';

              falar(falaFinal, () => {
                setTimeout(() => {
                  if (!faseEstaAtiva()) return;
                  etapaAtual++;
                  renderizarEtapa();
                }, 800);
              });
            }
          } else {
            tocarSom('erro');
            btn.classList.add('errado');
            setTimeout(() => btn.classList.remove('errado'), 550);

            const tipoReal = ehPar(num) ? 'Par' : 'Ímpar';
            statusEl.innerHTML = `Ops! <strong>${num}</strong> termina em <strong>${ultimo}</strong>, então ele é <strong>${tipoReal}</strong>!`;
            falar(`Ops! O número ${num} termina em ${ultimo}, por isso ele é ${tipoReal}.`);
          }
        });
      });

      falar(config.falaInicial);
    }

    /* ========================================================================
       ETAPAS 5 E 6: JOGO 3 - CORRIDA DOS ROBÔS 🤖
       ======================================================================== */
    function renderizarCorridaRobos(config) {
      prepararNovaEtapa();

      const listaNumeros = embaralhar(config.numeros);
      let indice = 0;
      let passosPar = 0;
      let passosImpar = 0;
      const metaPassos = listaNumeros.length;

      area.innerHTML = `
        <div class="fase-container f16-wrapper f17-wrapper">
          <div class="f16-cartao f17-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🤖 Corrida dos Robôs (${config.nivelTitulo})</div>

            <div class="f17-visor-robo-box">
              <span class="f17-visor-rotulo">Qual robô deve avançar com este número?</span>
              <div class="f17-visor-numero" id="f17-robo-numero">${listaNumeros[0]}</div>
            </div>

            <div class="f17-pistas-robos">
              <div class="f17-pista-linha par">
                <div class="f17-pista-label">🔵 Par</div>
                <div class="f17-trilho">
                  <div class="f17-robo-corredor" id="f17-corredor-par" style="left: 4%;">🤖</div>
                  <div class="f17-bandeira-chegada">🏁</div>
                </div>
              </div>

              <div class="f17-pista-linha impar">
                <div class="f17-pista-label">🔴 Ímpar</div>
                <div class="f17-trilho">
                  <div class="f17-robo-corredor" id="f17-corredor-impar" style="left: 4%;">🤖</div>
                  <div class="f17-bandeira-chegada">🏁</div>
                </div>
              </div>
            </div>

            <div class="f17-botoes-robos">
              <button type="button" class="f17-btn-robo par" id="f17-btn-robo-par">
                🔵 Robô Par
              </button>
              <button type="button" class="f17-btn-robo impar" id="f17-btn-robo-impar">
                🔴 Robô Ímpar
              </button>
            </div>

            <div class="corrida-barra-status" id="f17-robo-status">
              Toque rapidamente no robô certo para fazê-lo correr até a bandeira!
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const visorNumeroEl = document.getElementById('f17-robo-numero');
      const corredorParEl = document.getElementById('f17-corredor-par');
      const corredorImparEl = document.getElementById('f17-corredor-impar');
      const statusEl = document.getElementById('f17-robo-status');

      function atualizarPosicaoRobos() {
        const totalAvancado = passosPar + passosImpar;
        const pctPar = Math.min(84, 4 + (passosPar / Math.max(1, metaPassos * 0.6)) * 78);
        const pctImpar = Math.min(84, 4 + (passosImpar / Math.max(1, metaPassos * 0.6)) * 78);

        corredorParEl.style.left = `${pctPar}%`;
        corredorImparEl.style.left = `${pctImpar}%`;

        if (totalAvancado >= metaPassos) {
          corredorParEl.style.left = '84%';
          corredorImparEl.style.left = '84%';
        }
      }

      function escolherRobo(tipo) {
        if (bloqueado || indice >= listaNumeros.length) return;

        const numeroAtual = listaNumeros[indice];
        const correto = ehPar(numeroAtual) ? 'par' : 'impar';
        const ultimoDigito = String(numeroAtual).slice(-1);

        if (tipo === correto) {
          tocarSom('turbo');
          if (tipo === 'par') {
            passosPar++;
            corredorParEl.classList.add('turbinado');
            setTimeout(() => corredorParEl.classList.remove('turbinado'), 350);
          } else {
            passosImpar++;
            corredorImparEl.classList.add('turbinado');
            setTimeout(() => corredorImparEl.classList.remove('turbinado'), 350);
          }

          atualizarPosicaoRobos();
          indice++;

          if (indice < listaNumeros.length) {
            visorNumeroEl.textContent = listaNumeros[indice];
            statusEl.innerHTML = `⚡ Turbo! <strong>${numeroAtual}</strong> termina em <strong>${ultimoDigito}</strong> (${correto === 'par' ? 'Par' : 'Ímpar'}). Próximo!`;
          } else {
            bloquearInteracao();
            visorNumeroEl.innerHTML = '🏆';
            statusEl.innerHTML = `🏁 Linha de chegada! Os robôs completaram a corrida!`;

            falar(config.falaVitoria, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                etapaAtual++;
                renderizarEtapa();
              }, 850);
            });
          }
        } else {
          tocarSom('erro');
          visorNumeroEl.innerHTML = formatarNumeroDestaqueUnidade(numeroAtual);
          statusEl.innerHTML = `🛑 Olhe a unidade de <strong>${numeroAtual}</strong> (<strong>${ultimoDigito}</strong>)! Escolha o robô <strong>${correto === 'par' ? 'Par' : 'Ímpar'}</strong>!`;
          falar(`Atenção! ${numeroAtual} termina em ${ultimoDigito}, então toque no Robô ${correto === 'par' ? 'Par' : 'Ímpar'}!`);
        }
      }

      document.getElementById('f17-btn-robo-par').addEventListener('click', () => escolherRobo('par'));
      document.getElementById('f17-btn-robo-impar').addEventListener('click', () => escolherRobo('impar'));

      falar(config.falaInicial);
    }

    /* ========================================================================
       CONTROLE DE FLUXO DAS 6 ETAPAS
       ======================================================================== */
    function renderizarEtapa() {
      if (!faseEstaAtiva()) return;

      if (etapaAtual === 0) {
        renderizarExplicacaoParidade();
      } else if (etapaAtual === 1) {
        renderizarMonstroComilao();
      } else if (etapaAtual === 2) {
        renderizarCacaParidade({
          nivelTitulo: 'Nível 1: 1 a 20',
          buscar: 'par',
          numeros: [4, 7, 12, 15, 18, 9, 20, 3],
          falaInicial: 'Caça-Paridade! Toque em todos os números pares de 1 a 20!'
        });
      } else if (etapaAtual === 3) {
        renderizarCacaParidade({
          nivelTitulo: 'Nível 2: Até 999',
          buscar: 'impar',
          numeros: [142, 375, 620, 891, 504, 713, 288, 947],
          falaInicial: 'Agora ficou maior! Olhe a unidade e toque em todos os números ímpares até 999!'
        });
      } else if (etapaAtual === 4) {
        renderizarCorridaRobos({
          nivelTitulo: 'Rodada 1',
          numeros: [524, 193, 68, 415, 730, 82],
          falaInicial: 'Corrida dos Robôs! Veja o número no visor e toque rapidamente no Robô Par ou no Robô Ímpar!',
          falaVitoria: 'Muito bem! Você venceu a primeira corrida dos robôs! Vamos para o desafio final!'
        });
      } else if (etapaAtual === 5) {
        renderizarCorridaRobos({
          nivelTitulo: 'Desafio Final até 999',
          numeros: [901, 648, 357, 812, 479, 990],
          falaInicial: 'Última corrida com números grandes até 999! Olhe o último algarismo e acelere o robô certo!',
          falaVitoria: 'Sensacional! Você dominou os números pares e ímpares e venceu a Fase 17!'
        });
      } else {
        prepararNovaEtapa();
        removerFundoFase17();
        if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
          Jogo.concluirFase();
        } else {
          const btnMapa = document.querySelector('#btn-mapa');
          if (btnMapa) btnMapa.click();
        }
      }
    }

    renderizarEtapa();
  }
};