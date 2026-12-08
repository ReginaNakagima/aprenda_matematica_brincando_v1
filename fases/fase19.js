window.Fases = window.Fases || {};

window.Fases[19] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase19Token = sessaoToken;

    const CHAVE_CHECKPOINT = 'progresso_fase_19';
    const TOTAL_ETAPAS = 12;

    let etapaAtual = carregarCheckpoint();
    let bloqueado = false;
    let idFalaAtual = 0;
    let ultimaFala = '';
    let timersAtivos = [];
    let audioCtx = null;
    let limpezaEtapaAtual = null;

    const faseEstaAtiva = () => area && area.dataset.fase19Token === sessaoToken;

    function aplicarFundoFase19() {
      document.body.classList.add('fundo-2ano', 'f19-fundo-2ano');
    }

    function removerFundoFase19() {
      document.body.classList.remove('f19-fundo-2ano');
    }

    aplicarFundoFase19();

    /* ========================================================================
       EMBARALHADOR DE OPÇÕES (EVITA PADRÃO PREVISÍVEL)
       ======================================================================== */
    function embaralhar(lista) {
      const arr = [...lista];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    /* ========================================================================
       HELPERS DE CHECKPOINT E CICLO DE VIDA
       ======================================================================== */
    function carregarCheckpoint() {
      try {
        const salvo = parseInt(localStorage.getItem(CHAVE_CHECKPOINT), 10);
        if (!isNaN(salvo) && salvo >= 6 && salvo < TOTAL_ETAPAS) {
          return salvo;
        }
      } catch (_) {}
      return 0;
    }

    function salvarCheckpoint(etapa) {
      try {
        localStorage.setItem(CHAVE_CHECKPOINT, String(etapa));
      } catch (_) {}
    }

    function limparCheckpoint() {
      try {
        localStorage.removeItem(CHAVE_CHECKPOINT);
      } catch (_) {}
    }

    function limparTimers() {
      while (timersAtivos.length > 0) {
        clearTimeout(timersAtivos.pop());
      }
    }

    function agendarTimer(fn, ms) {
      const id = setTimeout(() => {
        if (faseEstaAtiva()) fn();
      }, ms);
      timersAtivos.push(id);
      return id;
    }

    function bloquearInteracao() {
      bloqueado = true;
    }

    function desbloquearInteracao() {
      bloqueado = false;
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

    function prepararNovaEtapa() {
      limparTimers();
      pararFala();
      desbloquearInteracao();
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
    }

    function encerrarTudoAoSair() {
      if (area) {
        delete area.dataset.fase19Token;
        area.onclick = null;
      }
      limparTimers();
      pararFala();
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
      removerFundoFase19();
      document.removeEventListener('click', aoClicarSairMapa, true);
      document.removeEventListener('visibilitychange', aoOcultarPagina);
    }

    function aoClicarSairMapa(e) {
      const alvo =
        e.target && e.target.closest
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
      if (!faseEstaAtiva() || !area.querySelector('.f19-wrapper')) {
        encerrarTudoAoSair();
        observadorSaida.disconnect();
      }
    });

    /* ========================================================================
       ILUSTRAÇÕES SVG LÚDICAS (COELHOS, PALCO, POLTRONA, FOGUETES, ÔNIBUS)
       ======================================================================== */
    function renderizarCoelhoSVG(indice) {
      const estilos = [
        { pelo: '#ffffff', orelhaInt: '#fbcfe8' },
        { pelo: '#fde68a', orelhaInt: '#fda4af' },
        { pelo: '#e2e8f0', orelhaInt: '#f9a8d4' },
        { pelo: '#d97706', orelhaInt: '#fdba74' },
        { pelo: '#ffffff', orelhaInt: '#fbcfe8' }
      ];
      const e = estilos[indice % estilos.length];
      const focinhoCor = indice === 3 ? '#fef3c7' : 'none';

      return `
        <svg class="f19-coelho-svg" viewBox="0 0 100 96" aria-hidden="true">
          <ellipse cx="34" cy="24" rx="10" ry="21" transform="rotate(-10 34 24)" fill="${e.pelo}" stroke="#334155" stroke-width="3.2"/>
          <ellipse cx="34" cy="24" rx="5.2" ry="14" transform="rotate(-10 34 24)" fill="${e.orelhaInt}"/>
          <ellipse cx="66" cy="24" rx="10" ry="21" transform="rotate(10 66 24)" fill="${indice === 4 ? '#92400e' : e.pelo}" stroke="#334155" stroke-width="3.2"/>
          <ellipse cx="66" cy="24" rx="5.2" ry="14" transform="rotate(10 66 24)" fill="${e.orelhaInt}"/>
          <ellipse cx="50" cy="56" rx="28" ry="23" fill="${e.pelo}" stroke="#334155" stroke-width="3.2"/>
          ${indice === 4 ? '<circle cx="66" cy="52" r="10" fill="#92400e" opacity="0.9"/>' : ''}
          ${focinhoCor !== 'none' ? `<ellipse cx="50" cy="64" rx="15" ry="11" fill="${focinhoCor}"/>` : ''}
          <circle cx="39" cy="53" r="4.2" fill="#1e293b"/>
          <circle cx="37.6" cy="51.6" r="1.4" fill="#ffffff"/>
          <circle cx="61" cy="53" r="4.2" fill="#1e293b"/>
          <circle cx="59.6" cy="51.6" r="1.4" fill="#ffffff"/>
          <ellipse cx="31" cy="60" rx="4.2" ry="2.6" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="69" cy="60" rx="4.2" ry="2.6" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="50" cy="60" rx="3.4" ry="2.4" fill="#fb7185"/>
          <path d="M44 65 Q50 71 56 65" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M46 66 Q50 73 54 66 Z" fill="#f43f5e"/>
          <ellipse cx="36" cy="83" rx="10" ry="7" fill="${e.pelo}" stroke="#334155" stroke-width="3"/>
          <ellipse cx="64" cy="83" rx="10" ry="7" fill="${e.pelo}" stroke="#334155" stroke-width="3"/>
        </svg>
      `;
    }

    function renderizarPalcoTeatroSVG() {
      return `
        <svg class="f19-palco-svg" viewBox="0 0 260 88" aria-hidden="true">
          <!-- Fundo roxo da cortina interna -->
          <rect x="34" y="10" width="192" height="58" rx="6" fill="#9333ea" stroke="#6b21a8" stroke-width="2.5"/>
          <path d="M55 10 V68 M85 10 V68 M115 10 V68 M145 10 V68 M175 10 V68 M205 10 V68" stroke="#7e22ce" stroke-width="2"/>
          <!-- Piso de madeira do palco -->
          <rect x="20" y="64" width="220" height="16" rx="7" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
          <rect x="26" y="66" width="208" height="7" rx="3" fill="#fde68a"/>
          <!-- Cortina esquerda vermelha -->
          <path d="M28 8 H74 Q64 36 52 44 L56 66 H28 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
          <rect x="44" y="39" width="14" height="6" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
          <!-- Cortina direita vermelha -->
          <path d="M232 8 H186 Q196 36 208 44 L204 66 H232 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
          <rect x="202" y="39" width="14" height="6" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
          <!-- Sanefa superior -->
          <path d="M26 6 Q78 24 130 10 Q182 24 234 6 V16 Q182 30 130 18 Q78 30 26 16 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2.2"/>
        </svg>
      `;
    }

    function renderizarPoltronaTeatroSVG() {
      return `
        <svg class="f19-poltrona-svg" viewBox="0 0 64 56" aria-hidden="true">
          <!-- Encosto vermelho -->
          <rect x="12" y="6" width="40" height="28" rx="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.8"/>
          <rect x="17" y="10" width="30" height="18" rx="5" fill="#f87171" opacity="0.45"/>
          <!-- Assento -->
          <rect x="11" y="30" width="42" height="14" rx="6" fill="#dc2626" stroke="#991b1b" stroke-width="2.8"/>
          <!-- Braços dourados -->
          <rect x="7" y="22" width="7" height="26" rx="3.5" fill="#fbbf24" stroke="#92400e" stroke-width="2.2"/>
          <rect x="50" y="22" width="7" height="26" rx="3.5" fill="#fbbf24" stroke="#92400e" stroke-width="2.2"/>
        </svg>
      `;
    }

    function renderizarFogueteAliensSVG() {
      return `
        <svg class="f19-foguete-aliens-svg" viewBox="0 0 130 92" aria-hidden="true">
          <!-- Chamas -->
          <path d="M26 64 Q8 74 14 82 Q24 80 34 72 Z" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
          <path d="M28 66 Q16 73 20 78 Q26 76 32 70 Z" fill="#fde047"/>
          <!-- Aletas vermelhas -->
          <path d="M46 32 L26 24 L38 44 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
          <path d="M74 62 L84 82 L62 72 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
          <!-- Corpo branco do foguete -->
          <path d="M32 62 C36 34 68 14 108 14 C108 54 88 76 58 76 L32 62 Z" fill="#f8fafc" stroke="#334155" stroke-width="3"/>
          <!-- Bico vermelho -->
          <path d="M88 18 C96 15 103 14 108 14 C108 20 107 27 104 34 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
          <!-- Janela azul -->
          <ellipse cx="68" cy="46" rx="26" ry="15" transform="rotate(-32 68 46)" fill="#38bdf8" stroke="#1e3a8a" stroke-width="2.8"/>
          <!-- 3 Alienígenas -->
          <circle cx="55" cy="54" r="6.5" fill="#4ade80" stroke="#166534" stroke-width="1.8"/>
          <circle cx="53" cy="53" r="1.4" fill="#0f172a"/><circle cx="57" cy="53" r="1.4" fill="#0f172a"/>
          <circle cx="68" cy="45" r="6.8" fill="#4ade80" stroke="#166534" stroke-width="1.8"/>
          <circle cx="66" cy="44" r="1.4" fill="#0f172a"/><circle cx="70" cy="44" r="1.4" fill="#0f172a"/>
          <circle cx="81" cy="36" r="6.5" fill="#4ade80" stroke="#166534" stroke-width="1.8"/>
          <circle cx="79" cy="35" r="1.4" fill="#0f172a"/><circle cx="83" cy="35" r="1.4" fill="#0f172a"/>
        </svg>
      `;
    }

    function renderizarOnibusEspacialSVG() {
      return `
        <svg class="f19-onibus-svg" viewBox="0 0 96 124" aria-hidden="true">
          <!-- Fumaça -->
          <circle cx="24" cy="108" r="11" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="48" cy="110" r="13" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="72" cy="108" r="11" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
          <!-- Chamas -->
          <path d="M26 84 Q22 98 30 104 Q36 96 34 84 Z" fill="#f97316"/>
          <path d="M43 86 Q40 104 48 110 Q56 104 53 86 Z" fill="#ef4444"/>
          <path d="M45 86 Q44 98 48 103 Q52 98 51 86 Z" fill="#fde047"/>
          <path d="M62 84 Q60 96 66 104 Q74 98 70 84 Z" fill="#f97316"/>
          <!-- Tanque central laranja -->
          <path d="M36 74 V26 C36 12 48 6 48 6 C48 6 60 12 60 26 V74 Z" fill="#f97316" stroke="#7c2d12" stroke-width="2.6"/>
          <!-- Propulsores laterais -->
          <path d="M24 82 V34 L30 22 L36 34 V82 Z" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>
          <path d="M60 82 V34 L66 22 L72 34 V82 Z" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>
          <!-- Nave branca -->
          <path d="M48 24 C55 24 58 36 58 50 L74 68 V76 H58 V84 H38 V76 H22 V68 L38 50 C38 36 41 24 48 24 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.6"/>
          <!-- Cabine -->
          <path d="M43 36 Q48 33 53 36 L52 41 Q48 39 44 41 Z" fill="#0284c7" stroke="#0f172a" stroke-width="1.6"/>
        </svg>
      `;
    }

    /* ========================================================================
       EFEITOS SONOROS SINTÉTICOS
       ======================================================================== */
    function tocarSom(tipo) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const agora = audioCtx.currentTime;
        if (tipo === 'acerto') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, agora);
          osc.frequency.setValueAtTime(659.25, agora + 0.09);
          osc.frequency.setValueAtTime(783.99, agora + 0.18);
          gain.gain.setValueAtTime(0.14, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.35);
          osc.start(agora);
          osc.stop(agora + 0.36);
        } else if (tipo === 'erro') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, agora);
          osc.frequency.linearRampToValueAtTime(165, agora + 0.22);
          gain.gain.setValueAtTime(0.11, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.25);
          osc.start(agora);
          osc.stop(agora + 0.26);
        } else if (tipo === 'clique') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, agora);
          gain.gain.setValueAtTime(0.08, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.09);
          osc.start(agora);
          osc.stop(agora + 0.1);
        } else if (tipo === 'checkpoint') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(440, agora);
          osc.frequency.setValueAtTime(554.37, agora + 0.1);
          osc.frequency.setValueAtTime(659.25, agora + 0.2);
          osc.frequency.setValueAtTime(880, agora + 0.3);
          gain.gain.setValueAtTime(0.16, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.55);
          osc.start(agora);
          osc.stop(agora + 0.56);
        }
      } catch (_) {}
    }

    /* ========================================================================
       NARRAÇÃO SINCRONIZADA
       ======================================================================== */
    function ajustarTextoFala(texto) {
      return String(texto || '')
        .replace(/\b2 cenouras\b/gi, 'duas cenouras')
        .replace(/\b1 cenoura\b/gi, 'uma cenoura')
        .replace(/\b2 filas\b/gi, 'duas filas')
        .replace(/\b2 cadeiras\b/gi, 'duas cadeiras')
        .replace(/\b2 mãos\b/gi, 'duas mãos')
        .replace(/\b2 moedas\b/gi, 'duas moedas')
        .replace(/×/g, ' vezes ')
        .replace(/→/g, ' vira ')
        .replace(/=/g, ' é igual a ')
        .replace(/\+/g, ' mais ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function falar(texto, aoTerminar = null, textoCompletoOuvirDeNovo = null) {
      if (!faseEstaAtiva()) return;
      ultimaFala = textoCompletoOuvirDeNovo || texto;
      if (typeof Jogo !== 'undefined') Jogo.instrucaoAtual = ultimaFala;

      const meuId = ++idFalaAtual;
      const mascoteFase = document.getElementById('mascote-fase');
      const textoFalado = ajustarTextoFala(texto);

      if (!('speechSynthesis' in window)) {
        if (mascoteFase) mascoteFase.classList.add('falando');
        if (typeof aoTerminar === 'function') {
          agendarTimer(() => {
            if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
            if (mascoteFase) mascoteFase.classList.remove('falando');
            aoTerminar();
          }, 1800);
        }
        return;
      }

      try {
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
        const duracaoMinimaMs = Math.min(12500, Math.max(1150, textoFalado.length * 60));

        const concluir = (ignorarTempoMinimo = false) => {
          if (finalizado || meuId !== idFalaAtual) return;
          finalizado = true;
          if (timerSeguranca) clearTimeout(timerSeguranca);

          const mascoteAtual = document.getElementById('mascote-fase');
          if (mascoteAtual) mascoteAtual.classList.remove('falando');

          if (typeof aoTerminar === 'function' && faseEstaAtiva()) {
            const decorrido = Date.now() - inicioChamada;
            const atraso = ignorarTempoMinimo
              ? 420
              : Math.max(420, duracaoMinimaMs - decorrido + 420);

            agendarTimer(() => {
              if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
              aoTerminar();
            }, atraso);
          }
        };

        const tempoSeguranca = Math.min(28000, Math.max(4500, textoFalado.length * 145));
        timerSeguranca = setTimeout(() => concluir(true), tempoSeguranca);

        agendarTimer(() => {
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

          fala.onend = () => concluir(false);

          fala.onerror = (evento) => {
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
          agendarTimer(() => {
            if (faseEstaAtiva()) aoTerminar();
          }, 1800);
        }
      }
    }

    /* ========================================================================
       TOPO PADRÃO
       ======================================================================== */
    function renderizarTopo() {
      const naParte2 = etapaAtual >= 6;
      const offsetParte = naParte2 ? 6 : 0;
      const bolinhas = Array.from({ length: 6 }, (_, i) => {
        const idxReal = offsetParte + i;
        const classe =
          idxReal < etapaAtual
            ? 'concluida'
            : idxReal === etapaAtual
            ? 'ativa'
            : '';
        return `<span class="f19-bolinha ${classe}"></span>`;
      }).join('');

      const btnReiniciar =
        carregarCheckpoint() >= 6
          ? `<button type="button" class="f19-btn-reiniciar-cp" data-acao="reiniciar-cp" title="Voltar para a Etapa 1">↺ Início</button>`
          : '';

      return `
        <div class="f19-topo">
          <div class="f19-progresso-grupo">
            <span class="f19-badge-parte ${naParte2 ? 'cp' : ''}">
              ${naParte2 ? '🏅 Parte 2/2' : '🏙️ Parte 1/2'}
            </span>
            <div class="f19-bolinhas">${bolinhas}</div>
          </div>
          <div class="f19-acoes-topo">
            ${btnReiniciar}
            <button type="button" class="f19-btn-ouvir" data-acao="ouvir-de-novo">
              🔊 Ouvir de novo
            </button>
          </div>
        </div>
      `;
    }

    function tratarCliqueGlobalTopo(e) {
      const btnOuvir = e.target.closest('[data-acao="ouvir-de-novo"]');
      if (btnOuvir) {
        e.preventDefault();
        tocarSom('clique');
        if (ultimaFala) falar(ultimaFala);
        return true;
      }

      const btnReiniciar = e.target.closest('[data-acao="reiniciar-cp"]');
      if (btnReiniciar) {
        e.preventDefault();
        tocarSom('clique');
        limparCheckpoint();
        etapaAtual = 0;
        renderizarEtapa();
        return true;
      }

      return false;
    }

    /* ========================================================================
       HELPER GENÉRICO PARA RODADAS (EMBARALHA OPÇÕES + TROCA "?" PELO RESULTADO)
       ======================================================================== */
    function renderizarRodadasQuiz({
      tituloEtapa,
      historia,
      dicaCoruja,
      questoes,
      renderVisual,
      aoConcluirEtapa
    }) {
      prepararNovaEtapa();
      let idx = 0;

      function mostrarQuestao() {
        if (!faseEstaAtiva()) return;
        desbloquearInteracao();
        const q = questoes[idx];
        const opcoesEmbaralhadas = embaralhar(q.opcoes);

        area.innerHTML = `
          <div class="fase-container f19-wrapper" style="position:relative; z-index:30; pointer-events:auto;">
            <div class="f19-cartao" style="pointer-events:auto;">
              ${renderizarTopo()}
              <div class="f19-enunciado">${tituloEtapa} (${idx + 1} de ${questoes.length})</div>
              ${historia && idx === 0 ? `<div class="f19-subhistoria">${historia}</div>` : ''}
              ${dicaCoruja ? `<div class="f19-dica-coruja">🦉 ${dicaCoruja}</div>` : ''}

              <div class="f19-palco">
                ${renderVisual(q)}
                <div class="f19-pergunta-texto">
                  ${q.pergunta}
                </div>
                <div class="f19-opcoes-grid">
                  ${opcoesEmbaralhadas
                    .map(
                      (op) =>
                        `<button type="button" class="f19-btn-opcao" data-val="${op}">${op}</button>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="f19-status" id="f19-status">${q.pergunta}</div>
            </div>
          </div>
        `;

        const status = document.getElementById('f19-status');
        falar(q.falaInicial, null, q.falaInicial);

        area.onclick = (e) => {
          if (tratarCliqueGlobalTopo(e)) return;

          const btn = e.target.closest('.f19-btn-opcao');
          if (!btn || bloqueado) return;

          const escolha = String(btn.dataset.val);
          const correto = String(q.correto);

          if (escolha !== correto) {
            tocarSom('erro');
            btn.classList.add('errada');
            if (status) status.textContent = q.falaErro;
            falar(q.falaErro);
            return;
          }

          bloquearInteracao();
          tocarSom('acerto');
          btn.classList.add('correta');

          // Substitui "?" pelo resultado correto em todos os marcadores da tela
          area.querySelectorAll('.f19-incognita').forEach((el) => {
            el.textContent = correto;
            el.classList.add('resolvida');
          });

          if (status) status.textContent = `🎉 ${q.falaAcerto}`;

          falar(
            q.falaAcerto,
            () => {
              if (!faseEstaAtiva()) return;
              idx++;
              if (idx < questoes.length) {
                mostrarQuestao();
              } else {
                aoConcluirEtapa();
              }
            },
            q.falaAcerto
          );
        };
      }

      mostrarQuestao();
    }

    /* ========================================================================
       ETAPA 1: ALIMENTANDO OS COELHOS (DISTRIBUIR CENOURAS + TROCAR "?" PELO RESULTADO)
       ======================================================================== */
    function renderizarEtapa1GruposIguais() {
      prepararNovaEtapa();

      const rodadasCoelhos = [
        { coelhos: 3, porCoelho: 2, somaTexto: '2 + 2 + 2', multTexto: '3 × 2', correto: 6, opcoes: [5, 6, 8] },
        { coelhos: 2, porCoelho: 3, somaTexto: '3 + 3', multTexto: '2 × 3', correto: 6, opcoes: [5, 6, 9] },
        { coelhos: 3, porCoelho: 4, somaTexto: '4 + 4 + 4', multTexto: '3 × 4', correto: 12, opcoes: [10, 12, 16] },
        { coelhos: 4, porCoelho: 2, somaTexto: '2 + 2 + 2 + 2', multTexto: '4 × 2', correto: 8, opcoes: [6, 8, 10] },
        { coelhos: 5, porCoelho: 2, somaTexto: '2 + 2 + 2 + 2 + 2', multTexto: '5 × 2', correto: 10, opcoes: [8, 10, 12] }
      ];

      let idx = 0;

      function mostrarRodadaCoelho() {
        if (!faseEstaAtiva()) return;
        desbloquearInteracao();

        const r = rodadasCoelhos[idx];
        const totalCenouras = r.coelhos * r.porCoelho;
        const qtdPorCoelhoTexto = r.porCoelho === 2 ? 'duas' : String(r.porCoelho);
        const opcoesEmbaralhadas = embaralhar(r.opcoes);

        const slotsPreenchidos = Array.from({ length: r.coelhos }, () =>
          Array(r.porCoelho).fill(false)
        );
        const cenourasUsadas = Array(totalCenouras).fill(false);
        let cenouraArrastada = null;
        let distribuicaoConcluida = false;

        area.innerHTML = `
          <div class="fase-container f19-wrapper" style="position:relative; z-index:30; pointer-events:auto;">
            <div class="f19-cartao" style="pointer-events:auto;">
              ${renderizarTopo()}
              <div class="f19-enunciado">🐇 Alimentando os Coelhos (${idx + 1} de ${rodadasCoelhos.length})</div>
              <div class="f19-subhistoria" id="f19-coelho-banner">
                Arraste ou toque nas <strong>${totalCenouras} cenouras</strong>. Cada coelho deve receber <strong>${r.porCoelho}</strong>.
              </div>

              <div class="f19-palco f19-palco-coelhos">
                <div class="f19-coelhos-grid" id="f19-coelhos-grid">
                  ${Array.from({ length: r.coelhos }, (_, cIdx) => `
                    <div class="f19-coelho-box">
                      ${renderizarCoelhoSVG(cIdx)}
                      <div class="f19-coelho-slots">
                        ${Array.from({ length: r.porCoelho }, (_, sIdx) => `
                          <button
                            type="button"
                            class="f19-slot-cenoura"
                            data-coelho="${cIdx}"
                            data-slot="${sIdx}"
                            aria-label="Espaço ${sIdx + 1} do coelho ${cIdx + 1}"
                          ></button>
                        `).join('')}
                      </div>
                    </div>
                  `).join('')}
                </div>

                <div class="f19-bandeja-cenouras" id="f19-bandeja-cenouras">
                  ${Array.from({ length: totalCenouras }, (_, i) => `
                    <button
                      type="button"
                      class="f19-item-cenoura"
                      draggable="true"
                      data-cenoura-idx="${i}"
                      aria-label="Cenoura ${i + 1}"
                    >🥕</button>
                  `).join('')}
                </div>

                <div id="f19-coelho-pergunta-box" style="display:none; flex-direction:column; align-items:center; gap:6px; width:100%;">
                  <div class="f19-equacao-box">
                    <span>Soma: <strong>${r.somaTexto} = <span class="f19-incognita">?</span></strong></span>
                    <span class="f19-tag-mult">Multiplicação: ${r.multTexto} = <span class="f19-incognita">?</span></span>
                  </div>
                  <div class="f19-pergunta-texto">
                    Quantas cenouras existem ao todo? (${r.multTexto})
                  </div>
                  <div class="f19-opcoes-grid">
                    ${opcoesEmbaralhadas
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-val="${op}">${op}</button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>

              <div class="f19-status" id="f19-status">
                Toque ou arraste cada cenoura para os espaços dos coelhos! (0 de ${totalCenouras})
              </div>
            </div>
          </div>
        `;

        const status = document.getElementById('f19-status');
        const boxPergunta = document.getElementById('f19-coelho-pergunta-box');
        const bandeja = document.getElementById('f19-bandeja-cenouras');

        const falaInicial = `Alimentando os Coelhos! Distribua as ${totalCenouras} cenouras: cada coelho deve receber ${qtdPorCoelhoTexto} cenouras. Você pode arrastar ou tocar nas cenouras!`;
        falar(falaInicial, null, falaInicial);

        function contarPreenchidos() {
          let total = 0;
          slotsPreenchidos.forEach((linha) =>
            linha.forEach((v) => {
              if (v) total++;
            })
          );
          return total;
        }

        function colocarCenouraNoSlot(cIdx, sIdx, idxCenouraOrigem = null) {
          if (distribuicaoConcluida || slotsPreenchidos[cIdx][sIdx]) return;

          let idxUsar = idxCenouraOrigem;
          if (idxUsar === null || cenourasUsadas[idxUsar]) {
            idxUsar = cenourasUsadas.findIndex((u) => !u);
          }
          if (idxUsar === -1) return;

          tocarSom('clique');
          cenourasUsadas[idxUsar] = true;
          slotsPreenchidos[cIdx][sIdx] = true;

          const btnCenoura = area.querySelector(`.f19-item-cenoura[data-cenoura-idx="${idxUsar}"]`);
          if (btnCenoura) {
            btnCenoura.classList.add('usada');
            btnCenoura.disabled = true;
          }

          const slotEl = area.querySelector(
            `.f19-slot-cenoura[data-coelho="${cIdx}"][data-slot="${sIdx}"]`
          );
          if (slotEl) {
            slotEl.classList.add('preenchido');
            slotEl.textContent = '🥕';
          }

          const qtd = contarPreenchidos();
          if (status) {
            status.textContent = `Cenouras entregues: ${qtd} de ${totalCenouras}`;
          }

          if (qtd >= totalCenouras) {
            distribuicaoConcluida = true;
            if (bandeja) bandeja.style.display = 'none';
            if (boxPergunta) boxPergunta.style.display = 'flex';
            const falaPergunta = `Muito bem! Cada um dos ${r.coelhos} coelhos recebeu ${qtdPorCoelhoTexto} cenouras: ${r.somaTexto}. Quantas cenouras existem ao todo?`;
            if (status) {
              status.textContent = `Agora responda: ${r.somaTexto} (${r.multTexto}) = ?`;
            }
            falar(falaPergunta, null, falaPergunta);
          }
        }

        function colocarCenouraNoProximoSlotLivre(idxCenouraOrigem) {
          for (let c = 0; c < r.coelhos; c++) {
            for (let s = 0; s < r.porCoelho; s++) {
              if (!slotsPreenchidos[c][s]) {
                colocarCenouraNoSlot(c, s, idxCenouraOrigem);
                return;
              }
            }
          }
        }

        area.querySelectorAll('.f19-item-cenoura').forEach((item) => {
          item.ondragstart = (ev) => {
            cenouraArrastada = Number(item.dataset.cenouraIdx);
            if (ev.dataTransfer) {
              ev.dataTransfer.setData('text/plain', String(cenouraArrastada));
            }
          };
        });

        area.querySelectorAll('.f19-slot-cenoura').forEach((slot) => {
          slot.ondragover = (ev) => {
            ev.preventDefault();
            slot.classList.add('hover-drop');
          };
          slot.ondragleave = () => {
            slot.classList.remove('hover-drop');
          };
          slot.ondrop = (ev) => {
            ev.preventDefault();
            slot.classList.remove('hover-drop');
            const cIdx = Number(slot.dataset.coelho);
            const sIdx = Number(slot.dataset.slot);
            colocarCenouraNoSlot(cIdx, sIdx, cenouraArrastada);
            cenouraArrastada = null;
          };
        });

        area.onclick = (e) => {
          if (tratarCliqueGlobalTopo(e)) return;
          if (bloqueado) return;

          const btnCenoura = e.target.closest('.f19-item-cenoura');
          if (btnCenoura && !btnCenoura.classList.contains('usada')) {
            const cOrigem = Number(btnCenoura.dataset.cenouraIdx);
            colocarCenouraNoProximoSlotLivre(cOrigem);
            return;
          }

          const btnSlot = e.target.closest('.f19-slot-cenoura');
          if (btnSlot && !btnSlot.classList.contains('preenchido')) {
            const cIdx = Number(btnSlot.dataset.coelho);
            const sIdx = Number(btnSlot.dataset.slot);
            colocarCenouraNoSlot(cIdx, sIdx, null);
            return;
          }

          const btnOpcao = e.target.closest('.f19-btn-opcao');
          if (btnOpcao && distribuicaoConcluida) {
            const escolha = Number(btnOpcao.dataset.val);
            if (escolha !== r.correto) {
              tocarSom('erro');
              btnOpcao.classList.add('errada');
              const msgErro = `Conte todas as cenouras dos ${r.coelhos} coelhos: ${r.somaTexto}!`;
              if (status) status.textContent = msgErro;
              falar(msgErro);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btnOpcao.classList.add('correta');

            // Troca "?" pelo resultado correto na soma e na multiplicação
            area.querySelectorAll('.f19-incognita').forEach((el) => {
              el.textContent = String(r.correto);
              el.classList.add('resolvida');
            });

            const msgAcerto = `Isso mesmo! ${r.somaTexto} é igual a ${r.correto}! Quando os grupos são iguais, ${r.multTexto} é igual a ${r.correto}!`;
            if (status) status.textContent = `🎉 ${msgAcerto}`;

            falar(
              msgAcerto,
              () => {
                if (!faseEstaAtiva()) return;
                idx++;
                if (idx < rodadasCoelhos.length) {
                  mostrarRodadaCoelho();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              },
              msgAcerto
            );
          }
        };
      }

      mostrarRodadaCoelho();
    }

    /* ========================================================================
       ETAPA 2: TEATRO DAS CADEIRAS (PALCO + POLTRONAS VERMELHAS)
       ======================================================================== */
    function renderizarEtapa2LinhasColunas() {
      prepararNovaEtapa();

      const missoes = [
        { filas: 4, cols: 3, opcoes: [7, 12, 15] },
        { filas: 3, cols: 2, opcoes: [5, 6, 8] },
        { filas: 4, cols: 2, opcoes: [6, 8, 10] },
        { filas: 5, cols: 3, opcoes: [8, 15, 18] }
      ];

      let idx = 0;

      function mostrarMissao() {
        if (!faseEstaAtiva()) return;
        desbloquearInteracao();
        const m = missoes[idx];
        const total = m.filas * m.cols;
        const opcoesEmbaralhadas = embaralhar(m.opcoes);
        let colocadas = 0;
        const estadoCadeiras = Array.from({ length: m.filas }, () =>
          Array(m.cols).fill(false)
        );

        area.innerHTML = `
          <div class="fase-container f19-wrapper" style="position:relative; z-index:30; pointer-events:auto;">
            <div class="f19-cartao" style="pointer-events:auto;">
              ${renderizarTopo()}
              <div class="f19-enunciado">🎭 Etapa 2: Teatro das Cadeiras (${idx + 1} de ${missoes.length})</div>
              <div class="f19-dica-coruja">
                🦉 Organização retangular: <strong>${m.filas} filas</strong> × <strong>${m.cols} cadeiras</strong> em cada fila!
              </div>

              <div class="f19-palco">
                <div style="font-size:0.84rem; font-weight:700; color:#475569; text-align:center;">
                  Toque nos espaços vazios (ou no botão) para colocar as cadeiras nas ${m.filas} filas:
                </div>

                ${renderizarPalcoTeatroSVG()}

                <div class="f19-teatro-grade" id="f19-teatro-grade">
                  ${estadoCadeiras
                    .map(
                      (linha, r) => `
                    <div class="f19-teatro-fila">
                      <span class="f19-fila-tag">Fila ${r + 1}:</span>
                      ${linha
                        .map(
                          (_, c) =>
                            `<button type="button" class="f19-cadeira-btn" data-r="${r}" data-c="${c}">➕</button>`
                        )
                        .join('')}
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <button type="button" class="f19-btn-acao-primaria" id="f19-btn-completar-teatro">
                  🪑 Completar todas as cadeiras
                </button>

                <div id="f19-teatro-pergunta-box" style="display:none; flex-direction:column; align-items:center; gap:6px; width:100%;">
                  <div class="f19-equacao-box">
                    <span>${m.filas} filas × ${m.cols} cadeiras = <span class="f19-incognita">?</span></span>
                  </div>
                  <div class="f19-opcoes-grid">
                    ${opcoesEmbaralhadas
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-val="${op}">${op}</button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>

              <div class="f19-status" id="f19-status">
                Monte ${m.filas} filas com ${m.cols} cadeiras em cada fila!
              </div>
            </div>
          </div>
        `;

        const status = document.getElementById('f19-status');
        const boxPergunta = document.getElementById('f19-teatro-pergunta-box');
        const btnCompletar = document.getElementById('f19-btn-completar-teatro');

        const falaInicio = `Vamos organizar o teatro! Monte ${m.filas} filas com ${m.cols} cadeiras em cada fila. Toque nos espaços ou no botão para colocar as cadeiras!`;
        falar(falaInicio, null, falaInicio);

        function liberarPerguntaTeatro() {
          if (btnCompletar) btnCompletar.style.display = 'none';
          if (boxPergunta) boxPergunta.style.display = 'flex';
          const falaQ = `Muito bem! Temos ${m.filas} filas com ${m.cols} cadeiras. Quanto é ${m.filas} vezes ${m.cols}?`;
          if (status) status.textContent = `Quantas cadeiras existem no teatro? (${m.filas} × ${m.cols})`;
          falar(falaQ, null, falaQ);
        }

        area.onclick = (e) => {
          if (tratarCliqueGlobalTopo(e)) return;
          if (bloqueado) return;

          const btnCadeira = e.target.closest('.f19-cadeira-btn');
          if (btnCadeira && !btnCadeira.classList.contains('preenchida')) {
            tocarSom('clique');
            btnCadeira.classList.add('preenchida');
            btnCadeira.innerHTML = renderizarPoltronaTeatroSVG();
            colocadas++;
            if (status) status.textContent = `Cadeiras colocadas: ${colocadas} de ${total}`;
            if (colocadas >= total) liberarPerguntaTeatro();
            return;
          }

          if (e.target.closest('#f19-btn-completar-teatro')) {
            tocarSom('clique');
            area.querySelectorAll('.f19-cadeira-btn').forEach((btn) => {
              btn.classList.add('preenchida');
              btn.innerHTML = renderizarPoltronaTeatroSVG();
            });
            colocadas = total;
            liberarPerguntaTeatro();
            return;
          }

          const btnOpcao = e.target.closest('.f19-btn-opcao');
          if (btnOpcao) {
            const val = Number(btnOpcao.dataset.val);
            if (val !== total) {
              tocarSom('erro');
              btnOpcao.classList.add('errada');
              const dica = `Conte as cadeiras nas ${m.filas} filas de ${m.cols}!`;
              if (status) status.textContent = dica;
              falar(dica);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btnOpcao.classList.add('correta');
            area.querySelectorAll('.f19-incognita').forEach((el) => {
              el.textContent = String(total);
              el.classList.add('resolvida');
            });

            const falaFim = `Isso mesmo! ${m.filas} vezes ${m.cols} é igual a ${total} cadeiras!`;
            if (status) status.textContent = `🎉 ${falaFim}`;

            falar(
              falaFim,
              () => {
                if (!faseEstaAtiva()) return;
                idx++;
                if (idx < missoes.length) {
                  mostrarMissao();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              },
              falaFim
            );
          }
        };
      }

      mostrarMissao();
    }

    /* ========================================================================
       ETAPA 3: MÁQUINA DO DOBRO COM 20 BLOQUINHOS INTERATIVOS
       ======================================================================== */
    function renderizarEtapa3Dobro() {
      prepararNovaEtapa();

      const missoesDobro = [
        { alvo: 4, opcoes: [6, 8, 10], chefe: false },
        { alvo: 3, opcoes: [5, 6, 9], chefe: false },
        { alvo: 5, opcoes: [7, 10, 15], chefe: false },
        { alvo: 7, opcoes: [12, 14, 16], chefe: false },
        { alvo: 9, opcoes: [16, 18, 20], chefe: false },
        { alvo: 11, opcoes: [20, 22, 24], chefe: true },
        { alvo: 12, opcoes: [22, 24, 26], chefe: true },
        { alvo: 15, opcoes: [25, 30, 35], chefe: true },
        { alvo: 20, opcoes: [30, 40, 50], chefe: true }
      ];

      let idx = 0;

      function mostrarMissaoDobro() {
        if (!faseEstaAtiva()) return;
        desbloquearInteracao();

        const m = missoesDobro[idx];
        const opcoesEmbaralhadas = embaralhar(m.opcoes);
        let blocosNaEntrada = 0;

        function atualizarVisualMaquina() {
          const elEntradaCont = document.getElementById('f19-maq-entrada-cont');
          const elEntradaVisual = document.getElementById('f19-maq-entrada-blocos');
          const elSaidaVisual = document.getElementById('f19-maq-saida-blocos');
          const elPerguntaBox = document.getElementById('f19-maq-pergunta-box');
          const btnLimpar = document.getElementById('f19-btn-limpar-blocos');
          const btnColocarAlvo = document.getElementById('f19-btn-colocar-alvo');

          if (elEntradaCont) elEntradaCont.textContent = String(blocosNaEntrada);
          if (elEntradaVisual) {
            elEntradaVisual.innerHTML = Array.from(
              { length: blocosNaEntrada },
              () => `<span class="f19-bloco-amarelo"></span>`
            ).join('');
          }

          if (btnLimpar) btnLimpar.disabled = blocosNaEntrada === 0;

          if (blocosNaEntrada === m.alvo) {
            if (btnColocarAlvo) btnColocarAlvo.style.display = 'none';
            if (elSaidaVisual) {
              elSaidaVisual.innerHTML = `<span class="f19-maq-interrogacao f19-incognita">?</span>`;
            }
            if (elPerguntaBox) elPerguntaBox.style.display = 'flex';
          } else {
            if (btnColocarAlvo) btnColocarAlvo.style.display = 'inline-flex';
            if (elSaidaVisual) {
              elSaidaVisual.innerHTML = `<span class="f19-maq-aguardando">Coloque ${m.alvo} blocos</span>`;
            }
            if (elPerguntaBox) elPerguntaBox.style.display = 'none';
          }
        }

        area.innerHTML = `
          <div class="fase-container f19-wrapper" style="position:relative; z-index:30; pointer-events:auto;">
            <div class="f19-cartao" style="pointer-events:auto;">
              ${renderizarTopo()}
              <div class="f19-enunciado">⚙️ Etapa 3: Máquina do Dobro (${idx + 1} de ${missoesDobro.length})</div>
              <div class="f19-dica-coruja">
                🦉 ${m.chefe ? `<strong>Mini-Chefe!</strong> Coloque <strong>${m.alvo} bloquinhos</strong> na máquina!` : `Coloque <strong>${m.alvo} bloquinhos</strong> na esteira de entrada (2 × ${m.alvo}).`}
              </div>

              <div class="f19-palco">
                <!-- Bandeja com 20 bloquinhos disponíveis para a criança -->
                <div class="f19-bandeja-blocos-wrap">
                  <div class="f19-bandeja-blocos-header">
                    <span>Toque nos bloquinhos para colocar na máquina (<strong><span id="f19-maq-entrada-cont">0</span> / ${m.alvo}</strong>):</span>
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="f19-btn-mini" id="f19-btn-colocar-alvo">⚡ Colocar ${m.alvo}</button>
                      <button type="button" class="f19-btn-mini sec" id="f19-btn-limpar-blocos">↺ Zerar</button>
                    </div>
                  </div>
                  <div class="f19-bandeja-20-blocos" id="f19-bandeja-20-blocos">
                    ${Array.from(
                      { length: 20 },
                      (_, i) =>
                        `<button type="button" class="f19-bloco-btn" data-bloco-idx="${i}" aria-label="Bloquinho ${i + 1}"></button>`
                    ).join('')}
                  </div>
                </div>

                <!-- Máquina do Dobro com Esteira de Entrada e Saída -->
                <div class="f19-maquina-lúdica">
                  <div class="f19-esteira-lado">
                    <span class="f19-esteira-tag">ENTRA (${m.alvo})</span>
                    <div class="f19-esteira-blocos-grid" id="f19-maq-entrada-blocos"></div>
                    <div class="f19-esteira-rolos"><span></span><span></span><span></span></div>
                  </div>

                  <div class="f19-corpo-maquina">
                    <div class="f19-sirene-maquina"></div>
                    <div class="f19-visor-corpo">DOBRO<br><span>(× 2)</span></div>
                    <div class="f19-engrenagens-linha">⚙️⚙️⚙️</div>
                  </div>

                  <div class="f19-esteira-lado">
                    <span class="f19-esteira-tag">SAI (2 × ${m.alvo})</span>
                    <div class="f19-esteira-blocos-grid" id="f19-maq-saida-blocos"></div>
                    <div class="f19-esteira-rolos"><span></span><span></span><span></span></div>
                  </div>
                </div>

                <!-- Pergunta após colocar os bloquinhos -->
                <div id="f19-maq-pergunta-box" style="display:none; flex-direction:column; align-items:center; gap:6px; width:100%;">
                  <div class="f19-pergunta-texto">
                    Entraram ${m.alvo} bloquinhos na Máquina do Dobro. Quantos sairão? (2 × ${m.alvo} = <span class="f19-incognita">?</span>)
                  </div>
                  <div class="f19-opcoes-grid">
                    ${opcoesEmbaralhadas
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-val="${op}">${op}</button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>

              <div class="f19-status" id="f19-status">
                Toque nos bloquinhos acima para colocar ${m.alvo} na máquina!
              </div>
            </div>
          </div>
        `;

        atualizarVisualMaquina();

        const status = document.getElementById('f19-status');
        const falaInicio = `Máquina do Dobro! Coloque ${m.alvo} bloquinhos na entrada da máquina!`;
        falar(falaInicio, null, falaInicio);

        function sincronizarBandeja() {
          area.querySelectorAll('.f19-bloco-btn').forEach((b, i) => {
            b.classList.toggle('usado', i < blocosNaEntrada);
          });
          atualizarVisualMaquina();

          if (blocosNaEntrada === m.alvo) {
            const falaQ = `Entraram ${m.alvo} bloquinhos na Máquina do Dobro. Quantos sairão?`;
            if (status) status.textContent = falaQ;
            falar(falaQ, null, falaQ);
          } else if (blocosNaEntrada > m.alvo) {
            const aviso = `Opa! Passou de ${m.alvo}. Toque em Zerar ou tire bloquinhos até ficar ${m.alvo}!`;
            if (status) status.textContent = aviso;
          } else {
            if (status) status.textContent = `Você colocou ${blocosNaEntrada} de ${m.alvo} bloquinhos.`;
          }
        }

        area.onclick = (e) => {
          if (tratarCliqueGlobalTopo(e)) return;
          if (bloqueado) return;

          const btnBloco = e.target.closest('.f19-bloco-btn');
          if (btnBloco) {
            tocarSom('clique');
            if (btnBloco.classList.contains('usado')) {
              blocosNaEntrada = Math.max(0, blocosNaEntrada - 1);
            } else if (blocosNaEntrada < 20) {
              blocosNaEntrada++;
            }
            sincronizarBandeja();
            return;
          }

          if (e.target.closest('#f19-btn-colocar-alvo')) {
            tocarSom('clique');
            blocosNaEntrada = m.alvo;
            sincronizarBandeja();
            return;
          }

          if (e.target.closest('#f19-btn-limpar-blocos')) {
            tocarSom('clique');
            blocosNaEntrada = 0;
            sincronizarBandeja();
            return;
          }

          const btnOpcao = e.target.closest('.f19-btn-opcao');
          if (btnOpcao && blocosNaEntrada === m.alvo) {
            const escolha = Number(btnOpcao.dataset.val);
            const correto = m.alvo * 2;
            if (escolha !== correto) {
              tocarSom('erro');
              btnOpcao.classList.add('errada');
              const msgErro = `Dobro é multiplicar por 2! Quanto é ${m.alvo} mais ${m.alvo}?`;
              if (status) status.textContent = msgErro;
              falar(msgErro);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btnOpcao.classList.add('correta');

            // Mostra os bloquinhos dobrados saindo na esteira da direita e troca "?" pelo resultado
            const elSaidaVisual = document.getElementById('f19-maq-saida-blocos');
            if (elSaidaVisual) {
              elSaidaVisual.innerHTML = Array.from(
                { length: correto },
                () => `<span class="f19-bloco-amarelo saida"></span>`
              ).join('');
            }
            area.querySelectorAll('.f19-incognita').forEach((el) => {
              el.textContent = String(correto);
              el.classList.add('resolvida');
            });

            const msgAcerto = `Perfeito! Entraram ${m.alvo} bloquinhos e saíram ${correto}, porque o dobro de ${m.alvo} é ${correto}!`;
            if (status) status.textContent = `🎉 ${msgAcerto}`;

            falar(
              msgAcerto,
              () => {
                if (!faseEstaAtiva()) return;
                idx++;
                if (idx < missoesDobro.length) {
                  mostrarMissaoDobro();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              },
              msgAcerto
            );
          }
        };
      }

      mostrarMissaoDobro();
    }

    /* ========================================================================
       ETAPA 4: TABUADA DO 2 LÚDICA (N × 2 PULOS AGRUPADOS DE 2 EM 2 POR COR)
       ======================================================================== */
    function renderizarEtapa4Tabuada2() {
      const coresArcos = [
        '#ef4444', // 2
        '#3b82f6', // 4
        '#22c55e', // 6
        '#a855f7', // 8
        '#f59e0b', // 10
        '#ec4899', // 12
        '#06b6d4', // 14
        '#84cc16', // 16
        '#f97316', // 18
        '#6366f1'  // 20
      ];

      const questoes = [
        { mult: 4, correto: 8, opcoes: [6, 8, 10] },
        { mult: 6, correto: 12, opcoes: [10, 12, 14] },
        { mult: 7, correto: 14, opcoes: [12, 14, 16] },
        { mult: 8, correto: 16, opcoes: [14, 16, 18] },
        { mult: 10, correto: 20, opcoes: [18, 20, 22] }
      ].map((item) => ({
        ...item,
        pergunta: `O coelho deu ${item.mult} saltos de 2 em 2 (${item.mult} grupos de 2 pulos). Quanto é ${item.mult} × 2?`,
        falaInicial: `Corrida dos Coelhos! Cada cor mostra 2 pulos. Temos ${item.mult} grupos de 2 pulos. Onde o coelho chegou? Quanto é ${item.mult} vezes 2?`,
        falaAcerto: `Isso! ${item.mult} grupos de 2 pulos chegam no ${item.correto}! E veja: ${item.correto} é um número par!`,
        falaErro: `Conte de 2 em 2 em cada par colorido até chegar no ponto de interrogação!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🐇 Etapa 4: Tabuada do 2 (Pulos de 2 em 2)',
        dicaCoruja: 'Dica da Coruja: Cada cor tem 2 pulos! Todo resultado da tabuada do 2 é PAR!',
        questoes,
        renderVisual: (q) => {
          // Agora desenha q.mult pares de 2 pulos = total de (q.mult * 2) arcos!
          const paresHTML = Array.from({ length: q.mult }, (_, parIdx) => {
            const cor = coresArcos[parIdx % coresArcos.length];
            const valorNoFimDaCor = (parIdx + 1) * 2;
            const ehUltimo = parIdx === q.mult - 1;

            return `
              <div class="f19-par-pulo">
                <div class="f19-par-arcos">
                  <span class="f19-arco-pulo" style="border-color:${cor};"></span>
                  <span class="f19-arco-pulo" style="border-color:${cor};"></span>
                </div>
                <div class="f19-marco-cor ${ehUltimo ? 'alvo' : ''}" style="border-color:${cor};">
                  ${ehUltimo ? `<span class="f19-incognita">?</span>` : valorNoFimDaCor}
                </div>
              </div>
            `;
          }).join('');

          return `
            <div class="f19-cenario-pulos">
              <div class="f19-gramado-pulos">
                <div class="f19-coelho-corredor">${renderizarCoelhoSVG(0)}</div>
                <div class="f19-pares-container">
                  ${paresHTML}
                </div>
              </div>

              <div class="f19-equacao-box">
                <span>${q.mult} grupos de 2 pulos</span>
                <span class="f19-tag-mult">${q.mult} × 2 = <span class="f19-incognita">?</span></span>
              </div>
            </div>
          `;
        },
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 5: FOGUETES ESPACIAIS COM 3 ALIENÍGENAS (O TRIPLO)
       ======================================================================== */
    function renderizarEtapa5Triplo() {
      const questoes = [4, 2, 3, 5, 6, 7].map((n) => ({
        foguetes: n,
        correto: n * 3,
        opcoes: [n * 3 - 2, n * 3, n * 3 + 3],
        pergunta: `${n} foguetes com 3 alienígenas cada (Triplo de ${n}). Quantos alienígenas ao todo?`,
        falaInicial: `Foguetes Espaciais! Cada foguete leva 3 alienígenas. Temos ${n} foguetes. Qual é o triplo de ${n}?`,
        falaAcerto: `Decolagem perfeita! O triplo de ${n} é ${n * 3}, porque ${n} vezes 3 é igual a ${n * 3}!`,
        falaErro: `Cada foguete tem 3 alienígenas. Conte de 3 em 3 nos ${n} foguetes!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🚀 Etapa 5: Foguetes Espaciais (O Triplo)',
        dicaCoruja: 'Triplo = multiplicar por 3 (3 grupos iguais)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.foguetes }, (_, i) => `
              <div class="f19-grupo-card f19-card-foguete">
                ${renderizarFogueteAliensSVG()}
                <div class="f19-grupo-label">Foguete ${i + 1} (3 aliens)</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Triplo de ${q.foguetes}:</span>
            <span class="f19-tag-mult">${q.foguetes} × 3 = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 6: ESTAÇÃO ESPACIAL (ÔNIBUS ESPACIAIS DECOLANDO)
       ======================================================================== */
    function renderizarEtapa6Tabuada3() {
      const questoes = [
        { mult: 2, correto: 6, opcoes: [5, 6, 9] },
        { mult: 3, correto: 9, opcoes: [6, 9, 12] },
        { mult: 4, correto: 12, opcoes: [9, 12, 15] },
        { mult: 5, correto: 15, opcoes: [12, 15, 18] },
        { mult: 6, correto: 18, opcoes: [15, 18, 21] }
      ].map((item) => ({
        ...item,
        pergunta: `Estação Espacial: ${item.mult} esquadrões com 3 ônibus espaciais cada (${item.mult} × 3). Total de naves?`,
        falaInicial: `Estação Espacial! Temos ${item.mult} grupos de 3 ônibus espaciais. Quanto é ${item.mult} vezes 3?`,
        falaAcerto: `Excelente! ${item.mult} vezes 3 é igual a ${item.correto}!`,
        falaErro: `Conte os ônibus espaciais de 3 em 3 nos ${item.mult} grupos!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🛸 Etapa 6: Estação Espacial (Tabuada do 3)',
        dicaCoruja: 'Na tabuada do 3, somamos de 3 em 3: 3, 6, 9, 12, 15, 18...',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.mult }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-onibus-trio">
                  ${renderizarOnibusEspacialSVG()}
                  ${renderizarOnibusEspacialSVG()}
                  ${renderizarOnibusEspacialSVG()}
                </div>
                <div class="f19-grupo-label">Esquadrão ${i + 1}</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.mult} × 3 = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          salvarCheckpoint(6);
          mostrarTelaCheckpoint();
        }
      });
    }

    /* ========================================================================
       TELA DE CHECKPOINT
       ======================================================================== */
    function mostrarTelaCheckpoint() {
      prepararNovaEtapa();
      tocarSom('checkpoint');

      area.innerHTML = `
        <div class="fase-container f19-wrapper" style="position:relative; z-index:30; pointer-events:auto;">
          <div class="f19-cartao" style="pointer-events:auto;">
            ${renderizarTopo()}
            <div class="f19-enunciado">🏅 Checkpoint Alcançado! (Metade da Missão Salva)</div>

            <div class="f19-checkpoint-box">
              <div style="font-size:2.4rem;">🦉🏅🏙️</div>
              <div style="font-size:1.05rem; font-weight:800; color:#854d0e;">
                Parabéns! Você completou as 6 primeiras etapas!
              </div>
              <div style="font-size:0.9rem; color:#713f12; max-width:520px;">
                Seu progresso foi <strong>salvo automaticamente</strong>! Você já domina grupos iguais, linhas e colunas, dobro, triplo e as tabuadas do 2 e do 3.<br>
                Agora vamos para a <strong>Parte 2</strong>: Quádruplo, Quíntuplo e Tabuadas do 4 e do 5!
              </div>
              <button type="button" class="f19-btn-acao-primaria" id="f19-btn-continuar-cp">
                Continuar para a Parte 2 ▶
              </button>
            </div>
          </div>
        </div>
      `;

      const falaCp =
        'Parabéns! Checkpoint alcançado e salvo! Você já completou metade da Cidade dos Agrupamentos. Toque em Continuar para descobrir o quádruplo, o quíntuplo e as tabuadas do 4 e do 5!';
      falar(falaCp, null, falaCp);

      area.onclick = (e) => {
        if (tratarCliqueGlobalTopo(e)) return;
        if (e.target.closest('#f19-btn-continuar-cp')) {
          tocarSom('clique');
          etapaAtual = 6;
          renderizarEtapa();
        }
      };
    }

    /* ========================================================================
       ETAPA 7: O QUÁDRUPLO - OFICINA DOS ROBÔS 🤖
       ======================================================================== */
    function renderizarEtapa7Quadruplo() {
      const questoes = [3, 2, 4, 5, 6].map((n) => ({
        robos: n,
        correto: n * 4,
        opcoes: [n * 4 - 4, n * 4, n * 4 + 4],
        pergunta: `Cada robô tem 4 rodas. Em ${n} robôs (Quádruplo de ${n}), quantas rodas existem?`,
        falaInicial: `Oficina dos Robôs! Cada robô precisa de 4 rodas. Temos ${n} robôs. Qual é o quádruplo de ${n}?`,
        falaAcerto: `Isso mesmo! O quádruplo de ${n} é ${n * 4}, porque ${n} vezes 4 é igual a ${n * 4}!`,
        falaErro: `Cada robô tem 4 rodas. Conte de 4 em 4 nos ${n} robôs!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🤖 Etapa 7: Oficina dos Robôs (O Quádruplo)',
        dicaCoruja: 'Quádruplo = multiplicar por 4 (4 grupos iguais)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.robos }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">🤖<br>⚙️⚙️⚙️⚙️</div>
                <div class="f19-grupo-label">Robô ${i + 1}</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Quádruplo de ${q.robos}</span>
            <span class="f19-tag-mult">${q.robos} × 4 = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 8: TABUADA DO 4 - GARAGEM DOS ROBÔS 🚗
       ======================================================================== */
    function renderizarEtapa8Tabuada4() {
      const questoes = [
        { b: 2, dobro: 4, correto: 8, opcoes: [6, 8, 12] },
        { b: 4, dobro: 8, correto: 16, opcoes: [12, 16, 20] },
        { b: 5, dobro: 10, correto: 20, opcoes: [15, 20, 25] },
        { b: 6, dobro: 12, correto: 24, opcoes: [20, 24, 28] }
      ].map((item) => ({
        ...item,
        pergunta: `Garagem dos Robôs: Quanto é 4 × ${item.b}? (Dica: o dobro de ${item.b} é ${item.dobro}!)`,
        falaInicial: `Garagem dos Robôs! Use o truque do dobro do dobro: 2 vezes ${item.b} é ${item.dobro}. Então quanto é 4 vezes ${item.b}?`,
        falaAcerto: `Genial! O dobro de ${item.dobro} é ${item.correto}! Por isso 4 vezes ${item.b} é igual a ${item.correto}!`,
        falaErro: `Calcule o dobro de ${item.dobro}: quanto é ${item.dobro} mais ${item.dobro}?`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🚗 Etapa 8: Garagem dos Robôs (Tabuada do 4)',
        dicaCoruja: 'Truque da Coruja: Tabuada do 4 é o DOBRO DO DOBRO!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-maquina-box">
            <div class="f19-visor-maq">
              <small>1º Dobro (2×${q.b})</small>
              <strong>${q.dobro}</strong>
            </div>
            <div class="f19-engrenagem-maq">
              ⚙️ DOBRO DE NOVO<br>(× 2)
            </div>
            <div class="f19-visor-maq">
              <small>4 × ${q.b}</small>
              <strong class="f19-incognita">?</strong>
            </div>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 9: O QUÍNTUPLO - MÃOZINHA MÁGICA ✋
       ======================================================================== */
    function renderizarEtapa9Quintuplo() {
      const questoes = [4, 2, 3, 5, 6].map((n) => ({
        maos: n,
        correto: n * 5,
        opcoes: [n * 5 - 5, n * 5, n * 5 + 5],
        pergunta: `Cada mão tem 5 dedos. Em ${n} mãos (Quíntuplo de ${n}), quantos dedos temos?`,
        falaInicial: `Mãozinha Mágica! Cada mão tem 5 dedos. Temos ${n} mãos. Qual é o quíntuplo de ${n}?`,
        falaAcerto: `Muito bem! O quíntuplo de ${n} é ${n * 5}, porque ${n} vezes 5 é igual a ${n * 5}!`,
        falaErro: `Conte os dedos de 5 em 5 nas ${n} mãos!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '✋ Etapa 9: Mãozinha Mágica (O Quíntuplo)',
        dicaCoruja: 'Quíntuplo = multiplicar por 5 (5 grupos iguais)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.maos }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">✋</div>
                <div class="f19-grupo-label">Mão ${i + 1} (5 dedos)</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Quíntuplo de ${q.maos}</span>
            <span class="f19-tag-mult">${q.maos} × 5 = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 10: TABUADA DO 5 - COLETANDO MOEDAS 🪙
       ======================================================================== */
    function renderizarEtapa10Tabuada5() {
      const seq5 = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
      const questoes = [
        { mult: 3, correto: 15, opcoes: [12, 15, 20] },
        { mult: 6, correto: 30, opcoes: [25, 30, 35] },
        { mult: 7, correto: 35, opcoes: [30, 35, 40] },
        { mult: 9, correto: 45, opcoes: [40, 45, 50] },
        { mult: 10, correto: 50, opcoes: [45, 50, 55] }
      ].map((item) => ({
        ...item,
        pergunta: `Cada moeda vale 5 pontos. Coletando ${item.mult} moedas (${item.mult} × 5), quantos pontos você faz?`,
        falaInicial: `Coletando Moedas! Cada moeda vale 5 pontos. Se você pegar ${item.mult} moedas, quanto é ${item.mult} vezes 5?`,
        falaAcerto: `Perfeito! ${item.mult} vezes 5 é igual a ${item.correto}! Veja que termina em ${item.correto % 10}!`,
        falaErro: `Conte de 5 em 5 na trilha das moedas até a ${item.mult}ª moeda!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🪙 Etapa 10: Coletando Moedas (Tabuada do 5)',
        dicaCoruja: 'Dica da Coruja: Todo resultado da tabuada do 5 termina em 0 ou 5!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-trilha-pulos">
            ${seq5
              .map((num, idx) => {
                const nMoeda = idx + 1;
                const cls =
                  nMoeda === q.mult ? 'alvo' : nMoeda < q.mult ? 'ativo' : '';
                return `<div class="f19-pulo-item ${cls}">${
                  nMoeda === q.mult ? `🪙 <span class="f19-incognita">?</span>` : num
                }</div>`;
              })
              .join('')}
          </div>
          <div class="f19-equacao-box">
            <span>${q.mult} moedas de 5 pontos</span>
            <span class="f19-tag-mult">${q.mult} × 5 = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 11: DESAFIO DOS AGRUPAMENTOS
       ======================================================================== */
    function renderizarEtapa11DesafioAgrupamentos() {
      const questoes = [
        { a: 2, b: 8, emoji: '🐇', correto: 16, opcoes: [14, 16, 18] },
        { a: 3, b: 4, emoji: '🚀', correto: 12, opcoes: [9, 12, 15] },
        { a: 4, b: 6, emoji: '🤖', correto: 24, opcoes: [20, 24, 28] },
        { a: 5, b: 7, emoji: '🪙', correto: 35, opcoes: [30, 35, 40] },
        { a: 4, b: 3, emoji: '🚗', correto: 12, opcoes: [8, 12, 16] },
        { a: 5, b: 4, emoji: '✋', correto: 20, opcoes: [15, 20, 25] }
      ].map((item) => ({
        ...item,
        pergunta: `Desafio dos Agrupamentos: Quanto é ${item.a} × ${item.b}?`,
        falaInicial: `Desafio dos Agrupamentos! Quanto é ${item.a} vezes ${item.b}?`,
        falaAcerto: `Mandou muito bem! ${item.a} vezes ${item.b} é igual a ${item.correto}!`,
        falaErro: `Pense em ${item.a} grupos de ${item.b} e tente novamente!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🧩 Etapa 11: Desafio dos Agrupamentos',
        dicaCoruja: 'Misturando as tabuadas do 2, 3, 4 e 5!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.a }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">${q.emoji.repeat(Math.min(q.b, 5))}${q.b > 5 ? ` +${q.b - 5}` : ''}</div>
                <div class="f19-grupo-label">${q.b} itens</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.a} × ${q.b} = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 12: CHEFE FINAL - SALVE A CIDADE DOS AGRUPAMENTOS 🏆
       ======================================================================== */
    function renderizarEtapa12ChefeFinal() {
      const desafios = [
        { enun: 'Qual é o DOBRO de 9?', conta: '2 × 9', correto: 18, opcoes: [16, 18, 20] },
        { enun: 'Qual é o TRIPLO de 4?', conta: '3 × 4', correto: 12, opcoes: [8, 12, 16] },
        { enun: 'Qual é o QUÁDRUPLO de 5?', conta: '4 × 5', correto: 20, opcoes: [15, 20, 25] },
        { enun: 'Qual é o QUÍNTUPLO de 3?', conta: '5 × 3', correto: 15, opcoes: [12, 15, 18] },
        { enun: 'Resolva: 2 × 7', conta: '2 × 7', correto: 14, opcoes: [12, 14, 16] },
        { enun: 'Resolva: 3 × 5', conta: '3 × 5', correto: 15, opcoes: [10, 15, 20] },
        { enun: 'Resolva: 4 × 4', conta: '4 × 4', correto: 16, opcoes: [12, 16, 20] },
        { enun: 'Resolva: 5 × 6', conta: '5 × 6', correto: 30, opcoes: [25, 30, 35] },
        { enun: 'Qual é o DOBRO de 12?', conta: '2 × 12', correto: 24, opcoes: [22, 24, 26] },
        { enun: 'Qual é o TRIPLO de 6?', conta: '3 × 6', correto: 18, opcoes: [15, 18, 21] },
        { enun: 'Qual é o QUÁDRUPLO de 3?', conta: '4 × 3', correto: 12, opcoes: [9, 12, 15] },
        { enun: 'Qual é o QUÍNTUPLO de 4?', conta: '5 × 4', correto: 20, opcoes: [16, 20, 24] },
        { enun: 'Resolva: 2 × 9', conta: '2 × 9', correto: 18, opcoes: [16, 18, 20] },
        { enun: 'Resolva: 4 × 7', conta: '4 × 7', correto: 28, opcoes: [24, 28, 32] },
        { enun: 'Desafio Final: 5 × 8', conta: '5 × 8', correto: 40, opcoes: [35, 40, 45] }
      ].map((d, idx) => ({
        ...d,
        pergunta: d.enun,
        falaInicial:
          idx === 0
            ? `Chefe Final! Salve a Cidade dos Agrupamentos resolvendo 15 desafios rápidos! Primeiro desafio: ${d.enun}`
            : d.enun,
        falaAcerto:
          idx === 14
            ? `Incrível! ${d.conta} é igual a ${d.correto}! Você salvou a Cidade dos Agrupamentos e dominou a introdução à multiplicação!`
            : `Isso! ${d.conta} é igual a ${d.correto}!`,
        falaErro: `Use as dicas da Coruja e tente novamente: ${d.enun}`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🏆 Chefe Final: Salve a Cidade dos Agrupamentos',
        dicaCoruja: 'Dobro (×2) • Triplo (×3) • Quádruplo (×4) • Quíntuplo (×5)',
        questoes: desafios,
        renderVisual: (q) => `
          <div class="f19-equacao-box" style="font-size:1.25rem; padding:10px 20px;">
            <span>🏙️</span>
            <span class="f19-tag-mult">${q.conta} = <span class="f19-incognita">?</span></span>
          </div>
        `,
        aoConcluirEtapa: () => {
          limparCheckpoint();
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       CONTROLE DE FLUXO DAS 12 ETAPAS
       ======================================================================== */
    function renderizarEtapa() {
      if (!faseEstaAtiva()) return;

      if (etapaAtual === 0) {
        renderizarEtapa1GruposIguais();
      } else if (etapaAtual === 1) {
        renderizarEtapa2LinhasColunas();
      } else if (etapaAtual === 2) {
        renderizarEtapa3Dobro();
      } else if (etapaAtual === 3) {
        renderizarEtapa4Tabuada2();
      } else if (etapaAtual === 4) {
        renderizarEtapa5Triplo();
      } else if (etapaAtual === 5) {
        renderizarEtapa6Tabuada3();
      } else if (etapaAtual === 6) {
        renderizarEtapa7Quadruplo();
      } else if (etapaAtual === 7) {
        renderizarEtapa8Tabuada4();
      } else if (etapaAtual === 8) {
        renderizarEtapa9Quintuplo();
      } else if (etapaAtual === 9) {
        renderizarEtapa10Tabuada5();
      } else if (etapaAtual === 10) {
        renderizarEtapa11DesafioAgrupamentos();
      } else if (etapaAtual === 11) {
        renderizarEtapa12ChefeFinal();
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
    observadorSaida.observe(area, { childList: true });
  }
};