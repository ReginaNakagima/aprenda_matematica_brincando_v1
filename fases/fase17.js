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
      if (typeof Jogo !== 'undefined') Jogo.instrucaoAtual = texto;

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
          const mascoteAtual = document.getElementById('mascote-fase');
          if (mascoteAtual) mascoteAtual.classList.remove('falando');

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

          // Mantém referência global para o navegador não descartar o onstart/onend
          window._utteranceAtiva = fala;

          fala.onstart = () => {
            if (meuId === idFalaAtual && faseEstaAtiva()) {
              const mascoteAtual = document.getElementById('mascote-fase');
              if (mascoteAtual) mascoteAtual.classList.add('falando');
            }
          };

          fala.onend = concluir;
          fala.onerror = concluir;

          window.speechSynthesis.speak(fala);
        }, 50);
      } catch (erro) {
        const mascoteAtual = document.getElementById('mascote-fase');
        if (mascoteAtual) mascoteAtual.classList.remove('falando');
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
          <div class="f16-titulo-fase f17-titulo-fase">Números pares e ímpares</div>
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
       ETAPA 2: JOGO 1 - MONSTRO COMILÃO 👾 (COM OS MONSTRINHOS ILLUSTRADOS)
       ======================================================================== */
    function criarSvgMonstroComilao(tipo) {
      if (tipo === 'par') {
        return `
          <svg class="f17-svg-monstro" viewBox="0 0 240 230" aria-hidden="true">
            <!-- Pés -->
            <ellipse cx="82" cy="204" rx="28" ry="15" fill="#26C6DA" stroke="#00695C" stroke-width="5"/>
            <ellipse cx="75" cy="200" rx="11" ry="5" fill="#80DEEA" opacity="0.75"/>
            <ellipse cx="158" cy="204" rx="28" ry="15" fill="#26C6DA" stroke="#00695C" stroke-width="5"/>
            <ellipse cx="151" cy="200" rx="11" ry="5" fill="#80DEEA" opacity="0.75"/>

            <!-- Braços -->
            <g class="f17-monstro-bracos">
              <path d="M46 118 C24 102, 12 114, 24 126 C10 130, 10 144, 26 144 C14 152, 22 164, 46 152 Z"
                    fill="#26C6DA" stroke="#00695C" stroke-width="5" stroke-linejoin="round"/>
              <path d="M194 118 C216 102, 228 114, 216 126 C230 130, 230 144, 214 144 C226 152, 218 164, 194 152 Z"
                    fill="#26C6DA" stroke="#00695C" stroke-width="5" stroke-linejoin="round"/>
            </g>

            <!-- Orelhas caídas -->
            <path d="M74 46 C38 46, 20 72, 28 92 C35 106, 56 96, 68 74 Z"
                  fill="#26C6DA" stroke="#00695C" stroke-width="5" stroke-linejoin="round"/>
            <ellipse cx="44" cy="74" rx="14" ry="7" transform="rotate(-35 44 74)" fill="#FFEE58"/>

            <path d="M166 46 C202 46, 220 72, 212 92 C205 106, 184 96, 172 74 Z"
                  fill="#26C6DA" stroke="#00695C" stroke-width="5" stroke-linejoin="round"/>
            <ellipse cx="196" cy="74" rx="14" ry="7" transform="rotate(35 196 74)" fill="#FFEE58"/>

            <!-- Corpo -->
            <ellipse cx="120" cy="122" rx="78" ry="82" fill="#26C6DA" stroke="#00695C" stroke-width="5.5"/>

            <!-- Manchas amarelas -->
            <ellipse cx="76" cy="72" rx="12" ry="7" transform="rotate(-22 76 72)" fill="#FFEE58"/>
            <ellipse cx="164" cy="72" rx="12" ry="7" transform="rotate(22 164 72)" fill="#FFEE58"/>
            <ellipse cx="62" cy="148" rx="11" ry="15" transform="rotate(-18 62 148)" fill="#FFEE58"/>
            <ellipse cx="178" cy="148" rx="11" ry="15" transform="rotate(18 178 148)" fill="#FFEE58"/>
            <circle cx="78" cy="176" r="8" fill="#FFEE58"/>
            <circle cx="162" cy="176" r="8" fill="#FFEE58"/>
            <path d="M84 192 C88 164, 152 164, 156 192 C136 202, 104 202, 84 192 Z" fill="#FFEE58"/>

            <!-- Boca grande que mastiga -->
            <g class="f17-monstro-boca-grupo">
              <ellipse cx="120" cy="120" rx="64" ry="42" fill="#80DEEA"/>
              <ellipse class="f17-boca-cavidade" cx="120" cy="120" rx="55" ry="34" fill="#072A2E"/>
            </g>

            <!-- Olhos olhando para cima -->
            <g class="f17-monstro-olhos">
              <path d="M86 44 Q97 38 107 44" fill="none" stroke="#102027" stroke-width="4" stroke-linecap="round"/>
              <path d="M133 44 Q143 38 154 44" fill="none" stroke="#102027" stroke-width="4" stroke-linecap="round"/>
              <circle cx="97" cy="61" r="14" fill="#FFFFFF" stroke="#00695C" stroke-width="3.5"/>
              <circle cx="143" cy="61" r="14" fill="#FFFFFF" stroke="#00695C" stroke-width="3.5"/>
              <circle cx="99" cy="54" r="6.5" fill="#102027"/>
              <circle cx="141" cy="54" r="6.5" fill="#102027"/>
              <circle cx="101" cy="51" r="2.2" fill="#FFFFFF"/>
              <circle cx="143" cy="51" r="2.2" fill="#FFFFFF"/>
            </g>
          </svg>
        `;
      }

      return `
        <svg class="f17-svg-monstro" viewBox="0 0 240 230" aria-hidden="true">
          <!-- Antenas azuis -->
          <line x1="90" y1="52" x2="78" y2="26" stroke="#1976D2" stroke-width="11" stroke-linecap="round"/>
          <circle cx="75" cy="22" r="16" fill="#42A5F5" stroke="#1565C0" stroke-width="4.5"/>
          <ellipse cx="70" cy="16" rx="6" ry="3.5" fill="#BBDEFB"/>

          <line x1="150" y1="52" x2="162" y2="26" stroke="#1976D2" stroke-width="11" stroke-linecap="round"/>
          <circle cx="165" cy="22" r="16" fill="#42A5F5" stroke="#1565C0" stroke-width="4.5"/>
          <ellipse cx="160" cy="16" rx="6" ry="3.5" fill="#BBDEFB"/>

          <!-- Pés -->
          <ellipse cx="82" cy="204" rx="28" ry="15" fill="#42A5F5" stroke="#1565C0" stroke-width="5"/>
          <ellipse cx="75" cy="200" rx="11" ry="5" fill="#90CAF9" opacity="0.75"/>
          <ellipse cx="158" cy="204" rx="28" ry="15" fill="#42A5F5" stroke="#1565C0" stroke-width="5"/>
          <ellipse cx="151" cy="200" rx="11" ry="5" fill="#90CAF9" opacity="0.75"/>

          <!-- Braços -->
          <g class="f17-monstro-bracos">
            <path d="M46 118 C24 102, 12 114, 24 126 C10 130, 10 144, 26 144 C14 152, 22 164, 46 152 Z"
                  fill="#FF5252" stroke="#B71C1C" stroke-width="5" stroke-linejoin="round"/>
            <path d="M194 118 C216 102, 228 114, 216 126 C230 130, 230 144, 214 144 C226 152, 218 164, 194 152 Z"
                  fill="#FF5252" stroke="#B71C1C" stroke-width="5" stroke-linejoin="round"/>
          </g>

          <!-- Corpo -->
          <ellipse cx="120" cy="122" rx="78" ry="82" fill="#FF5252" stroke="#B71C1C" stroke-width="5.5"/>

          <!-- Manchas azuis -->
          <ellipse cx="74" cy="74" rx="12" ry="7" transform="rotate(-22 74 74)" fill="#4FC3F7"/>
          <ellipse cx="166" cy="74" rx="12" ry="7" transform="rotate(22 166 74)" fill="#4FC3F7"/>
          <ellipse cx="62" cy="148" rx="11" ry="15" transform="rotate(-18 62 148)" fill="#4FC3F7"/>
          <ellipse cx="178" cy="148" rx="11" ry="15" transform="rotate(18 178 148)" fill="#4FC3F7"/>
          <circle cx="78" cy="176" r="8" fill="#4FC3F7"/>
          <circle cx="162" cy="176" r="8" fill="#4FC3F7"/>
          <path d="M84 192 C88 164, 152 164, 156 192 C136 202, 104 202, 84 192 Z" fill="#4FC3F7"/>

          <!-- Boca grande que mastiga -->
          <g class="f17-monstro-boca-grupo">
            <ellipse cx="120" cy="120" rx="64" ry="42" fill="#FFCDD2"/>
            <ellipse class="f17-boca-cavidade" cx="120" cy="120" rx="55" ry="34" fill="#3B080C"/>
          </g>

          <!-- Olhos olhando para cima -->
          <g class="f17-monstro-olhos">
            <path d="M86 44 Q97 38 107 44" fill="none" stroke="#102027" stroke-width="4" stroke-linecap="round"/>
            <path d="M133 44 Q143 38 154 44" fill="none" stroke="#102027" stroke-width="4" stroke-linecap="round"/>
            <circle cx="97" cy="61" r="14" fill="#FFFFFF" stroke="#B71C1C" stroke-width="3.5"/>
            <circle cx="143" cy="61" r="14" fill="#FFFFFF" stroke="#B71C1C" stroke-width="3.5"/>
            <circle cx="99" cy="54" r="6.5" fill="#102027"/>
            <circle cx="141" cy="54" r="6.5" fill="#102027"/>
            <circle cx="101" cy="51" r="2.2" fill="#FFFFFF"/>
            <circle cx="143" cy="51" r="2.2" fill="#FFFFFF"/>
          </g>
        </svg>
      `;
    }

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
            <div class="f16-enunciado">👾 Monstro Comilão: Leve cada número até a boca do monstro certo!</div>

            <div class="f17-hud-monstro">
              <span class="f17-badge-hud">Número: <strong id="f17-monstro-prog">1 / ${filaNumeros.length}</strong></span>
              <span class="f17-badge-hud pontos">⭐ Pontos: <strong id="f17-monstro-pontos">0</strong></span>
            </div>

            <div class="f17-arena-monstros" id="f17-arena-monstros">
              <div class="f17-numero-caindo" id="f17-numero-caindo" role="button" tabindex="0">24</div>

              <div class="f17-linha-monstros">
                <button type="button" class="f17-monstro-personagem par" id="f17-monstro-par" data-tipo="par">
                  ${criarSvgMonstroComilao('par')}
                  <span class="f17-monstro-etiqueta par">PAR (0, 2, 4, 6, 8)</span>
                </button>

                <button type="button" class="f17-monstro-personagem impar" id="f17-monstro-impar" data-tipo="impar">
                  ${criarSvgMonstroComilao('impar')}
                  <span class="f17-monstro-etiqueta impar">ÍMPAR (1, 3, 5, 7, 9)</span>
                </button>
              </div>
            </div>

            <div class="corrida-barra-status" id="f17-monstro-status">
              Arraste o bloquinho até a boca do monstrinho ou toque nele!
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
        posY = 4;
        numEl.classList.remove('engolido');
        numEl.style.left = '50%';
        numEl.style.top = `${posY}%`;
        numEl.style.transform = 'translateX(-50%)';
      }

      function iniciarProximoNumero() {
        if (!faseEstaAtiva()) return;

        if (indiceAtual >= filaNumeros.length) {
          if (timerQueda) clearInterval(timerQueda);
          bloquearInteracao();
          numEl.style.display = 'none';
          statusEl.innerHTML = `🎉 Barriguinhas cheias! Você fez <strong>${pontos} pontos</strong>!`;
          falar(`Incrível! Os monstrinhos comeram todos os números certos e você fez ${pontos} pontos!`, () => {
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

          posY += 0.75;
          numEl.style.top = `${posY}%`;

          if (posY >= 46) {
            posY = 6;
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

          const bonusVelocidade = Math.max(10, Math.round((50 - posY) * 0.65));
          pontos += bonusVelocidade;
          pontosEl.textContent = pontos;

          // Anima o bloquinho entrando na boca do monstro escolhido
          const rectArena = arenaEl.getBoundingClientRect();
          const rectBoca = monstroAlvo.querySelector('.f17-boca-cavidade').getBoundingClientRect();
          const alvoX = rectBoca.left + rectBoca.width / 2 - rectArena.left;
          const alvoY = rectBoca.top + rectBoca.height / 2 - rectArena.top - numEl.offsetHeight / 2;

          numEl.style.left = `${alvoX}px`;
          numEl.style.top = `${alvoY}px`;
          numEl.classList.add('engolido');

          // Dispara a animação de mastigação da boca e braços do monstrinho
          monstroAlvo.classList.remove('mastigando');
          void monstroAlvo.offsetWidth;
          monstroAlvo.classList.add('mastigando');

          const nomeGrupo = correto === 'par' ? 'Par' : 'Ímpar';
          statusEl.innerHTML = `😋 Nhac-nhac! <strong>${numero}</strong> termina em <strong>${ultimoDigito}</strong> (${nomeGrupo}) (+${bonusVelocidade} pts)!`;

          indiceAtual++;
          setTimeout(() => {
            monstroAlvo.classList.remove('mastigando');
            iniciarProximoNumero();
          }, 680);
        } else {
          tocarSom('erro');
          monstroAlvo.classList.remove('recusando');
          void monstroAlvo.offsetWidth;
          monstroAlvo.classList.add('recusando');
          setTimeout(() => monstroAlvo.classList.remove('recusando'), 500);
          resetarPosicaoNumero();

          const dica = ehPar(numero)
            ? `O número ${numero} termina em ${ultimoDigito}, então ele vai para a boca do monstrinho azul Par!`
            : `O número ${numero} termina em ${ultimoDigito}, então ele vai para a boca do monstrinho vermelho Ímpar!`;

          statusEl.innerHTML = `🤢 Blegh! Olhe a unidade de <strong>${numero}</strong> (<strong>${ultimoDigito}</strong>)!`;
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

        numEl.style.left = `${Math.max(42, Math.min(rectArena.width - 42, novoLeft))}px`;
        numEl.style.top = `${Math.max(6, Math.min(rectArena.height - 52, novoTop))}px`;

        // Destaca a boca quando o bloquinho passa perto dela
        const rectNum = numEl.getBoundingClientRect();
        const cx = rectNum.left + rectNum.width / 2;
        const cy = rectNum.top + rectNum.height / 2;

        const bocaPar = monstroParEl.querySelector('.f17-boca-cavidade').getBoundingClientRect();
        const bocaImpar = monstroImparEl.querySelector('.f17-boca-cavidade').getBoundingClientRect();

        const pertoPar =
          cx >= bocaPar.left - 24 && cx <= bocaPar.right + 24 &&
          cy >= bocaPar.top - 24 && cy <= bocaPar.bottom + 24;

        const pertoImpar =
          cx >= bocaImpar.left - 24 && cx <= bocaImpar.right + 24 &&
          cy >= bocaImpar.top - 24 && cy <= bocaImpar.bottom + 24;

        monstroParEl.classList.toggle('boca-pronta', pertoPar);
        monstroImparEl.classList.toggle('boca-pronta', pertoImpar);
      }

      function finalizarArrasto() {
        if (!arrastando) return;
        arrastando = false;
        numEl.classList.remove('arrastando');
        monstroParEl.classList.remove('boca-pronta');
        monstroImparEl.classList.remove('boca-pronta');

        const rectNum = numEl.getBoundingClientRect();
        const centroX = rectNum.left + rectNum.width / 2;
        const centroY = rectNum.top + rectNum.height / 2;

        const rectPar = monstroParEl.getBoundingClientRect();
        const rectImpar = monstroImparEl.getBoundingClientRect();

        const tocouPar =
          centroX >= rectPar.left && centroX <= rectPar.right &&
          centroY >= rectPar.top && centroY <= rectPar.bottom;

        const tocouImpar =
          centroX >= rectImpar.left && centroX <= rectImpar.right &&
          centroY >= rectImpar.top && centroY <= rectImpar.bottom;

        if (tocouPar) {
          avaliarEscolhaMonstro('par');
        } else if (tocouImpar) {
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
      falar('Monstro Comilão! Arraste cada bloquinho até a boca do monstrinho Par ou Ímpar, ou toque no monstrinho certo!');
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

      let filaNumeros = embaralhar(config.numeros);
      let indice = 0;
      let passosPar = 0;
      let passosImpar = 0;
      const passosParaVencer = 4; // Quantidade de acertos para um robô cruzar a linha de chegada

      area.innerHTML = `
        <div class="fase-container f16-wrapper f17-wrapper">
          <div class="f16-cartao f17-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🤖 Corrida dos Robôs (${config.nivelTitulo})</div>

            <div class="f17-visor-robo-box">
              <span class="f17-visor-rotulo">Qual robô deve avançar com este número?</span>
              <div class="f17-visor-numero" id="f17-robo-numero">${filaNumeros[0]}</div>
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
              Toque rapidamente no robô certo até um deles cruzar a linha de chegada!
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const visorNumeroEl = document.getElementById('f17-robo-numero');
      const corredorParEl = document.getElementById('f17-corredor-par');
      const corredorImparEl = document.getElementById('f17-corredor-impar');
      const statusEl = document.getElementById('f17-robo-status');

      function obterProximoNumero() {
        indice++;
        // Se os números iniciais acabarem (por causa de recuos), gera mais uma rodada embaralhada
        if (indice >= filaNumeros.length) {
          const extras = embaralhar(config.numeros).map((n) => {
            const variacao = Math.floor(Math.random() * 9) * 10;
            return Math.min(999, n + variacao);
          });
          filaNumeros = filaNumeros.concat(extras);
        }
        return filaNumeros[indice];
      }

      function atualizarPosicaoRobos() {
        const pctPar = Math.max(4, Math.min(92, 4 + (passosPar / passosParaVencer) * 88));
        const pctImpar = Math.max(4, Math.min(92, 4 + (passosImpar / passosParaVencer) * 88));

        corredorParEl.style.left = `${pctPar}%`;
        corredorImparEl.style.left = `${pctImpar}%`;

        return { pctPar, pctImpar };
      }

      function escolherRobo(tipo) {
        if (bloqueado) return;

        const numeroAtual = filaNumeros[indice];
        const correto = ehPar(numeroAtual) ? 'par' : 'impar';
        const ultimoDigito = String(numeroAtual).slice(-1);

        if (tipo === correto) {
          tocarSom('turbo');
          if (tipo === 'par') {
            passosPar++;
            corredorParEl.classList.remove('recuando');
            corredorParEl.classList.add('turbinado');
            setTimeout(() => corredorParEl.classList.remove('turbinado'), 350);
          } else {
            passosImpar++;
            corredorImparEl.classList.remove('recuando');
            corredorImparEl.classList.add('turbinado');
            setTimeout(() => corredorImparEl.classList.remove('turbinado'), 350);
          }

          const { pctPar, pctImpar } = atualizarPosicaoRobos();
          const venceuPar = pctPar >= 92;
          const venceuImpar = pctImpar >= 92;

          if (venceuPar || venceuImpar) {
            bloquearInteracao();
            tocarSom('acerto');

            const nomeVencedor = venceuPar ? 'Robô Par' : 'Robô Ímpar';
            const emojiVencedor = venceuPar ? '🔵' : '🔴';

            visorNumeroEl.innerHTML = '🏆';
            statusEl.innerHTML = `🏁 <strong>O ${nomeVencedor} ${emojiVencedor} ganhou a corrida!</strong>`;

            const falaComVencedor = `O ${nomeVencedor} ganhou! ${config.falaVitoria}`;
            falar(falaComVencedor, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                etapaAtual++;
                renderizarEtapa();
              }, 850);
            });
          } else {
            const proximo = obterProximoNumero();
            visorNumeroEl.textContent = proximo;
            statusEl.innerHTML = `⚡ Turbo! <strong>${numeroAtual}</strong> termina em <strong>${ultimoDigito}</strong> (${correto === 'par' ? 'Par' : 'Ímpar'}). Próximo!`;
          }
        } else {
          tocarSom('erro');

          const roboErradoEl = tipo === 'par' ? corredorParEl : corredorImparEl;
          if (tipo === 'par') {
            passosPar = Math.max(0, passosPar - 0.6);
          } else {
            passosImpar = Math.max(0, passosImpar - 0.6);
          }

          roboErradoEl.classList.remove('recuando');
          void roboErradoEl.offsetWidth;
          roboErradoEl.classList.add('recuando');
          setTimeout(() => roboErradoEl.classList.remove('recuando'), 420);

          atualizarPosicaoRobos();

          visorNumeroEl.innerHTML = formatarNumeroDestaqueUnidade(numeroAtual);
          statusEl.innerHTML = `⏪ Ops, o robô deu ré! Olhe a unidade de <strong>${numeroAtual}</strong> (<strong>${ultimoDigito}</strong>) e toque no Robô <strong>${correto === 'par' ? 'Par' : 'Ímpar'}</strong>!`;
          falar(`Ops, o robô voltou um pouquinho! ${numeroAtual} termina em ${ultimoDigito}, então toque no Robô ${correto === 'par' ? 'Par' : 'Ímpar'}!`);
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