window.Fases = window.Fases || {};

window.Fases[18] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase18Token = sessaoToken;

    let etapaAtual = 0;
    const totalEtapas = 6;
    let bloqueado = false;
    let ultimaFala = '';
    let audioCtx = null;
    let idFalaAtual = 0;
    let limpezaEtapaAtual = null;

    const faseEstaAtiva = () => area && area.dataset.fase18Token === sessaoToken;

    function aplicarFundoFase18() {
      document.body.classList.add('fundo-2ano', 'f18-fundo-2ano');
    }

    function removerFundoFase18() {
      document.body.classList.remove('f18-fundo-2ano');
    }

    aplicarFundoFase18();

    const timersAtivos = [];
    function agendar(fn, ms) {
      const id = setTimeout(() => {
        if (faseEstaAtiva()) fn();
      }, ms);
      timersAtivos.push(id);
      return id;
    }

    function limparTimers() {
      while (timersAtivos.length > 0) {
        clearTimeout(timersAtivos.pop());
      }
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

    function encerrarTudoAoSair() {
      if (area) delete area.dataset.fase18Token;
      limparTimers();
      pararFala();
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
      removerFundoFase18();
      document.removeEventListener('click', aoClicarSairMapa, true);
      document.removeEventListener('visibilitychange', aoOcultarPagina);
    }

    function aoClicarSairMapa(e) {
      const alvo = e.target && e.target.closest
        ? e.target.closest('#btn-mapa, .btn-mapa, [data-acao="mapa"], #btn-voltar-mapa')
        : null;
      if (alvo) {
        encerrarTudoAoSair();
      }
    }

    function aoOcultarPagina() {
      if (document.hidden) {
        limparTimers();
        pararFala();
      }
    }

    document.addEventListener('click', aoClicarSairMapa, true);
    document.addEventListener('visibilitychange', aoOcultarPagina);

    const observadorSaida = new MutationObserver(() => {
      if (!faseEstaAtiva() || !area.querySelector('.f18-wrapper')) {
        encerrarTudoAoSair();
        observadorSaida.disconnect();
      }
    });

    observadorSaida.observe(area, { childList: true });

    /* ========================================================================
       ÁUDIO SINTETIZADO E VOZ (USA .falando GLOBAL DO base.css)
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
          osc.frequency.linearRampToValueAtTime(160, agora + 0.25);
          gain.gain.setValueAtTime(0.12, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.28);
          osc.start(agora);
          osc.stop(agora + 0.28);
        } else if (tipo === 'alavanca') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(300, agora);
          osc.frequency.exponentialRampToValueAtTime(760, agora + 0.22);
          gain.gain.setValueAtTime(0.12, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.24);
          osc.start(agora);
          osc.stop(agora + 0.24);
        } else if (tipo === 'bloco') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, agora);
          osc.frequency.exponentialRampToValueAtTime(580, agora + 0.08);
          gain.gain.setValueAtTime(0.08, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.09);
          osc.start(agora);
          osc.stop(agora + 0.09);
        } else if (tipo === 'cofre') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(440, agora);
          osc.frequency.setValueAtTime(587.33, agora + 0.1);
          osc.frequency.setValueAtTime(880, agora + 0.2);
          gain.gain.setValueAtTime(0.18, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.45);
          osc.start(agora);
          osc.stop(agora + 0.45);
        }
      } catch (_) {}
    }

    function ajustarConcordanciaFala(texto) {
      return String(texto)
        .replace(/\b1\s+(centena|dezena|unidade|barra|placa|caixa)\b/gi, 'uma $1')
        .replace(/\b2\s+(centenas|dezenas|unidades|barras|placas|caixas)\b/gi, 'duas $1');
    }

    function falar(texto, aoTerminar, textoCompletoOuvirDeNovo = null) {
      if (!faseEstaAtiva()) return;
      ultimaFala = textoCompletoOuvirDeNovo || texto;
      if (typeof Jogo !== 'undefined') Jogo.instrucaoAtual = ultimaFala;

      const meuId = ++idFalaAtual;
      const mascoteFase = document.getElementById('mascote-fase');
      const textoFalado = ajustarConcordanciaFala(texto);

      if (!('speechSynthesis' in window)) {
        if (mascoteFase) mascoteFase.classList.add('falando');
        if (typeof aoTerminar === 'function') {
          setTimeout(() => {
            if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
            if (mascoteFase) mascoteFase.classList.remove('falando');
            aoTerminar();
          }, 1800);
        }
        return;
      }

      try {
        // Só cancela se realmente houver algo falando ou na fila
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        if (mascoteFase) mascoteFase.classList.remove('falando');

        let finalizado = false;
        let timerSeguranca = null;
        let iniciouFala = false;
        const inicioChamada = Date.now();

        // Garante um tempo mínimo proporcional ao texto caso o Android dispare onend antes da hora
        const duracaoMinimaMs = Math.min(12000, Math.max(1100, textoFalado.length * 60));

        const concluir = (ignorarTempoMinimo = false) => {
          if (finalizado || meuId !== idFalaAtual) return;
          finalizado = true;
          if (timerSeguranca) clearTimeout(timerSeguranca);

          const mascoteAtual = document.getElementById('mascote-fase');
          if (mascoteAtual) mascoteAtual.classList.remove('falando');

          if (typeof aoTerminar === 'function' && faseEstaAtiva()) {
            const decorrido = Date.now() - inicioChamada;
            // Dá pelo menos 420ms de respiro após o áudio terminar para não cortar as sílabas finais
            const atraso = ignorarTempoMinimo
              ? 420
              : Math.max(420, duracaoMinimaMs - decorrido + 420);

            setTimeout(() => {
              if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
              aoTerminar();
            }, atraso);
          }
        };

        const tempoSeguranca = Math.min(28000, Math.max(4500, textoFalado.length * 145));
        timerSeguranca = setTimeout(() => concluir(true), tempoSeguranca);

        setTimeout(() => {
          if (meuId !== idFalaAtual || !faseEstaAtiva()) return;

          const fala = new SpeechSynthesisUtterance(textoFalado);
          fala.lang = 'pt-BR';
          fala.rate = 0.96;
          fala.pitch = 1.08;
          window._utteranceAtiva = fala;

          fala.onstart = () => {
            iniciouFala = true;
            if (meuId === idFalaAtual && faseEstaAtiva()) {
              const mascoteAtual = document.getElementById('mascote-fase');
              if (mascoteAtual) mascoteAtual.classList.add('falando');
            }
          };

          fala.onend = () => {
            concluir(false);
          };

          fala.onerror = (evento) => {
            // Ignora erro de interrupção gerado pelo próprio cancel() anterior
            if (evento && (evento.error === 'interrupted' || evento.error === 'canceled')) {
              return;
            }
            concluir(!iniciouFala);
          };

          window.speechSynthesis.speak(fala);
        }, 90);
      } catch (_) {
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

    function prepararNovaEtapa() {
      limparTimers();
      pararFala();
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
      desbloquearInteracao();
    }

    function gerarOpcoesDigito(correto) {
      const conjunto = new Set([correto]);
      while (conjunto.size < 3) {
        const candidato = Math.max(0, Math.min(9, correto + (Math.floor(Math.random() * 5) - 2)));
        conjunto.add(candidato);
      }
      return Array.from(conjunto).sort(() => Math.random() - 0.5);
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
        <div class="f18-titulo-fase">Adição e Subtração com Reagrupamento</div>
      `;
    }

    function vincularBotaoOuvir(acaoPersonalizada = null) {
      const btn = document.getElementById('btn-ouvir-novamente');
      if (btn) {
        btn.onclick = () => {
          if (typeof acaoPersonalizada === 'function') {
            acaoPersonalizada();
          } else if (ultimaFala) {
            falar(ultimaFala);
          }
        };
      }
    }

    /* ========================================================================
       HELPERS VISUAIS SVG (BARRA DOURADA COM 10 GOMOS, ESTEIRA + ALAVANCA, BAÚ)
       ======================================================================== */
    function criarBarraDezHtml(classeExtra = '') {
      const gomos = Array.from({ length: 10 })
        .map(() => '<span class="f18-gomo-barra"></span>')
        .join('');
      return `<div class="f18-barra-dez-gomos ${classeExtra}" aria-label="Barra de 10 unidades">${gomos}</div>`;
    }

    function criarEsteiraSvgHtml() {
      const roletes = [45, 115, 185, 255, 325, 395, 465, 535, 605, 675]
        .map(
          (cx) => `
          <circle cx="${cx}" cy="46" r="13" fill="#CFD8DC" stroke="#26A69A" stroke-width="3"/>
          <circle cx="${cx}" cy="46" r="5" fill="#78909C"/>
        `
        )
        .join('');

      return `
        <div class="f18-esteira-visual-wrap">
          <div class="f18-caixas-na-esteira" id="f18-caixas-na-esteira"></div>
          <svg class="f18-svg-esteira" viewBox="0 0 720 82" aria-hidden="true">
            <rect x="40" y="64" width="54" height="14" rx="7" fill="#4DB6AC" stroke="#00695C" stroke-width="3"/>
            <rect x="626" y="64" width="54" height="14" rx="7" fill="#4DB6AC" stroke="#00695C" stroke-width="3"/>
            <path d="M24 28 L696 28 L712 44 L8 44 Z" fill="#64B5F6" stroke="#1565C0" stroke-width="3"/>
            <rect x="8" y="28" width="704" height="36" rx="18" fill="#80CBC4" stroke="#00695C" stroke-width="4"/>
            <rect x="18" y="34" width="684" height="24" rx="12" fill="#4DB6AC"/>
            ${roletes}
          </svg>
        </div>
      `;
    }

    function criarAlavancaSvgHtml() {
      return `
        <button type="button" class="f18-btn-alavanca-svg" id="f18-btn-alavanca" aria-label="Puxar alavanca de troca">
          <svg viewBox="0 0 220 140" class="f18-svg-alavanca">
            <g class="f18-alavanca-haste" id="f18-alavanca-haste">
              <line x1="110" y1="95" x2="156" y2="34" stroke="#B0BEC5" stroke-width="14" stroke-linecap="round"/>
              <line x1="110" y1="95" x2="156" y2="34" stroke="#455A64" stroke-width="4" stroke-linecap="round"/>
              <circle cx="158" cy="30" r="22" fill="#EF5350" stroke="#B71C1C" stroke-width="4"/>
              <ellipse cx="151" cy="22" rx="7" ry="4" transform="rotate(-25 151 22)" fill="#FFCDD2" opacity="0.85"/>
            </g>
            <path d="M54 106 C54 64, 166 64, 166 106 Z" fill="#EF6C00" stroke="#BF360C" stroke-width="4"/>
            <circle cx="110" cy="95" r="11" fill="#CFD8DC" stroke="#455A64" stroke-width="3.5"/>
            <rect x="34" y="104" width="152" height="22" rx="11" fill="#FFA726" stroke="#E65100" stroke-width="4"/>
          </svg>
          <span class="f18-alavanca-rotulo" id="f18-alavanca-rotulo">
            🕹️ Trocar 10 unidades por 1 dezena
          </span>
        </button>
      `;
    }

    function criarBauTesouroSvgHtml() {
      return `
        <div class="f18-bau-palco" id="f18-bau-palco">
          <svg viewBox="0 0 240 200" class="f18-svg-bau">
            <ellipse class="f18-bau-brilho" cx="120" cy="108" rx="76" ry="30" fill="#FFF59D" opacity="0"/>
            <rect x="34" y="96" width="172" height="84" rx="14" fill="#26A69A" stroke="#004D40" stroke-width="5"/>
            <rect x="34" y="96" width="22" height="84" rx="6" fill="#FFCA28" stroke="#E65100" stroke-width="4"/>
            <rect x="184" y="96" width="22" height="84" rx="6" fill="#FFCA28" stroke="#E65100" stroke-width="4"/>
            <g class="f18-bau-tampa">
              <path d="M30 98 C30 46, 210 46, 210 98 Z" fill="#5C6BC0" stroke="#1A237E" stroke-width="5"/>
              <path d="M34 96 L206 96" stroke="#FFCA28" stroke-width="10"/>
              <rect x="34" y="64" width="20" height="34" rx="5" fill="#FFCA28" stroke="#E65100" stroke-width="4"/>
              <rect x="186" y="64" width="20" height="34" rx="5" fill="#FFCA28" stroke="#E65100" stroke-width="4"/>
            </g>
            <g class="f18-bau-cadeado">
              <rect x="102" y="82" width="36" height="44" rx="10" fill="#FFD54F" stroke="#E65100" stroke-width="4"/>
              <circle cx="120" cy="100" r="5.5" fill="#263238"/>
              <path d="M117 103 L123 103 L125 115 L115 115 Z" fill="#263238"/>
            </g>
          </svg>
        </div>
      `;
    }

    const FALA_POS_EXPLICACAO =
      'Se quiser ver a animação novamente, toque no botão azul, se quiser ouvir a explicação novamente, toque no botão laranja, se entendeu tudo, toque no botão verde.';

    /* ========================================================================
       ETAPA 1: EXPLICAÇÃO ANIMADA DO "VAI UM" (SINCRONIZADA COM A FALA)
       ======================================================================== */
    function renderizarExplicacaoVaiUm() {
      prepararNovaEtapa();

      area.innerHTML = `
        <div class="fase-container f16-wrapper f18-wrapper">
          <div class="f16-cartao f18-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">⬆️ O Segredo do "Vai Um" na Adição</div>

            <div class="f18-palco-conta-unica">
              <div class="f18-conta-armada-destaque">
                <div class="f18-linha-cabecalho">
                  <span></span>
                  <span class="f18-tag-col d">D</span>
                  <span class="f18-tag-col u">U</span>
                </div>
                <div class="f18-linha-reserva">
                  <span></span>
                  <span class="f18-bolha-vai-um" id="f18-demo-vai-um">+1</span>
                  <span></span>
                </div>
                <div class="f18-linha-parcela">
                  <span></span>
                  <span id="f18-vu-d1">2</span>
                  <span class="destaque-u" id="f18-vu-u1">7</span>
                </div>
                <div class="f18-linha-parcela">
                  <span class="sinal">+</span>
                  <span id="f18-vu-d2">1</span>
                  <span class="destaque-u" id="f18-vu-u2">5</span>
                </div>
                <div class="f18-traco-conta"></div>
                <div class="f18-linha-resultado">
                  <span></span>
                  <span id="f18-demo-res-d">?</span>
                  <span class="f18-celula-res-u" id="f18-demo-res-u">?</span>
                </div>
              </div>

              <div class="f18-explicacao-coluna-direita">
                <div class="f18-legenda-conta-unica" id="f18-demo-vaium-legenda">
                  Na adição: <strong>27 + 15</strong>. Começamos pelas Unidades!
                </div>

                <div class="f16-acoes-explicacao f18-acoes-explicacao-grid">
                  <button type="button" class="f18-btn-animar-demo" id="f18-btn-ver-vai-um">
                    ✨ Ver animação novamente
                  </button>
                  <button type="button" class="f16-btn-duvida" id="f18-btn-ouvir-vaium">
                    🤔 Ouvir explicação novamente
                  </button>
                  <button type="button" class="f16-btn-entendi" id="f18-btn-ir-fabrica">
                    Entendi tudo! ▶
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const bolhaVaiUm = document.getElementById('f18-demo-vai-um');
      const resU = document.getElementById('f18-demo-res-u');
      const resD = document.getElementById('f18-demo-res-d');
      const u1 = document.getElementById('f18-vu-u1');
      const u2 = document.getElementById('f18-vu-u2');
      const d1 = document.getElementById('f18-vu-d1');
      const d2 = document.getElementById('f18-vu-d2');
      const legenda = document.getElementById('f18-demo-vaium-legenda');

      const textoCompleto =
        'Na adição: 27 mais 15. Começamos pelas Unidades: 7 mais 5 é igual a 12! Como não podemos colocar 12 no resultado da Unidade, o 1 sobe lá para o topo das Dezenas: é o vai um! E fica apenas o 2 na Unidade. Depois somamos 1 mais 2 mais 1, dando 42! ' +
        FALA_POS_EXPLICACAO;

      function executarExplicacaoVaiUmSincronizada() {
        limparTimers();
        bolhaVaiUm.classList.remove('ativo');
        u1.classList.remove('f18-pulso-numero');
        u2.classList.remove('f18-pulso-numero');
        d1.classList.remove('f18-pulso-numero');
        d2.classList.remove('f18-pulso-numero');
        resU.textContent = '?';
        resD.textContent = '?';
        legenda.innerHTML = 'Na adição: <strong>27 + 15</strong>. Começamos pelas Unidades!';

        agendar(() => {
          u1.classList.add('f18-pulso-numero');
        }, 2400);

        agendar(() => {
          u2.classList.add('f18-pulso-numero');
        }, 3100);

        agendar(() => {
          tocarSom('bloco');
          resU.innerHTML = '<span class="f18-um-laranja-fixo">1</span>2';
          legenda.innerHTML = '7 + 5 = <strong><span class="f18-um-laranja-fixo">1</span>2</strong>';
        }, 4100);

        falar(
          'Na adição: 27 mais 15. Começamos pelas Unidades: 7 mais 5 é igual a 12!',
          () => {
            if (!faseEstaAtiva()) return;

            u1.classList.remove('f18-pulso-numero');
            u2.classList.remove('f18-pulso-numero');
            tocarSom('alavanca');
            resU.innerHTML = '<span class="f18-um-subindo">1</span>2';
            bolhaVaiUm.classList.add('ativo');
            legenda.innerHTML = 'O <strong>1</strong> sobe para o topo das Dezenas: é o <strong>vai um</strong>!';

            agendar(() => {
              resU.textContent = '2';
            }, 750);

            falar(
              'Como não podemos colocar 12 no resultado da Unidade, o 1 sobe lá para o topo das Dezenas: é o vai um!',
              () => {
                if (!faseEstaAtiva()) return;

                resU.textContent = '2';
                d1.classList.add('f18-pulso-numero');
                d2.classList.add('f18-pulso-numero');
                legenda.innerHTML = 'Fica o <strong>2</strong> na Unidade e somamos <strong>1 + 2 + 1 = 4</strong>!';

                agendar(() => {
                  tocarSom('acerto');
                  d1.classList.remove('f18-pulso-numero');
                  d2.classList.remove('f18-pulso-numero');
                  resD.textContent = '4';
                  legenda.innerHTML = 'Resultado: <strong>42</strong>!';
                }, 2200);

                falar(
                  'E fica apenas o 2 na Unidade. Depois somamos 1 mais 2 mais 1, dando 42!',
                  () => {
                    if (!faseEstaAtiva()) return;
                    falar(FALA_POS_EXPLICACAO, null, textoCompleto);
                  },
                  textoCompleto
                );
              },
              textoCompleto
            );
          },
          textoCompleto
        );
      }

      vincularBotaoOuvir(executarExplicacaoVaiUmSincronizada);
      document.getElementById('f18-btn-ver-vai-um').onclick = executarExplicacaoVaiUmSincronizada;
      document.getElementById('f18-btn-ouvir-vaium').onclick = executarExplicacaoVaiUmSincronizada;

      document.getElementById('f18-btn-ir-fabrica').onclick = () => {
        if (bloqueado) return;
        bloquearInteracao();
        pararFala();
        etapaAtual++;
        renderizarEtapa();
      };

      executarExplicacaoVaiUmSincronizada();
    }

    /* ========================================================================
       ETAPA 2: JOGO 1 - FÁBRICA DE TROCAS ⚙️ (ESTEIRA + ALAVANCA + PASSO A PASSO)
       ======================================================================== */
    function renderizarFabricaTrocas() {
      prepararNovaEtapa();

      const desafios = [
        {
          modo: 'simples',
          titulo: 'Nível 1: 6 + 8',
          a: 6,
          b: 8,
          somaU: 14,
          sobraU: 4,
          dezenaFinal: 1,
          opcoesFinal: [14, 4, 24]
        },
        {
          modo: 'avancada',
          titulo: 'Nível 2: 68 + 27',
          a: 68,
          b: 27,
          somaU: 15,
          sobraU: 5,
          dezenaFinal: 9,
          opcoesFinal: [95, 85, 915]
        }
      ];

      let idxDesafio = 0;
      let alavancaPuxada = false;
      let animacaoEntradaConcluida = false;

      function montarTelaFabrica() {
        if (!faseEstaAtiva()) return;
        limparTimers();

        const d = desafios[idxDesafio];
        alavancaPuxada = false;
        animacaoEntradaConcluida = false;
        desbloquearInteracao();

        const aDezena = Math.floor(d.a / 10);
        const aUnidade = d.a % 10;
        const bDezena = Math.floor(d.b / 10);
        const bUnidade = d.b % 10;
        const resultadoCorreto = d.a + d.b;

        area.innerHTML = `
          <div class="fase-container f16-wrapper f18-wrapper">
            <div class="f16-cartao f18-cartao">
              ${renderizarTopoInterno()}
              <div class="f16-enunciado">⚙️ Fábrica de Trocas (${d.titulo})</div>

              <div class="f18-fabrica-layout">
                <div class="f18-esteira-coluna">
                  <div class="f18-visor-soma-u" id="f18-visor-soma-u">
                    Entrando na esteira: <strong>${aUnidade} + ${bUnidade}</strong>...
                  </div>

                  ${criarEsteiraSvgHtml()}
                  ${criarAlavancaSvgHtml()}

                  <div class="f18-cofre-passo-box oculto" id="f18-fab-passo-box">
                    <div class="f18-senha-titulo" id="f18-fab-pergunta-passo"></div>
                    <div class="f18-botoes-res" id="f18-fab-botoes-passo"></div>
                  </div>
                </div>

                <div class="f18-conta-armada-jogo">
                  <div class="f18-linha-cabecalho">
                    <span></span>
                    <span class="f18-tag-col d">D</span>
                    <span class="f18-tag-col u">U</span>
                  </div>

                  <div class="f18-linha-reserva">
                    <span></span>
                    <span class="f18-slot-vai-um" id="f18-slot-vai-um">?</span>
                    <span></span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span></span>
                    <span>${d.modo === 'avancada' ? aDezena : ''}</span>
                    <span>${aUnidade}</span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span class="sinal">+</span>
                    <span>${d.modo === 'avancada' ? bDezena : ''}</span>
                    <span>${bUnidade}</span>
                  </div>

                  <div class="f18-traco-conta"></div>

                  <div class="f18-linha-resultado">
                    <span></span>
                    <span id="f18-fab-res-d">?</span>
                    <span id="f18-fab-res-u">?</span>
                  </div>
                </div>
              </div>

              <div class="corrida-barra-status" id="f18-fabrica-status">
                Observe as unidades entrando na esteira...
              </div>
            </div>
          </div>
        `;

        vincularBotaoOuvir();

        const caixasContainer = document.getElementById('f18-caixas-na-esteira');
        const visorSomaU = document.getElementById('f18-visor-soma-u');
        const btnAlavanca = document.getElementById('f18-btn-alavanca');
        const hasteAlavanca = document.getElementById('f18-alavanca-haste');
        const rotuloAlavanca = document.getElementById('f18-alavanca-rotulo');
        const slotVaiUm = document.getElementById('f18-slot-vai-um');
        const resU = document.getElementById('f18-fab-res-u');
        const resD = document.getElementById('f18-fab-res-d');
        const passoBox = document.getElementById('f18-fab-passo-box');
        const perguntaPassoEl = document.getElementById('f18-fab-pergunta-passo');
        const botoesPassoEl = document.getElementById('f18-fab-botoes-passo');
        const statusEl = document.getElementById('f18-fabrica-status');

        btnAlavanca.disabled = true;

        for (let i = 0; i < d.somaU; i++) {
          const atraso = i < aUnidade ? i * 110 : aUnidade * 110 + 350 + (i - aUnidade) * 110;
          agendar(() => {
            tocarSom('bloco');
            const caixa = document.createElement('span');
            caixa.className = 'f18-caixa-esteira verde caindo';
            if (i === 9) caixa.style.marginRight = '8px';
            caixasContainer.appendChild(caixa);
          }, atraso);
        }

        const tempoTotalQueda = aUnidade * 110 + 350 + bUnidade * 110 + 250;

        agendar(() => {
          const todasCaixas = caixasContainer.querySelectorAll('.f18-caixa-esteira');
          todasCaixas.forEach((cx, idx) => {
            if (idx < 10) {
              cx.classList.remove('verde');
              cx.classList.add('azul');
            }
          });

          animacaoEntradaConcluida = true;
          btnAlavanca.disabled = false;
          btnAlavanca.classList.add('pronta');

          visorSomaU.innerHTML = `Total: <strong>${aUnidade} + ${bUnidade} = ${d.somaU}</strong> (10 azuis + ${d.sobraU} verdes)`;
          statusEl.innerHTML = `Esses <strong>${d.sobraU} bloquinhos verdes</strong> vão ficar no resultado da unidade! Toque na alavanca para trocar 10 unidades por 1 dezena!`;

          const falaAlavanca =
            d.modo === 'simples'
              ? `Fábrica de Trocas! Temos 6 mais 8, dando 14. Esses 4 bloquinhos verdes vão ficar no resultado da unidade. Toque na alavanca para trocar 10 unidades por uma dezena!`
              : `Agora 68 mais 27! Nas unidades temos 8 mais 7, dando 15. Esses 5 bloquinhos verdes vão ficar no resultado da unidade. Toque na alavanca para trocar 10 unidades por uma dezena!`;

          falar(falaAlavanca);
        }, tempoTotalQueda);

        function abrirPassoDezenasFabrica() {
          passoBox.classList.remove('oculto');
          const opcoes = gerarOpcoesDigito(d.dezenaFinal);

          if (d.modo === 'simples') {
            perguntaPassoEl.innerHTML = `Na coluna das <strong>Dezenas</strong>: quanto fica com o <strong>1</strong> trocado?`;
          } else {
            perguntaPassoEl.innerHTML = `Na coluna das <strong>Dezenas</strong>: quanto é <strong>1 + 6 + 2</strong>?`;
          }

          botoesPassoEl.innerHTML = opcoes
            .map((v) => `<button type="button" class="f18-btn-opcao" data-val="${v}">${v}</button>`)
            .join('');

          botoesPassoEl.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
            btn.onclick = () => {
              if (bloqueado) return;
              const val = Number(btn.dataset.val);

              if (val === d.dezenaFinal) {
                tocarSom('acerto');
                resD.textContent = d.dezenaFinal;
                resD.classList.add('preenchido');
                abrirPassoFinalFabrica();

                const falaConfirmar =
                  d.modo === 'simples'
                    ? 'Isso! Qual é o resultado final da conta?'
                    : 'Muito bem! Nas Dezenas deu 9. Qual é o resultado final da conta?';

                falar(falaConfirmar);
              } else {
                tocarSom('erro');
                btn.classList.add('errado');
                agendar(() => btn.classList.remove('errado'), 450);
                const dicaErro =
                  d.modo === 'simples'
                    ? 'Olhe o 1 laranja lá no topo das Dezenas!'
                    : 'Some na coluna das Dezenas: 1 mais 6 mais 2!';
                falar(dicaErro);
              }
            };
          });
        }

        function abrirPassoFinalFabrica() {
          perguntaPassoEl.innerHTML = `Qual é o resultado final de <strong>${d.a} + ${d.b}</strong>?`;
          botoesPassoEl.innerHTML = d.opcoesFinal
            .map((v) => `<button type="button" class="f18-btn-opcao" data-val="${v}">${v}</button>`)
            .join('');

          botoesPassoEl.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
            btn.onclick = () => {
              if (bloqueado) return;
              const val = Number(btn.dataset.val);

              if (val === resultadoCorreto) {
                bloquearInteracao();
                tocarSom('acerto');
                btn.classList.add('correto');

                const msgFinal =
                  d.modo === 'simples'
                    ? 'Com o 1 trocado, ficou 14!'
                    : 'Com o 1 trocado nas Dezenas, ficou 95!';

                statusEl.innerHTML = `🎉 ${msgFinal}`;

                falar(msgFinal, () => {
                  agendar(() => {
                    idxDesafio++;
                    if (idxDesafio < desafios.length) {
                      montarTelaFabrica();
                    } else {
                      etapaAtual++;
                      renderizarEtapa();
                    }
                  }, 750);
                });
              } else {
                tocarSom('erro');
                btn.classList.add('errado');
                agendar(() => btn.classList.remove('errado'), 450);
                falar(`Olhe o número formado embaixo do traço da conta: ${resultadoCorreto}!`);
              }
            };
          });
        }

        btnAlavanca.onclick = () => {
          if (bloqueado || !animacaoEntradaConcluida || alavancaPuxada) return;
          alavancaPuxada = true;
          tocarSom('alavanca');

          hasteAlavanca.classList.add('puxada');
          btnAlavanca.classList.remove('pronta');
          btnAlavanca.classList.add('puxada');
          btnAlavanca.disabled = true;
          btnAlavanca.classList.add('oculto');
          rotuloAlavanca.textContent = `✅ Trocado! 1 Dezena + ${d.sobraU} Unidades`;

          caixasContainer.innerHTML = `
            <span class="f18-barra-azul-esteira">🟦 1 Dezena</span>
            ${Array.from({ length: d.sobraU })
              .map(() => '<span class="f18-caixa-esteira verde"></span>')
              .join('')}
          `;

          slotVaiUm.classList.add('laranja-branco');
          slotVaiUm.textContent = '1';
          resU.textContent = d.sobraU;
          resU.classList.add('preenchido');

          statusEl.innerHTML = `Os <strong>${d.sobraU} bloquinhos verdes</strong> ficaram na unidade e o <strong>1</strong> subiu para as Dezenas!`;
          abrirPassoDezenasFabrica();

          const falaPosAlavanca =
            d.modo === 'simples'
              ? 'Isso! Os 4 bloquinhos verdes ficaram na unidade e 1 dezena subiu para as Dezenas! Quanto fica na coluna das Dezenas?'
              : 'Isso! Os 5 bloquinhos verdes ficaram na unidade e 1 dezena subiu para as Dezenas! Quanto é 1 mais 6 mais 2 na coluna das Dezenas?';

          falar(falaPosAlavanca);
        };
      }

      montarTelaFabrica();
    }

    /* ========================================================================
       ETAPA 3: JOGO 2 - CONSTRUTORES DE NÚMEROS 🧱 (BARRAS DE 10 GOMOS)
       ======================================================================== */
    function renderizarConstrutoresNumeros() {
      prepararNovaEtapa();

      let pilhaDezPronta = false;
      let barraEnviada = false;

      area.innerHTML = `
        <div class="fase-container f16-wrapper f18-wrapper">
          <div class="f16-cartao f18-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🧱 Construtores de Números: Resolva <strong>46 + 38</strong></div>

            <div class="f18-legenda-pecas">
              <span>🟨 Cubinho = 1 Unidade</span>
              <span class="f18-legenda-barra-inline">${criarBarraDezHtml('mini')} Barra = 1 Dezena (10)</span>
              <span>🟦 Placa = 1 Centena (100)</span>
            </div>

            <div class="f18-mesa-construtor">
              <div class="f18-zona-pecas dezenas">
                <div class="f18-zona-titulo">Barras (Dezenas): <strong id="f18-qtd-barras">0</strong></div>
                <div class="f18-lista-barras-verticais" id="f18-lista-barras"></div>
              </div>

              <div class="f18-zona-pecas unidades">
                <div class="f18-zona-titulo">Cubinhos (6 + 8 = 14): <strong id="f18-qtd-cubinhos">0</strong></div>

                <div class="f18-palco-pilhas-unidades">
                  <button type="button" class="f18-pilha-dez-btn" id="f18-pilha-dez-btn" disabled>
                    <div class="f18-coluna-cubos" id="f18-coluna-dez"></div>
                    <span class="f18-etiqueta-pilha" id="f18-etiqueta-pilha-dez">Aguardando...</span>
                  </button>

                  <div class="f18-pilha-quatro-box">
                    <div class="f18-coluna-cubos" id="f18-coluna-quatro"></div>
                    <span class="f18-etiqueta-pilha">Sobra: 4</span>
                  </div>
                </div>
              </div>

              <div class="f18-opcoes-resultado oculto" id="f18-opcoes-construtor">
                <span>Agora temos <strong>8 barras</strong> e <strong>4 cubinhos</strong>. Quanto é 46 + 38?</span>
                <div class="f18-botoes-res">
                  <button type="button" class="f18-btn-opcao" data-val="74">74</button>
                  <button type="button" class="f18-btn-opcao" data-val="84">84</button>
                  <button type="button" class="f18-btn-opcao" data-val="814">814</button>
                </div>
              </div>
            </div>

            <div class="corrida-barra-status" id="f18-construtor-status">
              Observe a coluna das dezenas: 4 + 3 = 7...
            </div>
          </div>
        </div>
      `;

      const qtdBarrasEl = document.getElementById('f18-qtd-barras');
      const qtdCubinhosEl = document.getElementById('f18-qtd-cubinhos');
      const listaBarrasEl = document.getElementById('f18-lista-barras');
      const pilhaDezBtn = document.getElementById('f18-pilha-dez-btn');
      const colunaDezEl = document.getElementById('f18-coluna-dez');
      const colunaQuatroEl = document.getElementById('f18-coluna-quatro');
      const etiquetaPilhaDez = document.getElementById('f18-etiqueta-pilha-dez');
      const opcoesBox = document.getElementById('f18-opcoes-construtor');
      const statusEl = document.getElementById('f18-construtor-status');

      const textoCompletoConstrutor =
        'Construtores de números. Para resolver a adição de 46 mais 38, na coluna das dezenas 4 mais 3 é igual a 7. Se somarmos as unidades, 6 mais 8. Como não podemos deixar 14 na casa da unidade, toque na barra para enviarmos para a casa das dezenas.';

      vincularBotaoOuvir(() => {
        if (!pilhaDezPronta) iniciarSequenciaConstrutor();
        else falar(ultimaFala);
      });

      function iniciarSequenciaConstrutor() {
        limparTimers();
        listaBarrasEl.innerHTML = '';
        colunaDezEl.innerHTML = '';
        colunaQuatroEl.innerHTML = '';
        qtdBarrasEl.textContent = '0';
        qtdCubinhosEl.textContent = '0';
        pilhaDezPronta = false;
        barraEnviada = false;
        pilhaDezBtn.disabled = true;
        pilhaDezBtn.classList.remove('formou-barra', 'enviada');
        etiquetaPilhaDez.textContent = 'Aguardando...';

        // 1º: Caem as 7 barras verdes uma por uma
        for (let b = 0; b < 7; b++) {
          agendar(() => {
            tocarSom('bloco');
            const wrap = document.createElement('div');
            wrap.innerHTML = criarBarraDezHtml('caindo');
            listaBarrasEl.appendChild(wrap.firstElementChild);
            qtdBarrasEl.textContent = String(b + 1);
          }, 900 + b * 220);
        }

        falar(
          'Construtores de números. Para resolver a adição de 46 mais 38, na coluna das dezenas 4 mais 3 é igual a 7.',
          () => {
            if (!faseEstaAtiva()) return;

            // Garante exatamente 7 barras ao terminar a primeira fala
            limparTimers();
            while (listaBarrasEl.children.length < 7) {
              const wrap = document.createElement('div');
              wrap.innerHTML = criarBarraDezHtml();
              listaBarrasEl.appendChild(wrap.firstElementChild);
            }
            qtdBarrasEl.textContent = '7';

            statusEl.innerHTML = 'Agora observe as unidades: <strong>6 + 8</strong>...';

            // 2º: Caem primeiro 6 cubinhos e depois mais 8 cubinhos (total exato: 10 + 4)
            for (let u = 0; u < 14; u++) {
              const atraso = u < 6 ? 400 + u * 130 : 400 + 6 * 130 + 350 + (u - 6) * 130;
              agendar(() => {
                tocarSom('bloco');
                if (u < 10 && colunaDezEl.children.length < 10) {
                  const cubo = document.createElement('span');
                  cubo.className = 'f18-cubo-empilhado caindo';
                  colunaDezEl.appendChild(cubo);
                } else if (u >= 10 && colunaQuatroEl.children.length < 4) {
                  const cubo = document.createElement('span');
                  cubo.className = 'f18-cubo-empilhado caindo';
                  colunaQuatroEl.appendChild(cubo);
                }
                qtdCubinhosEl.textContent = String(
                  colunaDezEl.children.length + colunaQuatroEl.children.length
                );
              }, atraso);
            }

            falar(
              'Se somarmos as unidades, 6 mais 8.',
              () => {
                if (!faseEstaAtiva()) return;

                // Limpa os timers pendentes para NUNCA empilhar blocos extras depois
                limparTimers();

                while (colunaDezEl.children.length < 10) {
                  const cubo = document.createElement('span');
                  cubo.className = 'f18-cubo-empilhado';
                  colunaDezEl.appendChild(cubo);
                }
                while (colunaQuatroEl.children.length < 4) {
                  const cubo = document.createElement('span');
                  cubo.className = 'f18-cubo-empilhado';
                  colunaQuatroEl.appendChild(cubo);
                }
                qtdCubinhosEl.textContent = '14';

                pilhaDezPronta = true;
                pilhaDezBtn.disabled = false;
                pilhaDezBtn.classList.add('formou-barra');
                etiquetaPilhaDez.textContent = '10 = 1 Barra! (Toque)';
                statusEl.innerHTML = `Como não podemos deixar <strong>14</strong> na casa da unidade, toque na barra para enviarmos para a casa das dezenas!`;

                falar(
                  'Como não podemos deixar 14 na casa da unidade, toque na barra para enviarmos para a casa das dezenas.',
                  null,
                  textoCompletoConstrutor
                );
              },
              textoCompletoConstrutor
            );
          },
          textoCompletoConstrutor
        );
      }

      pilhaDezBtn.onclick = () => {
        if (bloqueado || !pilhaDezPronta || barraEnviada) return;
        barraEnviada = true;
        tocarSom('acerto');

        pilhaDezBtn.classList.add('enviada');
        pilhaDezBtn.disabled = true;
        qtdCubinhosEl.textContent = '4';

        const wrapperNovaBarra = document.createElement('div');
        wrapperNovaBarra.innerHTML = criarBarraDezHtml('vai-um-chegou');
        listaBarrasEl.appendChild(wrapperNovaBarra.firstElementChild);
        qtdBarrasEl.textContent = '8';

        opcoesBox.classList.remove('oculto');
        statusEl.innerHTML = `Isso! A barra de 10 foi para as Dezenas (<strong>8 barras</strong>) e sobraram <strong>4 cubinhos</strong>!`;
        falar('Muito bem! Você mandou a barra de 10 para a casa das Dezenas! Agora temos 8 barras e 4 cubinhos. Quanto dá 46 mais 38?');
      };

      opcoesBox.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (bloqueado) return;
          const val = Number(btn.dataset.val);

          if (val === 84) {
            bloquearInteracao();
            tocarSom('acerto');
            btn.classList.add('correto');
            statusEl.innerHTML = `🎉 Perfeito! <strong>46 + 38 = 84</strong> (8 dezenas e 4 unidades)!`;
            falar('Parabéns! 46 mais 38 é igual a 84!', () => {
              agendar(() => {
                etapaAtual++;
                renderizarEtapa();
              }, 850);
            });
          } else {
            tocarSom('erro');
            btn.classList.add('errado');
            agendar(() => btn.classList.remove('errado'), 450);
            falar('Conte as barras e os cubinhos: são 8 dezenas e 4 unidades, formando 84!');
          }
        });
      });

      iniciarSequenciaConstrutor();
    }

   /* ========================================================================
       ETAPA 4: EXPLICAÇÃO ANIMADA DO "PEDIR EMPRESTADO" (SINCRONIZADA)
       ======================================================================== */
    function renderizarExplicacaoEmprestimo() {
      prepararNovaEtapa();

      area.innerHTML = `
        <div class="fase-container f16-wrapper f18-wrapper">
          <div class="f16-cartao f18-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🔄 O Segredo do "Pedir Emprestado" na Subtração</div>

            <div class="f18-palco-conta-unica">
              <div class="f18-conta-armada-destaque caderno">
                <div class="f18-linha-cabecalho">
                  <span></span>
                  <span class="f18-tag-col d">D</span>
                  <span class="f18-tag-col u">U</span>
                </div>

                <div class="f18-linha-reserva">
                  <span></span>
                  <span class="f18-novo-topo-d" id="f18-emp-novo-d">3</span>
                  <span></span>
                </div>

                <div class="f18-linha-parcela">
                  <span></span>
                  <span id="f18-emp-old-d">4</span>
                  <span class="f18-celula-u-emprestimo">
                    <span class="f18-um-emprestado" id="f18-emp-um-na-frente">1</span><span id="f18-emp-old-u">2</span>
                  </span>
                </div>

                <div class="f18-linha-parcela">
                  <span class="sinal">-</span>
                  <span id="f18-emp-sub-d">1</span>
                  <span id="f18-emp-sub-u">7</span>
                </div>

                <div class="f18-traco-conta"></div>

                <div class="f18-linha-resultado">
                  <span></span>
                  <span id="f18-emp-res-d">?</span>
                  <span id="f18-emp-res-u">?</span>
                </div>
              </div>

              <div class="f18-explicacao-coluna-direita">
                <div class="f18-legenda-conta-unica" id="f18-demo-emp-legenda">
                  Agora, vamos subtrair: <strong>42 - 17</strong>!
                </div>

                <div class="f16-acoes-explicacao f18-acoes-explicacao-grid">
                  <button type="button" class="f18-btn-animar-demo" id="f18-btn-ver-emprestimo">
                    ✨ Ver animação novamente
                  </button>
                  <button type="button" class="f16-btn-duvida" id="f18-btn-ouvir-emp">
                    🤔 Ouvir explicação novamente
                  </button>
                  <button type="button" class="f16-btn-entendi" id="f18-btn-ir-detetive">
                    Entendi tudo! ▶
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const oldD = document.getElementById('f18-emp-old-d');
      const oldU = document.getElementById('f18-emp-old-u');
      const subD = document.getElementById('f18-emp-sub-d');
      const subU = document.getElementById('f18-emp-sub-u');
      const novoD = document.getElementById('f18-emp-novo-d');
      const umNaFrente = document.getElementById('f18-emp-um-na-frente');
      const resD = document.getElementById('f18-emp-res-d');
      const resU = document.getElementById('f18-emp-res-u');
      const legenda = document.getElementById('f18-demo-emp-legenda');

      const textoCompleto =
        'Agora, vamos subtrair, 42 menos 17, veja os números das unidades. Não dá para tirar 7 de 2. Então pegamos 1 dezena emprestada do 4, que vira 3, e colocamos o 1 na frente do 2, formando 12! Aí fazemos 12 menos 7 igual a 5, e 3 menos 1 igual a 2! ' +
        FALA_POS_EXPLICACAO;

      function executarExplicacaoEmprestimoSincronizada() {
        limparTimers();
        oldD.classList.remove('riscado');
        novoD.classList.remove('visivel');
        umNaFrente.classList.remove('visivel');
        oldU.classList.remove('f18-pulso-numero');
        subU.classList.remove('f18-pulso-numero');
        subD.classList.remove('f18-pulso-numero');
        resU.textContent = '?';
        resD.textContent = '?';
        legenda.innerHTML = 'Agora, vamos subtrair: <strong>42 - 17</strong>!';

        agendar(() => {
          oldU.classList.add('f18-pulso-numero');
          subU.classList.add('f18-pulso-numero');
          legenda.innerHTML = 'Veja os números das Unidades: <strong>2</strong> e <strong>7</strong>!';
        }, 2600);

        falar(
          'Agora, vamos subtrair, 42 menos 17, veja os números das unidades.',
          () => {
            if (!faseEstaAtiva()) return;

            oldU.classList.remove('f18-pulso-numero');
            subU.classList.remove('f18-pulso-numero');
            legenda.innerHTML = 'Não dá para tirar <strong>7</strong> de <strong>2</strong>!';

            agendar(() => {
              tocarSom('alavanca');
              oldD.classList.add('riscado');
              novoD.classList.add('visivel');
              umNaFrente.classList.add('visivel');
              legenda.innerHTML = 'O <strong>4</strong> vira <strong>3</strong> e o <strong>1</strong> vai na frente do <strong>2</strong>, formando <strong>12</strong>!';
            }, 1900);

            falar(
              'Não dá para tirar 7 de 2. Então pegamos 1 dezena emprestada do 4, que vira 3, e colocamos o 1 na frente do 2, formando 12!',
              () => {
                if (!faseEstaAtiva()) return;

                agendar(() => {
                  tocarSom('bloco');
                  resU.textContent = '5';
                  legenda.innerHTML = '<strong>12 - 7 = 5</strong> na Unidade!';
                }, 950);

                agendar(() => {
                  tocarSom('acerto');
                  resD.textContent = '2';
                  legenda.innerHTML = '<strong>3 - 1 = 2</strong> na Dezena! Resultado: <strong>25</strong>!';
                }, 2600);

                falar(
                  'Aí fazemos 12 menos 7 igual a 5, e 3 menos 1 igual a 2!',
                  () => {
                    if (!faseEstaAtiva()) return;
                    falar(FALA_POS_EXPLICACAO, null, textoCompleto);
                  },
                  textoCompleto
                );
              },
              textoCompleto
            );
          },
          textoCompleto
        );
      }

      vincularBotaoOuvir(executarExplicacaoEmprestimoSincronizada);
      document.getElementById('f18-btn-ver-emprestimo').onclick = executarExplicacaoEmprestimoSincronizada;
      document.getElementById('f18-btn-ouvir-emp').onclick = executarExplicacaoEmprestimoSincronizada;

      document.getElementById('f18-btn-ir-detetive').onclick = () => {
        if (bloqueado) return;
        bloquearInteracao();
        pararFala();
        etapaAtual++;
        renderizarEtapa();
      };

      executarExplicacaoEmprestimoSincronizada();
    }

    /* ========================================================================
       ETAPA 5: JOGO 4 - DETETIVE DO EMPRÉSTIMO 🕵️ (EMPRESTA -> UNIDADE -> CONTA)
       ======================================================================== */
    function renderizarDetetiveEmprestimo() {
      prepararNovaEtapa();

      const casos = [
        {
          a: 54,
          b: 27,
          precisa: true,
          opcoes: [27, 33, 37],
          explicacao: 'Isso mesmo! Como 4 é menor que 7, pegamos 1 dezena emprestada do 5, que vira 4, e colocamos o 1 na frente do 4, formando 14!'
        },
        {
          a: 87,
          b: 23,
          precisa: false,
          opcoes: [64, 54, 65],
          explicacao: 'Isso mesmo! Como 7 é maior que 3, não precisamos pedir emprestado!'
        },
        {
          a: 62,
          b: 38,
          precisa: true,
          opcoes: [24, 34, 36],
          explicacao: 'Isso mesmo! Como 2 é menor que 8, pegamos 1 dezena emprestada do 6, que vira 5, e colocamos o 1 na frente do 2, formando 12!'
        }
      ];

      let idxCaso = 0;

      function mostrarCaso() {
        if (!faseEstaAtiva()) return;
        const c = casos[idxCaso];
        desbloquearInteracao();

        const dTop = Math.floor(c.a / 10);
        const uTop = c.a % 10;
        const dBot = Math.floor(c.b / 10);
        const uBot = c.b % 10;
        const resultadoCorreto = c.a - c.b;
        const unidadeEfetivaTop = c.precisa ? uTop + 10 : uTop;
        const resUCorreto = resultadoCorreto % 10;

        area.innerHTML = `
          <div class="fase-container f16-wrapper f18-wrapper">
            <div class="f16-cartao f18-cartao">
              ${renderizarTopoInterno()}
              <div class="f16-enunciado">🕵️ Detetive do Empréstimo (${idxCaso + 1} de ${casos.length})</div>

              <div class="f18-detetive-lupa-box">
                <div class="f18-conta-armada-jogo mini-caderno">
                  <div class="f18-linha-cabecalho">
                    <span></span>
                    <span class="f18-tag-col d">D</span>
                    <span class="f18-tag-col u">U</span>
                  </div>
                  <div class="f18-linha-reserva">
                    <span></span>
                    <span class="f18-novo-topo-d" id="f18-det-novo-d">${dTop - 1}</span>
                    <span></span>
                  </div>
                  <div class="f18-linha-parcela">
                    <span></span>
                    <span id="f18-det-old-d">${dTop}</span>
                    <span class="f18-celula-u-emprestimo">
                      <span class="f18-um-emprestado" id="f18-det-um">1</span><span>${uTop}</span>
                    </span>
                  </div>
                  <div class="f18-linha-parcela">
                    <span class="sinal">-</span>
                    <span>${dBot}</span>
                    <span>${uBot}</span>
                  </div>
                  <div class="f18-traco-conta"></div>
                  <div class="f18-linha-resultado">
                    <span></span>
                    <span id="f18-det-res-d">?</span>
                    <span id="f18-det-res-u">?</span>
                  </div>
                </div>

                <div class="f18-detetive-lado-direito">
                  <div class="f18-detetive-dica-u">
                    🔍 Unidade: <strong>${uTop}</strong> menos <strong>${uBot}</strong>
                  </div>

                  <div id="f18-det-etapa-pergunta">
                    <div class="f18-detetive-pergunta">
                      Olhando para as unidades, precisamos pedir emprestado?
                    </div>
                    <div class="f18-detetive-botoes">
                      <button type="button" class="f18-btn-det sim" id="f18-det-sim">
                        ✅ Sim
                      </button>
                      <button type="button" class="f18-btn-det nao" id="f18-det-nao">
                        ❌ Não
                      </button>
                    </div>
                  </div>

                  <div class="f18-opcoes-resultado oculto" id="f18-det-etapa-unidade">
                    <span>1º) <strong>Unidade:</strong> Qual o resultado de <strong>${unidadeEfetivaTop} - ${uBot}</strong>?</span>
                    <div class="f18-botoes-res" id="f18-det-botoes-unidade"></div>
                  </div>

                  <div class="f18-opcoes-resultado oculto" id="f18-det-etapa-resultado">
                    <span>2º) Qual é o resultado da conta <strong>${c.a} - ${c.b}</strong>?</span>
                    <div class="f18-botoes-res" id="f18-det-botoes-final">
                      ${c.opcoes
                        .map((op) => `<button type="button" class="f18-btn-opcao" data-val="${op}">${op}</button>`)
                        .join('')}
                    </div>
                  </div>
                </div>
              </div>

              <div class="corrida-barra-status" id="f18-detetive-status">
                Olhando para as unidades, precisamos pedir emprestado?
              </div>
            </div>
          </div>
        `;

        vincularBotaoOuvir();

        const status = document.getElementById('f18-detetive-status');
        const boxPergunta = document.getElementById('f18-det-etapa-pergunta');
        const boxUnidade = document.getElementById('f18-det-etapa-unidade');
        const boxResultado = document.getElementById('f18-det-etapa-resultado');
        const botoesUnidade = document.getElementById('f18-det-botoes-unidade');

        const erradaU1 = resUCorreto === 9 ? 7 : resUCorreto + 1;
        const erradaU2 = resUCorreto <= 1 ? resUCorreto + 2 : resUCorreto - 1;
        const opcoesU = [resUCorreto, erradaU1, erradaU2].sort(() => Math.random() - 0.5);

        botoesUnidade.innerHTML = opcoesU
          .map((op) => `<button type="button" class="f18-btn-opcao" data-u="${op}">${op}</button>`)
          .join('');

        falar(
          `Olhando para as unidades: ${uTop} menos ${uBot}. Precisamos pedir emprestado?`
        );

        function responderDetetive(escolhaSim) {
          if (bloqueado) return;

          if (escolhaSim !== c.precisa) {
            tocarSom('erro');
            const dica = c.precisa
              ? `Ops! ${uTop} é menor que ${uBot}, então não dá para tirar sem pedir emprestado!`
              : `Ops! ${uTop} é maior que ${uBot}, então dá para subtrair direto sem pedir emprestado!`;
            status.textContent = dica;
            falar(dica);
            return;
          }

          bloquearInteracao();
          tocarSom('acerto');

          if (c.precisa) {
            document.getElementById('f18-det-old-d').classList.add('riscado');
            document.getElementById('f18-det-novo-d').classList.add('visivel');
            document.getElementById('f18-det-um').classList.add('visivel');
          }

          boxPergunta.classList.add('oculto');
          boxUnidade.classList.remove('oculto');

          const falaPerguntaUnidade = `${c.explicacao} Agora, quanto é ${unidadeEfetivaTop} menos ${uBot} na unidade?`;
          status.textContent = `1º) Quanto é ${unidadeEfetivaTop} - ${uBot} na Unidade?`;

          falar(
            falaPerguntaUnidade,
            () => {
              desbloquearInteracao();
            },
            falaPerguntaUnidade
          );
        }

        document.getElementById('f18-det-sim').onclick = () => responderDetetive(true);
        document.getElementById('f18-det-nao').onclick = () => responderDetetive(false);

        botoesUnidade.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
          btn.onclick = () => {
            if (bloqueado) return;
            const valU = Number(btn.dataset.u);

            if (valU !== resUCorreto) {
              tocarSom('erro');
              btn.classList.add('errada');
              const dica = `Quase! Conte quanto falta de ${uBot} para chegar em ${unidadeEfetivaTop}.`;
              status.textContent = dica;
              falar(dica);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btn.classList.add('correta');
            document.getElementById('f18-det-res-u').textContent = resUCorreto;

            boxUnidade.classList.add('oculto');
            boxResultado.classList.remove('oculto');

            const dRestante = c.precisa ? dTop - 1 : dTop;
            const falaFinal = `Isso! ${unidadeEfetivaTop} menos ${uBot} dá ${resUCorreto}. E nas dezenas, ${dRestante} menos ${dBot} dá ${dRestante - dBot}. Qual é o resultado final de ${c.a} menos ${c.b}?`;
            status.textContent = `2º) Qual é o resultado final de ${c.a} - ${c.b}?`;

            falar(
              falaFinal,
              () => {
                desbloquearInteracao();
              },
              falaFinal
            );
          };
        });

        document.querySelectorAll('#f18-det-botoes-final .f18-btn-opcao').forEach((btn) => {
          btn.onclick = () => {
            if (bloqueado) return;
            const val = Number(btn.dataset.val);

            if (val !== resultadoCorreto) {
              tocarSom('erro');
              btn.classList.add('errada');
              const dica = `Quase! Olhe para a conta armada e tente novamente.`;
              status.textContent = dica;
              falar(dica);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btn.classList.add('correta');
            document.getElementById('f18-det-res-d').textContent = Math.floor(resultadoCorreto / 10);

            const falaFimCaso = `Perfeito! ${c.a} menos ${c.b} é igual a ${resultadoCorreto}!`;
            status.textContent = `🎉 ${falaFimCaso}`;

            falar(
              falaFimCaso,
              () => {
                if (!faseEstaAtiva()) return;
                idxCaso++;
                if (idxCaso < casos.length) {
                  mostrarCaso();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              },
              falaFimCaso
            );
          };
        });
      }

      mostrarCaso();
    }

    /* ========================================================================
       ETAPA 6: JOGO 3 - COFRE DOS NÚMEROS 🔓 (U -> D -> C -> RESULTADO + BAÚ)
       ======================================================================== */
    function renderizarCofreNumeros() {
      prepararNovaEtapa();

      const cofres = [
        { a: 63, b: 27, opcoesFinal: [36, 44, 46] },
        { a: 82, b: 45, opcoesFinal: [37, 43, 47] },
        { a: 151, b: 28, opcoesFinal: [123, 137, 133] }
      ];

      let idxCofre = 0;

      function montarCofre() {
        if (!faseEstaAtiva()) return;
        const cf = cofres[idxCofre];
        desbloquearInteracao();

        const temCentena = cf.a >= 100;
        const centenaA = Math.floor(cf.a / 100);
        const dezenaOrig = Math.floor((cf.a % 100) / 10);
        const unidadeOrig = cf.a % 10;

        const centenaB = Math.floor(cf.b / 100);
        const dezenaB = Math.floor((cf.b % 100) / 10);
        const unidadeB = cf.b % 10;

        const resultadoCorreto = cf.a - cf.b;
        const resUCorreto = resultadoCorreto % 10;
        const resDCorreto = Math.floor((resultadoCorreto % 100) / 10);
        const resCCorreto = Math.floor(resultadoCorreto / 100);

        let passoAtual = 'emprestar';

        area.innerHTML = `
          <div class="fase-container f16-wrapper f18-wrapper">
            <div class="f16-cartao f18-cartao">
              ${renderizarTopoInterno()}
              <div class="f16-enunciado">🔓 Cofre dos Números (Baú ${idxCofre + 1} de ${cofres.length})</div>

              <div class="f18-baus-progresso">
                ${cofres
                  .map((_, i) => `<span class="f18-bau-icone ${i < idxCofre ? 'aberto' : ''}">${i < idxCofre ? '💎' : '🔒'}</span>`)
                  .join('')}
              </div>

              <div class="f18-cofre-painel">
                <div class="f18-conta-armada-jogo cofre ${temCentena ? 'com-centena' : ''}">
                  <div class="f18-linha-cabecalho">
                    <span></span>
                    ${temCentena ? '<span class="f18-tag-col c">C</span>' : ''}
                    <span class="f18-tag-col d">D</span>
                    <span class="f18-tag-col u">U</span>
                  </div>

                  <div class="f18-linha-reserva">
                    <span></span>
                    ${temCentena ? '<span></span>' : ''}
                    <span class="f18-novo-topo-d" id="f18-cofre-topo-d">${dezenaOrig - 1}</span>
                    <span></span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span></span>
                    ${temCentena ? `<span>${centenaA}</span>` : ''}
                    <span id="f18-cofre-d">${dezenaOrig}</span>
                    <span class="f18-celula-u-emprestimo">
                      <span class="f18-um-emprestado" id="f18-cofre-um">1</span><span>${unidadeOrig}</span>
                    </span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span class="sinal">-</span>
                    ${temCentena ? `<span>${centenaB > 0 ? centenaB : ''}</span>` : ''}
                    <span>${dezenaB}</span>
                    <span>${unidadeB}</span>
                  </div>

                  <div class="f18-traco-conta"></div>

                  <div class="f18-linha-resultado">
                    <span></span>
                    ${temCentena ? '<span id="f18-cofre-res-c">?</span>' : ''}
                    <span id="f18-cofre-res-d">?</span>
                    <span id="f18-cofre-res-u">?</span>
                  </div>
                </div>

                <div class="f18-cofre-lado-bau">
                  ${criarBauTesouroSvgHtml()}

                  <button type="button" class="f18-btn-emprestar-cofre" id="f18-btn-emprestar-cofre">
                    🟩➡️🟨 Pedir 1 Dezena Emprestada
                  </button>

                  <div class="f18-cofre-passo-box oculto" id="f18-cofre-passo-box">
                    <div class="f18-senha-titulo" id="f18-cofre-pergunta-passo"></div>
                    <div class="f18-botoes-res" id="f18-cofre-botoes-passo"></div>
                  </div>
                </div>
              </div>

              <div class="corrida-barra-status" id="f18-cofre-status">
                Não dá para tirar <strong>${unidadeB}</strong> de <strong>${unidadeOrig}</strong>! Peça 1 dezena emprestada.
              </div>
            </div>
          </div>
        `;

        vincularBotaoOuvir();

        const btnEmprestar = document.getElementById('f18-btn-emprestar-cofre');
        const passoBox = document.getElementById('f18-cofre-passo-box');
        const perguntaPassoEl = document.getElementById('f18-cofre-pergunta-passo');
        const botoesPassoEl = document.getElementById('f18-cofre-botoes-passo');
        const statusEl = document.getElementById('f18-cofre-status');
        const bauPalco = document.getElementById('f18-bau-palco');

        function exibirPassoColuna(tipoPasso) {
          passoAtual = tipoPasso;
          passoBox.classList.remove('oculto');

          if (tipoPasso === 'U') {
            perguntaPassoEl.innerHTML = `1º) <strong>Unidade:</strong> Quanto é ${unidadeOrig + 10} - ${unidadeB}?`;
            const opcoes = gerarOpcoesDigito(resUCorreto);
            botoesPassoEl.innerHTML = opcoes
              .map((v) => `<button type="button" class="f18-btn-opcao" data-val="${v}">${v}</button>`)
              .join('');
          } else if (tipoPasso === 'D') {
            perguntaPassoEl.innerHTML = `2º) <strong>Dezena:</strong> Quanto é ${dezenaOrig - 1} - ${dezenaB}?`;
            const opcoes = gerarOpcoesDigito(resDCorreto);
            botoesPassoEl.innerHTML = opcoes
              .map((v) => `<button type="button" class="f18-btn-opcao" data-val="${v}">${v}</button>`)
              .join('');
          } else if (tipoPasso === 'C') {
            perguntaPassoEl.innerHTML = `3º) <strong>Centena:</strong> Quanto é ${centenaA} - ${centenaB}?`;
            const opcoes = gerarOpcoesDigito(resCCorreto);
            botoesPassoEl.innerHTML = opcoes
              .map((v) => `<button type="button" class="f18-btn-opcao" data-val="${v}">${v}</button>`)
              .join('');
          } else if (tipoPasso === 'final') {
            perguntaPassoEl.innerHTML = `🔑 Confirme a senha do baú (${cf.a} - ${cf.b}):`;
            botoesPassoEl.innerHTML = cf.opcoesFinal
              .map((v) => `<button type="button" class="f18-btn-opcao" data-val="${v}">${v}</button>`)
              .join('');
          }

          botoesPassoEl.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
            btn.onclick = () => {
              if (bloqueado) return;
              const val = Number(btn.dataset.val);

              if (passoAtual === 'U') {
                if (val === resUCorreto) {
                  tocarSom('acerto');
                  document.getElementById('f18-cofre-res-u').textContent = resUCorreto;
                  exibirPassoColuna('D');
                  falar(`Isso! Na Unidade deu ${resUCorreto}. Agora na Dezena: quanto é ${dezenaOrig - 1} menos ${dezenaB}?`);
                } else {
                  tocarSom('erro');
                  btn.classList.add('errado');
                  agendar(() => btn.classList.remove('errado'), 450);
                  falar(`Tente de novo! Quanto é ${unidadeOrig + 10} menos ${unidadeB}?`);
                }
              } else if (passoAtual === 'D') {
                if (val === resDCorreto) {
                  tocarSom('acerto');
                  document.getElementById('f18-cofre-res-d').textContent = resDCorreto;
                  if (temCentena) {
                    exibirPassoColuna('C');
                    falar(`Muito bem! Agora na Centena: quanto é ${centenaA} menos ${centenaB}?`);
                  } else {
                    exibirPassoColuna('final');
                    falar(`Perfeito! Qual é o resultado completo da conta para abrir o baú?`);
                  }
                } else {
                  tocarSom('erro');
                  btn.classList.add('errado');
                  agendar(() => btn.classList.remove('errado'), 450);
                  falar(`Olhe o número lá em cima da Dezena: quanto é ${dezenaOrig - 1} menos ${dezenaB}?`);
                }
              } else if (passoAtual === 'C') {
                if (val === resCCorreto) {
                  tocarSom('acerto');
                  document.getElementById('f18-cofre-res-c').textContent = resCCorreto;
                  exibirPassoColuna('final');
                  falar(`Boa! Agora confirme o resultado final para destrancar o cofre!`);
                } else {
                  tocarSom('erro');
                  btn.classList.add('errado');
                  agendar(() => btn.classList.remove('errado'), 450);
                  falar(`Quanto é ${centenaA} menos ${centenaB} na Centena?`);
                }
              } else if (passoAtual === 'final') {
                if (val === resultadoCorreto) {
                  bloquearInteracao();
                  tocarSom('cofre');
                  btn.classList.add('correto');
                  bauPalco.classList.add('aberto');

                  // Troca o cadeado atual por diamante imediatamente
                  const iconesBaus = area.querySelectorAll('.f18-bau-icone');
                  if (iconesBaus[idxCofre]) {
                    iconesBaus[idxCofre].classList.add('aberto');
                    iconesBaus[idxCofre].textContent = '💎';
                  }

                  statusEl.innerHTML = `💎✨ Baú aberto! <strong>${cf.a} - ${cf.b} = ${resultadoCorreto}</strong>!`;

                  const falaSucesso =
                    idxCofre === cofres.length - 1
                      ? `Baú aberto! ${cf.a} menos ${cf.b} é igual a ${resultadoCorreto}! Você abriu todos os baús e concluiu a Fase 18!`
                      : `Cofre aberto! ${cf.a} menos ${cf.b} é igual a ${resultadoCorreto}! Vamos para o próximo baú!`;

                  falar(falaSucesso, () => {
                    agendar(() => {
                      idxCofre++;
                      if (idxCofre < cofres.length) {
                        montarCofre();
                      } else {
                        etapaAtual++;
                        renderizarEtapa();
                      }
                    }, 950);
                  });
                } else {
                  tocarSom('erro');
                  btn.classList.add('errado');
                  agendar(() => btn.classList.remove('errado'), 450);
                  falar(`Olhe o número formado embaixo do traço da conta: ${resultadoCorreto}!`);
                }
              }
            };
          });
        }

        btnEmprestar.onclick = () => {
          if (bloqueado || passoAtual !== 'emprestar') return;
          tocarSom('alavanca');

          document.getElementById('f18-cofre-d').classList.add('riscado');
          document.getElementById('f18-cofre-topo-d').classList.add('visivel');
          document.getElementById('f18-cofre-um').classList.add('visivel');

          btnEmprestar.classList.add('oculto');
          statusEl.innerHTML = `Agora resolva coluna por coluna: primeiro a <strong>Unidade</strong>!`;
          exibirPassoColuna('U');
          falar(`Pronto! O ${dezenaOrig} virou ${dezenaOrig - 1} e a unidade virou ${unidadeOrig + 10}. Quanto é ${unidadeOrig + 10} menos ${unidadeB}?`);
        };

        falar(`Cofre dos Números! Temos ${cf.a} menos ${cf.b}. Como ${unidadeOrig} é menor que ${unidadeB}, toque no botão para pedir uma dezena emprestada!`);
      }

      montarCofre();
    }

    /* ========================================================================
       CONTROLE DE FLUXO DAS 6 ETAPAS
       ======================================================================== */
    function renderizarEtapa() {
      if (!faseEstaAtiva()) return;

      if (etapaAtual === 0) {
        renderizarExplicacaoVaiUm();
      } else if (etapaAtual === 1) {
        renderizarFabricaTrocas();
      } else if (etapaAtual === 2) {
        renderizarConstrutoresNumeros();
      } else if (etapaAtual === 3) {
        renderizarExplicacaoEmprestimo();
      } else if (etapaAtual === 4) {
        renderizarDetetiveEmprestimo();
      } else if (etapaAtual === 5) {
        renderizarCofreNumeros();
      } else {
        encerrarTudoAoSair();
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