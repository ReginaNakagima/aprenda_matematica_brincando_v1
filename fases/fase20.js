/* ============================================================================
   FASE 20: A FLORESTA DA DIVISÃO (2º ANO - INTRODUÇÃO À DIVISÃO)
   Parte 1: Abertura + Jogos 1 a 5 + Revisão Parte 1 + Checkpoint
   Parte 2: Jogos 6 a 10 (Desafio Final) + Revisão Parte 2 + Conclusão
   ============================================================================ */
(function () {
  'use strict';

  const FASE_NUMERO = 20;
  const STORAGE_CHECKPOINT_KEY = 'amb_2ano_fase20_checkpoint_v1';

  let containerRaiz = null;
  let etapaAtual = 0; // 0 = Abertura, 1..5 = Parte 1, 6 = Rev1, 7 = Checkpoint, 8..12 = Parte 2, 13 = Rev2, 14 = Conclusão
  let falaIdAtual = 0;
  let timerAvancoAtual = null;
  let timerDemoAtual = null;
  let textoFalaAtual = '';
  let demoEmAndamento = false;

  const revisadasParte1 = new Set();
  const revisadasParte2 = new Set();

  /* ========================================================================
     UTILITÁRIOS DE ÁUDIO, ANIMAÇÃO DA CORUJA E CONTROLE DE FLUXO
     ======================================================================== */
  function setCorujaFalando(ativa) {
    const ligado = Boolean(ativa);
    document.body.classList.toggle('f20-coruja-falando', ligado);
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) {
      mascoteFase.classList.toggle('falando', ligado);
    }
  }

  function cancelarAvancoPendente() {
    if (timerAvancoAtual) {
      clearTimeout(timerAvancoAtual);
      timerAvancoAtual = null;
    }
    if (timerDemoAtual) {
      clearTimeout(timerDemoAtual);
      timerDemoAtual = null;
    }
    demoEmAndamento = false;
  }

  function pararFala() {
    falaIdAtual++;
    cancelarAvancoPendente();
    setCorujaFalando(false);
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function falar(texto, aoTerminar = null) {
    cancelarAvancoPendente();
    setCorujaFalando(false);
    falaIdAtual++;
    const idEstaFala = falaIdAtual;

    if (!texto) {
      if (typeof aoTerminar === 'function') aoTerminar();
      return;
    }
    textoFalaAtual = texto;

    const inicioChamada = Date.now();
    const duracaoMinimaMs = Math.min(14500, Math.max(1600, texto.length * 68));
    const tempoSeguranca = Math.min(28000, Math.max(5000, texto.length * 145));
    let finalizado = false;
    let iniciouFala = false;

    const concluir = (ignorarTempoMinimo = false) => {
      if (finalizado || idEstaFala !== falaIdAtual) return;
      finalizado = true;
      setCorujaFalando(false);
      if (timerAvancoAtual) {
        clearTimeout(timerAvancoAtual);
        timerAvancoAtual = null;
      }

      if (typeof aoTerminar === 'function') {
        const decorrido = Date.now() - inicioChamada;
        const atraso = ignorarTempoMinimo
          ? 450
          : Math.max(450, duracaoMinimaMs - decorrido + 450);

        timerAvancoAtual = setTimeout(() => {
          if (idEstaFala === falaIdAtual) {
            aoTerminar();
          }
        }, atraso);
      }
    };

    setCorujaFalando(true);

    try {
      if ('speechSynthesis' in window) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        timerAvancoAtual = setTimeout(() => concluir(true), tempoSeguranca);

        setTimeout(() => {
          if (idEstaFala !== falaIdAtual || finalizado) return;
          try {
            const utter = new SpeechSynthesisUtterance(texto);
            utter.lang = 'pt-BR';
            utter.rate = 0.96;
            utter.pitch = 1.06;
            window._utteranceAtiva = utter;

            utter.onstart = () => {
              iniciouFala = true;
              if (idEstaFala === falaIdAtual && !finalizado) {
                setCorujaFalando(true);
              }
            };

            utter.onend = () => concluir(false);

            utter.onerror = (ev) => {
              if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
              concluir(!iniciouFala);
            };

            window.speechSynthesis.speak(utter);
          } catch (_) {
            concluir(false);
          }
        }, 80);
        return;
      }
      if (typeof window.falarTexto === 'function') {
        window.falarTexto(texto);
      }
    } catch (_) {}

    timerAvancoAtual = setTimeout(() => concluir(false), duracaoMinimaMs);
  }

  function tocarSomAcerto() {
    try {
      if (typeof window.tocarSomAcerto === 'function') {
        window.tocarSomAcerto();
        return;
      }
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.11);
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.43);
    } catch (_) {}
  }

  function tocarSomErro() {
    try {
      if (typeof window.tocarSomErro === 'function') {
        window.tocarSomErro();
        return;
      }
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.setValueAtTime(195, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.34);
    } catch (_) {}
  }

  function embaralhar(lista) {
    const arr = [...lista];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function salvarCheckpoint() {
    try {
      localStorage.setItem(
        STORAGE_CHECKPOINT_KEY,
        JSON.stringify({ etapa: 8, concluidoParte1: true, data: Date.now() })
      );
    } catch (_) {}
  }

  function lerCheckpoint() {
    try {
      const raw = localStorage.getItem(STORAGE_CHECKPOINT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function limparCheckpoint() {
    try {
      localStorage.removeItem(STORAGE_CHECKPOINT_KEY);
    } catch (_) {}
  }

  /* ========================================================================
     SVGs ILUSTRATIVOS DA FLORESTA DA DIVISÃO
     ======================================================================== */
  function renderizarCorujaSVG() {
    return `
      <svg class="f20-coruja-svg" viewBox="0 0 90 96" aria-hidden="true">
        <ellipse cx="45" cy="56" rx="28" ry="31" fill="#8b5a2b" stroke="#4a2e12" stroke-width="2.5"/>
        <ellipse cx="45" cy="61" rx="19" ry="22" fill="#f7e3c4"/>
        <path d="M22 33 L16 18 L32 26 Z" fill="#6f431d" stroke="#4a2e12" stroke-width="2"/>
        <path d="M68 33 L74 18 L58 26 Z" fill="#6f431d" stroke="#4a2e12" stroke-width="2"/>
        <circle cx="35" cy="40" r="11" fill="#fff" stroke="#4a2e12" stroke-width="2"/>
        <circle cx="55" cy="40" r="11" fill="#fff" stroke="#4a2e12" stroke-width="2"/>
        <circle cx="36" cy="40" r="5" fill="#1e293b"/>
        <circle cx="54" cy="40" r="5" fill="#1e293b"/>
        <circle cx="38" cy="38" r="1.8" fill="#fff"/>
        <circle cx="56" cy="38" r="1.8" fill="#fff"/>
        <polygon class="f20-coruja-bico" points="41,47 49,47 45,56" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
        <path d="M17 53 Q8 64 20 73" fill="#6f431d" stroke="#4a2e12" stroke-width="2"/>
        <path d="M73 53 Q82 64 70 73" fill="#6f431d" stroke="#4a2e12" stroke-width="2"/>
        <path d="M33 86 L30 92 M36 86 L36 92 M39 86 L42 92" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M51 86 L48 92 M54 86 L54 92 M57 86 L60 92" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `;
  }

  function renderizarCoelhoSVG() {
    return `
      <svg class="f20-coelho-svg" viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="24" cy="16" rx="5" ry="14" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
        <ellipse cx="24" cy="16" rx="2.5" ry="10" fill="#fbcfe8"/>
        <ellipse cx="40" cy="16" rx="5" ry="14" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
        <ellipse cx="40" cy="16" rx="2.5" ry="10" fill="#fbcfe8"/>
        <circle cx="32" cy="38" r="17" fill="#ffffff" stroke="#64748b" stroke-width="2"/>
        <circle cx="26" cy="35" r="2.4" fill="#1e293b"/>
        <circle cx="38" cy="35" r="2.4" fill="#1e293b"/>
        <ellipse cx="32" cy="41" rx="3" ry="2.2" fill="#f472b6"/>
        <path d="M27 45 Q32 49 37 45" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }

  function renderizarCenouraSVG() {
    return `
      <svg class="f20-cenoura-svg" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M26 11 C29 5, 34 6, 31 12 M28 13 C35 11, 36 16, 29 16" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M25 11 L9 31 C7 33, 9 35, 11 33 L29 16 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    `;
  }

  function renderizarPizzaSVG(tipoCorte) {
    // tipoCorte: '2-iguais', '2-desiguais', '4-iguais', '4-desiguais', '3-iguais', '3-desiguais'
    let linhas = '';
    if (tipoCorte === '2-iguais') {
      linhas = `<line x1="50" y1="8" x2="50" y2="92" stroke="#991b1b" stroke-width="3"/>`;
    } else if (tipoCorte === '2-desiguais') {
      linhas = `<line x1="28" y1="14" x2="28" y2="86" stroke="#991b1b" stroke-width="3"/>`;
    } else if (tipoCorte === '4-iguais') {
      linhas = `
        <line x1="50" y1="8" x2="50" y2="92" stroke="#991b1b" stroke-width="3"/>
        <line x1="8" y1="50" x2="92" y2="50" stroke="#991b1b" stroke-width="3"/>
      `;
    } else if (tipoCorte === '4-desiguais') {
      linhas = `
        <line x1="25" y1="16" x2="25" y2="84" stroke="#991b1b" stroke-width="3"/>
        <line x1="50" y1="8" x2="50" y2="92" stroke="#991b1b" stroke-width="3"/>
        <line x1="75" y1="16" x2="75" y2="84" stroke="#991b1b" stroke-width="3"/>
      `;
    } else if (tipoCorte === '3-iguais') {
      linhas = `
        <line x1="50" y1="50" x2="50" y2="8" stroke="#991b1b" stroke-width="3"/>
        <line x1="50" y1="50" x2="86" y2="71" stroke="#991b1b" stroke-width="3"/>
        <line x1="50" y1="50" x2="14" y2="71" stroke="#991b1b" stroke-width="3"/>
      `;
    } else if (tipoCorte === '3-desiguais') {
      linhas = `
        <line x1="50" y1="50" x2="50" y2="8" stroke="#991b1b" stroke-width="3"/>
        <line x1="50" y1="50" x2="91" y2="42" stroke="#991b1b" stroke-width="3"/>
        <line x1="50" y1="50" x2="24" y2="83" stroke="#991b1b" stroke-width="3"/>
      `;
    }

    return `
      <svg class="f20-pizza-svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>
        <circle cx="50" cy="50" r="38" fill="#fde047"/>
        <circle cx="36" cy="34" r="4.5" fill="#dc2626"/>
        <circle cx="64" cy="35" r="4.5" fill="#dc2626"/>
        <circle cx="35" cy="64" r="4.5" fill="#dc2626"/>
        <circle cx="65" cy="63" r="4.5" fill="#dc2626"/>
        <circle cx="50" cy="50" r="4" fill="#16a34a"/>
        ${linhas}
      </svg>
    `;
  }

  /* ========================================================================
     LAYOUT BASE DA FASE 20 (CABEÇALHO, PROGRESSO E PALCO)
     ======================================================================== */
  function criarLayoutBase(titulo, subhistoria, mostrarBtnInicio = true, classeExtra = '') {
    const ehParte2 = etapaAtual >= 8;
    const pontosParte1 = [1, 2, 3, 4, 5, 6, 7];
    const pontosParte2 = [8, 9, 10, 11, 12, 13, 14];
    const listaPontos = ehParte2 ? pontosParte2 : pontosParte1;

    const bolinhasHTML = listaPontos
      .map((et) => {
        let cls = 'f20-ponto';
        if (et < etapaAtual) cls += ' concluido';
        else if (et === etapaAtual) cls += ' ativo';
        return `<span class="${cls}"></span>`;
      })
      .join('');

    containerRaiz.innerHTML = `
      <div class="f20-wrapper ${classeExtra}">
        <div class="f20-cartao">
          <div class="f20-topo">
            <div class="f20-topo-esq">
              <span class="f20-badge-parte">${ehParte2 ? '🏅 Parte 2/2' : '🌳 Parte 1/2'}</span>
              <div class="f20-progresso-bolinhas">${bolinhasHTML}</div>
            </div>
            <div class="f20-topo-dir">
              ${
                mostrarBtnInicio && etapaAtual > 0
                  ? `<button type="button" class="f20-btn-topo f20-btn-inicio" id="f20-btn-inicio">↺ Início</button>`
                  : ''
              }
              <button type="button" class="f20-btn-topo f20-btn-ouvir" id="f20-btn-ouvir">🔊 Ouvir de novo</button>
            </div>
          </div>

          ${titulo ? `<h2 class="f20-titulo-etapa">${titulo}</h2>` : ''}
          ${subhistoria ? `<div class="f20-dica-coruja">${subhistoria}</div>` : ''}

          <div class="f20-palco" id="f20-palco"></div>
          <div class="f20-status" id="f20-status"></div>
        </div>
      </div>
    `;

    const btnOuvir = containerRaiz.querySelector('#f20-btn-ouvir');
    if (btnOuvir) {
      btnOuvir.addEventListener('click', () => {
        if (textoFalaAtual) falar(textoFalaAtual);
      });
    }

    const btnInicio = containerRaiz.querySelector('#f20-btn-inicio');
    if (btnInicio) {
      btnInicio.addEventListener('click', () => {
        pararFala();
        etapaAtual = 0;
        renderizarEtapa();
      });
    }

    return {
      palco: containerRaiz.querySelector('#f20-palco'),
      status: containerRaiz.querySelector('#f20-status')
    };
  }

  function atualizarStatus(el, msg, tipo = '') {
    if (!el) return;
    el.textContent = msg;
    el.className = `f20-status ${tipo}`.trim();
  }

  /* ========================================================================
     ETAPA 0: ABERTURA — A GRANDE FESTA DA FLORESTA
     ======================================================================== */
  function renderizarEtapa0Abertura() {
    const ck = lerCheckpoint();
    const { palco, status } = criarLayoutBase('', '', false, 'f20-tela-intro-subida');

    palco.innerHTML = `
      <div class="f20-abertura-cartaz">
        <div class="f20-abertura-header">
          ${renderizarCorujaSVG()}
          <div class="f20-abertura-titulos">
            <span class="f20-abertura-badge">🌳 Bem-vindo à Floresta da Divisão!</span>
            <p class="f20-abertura-sub">Vamos ajudar os animais a organizar a grande festa repartindo tudo com justiça!</p>
          </div>
        </div>

        <div class="f20-abertura-conceitos">
          <div class="f20-conceito-card">
            <div class="f20-conceito-titulo">1️⃣ Repartir em Partes Iguais</div>
            <div class="f20-conceito-visual">
              <span>🐰 🥕🥕</span>
              <span>🐰 🥕🥕</span>
              <span>🐰 🥕🥕</span>
            </div>
            <div class="f20-conceito-desc">6 cenouras para 3 coelhos = <strong>2 cada</strong> (<strong>6 ÷ 3 = 2</strong>)</div>
          </div>

          <div class="f20-conceito-card">
            <div class="f20-conceito-titulo">2️⃣ Formar Grupos Iguais</div>
            <div class="f20-conceito-visual">
              <span>🚃 [🧑🧑🧑]</span>
              <span>🚃 [🧑🧑🧑]</span>
            </div>
            <div class="f20-conceito-desc">6 passageiros, 3 por vagão = <strong>2 vagões</strong> (<strong>6 ÷ 3 = 2</strong>)</div>
          </div>
        </div>

        <div class="f20-abertura-acoes">
          <button type="button" class="f20-btn-acao-primaria" id="f20-btn-comecar">
            🚀 Começar a Aventura!
          </button>
          ${
            ck && ck.concluidoParte1
              ? `<button type="button" class="f20-btn-secundario" id="f20-btn-continuar-p2">🏅 Continuar da Parte 2</button>`
              : ''
          }
        </div>
      </div>
    `;

    atualizarStatus(status, 'Toque em Começar a Aventura para iniciar!');

    falar(
      'Olá, amiguinho! Bem-vindo à Floresta da Divisão! Os animais estão preparando uma grande festa e precisam da nossa ajuda para repartir os alimentos, os presentes e os convidados de maneira justa, para que todos recebam a mesma quantidade! Vamos começar?'
    );

    palco.querySelector('#f20-btn-comecar').addEventListener('click', () => {
      pararFala();
      etapaAtual = 1;
      renderizarEtapa();
    });

    const btnP2 = palco.querySelector('#f20-btn-continuar-p2');
    if (btnP2) {
      btnP2.addEventListener('click', () => {
        pararFala();
        etapaAtual = 8;
        renderizarEtapa();
      });
    }
  }

  /* ========================================================================
     JOGO 1: O BANQUETE DOS COELHINHOS (REPARTIÇÃO EQUITATIVA + MOSTRE-ME)
     ======================================================================== */
  function renderizarJogo1Coelhinhos() {
    const rodadas = [
      { total: 6, coelhos: 2, cada: 3 },
      { total: 8, coelhos: 4, cada: 2 },
      { total: 12, coelhos: 3, cada: 4 },
      { total: 15, coelhos: 5, cada: 3 },
      { total: 20, coelhos: 4, cada: 5 }
    ];

    let idx = 0;

    function desenharRodada() {
      const r = rodadas[idx];
      let cestaRestante = r.total;
      let pratos = Array(r.coelhos).fill(0);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🐰 Jogo 1: O Banquete dos Coelhinhos (${idx + 1} de ${rodadas.length})`,
        `🦉 Reparta ${r.total} cenouras igualmente entre ${r.coelhos} coelhinhos!`,
        true,
        `f20-jogo-coelhos f20-coelhos-${r.coelhos}`
      );

      function atualizarVisual() {
        const cestaEl = palco.querySelector('#f20-cesta-cenouras');
        const contadorCestaEl = palco.querySelector('#f20-cesta-qtd');
        if (contadorCestaEl) contadorCestaEl.textContent = cestaRestante;

        if (cestaEl) {
          cestaEl.innerHTML = Array.from({ length: cestaRestante })
            .map((_, i) => `<span class="f20-item-cesta" data-idx="${i}">${renderizarCenouraSVG()}</span>`)
            .join('');
        }

        pratos.forEach((qtd, cIdx) => {
          const pratoEl = palco.querySelector(`.f20-prato-coelho[data-coelho="${cIdx}"]`);
          const qtdEl = palco.querySelector(`.f20-prato-qtd[data-coelho="${cIdx}"]`);
          if (qtdEl) qtdEl.textContent = `${qtd} ${qtd === 1 ? 'cenoura' : 'cenouras'}`;
          if (pratoEl) {
            pratoEl.innerHTML = Array.from({ length: qtd })
              .map(
                () =>
                  `<button type="button" class="f20-cenoura-no-prato" title="Toque para devolver">${renderizarCenouraSVG()}</button>`
              )
              .join('');

            pratoEl.querySelectorAll('.f20-cenoura-no-prato').forEach((btnDevolver) => {
              btnDevolver.addEventListener('click', (e) => {
                e.stopPropagation();
                if (travado || demoEmAndamento) return;
                if (pratos[cIdx] > 0) {
                  pratos[cIdx]--;
                  cestaRestante++;
                  atualizarVisual();
                }
              });
            });
          }
        });
      }

      const coelhosHTML = Array.from({ length: r.coelhos })
        .map(
          (_, cIdx) => `
          <div class="f20-coelho-box" data-coelho="${cIdx}">
            ${renderizarCoelhoSVG()}
            <div class="f20-coelho-nome">Coelho ${cIdx + 1}</div>
            <div class="f20-prato-coelho" data-coelho="${cIdx}"></div>
            <div class="f20-prato-qtd" data-coelho="${cIdx}">0 cenouras</div>
          </div>
        `
        )
        .join('');

      palco.innerHTML = `
        <div class="f20-coelhos-arena">
          <div class="f20-coelhos-fila">${coelhosHTML}</div>

          <div class="f20-cesta-area">
            <div class="f20-cesta-header">
              <span>🧺 Cesta: <strong id="f20-cesta-qtd">${r.total}</strong> cenouras</span>
              <span class="f20-instrucao-toque">Toque em um coelho para dar 1 cenoura</span>
            </div>
            <div class="f20-cesta-itens" id="f20-cesta-cenouras"></div>
          </div>

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-mostre" id="f20-btn-mostre">🦉 Mostre-me como fazer</button>
            <button type="button" class="f20-btn-limpar" id="f20-btn-limpar">🔄 Limpar</button>
            <button type="button" class="f20-btn-conferir" id="f20-btn-conferir">✅ Conferir</button>
          </div>
        </div>
      `;

      atualizarVisual();

      palco.querySelectorAll('.f20-coelho-box').forEach((box) => {
        box.addEventListener('click', () => {
          if (travado || demoEmAndamento) return;
          const cIdx = Number(box.dataset.coelho);
          if (cestaRestante > 0) {
            cestaRestante--;
            pratos[cIdx]++;
            atualizarVisual();
          } else {
            atualizarStatus(status, 'A cesta já está vazia! Toque em Conferir ou devolva uma cenoura.', 'alerta');
          }
        });
      });

      palco.querySelector('#f20-btn-limpar').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;
        cestaRestante = r.total;
        pratos = Array(r.coelhos).fill(0);
        atualizarVisual();
        atualizarStatus(status, 'Pratos limpos! Tente repartir novamente.');
      });

      // Recurso "Mostre-me como fazer": distribui 1 cenoura para cada coelho por rodada
      palco.querySelector('#f20-btn-mostre').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;
        pararFala();
        demoEmAndamento = true;
        cestaRestante = r.total;
        pratos = Array(r.coelhos).fill(0);
        atualizarVisual();

        atualizarStatus(status, '🦉 Observe: uma cenoura para cada coelhinho por rodada!', 'info');
        falar(
          `Observe como fazemos: damos uma cenoura para cada coelhinho por rodada, até acabar a cesta!`
        );

        let passo = 0;
        function executarPassoDemo() {
          if (!demoEmAndamento) return;
          if (cestaRestante > 0) {
            const coelhoAlvo = passo % r.coelhos;
            cestaRestante--;
            pratos[coelhoAlvo]++;
            passo++;
            atualizarVisual();
            timerDemoAtual = setTimeout(executarPassoDemo, 360);
          } else {
            atualizarStatus(
              status,
              `✨ Viu? Cada coelho ficou com ${r.cada} cenouras! Agora é a sua vez!`,
              'sucesso'
            );
            timerDemoAtual = setTimeout(() => {
              demoEmAndamento = false;
              cestaRestante = r.total;
              pratos = Array(r.coelhos).fill(0);
              atualizarVisual();
              atualizarStatus(status, 'Agora tente você repartir as cenouras igualmente!');
            }, 2200);
          }
        }

        timerDemoAtual = setTimeout(executarPassoDemo, 650);
      });

      palco.querySelector('#f20-btn-conferir').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;

        if (cestaRestante > 0) {
          tocarSomErro();
          const msg = `Ainda faltam ${cestaRestante} cenouras na cesta! Reparta todas entre os coelhinhos.`;
          atualizarStatus(status, `💡 ${msg}`, 'erro');
          falar(msg);
          return;
        }

        const todosIguais = pratos.every((qtd) => qtd === r.cada);
        if (todosIguais) {
          travado = true;
          tocarSomAcerto();
          palco.querySelectorAll('.f20-coelho-box').forEach((b) => b.classList.add('acertou'));

          const msgAcerto = `Muito bem! ${r.total} cenouras repartidas entre ${r.coelhos} coelhos dá ${r.cada} para cada um! ${r.total} dividido por ${r.coelhos} é igual a ${r.cada}!`;
          atualizarStatus(
            status,
            `🎉 ${r.total} ÷ ${r.coelhos} = ${r.cada} cenouras para cada coelho!`,
            'sucesso'
          );

          falar(msgAcerto, () => {
            idx++;
            if (idx < rodadas.length) {
              desenharRodada();
            } else {
              etapaAtual++;
              renderizarEtapa();
            }
          });
        } else {
          tocarSomErro();
          const msgErro =
            'Ops! Parece que um coelhinho recebeu mais cenouras que outro. Vamos tentar deixar todos com a mesma quantidade?';
          atualizarStatus(status, `💡 ${msgErro}`, 'erro');
          falar(msgErro);
        }
      });

      const falaInicio =
        idx === 0
          ? `${r.coelhos} coelhinhos estão com muita fome! Temos ${r.total} cenouras para repartir entre eles. Todos precisam receber a mesma quantidade! Toque em cada coelho para entregar cenouras.`
          : `Agora temos ${r.total} cenouras para repartir igualmente entre ${r.coelhos} coelhinhos!`;

      atualizarStatus(status, 'Toque nos coelhinhos para repartir as cenouras!');
      falar(falaInicio);
    }

    desenharRodada();
  }

  /* ========================================================================
     JOGO 2: A PIZZARIA DA CORUJA (DIVISÃO DE UM INTEIRO EM PARTES IGUAIS)
     ======================================================================== */
  function renderizarJogo2Pizzaria() {
    const rodadas = [
      {
        pergunta: 'Dois amigos querem dividir uma pizza. Qual pizza foi cortada em 2 partes iguais?',
        dica: 'Para repartir igualmente, as duas metades precisam ter exatamente o mesmo tamanho!',
        fala: 'Dois amigos querem dividir uma pizza. Toque na pizza que foi cortada em duas partes iguais!',
        opcoes: [
          { id: 'a', tipo: '2-iguais', legenda: '2 partes iguais', correta: true },
          { id: 'b', tipo: '2-desiguais', legenda: '2 partes diferentes', correta: false }
        ]
      },
      {
        pergunta: 'Quatro amigos vão dividir uma pizza inteira. Qual pizza tem 4 partes iguais?',
        dica: 'Observe o tamanho de cada fatia: todas as 4 precisam ser iguais!',
        fala: 'Agora quatro amigos querem dividir uma pizza. Qual pizza foi dividida em quatro partes iguais?',
        opcoes: [
          { id: 'a', tipo: '4-desiguais', legenda: '4 fatias desiguais', correta: false },
          { id: 'b', tipo: '4-iguais', legenda: '4 partes iguais', correta: true }
        ]
      },
      {
        pergunta: 'Três irmãos pediram uma pizza. Qual pizza foi dividida em 3 partes iguais?',
        dica: 'Três partes iguais formam três terços do mesmo tamanho!',
        fala: 'Três irmãos vão dividir uma pizza. Identifique qual pizza foi dividida em três partes iguais!',
        opcoes: [
          { id: 'a', tipo: '3-iguais', legenda: '3 partes iguais', correta: true },
          { id: 'b', tipo: '3-desiguais', legenda: '3 partes diferentes', correta: false }
        ]
      },
      {
        pergunta: 'Qual destas pizzas mostra uma divisão justa em partes iguais?',
        dica: 'Compare os cortes: apenas uma pizza tem todas as fatias do mesmo tamanho!',
        fala: 'Observe com atenção! Entre essas pizzas, escolha aquela dividida corretamente em partes iguais!',
        opcoes: [
          { id: 'a', tipo: '2-desiguais', legenda: 'Pizza A', correta: false },
          { id: 'b', tipo: '4-desiguais', legenda: 'Pizza B', correta: false },
          { id: 'c', tipo: '3-iguais', legenda: 'Pizza C', correta: true }
        ]
      },
      {
        pergunta: 'Temos 4 convidados na mesa. Qual pizza entrega 1 fatia igual para cada convidado?',
        dica: 'Se são 4 convidados, precisamos de 4 fatias iguais!',
        fala: 'Chegaram quatro convidados! Qual pizza entrega uma parte igual para cada convidado?',
        opcoes: [
          { id: 'a', tipo: '2-iguais', legenda: '2 fatias iguais', correta: false },
          { id: 'b', tipo: '3-iguais', legenda: '3 fatias iguais', correta: false },
          { id: 'c', tipo: '4-iguais', legenda: '4 fatias iguais', correta: true }
        ]
      }
    ];

    let idx = 0;

    function desenharRodada() {
      const r = rodadas[idx];
      const opcoes = embaralhar(r.opcoes);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🍕 Jogo 2: A Pizzaria da Coruja (${idx + 1} de ${rodadas.length})`,
        `🦉 ${r.dica}`,
        true,
        'f20-jogo-pizzaria'
      );

      palco.innerHTML = `
        <div class="f20-pizzaria-arena">
          <div class="f20-pergunta-texto">${r.pergunta}</div>
          <div class="f20-pizzas-grid">
            ${opcoes
              .map(
                (op) => `
                <button type="button" class="f20-pizza-card" data-correta="${op.correta}">
                  ${renderizarPizzaSVG(op.tipo)}
                  <span class="f20-pizza-legenda">${op.legenda}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      `;

      atualizarStatus(status, 'Toque na pizza dividida em partes iguais!');
      falar(r.fala);

      palco.querySelectorAll('.f20-pizza-card').forEach((card) => {
        card.addEventListener('click', () => {
          if (travado) return;
          const ok = card.dataset.correta === 'true';

          if (ok) {
            travado = true;
            card.classList.add('correta');
            tocarSomAcerto();
            const msgAcerto =
              idx === rodadas.length - 1
                ? 'Fantástico! Agora você sabe repartir uma pizza em partes iguais!'
                : 'Isso mesmo! Todos os pedaços têm exatamente o mesmo tamanho!';
            atualizarStatus(status, `🎉 ${msgAcerto}`, 'sucesso');
            falar(msgAcerto, () => {
              idx++;
              if (idx < rodadas.length) {
                desenharRodada();
              } else {
                etapaAtual++;
                renderizarEtapa();
              }
            });
          } else {
            card.classList.add('errada');
            card.disabled = true;
            tocarSomErro();
            const msgErro =
              'Não basta cortar a pizza em pedaços! Para repartir igualmente, os pedaços precisam ter o mesmo tamanho!';
            atualizarStatus(status, `💡 ${msgErro}`, 'erro');
            falar(msgErro);
          }
        });
      });
    }

    desenharRodada();
  }

  /* ========================================================================
     JOGO 3: O TRENZINHO DOS PASSAGEIROS (DIVISÃO POR MEDIDA: QUANTOS CABEM)
     ======================================================================== */
  function renderizarJogo3Trenzinho() {
    const rodadas = [
      { total: 8, porVagao: 2, vagoes: 4 },
      { total: 12, porVagao: 3, vagoes: 4 },
      { total: 16, porVagao: 4, vagoes: 4 },
      { total: 20, porVagao: 5, vagoes: 4 },
      { total: 18, porVagao: 3, vagoes: 6 }
    ];

    let idx = 0;

    function desenharRodada() {
      const r = rodadas[idx];
      let naEstacao = r.total;
      let vagoesOcupados = 0; // quantidade de passageiros já embarcados nos vagões
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🚂 Jogo 3: O Trenzinho dos Passageiros (${idx + 1} de ${rodadas.length})`,
        `🦉 Cada vagão leva exatamente ${r.porVagao} passageiros. Quantos vagões vamos completar?`,
        true,
        `f20-jogo-trem f20-trem-vagoes-${r.vagoes}`
      );

      function atualizarVisual() {
        const estacaoEl = palco.querySelector('#f20-estacao-passageiros');
        const qtdEl = palco.querySelector('#f20-estacao-qtd');
        if (qtdEl) qtdEl.textContent = naEstacao;

        if (estacaoEl) {
          estacaoEl.innerHTML = Array.from({ length: naEstacao })
            .map(() => `<span class="f20-passageiro-icon">🧑</span>`)
            .join('');
        }

        const vagoesEls = palco.querySelectorAll('.f20-vagao');
        vagoesEls.forEach((vEl, vIdx) => {
          const inicio = vIdx * r.porVagao;
          const ocupadosNeste = Math.max(0, Math.min(r.porVagao, vagoesOcupados - inicio));
          const cheio = ocupadosNeste === r.porVagao;
          vEl.classList.toggle('cheio', cheio);

          const assentosEl = vEl.querySelector('.f20-vagao-assentos');
          if (assentosEl) {
            assentosEl.innerHTML = Array.from({ length: r.porVagao })
              .map((_, aIdx) =>
                aIdx < ocupadosNeste
                  ? `<span class="f20-assento ocupado">🧑</span>`
                  : `<span class="f20-assento vazio">⬜</span>`
              )
              .join('');
          }
        });
      }

      const vagoesHTML = Array.from({ length: r.vagoes })
        .map(
          (_, vIdx) => `
          <div class="f20-vagao" data-vagao="${vIdx}">
            <div class="f20-vagao-titulo">Vagão ${vIdx + 1}</div>
            <div class="f20-vagao-assentos"></div>
          </div>
        `
        )
        .join('');

      palco.innerHTML = `
        <div class="f20-trem-arena">
          <div class="f20-estacao-box">
            <div class="f20-estacao-topo">
              <span>🚉 Estação: <strong id="f20-estacao-qtd">${r.total}</strong> passageiros esperando</span>
              <button type="button" class="f20-btn-embarcar" id="f20-btn-embarcar">
                ➕ Embarcar ${r.porVagao} no próximo vagão
              </button>
            </div>
            <div class="f20-estacao-fila" id="f20-estacao-passageiros"></div>
          </div>

          <div class="f20-trilho-trem">
            <div class="f20-locomotiva">🚂</div>
            <div class="f20-vagoes-lista">${vagoesHTML}</div>
          </div>

          <div class="f20-trem-pergunta-bar" id="f20-trem-pergunta-bar">
            <span class="f20-pergunta-texto">${r.total} passageiros, ${r.porVagao} em cada vagão. Quantos vagões utilizamos? (${r.total} ÷ ${r.porVagao} = ?)</span>
            <div class="f20-opcoes-grid">
              ${embaralhar([r.vagoes, r.vagoes - 1, r.vagoes + 1])
                .map(
                  (op) =>
                    `<button type="button" class="f20-btn-opcao" data-valor="${op}">${op} vagões</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-mostre" id="f20-btn-mostre">🦉 Mostre-me como fazer</button>
          </div>
        </div>
      `;

      atualizarVisual();

      function embarcarGrupo() {
        if (travado || demoEmAndamento) return;
        if (naEstacao >= r.porVagao) {
          naEstacao -= r.porVagao;
          vagoesOcupados += r.porVagao;
          atualizarVisual();
          if (naEstacao === 0) {
            atualizarStatus(
              status,
              `✨ Todos embarcaram! Agora toque em quantos vagões foram utilizados!`,
              'info'
            );
          }
        }
      }

      palco.querySelector('#f20-btn-embarcar').addEventListener('click', embarcarGrupo);
      palco.querySelectorAll('.f20-vagao').forEach((v) => v.addEventListener('click', embarcarGrupo));

      palco.querySelector('#f20-btn-mostre').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;
        pararFala();
        demoEmAndamento = true;
        naEstacao = r.total;
        vagoesOcupados = 0;
        atualizarVisual();

        atualizarStatus(status, `🦉 Observe: formamos grupos de ${r.porVagao} em ${r.porVagao} passageiros!`, 'info');
        falar(`Veja: colocamos ${r.porVagao} passageiros em cada vagão até não sobrar ninguém na estação!`);

        function passoTrem() {
          if (!demoEmAndamento) return;
          if (naEstacao >= r.porVagao) {
            naEstacao -= r.porVagao;
            vagoesOcupados += r.porVagao;
            atualizarVisual();
            timerDemoAtual = setTimeout(passoTrem, 650);
          } else {
            atualizarStatus(
              status,
              `✨ Enchemos ${r.vagoes} vagões! Agora é sua vez de embarcar e responder!`,
              'sucesso'
            );
            timerDemoAtual = setTimeout(() => {
              demoEmAndamento = false;
              naEstacao = r.total;
              vagoesOcupados = 0;
              atualizarVisual();
              atualizarStatus(status, 'Embarque os passageiros e toque na resposta correta!');
            }, 2200);
          }
        }

        timerDemoAtual = setTimeout(passoTrem, 700);
      });

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado || demoEmAndamento) return;
          if (naEstacao > 0) {
            tocarSomErro();
            const msgFalta = 'Primeiro embarque todos os passageiros nos vagões para contar quantos vagões encheram!';
            atualizarStatus(status, `💡 ${msgFalta}`, 'erro');
            falar(msgFalta);
            return;
          }

          const valor = Number(btn.dataset.valor);
          if (valor === r.vagoes) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();
            const msgAcerto = `Parabéns! ${r.total} passageiros, com ${r.porVagao} em cada vagão, precisam de ${r.vagoes} vagões! ${r.total} dividido por ${r.porVagao} é igual a ${r.vagoes}!`;
            atualizarStatus(status, `🎉 ${r.total} ÷ ${r.porVagao} = ${r.vagoes} vagões!`, 'sucesso');
            falar(msgAcerto, () => {
              idx++;
              if (idx < rodadas.length) {
                desenharRodada();
              } else {
                etapaAtual++;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            const msgErro = `Conte quantos vagões ficaram iluminados com ${r.porVagao} passageiros cada!`;
            atualizarStatus(status, `💡 ${msgErro}`, 'erro');
            falar(msgErro);
          }
        });
      });

      atualizarStatus(status, `Toque em "Embarcar ${r.porVagao}" para preencher os vagões!`);
      falar(
        `Nosso trenzinho precisa transportar ${r.total} passageiros. Em cada vagão cabem apenas ${r.porVagao} passageiros. Quantos vagões vamos precisar?`
      );
    }

    desenharRodada();
  }

  /* ========================================================================
     JOGO 4: A FÁBRICA DE EMBALAGENS (AGRUPAMENTO + SOMA + MULTIPLICAÇÃO)
     ======================================================================== */
  function renderizarJogo4Fabrica() {
    const rodadas = [
      { total: 12, porCaixa: 3, caixas: 4 },
      { total: 15, porCaixa: 5, caixas: 3 },
      { total: 16, porCaixa: 4, caixas: 4 },
      { total: 20, porCaixa: 4, caixas: 5 },
      { total: 18, porCaixa: 6, caixas: 3 }
    ];

    let idx = 0;

    function desenharRodada() {
      const r = rodadas[idx];
      let naEsteira = r.total;
      let embaladas = 0;
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `📦 Jogo 4: A Fábrica de Embalagens (${idx + 1} de ${rodadas.length})`,
        `🦉 Cada caixa guarda exatamente ${r.porCaixa} bolinhas. Vamos embalar todas!`,
        true,
        `f20-jogo-fabrica f20-fabrica-caixas-${r.caixas}`
      );

      const somaStr = Array(r.caixas).fill(r.porCaixa).join(' + ');

      function atualizarVisual() {
        const esteiraEl = palco.querySelector('#f20-esteira-bolinhas');
        const qtdEl = palco.querySelector('#f20-esteira-qtd');
        if (qtdEl) qtdEl.textContent = naEsteira;

        if (esteiraEl) {
          esteiraEl.innerHTML = Array.from({ length: naEsteira })
            .map(() => `<span class="f20-bolinha-icon">⚽</span>`)
            .join('');
        }

        const caixasEls = palco.querySelectorAll('.f20-caixa-emb');
        caixasEls.forEach((cEl, cIdx) => {
          const inicio = cIdx * r.porCaixa;
          const dentro = Math.max(0, Math.min(r.porCaixa, embaladas - inicio));
          const fechada = dentro === r.porCaixa;
          cEl.classList.toggle('fechada', fechada);

          const conteudoEl = cEl.querySelector('.f20-caixa-conteudo');
          if (conteudoEl) {
            conteudoEl.innerHTML = Array.from({ length: r.porCaixa })
              .map((_, bIdx) =>
                bIdx < dentro
                  ? `<span class="f20-slot-bola cheio">⚽</span>`
                  : `<span class="f20-slot-bola vazio">○</span>`
              )
              .join('');
          }
        });
      }

      const caixasHTML = Array.from({ length: r.caixas })
        .map(
          (_, cIdx) => `
          <div class="f20-caixa-emb" data-caixa="${cIdx}">
            <div class="f20-caixa-label">Caixa ${cIdx + 1}</div>
            <div class="f20-caixa-conteudo"></div>
          </div>
        `
        )
        .join('');

      palco.innerHTML = `
        <div class="f20-fabrica-arena">
          <div class="f20-esteira-box">
            <div class="f20-esteira-topo">
              <span>🏭 Esteira: <strong id="f20-esteira-qtd">${r.total}</strong> bolinhas</span>
              <button type="button" class="f20-btn-embalar" id="f20-btn-embalar">
                📦 Embalar ${r.porCaixa} bolinhas
              </button>
            </div>
            <div class="f20-esteira-fila" id="f20-esteira-bolinhas"></div>
          </div>

          <div class="f20-caixas-grid">${caixasHTML}</div>

          <div class="f20-ponte-mult" id="f20-ponte-mult">
            <span>Soma: <strong>${somaStr} = ${r.total}</strong></span>
            <span>•</span>
            <span>Multiplicação: <strong>${r.caixas} × ${r.porCaixa} = ${r.total}</strong></span>
          </div>

          <div class="f20-fabrica-pergunta">
            <span class="f20-pergunta-texto">Quantas caixas completas formamos? (${r.total} ÷ ${r.porCaixa} = ?)</span>
            <div class="f20-opcoes-grid">
              ${embaralhar([r.caixas, r.caixas - 1, r.caixas + 1])
                .map(
                  (op) =>
                    `<button type="button" class="f20-btn-opcao" data-valor="${op}">${op} caixas</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-mostre" id="f20-btn-mostre">🦉 Mostre-me como fazer</button>
          </div>
        </div>
      `;

      atualizarVisual();

      function embalarGrupo() {
        if (travado || demoEmAndamento) return;
        if (naEsteira >= r.porCaixa) {
          naEsteira -= r.porCaixa;
          embaladas += r.porCaixa;
          atualizarVisual();
          if (naEsteira === 0) {
            const ponteEl = palco.querySelector('#f20-ponte-mult');
            if (ponteEl) ponteEl.classList.add('visivel');
            atualizarStatus(
              status,
              `✨ Todas as caixas fecharam! Veja como ${r.caixas} × ${r.porCaixa} = ${r.total} ajuda na divisão!`,
              'info'
            );
          }
        }
      }

      palco.querySelector('#f20-btn-embalar').addEventListener('click', embalarGrupo);
      palco.querySelectorAll('.f20-caixa-emb').forEach((c) => c.addEventListener('click', embalarGrupo));

      palco.querySelector('#f20-btn-mostre').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;
        pararFala();
        demoEmAndamento = true;
        naEsteira = r.total;
        embaladas = 0;
        const ponteEl = palco.querySelector('#f20-ponte-mult');
        if (ponteEl) ponteEl.classList.remove('visivel');
        atualizarVisual();

        atualizarStatus(status, `🦉 Observe: colocamos ${r.porCaixa} bolinhas em cada caixa!`, 'info');
        falar(`Veja: colocamos ${r.porCaixa} bolinhas por caixa até fechar todas as caixas!`);

        function passoFabrica() {
          if (!demoEmAndamento) return;
          if (naEsteira >= r.porCaixa) {
            naEsteira -= r.porCaixa;
            embaladas += r.porCaixa;
            atualizarVisual();
            timerDemoAtual = setTimeout(passoFabrica, 620);
          } else {
            if (ponteEl) ponteEl.classList.add('visivel');
            atualizarStatus(
              status,
              `✨ Formamos ${r.caixas} caixas de ${r.porCaixa}! Agora tente você!`,
              'sucesso'
            );
            timerDemoAtual = setTimeout(() => {
              demoEmAndamento = false;
              naEsteira = r.total;
              embaladas = 0;
              if (ponteEl) ponteEl.classList.remove('visivel');
              atualizarVisual();
              atualizarStatus(status, 'Embale todas as bolinhas e toque na resposta!');
            }, 2300);
          }
        }

        timerDemoAtual = setTimeout(passoFabrica, 650);
      });

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado || demoEmAndamento) return;
          if (naEsteira > 0) {
            tocarSomErro();
            const msgFalta = 'Primeiro embale todas as bolinhas nas caixas!';
            atualizarStatus(status, `💡 ${msgFalta}`, 'erro');
            falar(msgFalta);
            return;
          }

          const valor = Number(btn.dataset.valor);
          if (valor === r.caixas) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();
            const msgAcerto = `Excelente! ${r.caixas} vezes ${r.porCaixa} é ${r.total}, então ${r.total} dividido por ${r.porCaixa} é igual a ${r.caixas} caixas!`;
            atualizarStatus(status, `🎉 ${r.total} ÷ ${r.porCaixa} = ${r.caixas} caixas!`, 'sucesso');
            falar(msgAcerto, () => {
              idx++;
              if (idx < rodadas.length) {
                desenharRodada();
              } else {
                etapaAtual++;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            const msgErro = 'Lembra da multiplicação? Conte quantas caixas fechadas você formou!';
            atualizarStatus(status, `💡 ${msgErro}`, 'erro');
            falar(msgErro);
          }
        });
      });

      atualizarStatus(status, `Toque em "Embalar ${r.porCaixa} bolinhas" para completar cada caixa!`);
      falar(
        `Precisamos guardar ${r.total} bolinhas em caixas. Cada caixa comporta exatamente ${r.porCaixa} bolinhas. Quantas caixas conseguiremos completar?`
      );
    }

    desenharRodada();
  }

  /* ========================================================================
     FUNÇÃO AUXILIAR PARA JOGOS DE FRAÇÕES UNITÁRIAS (METADE, TERÇA E QUARTA)
     ======================================================================== */
  function criarJogoReparticaoFracao(config) {
    // config: { tituloBase, dicaTopo, iconeItem, nomeGrupo, emojiGrupo, divisor, nomeFracao, rodadas, dicaExtra }
    let idx = 0;

    function desenharRodada() {
      const total = config.rodadas[idx];
      const cada = total / config.divisor;
      let restante = total;
      let grupos = Array(config.divisor).fill(0);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `${config.tituloBase} (${idx + 1} de ${config.rodadas.length})`,
        `🦉 ${config.dicaTopo}`,
        true,
        `f20-jogo-fracao f20-fracao-${config.divisor}`
      );

      function atualizarVisual() {
        const qtdEl = palco.querySelector('#f20-frac-restante');
        const monteEl = palco.querySelector('#f20-frac-monte');
        if (qtdEl) qtdEl.textContent = restante;

        if (monteEl) {
          monteEl.innerHTML = Array.from({ length: restante })
            .map(() => `<span class="f20-frac-item">${config.iconeItem}</span>`)
            .join('');
        }

        grupos.forEach((qtd, gIdx) => {
          const areaEl = palco.querySelector(`.f20-frac-cesto-itens[data-grupo="${gIdx}"]`);
          const badgeEl = palco.querySelector(`.f20-frac-cesto-qtd[data-grupo="${gIdx}"]`);
          if (badgeEl) badgeEl.textContent = qtd;
          if (areaEl) {
            areaEl.innerHTML = Array.from({ length: qtd })
              .map(
                () =>
                  `<button type="button" class="f20-frac-item-no-cesto" title="Toque para devolver">${config.iconeItem}</button>`
              )
              .join('');

            areaEl.querySelectorAll('.f20-frac-item-no-cesto').forEach((btnDev) => {
              btnDev.addEventListener('click', (e) => {
                e.stopPropagation();
                if (travado || demoEmAndamento) return;
                if (grupos[gIdx] > 0) {
                  grupos[gIdx]--;
                  restante++;
                  atualizarVisual();
                }
              });
            });
          }
        });
      }

      const cestosHTML = Array.from({ length: config.divisor })
        .map(
          (_, gIdx) => `
          <div class="f20-frac-cesto" data-grupo="${gIdx}">
            <div class="f20-frac-cesto-topo">
              <span>${config.emojiGrupo} ${config.nomeGrupo} ${gIdx + 1}</span>
              <strong class="f20-frac-cesto-qtd" data-grupo="${gIdx}">0</strong>
            </div>
            <div class="f20-frac-cesto-itens" data-grupo="${gIdx}"></div>
          </div>
        `
        )
        .join('');

      palco.innerHTML = `
        <div class="f20-fracao-arena">
          <div class="f20-frac-pergunta">
            Quanto é a <strong>${config.nomeFracao} de ${total}</strong>? (${total} ÷ ${config.divisor} = ?)
          </div>

          <div class="f20-frac-cestos-grid">${cestosHTML}</div>

          <div class="f20-frac-monte-box">
            <div class="f20-frac-monte-topo">
              <span>Para repartir: <strong id="f20-frac-restante">${total}</strong></span>
              <span class="f20-instrucao-toque">Toque em um ${config.nomeGrupo.toLowerCase()} para colocar 1</span>
            </div>
            <div class="f20-frac-monte-itens" id="f20-frac-monte"></div>
          </div>

          ${config.dicaExtra ? `<div class="f20-dica-extra-box">${config.dicaExtra(total, cada)}</div>` : ''}

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-mostre" id="f20-btn-mostre">🦉 Mostre-me como fazer</button>
            <button type="button" class="f20-btn-limpar" id="f20-btn-limpar">🔄 Limpar</button>
            <button type="button" class="f20-btn-conferir" id="f20-btn-conferir">✅ Conferir</button>
          </div>
        </div>
      `;

      atualizarVisual();

      palco.querySelectorAll('.f20-frac-cesto').forEach((cesto) => {
        cesto.addEventListener('click', () => {
          if (travado || demoEmAndamento) return;
          const gIdx = Number(cesto.dataset.grupo);
          if (restante > 0) {
            restante--;
            grupos[gIdx]++;
            atualizarVisual();
          }
        });
      });

      palco.querySelector('#f20-btn-limpar').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;
        restante = total;
        grupos = Array(config.divisor).fill(0);
        atualizarVisual();
        atualizarStatus(status, 'Limpo! Distribua igualmente novamente.');
      });

      palco.querySelector('#f20-btn-mostre').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;
        pararFala();
        demoEmAndamento = true;
        restante = total;
        grupos = Array(config.divisor).fill(0);
        atualizarVisual();

        atualizarStatus(
          status,
          `🦉 Observe: colocamos 1 em cada ${config.nomeGrupo.toLowerCase()} por rodada!`,
          'info'
        );
        falar(
          `Observe como encontramos a ${config.nomeFracao} de ${total}: repartimos um por um em ${config.divisor} partes iguais!`
        );

        let passo = 0;
        function passoDemo() {
          if (!demoEmAndamento) return;
          if (restante > 0) {
            const alvo = passo % config.divisor;
            restante--;
            grupos[alvo]++;
            passo++;
            atualizarVisual();
            timerDemoAtual = setTimeout(passoDemo, 320);
          } else {
            atualizarStatus(
              status,
              `✨ A ${config.nomeFracao} de ${total} é ${cada}! Agora tente você!`,
              'sucesso'
            );
            timerDemoAtual = setTimeout(() => {
              demoEmAndamento = false;
              restante = total;
              grupos = Array(config.divisor).fill(0);
              atualizarVisual();
              atualizarStatus(status, 'Agora é sua vez! Reparta em partes iguais e toque em Conferir.');
            }, 2200);
          }
        }

        timerDemoAtual = setTimeout(passoDemo, 600);
      });

      palco.querySelector('#f20-btn-conferir').addEventListener('click', () => {
        if (travado || demoEmAndamento) return;

        if (restante > 0) {
          tocarSomErro();
          const msgFalta = `Ainda faltam ${restante} para repartir! Distribua tudo em ${config.divisor} partes iguais.`;
          atualizarStatus(status, `💡 ${msgFalta}`, 'erro');
          falar(msgFalta);
          return;
        }

        if (grupos.every((q) => q === cada)) {
          travado = true;
          tocarSomAcerto();
          palco.querySelectorAll('.f20-frac-cesto').forEach((c) => c.classList.add('acertou'));
          const msgAcerto = `Perfeito! ${total} dividido por ${config.divisor} é ${cada}. A ${config.nomeFracao} de ${total} é ${cada}!`;
          atualizarStatus(
            status,
            `🎉 ${total} ÷ ${config.divisor} = ${cada} (A ${config.nomeFracao} de ${total} é ${cada}!)`,
            'sucesso'
          );
          falar(msgAcerto, () => {
            idx++;
            if (idx < config.rodadas.length) {
              desenharRodada();
            } else {
              etapaAtual++;
              renderizarEtapa();
            }
          });
        } else {
          tocarSomErro();
          const msgErro = `As ${config.divisor} partes precisam ter exatamente a mesma quantidade!`;
          atualizarStatus(status, `💡 ${msgErro}`, 'erro');
          falar(msgErro);
        }
      });

      atualizarStatus(status, `Reparta ${total} em ${config.divisor} partes iguais!`);
      falar(
        `Vamos descobrir a ${config.nomeFracao} de ${total}! Reparta ${total} igualmente entre os ${config.divisor} ${config.nomeGrupo.toLowerCase()}s.`
      );
    }

    desenharRodada();
  }

  /* ========================================================================
     JOGO 5: O POMAR DAS METADES (METADE = ÷ 2)
     ======================================================================== */
  function renderizarJogo5Metades() {
    criarJogoReparticaoFracao({
      tituloBase: '🍎 Jogo 5: O Pomar das Metades',
      dicaTopo: 'Para descobrir a metade, repartimos em 2 partes iguais!',
      iconeItem: '🍎',
      nomeGrupo: 'Cesto',
      emojiGrupo: '🧺',
      divisor: 2,
      nomeFracao: 'metade',
      rodadas: [6, 8, 10, 12, 20]
    });
  }

  /* ========================================================================
     CARTAZES DETALHADOS DAS REVISÕES (PARTE 1 E PARTE 2)
     ======================================================================== */
  const DADOS_REVISAO_F20 = {
    repartir: {
      titulo: 'Repartir em Partes Iguais',
      tema: 'verde',
      visual: '🐰 🥕🥕🥕 &nbsp;|&nbsp; 🐰 🥕🥕🥕',
      resumo: '1 para cada um por rodada até acabar!',
      exemplo: '6 ÷ 2 = 3',
      dica: 'Dividir igualmente é dar a mesma quantidade para todos!',
      fala: 'Repartir em partes iguais! Entregamos um por um para cada grupo até acabar, garantindo que todos fiquem com a mesma quantidade! Por exemplo: 6 cenouras divididas para 2 coelhos dá 3 para cada um!'
    },
    grupos: {
      titulo: 'Formar Grupos ("Quantos Cabem")',
      tema: 'laranja',
      visual: '🚃 [🧑🧑🧑] + 🚃 [🧑🧑🧑]',
      resumo: 'Agrupamos de 3 em 3 até todos embarcarem!',
      exemplo: '6 ÷ 3 = 2 grupos',
      dica: 'Contamos quantos grupos completos conseguimos formar!',
      fala: 'Formar grupos iguais! Quando sabemos quantos cabem em cada grupo, vamos completando um grupo de cada vez e contamos quantos grupos formamos! 6 passageiros, 3 por vagão, formam 2 vagões!'
    },
    metade: {
      titulo: 'Metade (Dividir por 2)',
      tema: 'azul',
      visual: '🧺 🍎🍎🍎🍎🍎 &nbsp;|&nbsp; 🧺 🍎🍎🍎🍎🍎',
      resumo: 'Metade = repartir em 2 partes iguais',
      exemplo: '10 ÷ 2 = 5 (Metade de 10 é 5)',
      dica: 'Para achar a metade, basta dividir por 2!',
      fala: 'Metade! Encontrar a metade é repartir uma quantidade em duas partes iguais! A metade de 10 maçãs é 5, porque 10 dividido por 2 é igual a 5!'
    },
    terca: {
      titulo: 'Terça Parte (Dividir por 3)',
      tema: 'roxo',
      visual: '🌷 🌼🌼🌼🌼 &nbsp;|&nbsp; 🌷 🌼🌼🌼🌼 &nbsp;|&nbsp; 🌷 🌼🌼🌼🌼',
      resumo: 'Terça parte = repartir em 3 partes iguais',
      exemplo: '12 ÷ 3 = 4 (Terça parte de 12 é 4)',
      dica: 'Divida em 3 grupos iguais e veja quanto fica em 1 grupo!',
      fala: 'Terça parte! Para encontrar a terça parte, dividimos em 3 partes iguais e vemos quanto há em uma delas! A terça parte de 12 é 4, porque 12 dividido por 3 é igual a 4!'
    },
    quarta: {
      titulo: 'Quarta Parte (Dividir por 4)',
      tema: 'dourado',
      visual: '🏴‍☠️ 🪙🪙🪙🪙🪙 (× 4 baús)',
      resumo: 'Quarta parte = metade da metade (÷ 4)',
      exemplo: '20 ÷ 4 = 5 (Quarta parte de 20 é 5)',
      dica: 'Dica mágica: metade de 20 é 10, metade de 10 é 5!',
      fala: 'Quarta parte! Dividimos em 4 partes iguais! Uma dica especial é achar a metade da metade: metade de 20 é 10, e a metade de 10 é 5! Então a quarta parte de 20 é 5!'
    },
    inversa: {
      titulo: 'Multiplicação e Divisão Amigas',
      tema: 'azul',
      visual: '🏠 3 × 4 = 12 &nbsp;↔&nbsp; 12 ÷ 3 = 4',
      resumo: 'Os mesmos 3 números formam × e ÷!',
      exemplo: '12 ÷ 4 = 3',
      dica: 'Se você sabe 3 × 4 = 12, já sabe resolver 12 ÷ 3 e 12 ÷ 4!',
      fala: 'Multiplicação e divisão são amigas! Com os números 3, 4 e 12, sabemos que 3 vezes 4 é 12, então 12 dividido por 3 é 4, e 12 dividido por 4 é 3!'
    }
  };

  function abrirCartazRevisaoF20(chave, aoVoltar) {
    const info = DADOS_REVISAO_F20[chave];
    const { palco, status } = criarLayoutBase('', '', false, 'f20-modo-cartaz-revisao');

    palco.innerHTML = `
      <div class="f20-cartaz-rev-box tema-${info.tema}">
        <div class="f20-cartaz-rev-esq">
          <div class="f20-cartaz-rev-titulo">${info.titulo}</div>
          <div class="f20-cartaz-rev-visual">${info.visual}</div>
          <div class="f20-cartaz-rev-resumo">${info.resumo}</div>
          <div class="f20-cartaz-rev-exemplo">${info.exemplo}</div>
        </div>

        <div class="f20-cartaz-rev-dir">
          <div class="f20-balao-coruja">${info.dica}</div>
          ${renderizarCorujaSVG()}
          <button type="button" class="f20-btn-acao-primaria f20-btn-voltar-rev" id="f20-voltar-rev">
            ⬅️ Voltar para a Revisão
          </button>
        </div>
      </div>
    `;

    atualizarStatus(status, 'Toque em Voltar para a Revisão quando terminar!');
    falar(info.fala);

    palco.querySelector('#f20-voltar-rev').addEventListener('click', () => {
      pararFala();
      aoVoltar();
    });
  }

  /* ========================================================================
     ETAPA 6: REVISÃO DA PARTE 1
     ======================================================================== */
  function renderizarEtapa6Revisao1() {
    const todas =
      revisadasParte1.has('repartir') &&
      revisadasParte1.has('grupos') &&
      revisadasParte1.has('metade');

    const { palco, status } = criarLayoutBase(
      '📘 Revisão da Parte 1 (Antes do Checkpoint)',
      todas
        ? '🦉 Você já revisou os 3 conceitos da Parte 1! Salve seu progresso!'
        : '🦉 Toque em cada quadro para relembrar o que aprendemos!'
    );

    palco.innerHTML = `
      <div class="f20-revisao-grid">
        <button type="button" class="f20-rev-card ${revisadasParte1.has('repartir') ? 'revisada' : ''}" data-chave="repartir">
          <strong>1️⃣ Repartir Igualmente ${revisadasParte1.has('repartir') ? '✅' : '🔍'}</strong>
          <span>Um para cada um por rodada.<br>Ex.: <em>12 ÷ 3 = 4</em></span>
        </button>

        <button type="button" class="f20-rev-card ${revisadasParte1.has('grupos') ? 'revisada' : ''}" data-chave="grupos">
          <strong>2️⃣ Formar Grupos ${revisadasParte1.has('grupos') ? '✅' : '🔍'}</strong>
          <span>Descobrir quantos grupos cabem.<br>Ex.: <em>20 ÷ 4 = 5</em></span>
        </button>

        <button type="button" class="f20-rev-card ${revisadasParte1.has('metade') ? 'revisada' : ''}" data-chave="metade">
          <strong>3️⃣ Metade (÷ 2) ${revisadasParte1.has('metade') ? '✅' : '🔍'}</strong>
          <span>Dividir em 2 partes iguais.<br>Ex.: <em>10 ÷ 2 = 5</em></span>
        </button>
      </div>

      <button type="button" class="f20-btn-acao-primaria" id="f20-btn-ir-checkpoint">
        🏅 Salvar Progresso e Ir para a Parte 2!
      </button>
    `;

    atualizarStatus(status, 'Toque nos quadros para revisar ou avance para o Checkpoint!');
    falar(
      todas
        ? 'Você já revisou tudo da Parte 1! Toque no botão verde para salvar seu progresso e ir para a Parte 2!'
        : 'Antes de salvar seu progresso, toque em cada quadro para revisar repartir igualmente, formar grupos e metade!'
    );

    palco.querySelectorAll('.f20-rev-card').forEach((card) => {
      card.addEventListener('click', () => {
        const chave = card.dataset.chave;
        revisadasParte1.add(chave);
        abrirCartazRevisaoF20(chave, renderizarEtapa6Revisao1);
      });
    });

    palco.querySelector('#f20-btn-ir-checkpoint').addEventListener('click', () => {
      pararFala();
      etapaAtual = 7;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     ETAPA 7: CHECKPOINT ENTRE A PARTE 1 E A PARTE 2
     ======================================================================== */
  function renderizarEtapa7Checkpoint() {
    salvarCheckpoint();
    const { palco, status } = criarLayoutBase(
      '🏅 Checkpoint da Floresta da Divisão!',
      '🦉 Progresso da Parte 1 salvo com sucesso!'
    );

    palco.innerHTML = `
      <div class="f20-checkpoint-card">
        <div class="f20-checkpoint-badge">⭐ Parte 1 Concluída! ⭐</div>
        <p class="f20-checkpoint-texto">
          Você já domina <strong>repartir em partes iguais</strong>, <strong>formar grupos</strong> e calcular a <strong>metade</strong>!
          Na <strong>Parte 2</strong> vamos descobrir a <strong>terça parte</strong>, a <strong>quarta parte</strong> e a <strong>Grande Festa dos Animais</strong>!
        </p>
        <button type="button" class="f20-btn-acao-primaria" id="f20-btn-comecar-p2">
          🚀 Continuar para a Parte 2!
        </button>
      </div>
    `;

    tocarSomAcerto();
    atualizarStatus(status, 'Progresso salvo! Toque no botão para iniciar a Parte 2.');
    falar(
      'Parabéns! Seu progresso da Parte 1 foi salvo! Agora vamos para a Parte 2 descobrir a terça parte, a quarta parte e a grande festa dos animais!'
    );

    palco.querySelector('#f20-btn-comecar-p2').addEventListener('click', () => {
      pararFala();
      etapaAtual = 8;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     JOGO 6: O JARDIM DAS TRÊS FADAS (TERÇA PARTE = ÷ 3)
     ======================================================================== */
  function renderizarJogo6TercaParte() {
    criarJogoReparticaoFracao({
      tituloBase: '🌷 Jogo 6: O Jardim das Três Fadas',
      dicaTopo: 'Terça parte = dividir em 3 partes iguais e ver quanto há em uma delas!',
      iconeItem: '🌼',
      nomeGrupo: 'Jardim',
      emojiGrupo: '🧚',
      divisor: 3,
      nomeFracao: 'terça parte',
      rodadas: [6, 9, 12, 15, 18]
    });
  }

  /* ========================================================================
     JOGO 7: O TESOURO DOS QUATRO PIRATAS (QUARTA PARTE = ÷ 4)
     ======================================================================== */
  function renderizarJogo7QuartaParte() {
    criarJogoReparticaoFracao({
      tituloBase: '🏴‍☠️ Jogo 7: O Tesouro dos Quatro Piratas',
      dicaTopo: 'Quarta parte = dividir em 4 partes iguais (ou calcular a metade da metade)!',
      iconeItem: '🪙',
      nomeGrupo: 'Baú',
      emojiGrupo: '🏴‍☠️',
      divisor: 4,
      nomeFracao: 'quarta parte',
      rodadas: [8, 12, 16, 20, 24],
      dicaExtra: (total, cada) =>
        `💡 Dica da Coruja: Metade de ${total} = <strong>${total / 2}</strong> → Metade de ${total / 2} = <strong>${cada}</strong>!`
    });
  }

  /* ========================================================================
     JOGO 8: AS CASINHAS DAS OPERAÇÕES (RELAÇÃO ENTRE × E ÷)
     ======================================================================== */
  function renderizarJogo8Casinhas() {
    const rodadas = [
      { a: 3, b: 4, total: 12 },
      { a: 2, b: 4, total: 8 },
      { a: 3, b: 5, total: 15 },
      { a: 4, b: 4, total: 16 },
      { a: 5, b: 4, total: 20 },
      { a: 3, b: 6, total: 18 }
    ];

    let idx = 0;

    function desenharRodada() {
      const r = rodadas[idx];
      const ehQuadrado = r.a === r.b;
      // 3 passos por rodada (ou 2 quando a === b, como 4x4=16 -> 16÷4=4)
      const passos = ehQuadrado
        ? [
            {
              casinha: 'azul',
              titulo: 'Casinha Azul (Multiplicação)',
              equacao: `${r.a} × ${r.b} = ?`,
              resposta: r.total,
              opcoes: embaralhar([r.total, r.total - r.a, r.total + r.a]),
              fala: `Usando os números ${r.a}, ${r.b} e ${r.total}, quanto é ${r.a} vezes ${r.b}?`
            },
            {
              casinha: 'amarela',
              titulo: 'Casinha Amarela (Divisão)',
              equacao: `${r.total} ÷ ${r.a} = ?`,
              resposta: r.b,
              opcoes: embaralhar([r.b, r.b + 1, r.b - 1]),
              fala: `Se ${r.a} vezes ${r.b} é ${r.total}, quanto é ${r.total} dividido por ${r.a}?`
            }
          ]
        : [
            {
              casinha: 'azul',
              titulo: 'Casinha Azul (Multiplicação)',
              equacao: `${r.a} × ${r.b} = ?`,
              resposta: r.total,
              opcoes: embaralhar([r.total, r.total - r.a, r.total + r.b]),
              fala: `Com os números ${r.a}, ${r.b} e ${r.total}, complete a casinha azul: quanto é ${r.a} vezes ${r.b}?`
            },
            {
              casinha: 'amarela',
              titulo: 'Casinha Amarela (Divisão 1)',
              equacao: `${r.total} ÷ ${r.a} = ?`,
              resposta: r.b,
              opcoes: embaralhar([r.b, r.a, r.b + 2]),
              fala: `Agora na casinha amarela: se ${r.a} vezes ${r.b} é ${r.total}, quanto é ${r.total} dividido por ${r.a}?`
            },
            {
              casinha: 'amarela',
              titulo: 'Casinha Amarela (Divisão 2)',
              equacao: `${r.total} ÷ ${r.b} = ?`,
              resposta: r.a,
              opcoes: embaralhar([r.a, r.b, r.a + 2]),
              fala: `E quanto é ${r.total} dividido por ${r.b}?`
            }
          ];

      let passoIdx = 0;

      function desenharPasso() {
        const p = passos[passoIdx];
        let travado = false;

        const { palco, status } = criarLayoutBase(
          `🏠 Jogo 8: As Casinhas das Operações (${idx + 1} de ${rodadas.length})`,
          '🦉 Os mesmos 3 números moram na casinha da multiplicação e na casinha da divisão!',
          true,
          'f20-jogo-casinhas'
        );

        const historicoHTML = passos
          .slice(0, passoIdx)
          .map(
            (ant) =>
              `<span class="f20-casinha-feito">${ant.equacao.replace('?', ant.resposta)} ✅</span>`
          )
          .join('');

        palco.innerHTML = `
          <div class="f20-casinhas-arena">
            <div class="f20-trio-numeros">
              <span>Números da família:</span>
              <strong class="f20-num-pill">${r.a}</strong>
              <strong class="f20-num-pill">${r.b}</strong>
              <strong class="f20-num-pill">${r.total}</strong>
            </div>

            ${historicoHTML ? `<div class="f20-casinhas-historico">${historicoHTML}</div>` : ''}

            <div class="f20-casinha-card ${p.casinha}">
              <div class="f20-casinha-telhado">${p.casinha === 'azul' ? '🟦' : '🟨'} ${p.titulo}</div>
              <div class="f20-casinha-conta">${p.equacao}</div>
              <div class="f20-opcoes-grid">
                ${p.opcoes
                  .map(
                    (op) => `<button type="button" class="f20-btn-opcao" data-valor="${op}">${op}</button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
        `;

        atualizarStatus(status, 'Toque no número que completa a operação!');
        falar(p.fala);

        palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (travado) return;
            const val = Number(btn.dataset.valor);

            if (val === p.resposta) {
              travado = true;
              btn.classList.add('correta');
              tocarSomAcerto();
              const contaCompleta = p.equacao.replace('?', p.resposta);
              atualizarStatus(status, `🎉 Isso mesmo! ${contaCompleta}!`, 'sucesso');

              falar(`Muito bem! ${contaCompleta}!`, () => {
                passoIdx++;
                if (passoIdx < passos.length) {
                  desenharPasso();
                } else {
                  idx++;
                  if (idx < rodadas.length) {
                    desenharRodada();
                  } else {
                    etapaAtual++;
                    renderizarEtapa();
                  }
                }
              });
            } else {
              btn.classList.add('errada');
              btn.disabled = true;
              tocarSomErro();
              const msgErro = `Olhe para os 3 números da família: ${r.a}, ${r.b} e ${r.total}!`;
              atualizarStatus(status, `💡 ${msgErro}`, 'erro');
              falar(msgErro);
            }
          });
        });
      }

      desenharPasso();
    }

    desenharRodada();
  }

  /* ========================================================================
     JOGO 9: OS SALTOS DO SAPINHO (RETA NUMÉRICA / SALTOS IGUAIS)
     ======================================================================== */
  function renderizarJogo9Sapinho() {
    const rodadas = [
      { alvo: 18, passo: 3, saltos: 6 },
      { alvo: 10, passo: 2, saltos: 5 },
      { alvo: 12, passo: 3, saltos: 4 },
      { alvo: 16, passo: 4, saltos: 4 },
      { alvo: 20, passo: 5, saltos: 4 },
      { alvo: 24, passo: 4, saltos: 6 }
    ];

    let idx = 0;

    function desenharRodada() {
      const r = rodadas[idx];
      let posAtual = 0;
      let saltosDados = 0;
      let travado = false;

      const marcas = [];
      for (let n = 0; n <= r.alvo; n += r.passo) {
        marcas.push(n);
      }

      const { palco, status } = criarLayoutBase(
        `🐸 Jogo 9: Os Saltos do Sapinho (${idx + 1} de ${rodadas.length})`,
        `🦉 Toque no sapinho para ele pular de ${r.passo} em ${r.passo} até chegar ao ${r.alvo}!`,
        true,
        'f20-jogo-sapo'
      );

      function atualizarVisual() {
        const qtdEl = palco.querySelector('#f20-sapo-saltos-qtd');
        const posEl = palco.querySelector('#f20-sapo-pos-atual');
        if (qtdEl) qtdEl.textContent = saltosDados;
        if (posEl) posEl.textContent = posAtual;

        palco.querySelectorAll('.f20-trilha-casa').forEach((casaEl) => {
          const num = Number(casaEl.dataset.num);
          const visitada = num <= posAtual;
          const aqui = num === posAtual;
          casaEl.classList.toggle('visitada', visitada);
          casaEl.classList.toggle('atual', aqui);
          const sapoSlot = casaEl.querySelector('.f20-sapo-no-numero');
          if (sapoSlot) {
            sapoSlot.textContent = aqui ? '🐸' : visitada && num > 0 ? '👣' : '';
          }
        });
      }

      palco.innerHTML = `
        <div class="f20-sapo-arena">
          <div class="f20-sapo-painel">
            <span>Alvo: <strong>${r.alvo}</strong></span>
            <span>Salto: <strong>+${r.passo}</strong></span>
            <span>Posição: <strong id="f20-sapo-pos-atual">0</strong></span>
            <span>Saltos: <strong id="f20-sapo-saltos-qtd">0</strong></span>
          </div>

          <div class="f20-trilha-sapo">
            ${marcas
              .map(
                (n) => `
                <div class="f20-trilha-casa ${n === r.alvo ? 'alvo' : ''}" data-num="${n}">
                  <span class="f20-sapo-no-numero">${n === 0 ? '🐸' : ''}</span>
                  <span class="f20-trilha-num">${n}</span>
                </div>
              `
              )
              .join('')}
          </div>

          <div class="f20-sapo-controles">
            <button type="button" class="f20-btn-pular" id="f20-btn-pular">
              🐸 Pular +${r.passo}
            </button>
          </div>

          <div class="f20-sapo-pergunta">
            <span class="f20-pergunta-texto">Quantos saltos de ${r.passo} foram necessários para chegar ao ${r.alvo}? (${r.alvo} ÷ ${r.passo} = ?)</span>
            <div class="f20-opcoes-grid">
              ${embaralhar([r.saltos, r.saltos - 1, r.saltos + 1])
                .map(
                  (op) =>
                    `<button type="button" class="f20-btn-opcao" data-valor="${op}">${op} saltos</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      atualizarVisual();

      function darSalto() {
        if (travado) return;
        if (posAtual < r.alvo) {
          posAtual += r.passo;
          saltosDados++;
          atualizarVisual();
          if (posAtual === r.alvo) {
            atualizarStatus(
              status,
              `✨ O sapinho chegou ao ${r.alvo}! Agora toque em quantos saltos ele deu!`,
              'info'
            );
          }
        }
      }

      palco.querySelector('#f20-btn-pular').addEventListener('click', darSalto);
      palco.querySelector('.f20-trilha-sapo').addEventListener('click', darSalto);

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          if (posAtual < r.alvo) {
            tocarSomErro();
            const msgFalta = `Primeiro faça o sapinho pular até o número ${r.alvo}!`;
            atualizarStatus(status, `💡 ${msgFalta}`, 'erro');
            falar(msgFalta);
            return;
          }

          const val = Number(btn.dataset.valor);
          if (val === r.saltos) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();
            const msgAcerto = `Isso mesmo! Para chegar ao ${r.alvo} pulando de ${r.passo} em ${r.passo}, o sapinho deu ${r.saltos} saltos! ${r.alvo} dividido por ${r.passo} é igual a ${r.saltos}!`;
            atualizarStatus(status, `🎉 ${r.alvo} ÷ ${r.passo} = ${r.saltos} saltos!`, 'sucesso');
            falar(msgAcerto, () => {
              idx++;
              if (idx < rodadas.length) {
                desenharRodada();
              } else {
                etapaAtual++;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            const msgErro = `Olhe no contador de saltos: o sapinho deu ${r.saltos} saltos!`;
            atualizarStatus(status, `💡 ${msgErro}`, 'erro');
            falar(msgErro);
          }
        });
      });

      atualizarStatus(status, `Toque em "Pular +${r.passo}" até o sapinho alcançar o ${r.alvo}!`);
      falar(
        `Nosso sapinho precisa chegar ao número ${r.alvo}, pulando de ${r.passo} em ${r.passo}. Quantos saltos serão necessários?`
      );
    }

    desenharRodada();
  }

  /* ========================================================================
     JOGO 10: A FESTA DOS ANIMAIS (GRANDE DESAFIO FINAL — 8 MISSÕES)
     ======================================================================== */
  function renderizarJogo10FestaFinal() {
    const missoes = [
      {
        titulo: 'Missão 1: Alimentos 🥕',
        decoracao: '🎏 Bandeirolas',
        enunciado: 'Repartir 12 cenouras igualmente entre 4 coelhos. Quantas cenouras cada coelho ganha?',
        operacao: '12 ÷ 4 = ?',
        resposta: 3,
        opcoes: [2, 3, 4],
        fala: 'Missão 1: Alimentos! Vamos repartir 12 cenouras igualmente entre 4 coelhos. Quantas cenouras cada coelho ganha?'
      },
      {
        titulo: 'Missão 2: Convidados 🪑',
        decoracao: '🎈 Balões',
        enunciado: 'Organizar 20 animais em mesas com 5 lugares cada. De quantas mesas precisamos?',
        operacao: '20 ÷ 5 = ?',
        resposta: 4,
        opcoes: [3, 4, 5],
        fala: 'Missão 2: Convidados! Precisamos organizar 20 animais em mesas com 5 lugares cada. De quantas mesas precisamos?'
      },
      {
        titulo: 'Missão 3: Sobremesas 🍓',
        decoracao: '🎂 Bolo da Festa',
        enunciado: 'Qual é a metade de 16 morangos?',
        operacao: '16 ÷ 2 = ?',
        resposta: 8,
        opcoes: [6, 8, 9],
        fala: 'Missão 3: Sobremesas! Qual é a metade de 16 morangos?'
      },
      {
        titulo: 'Missão 4: Presentes 🎁',
        decoracao: '🎁 Caixas de Presente',
        enunciado: 'Qual é a terça parte de 15 brinquedos?',
        operacao: '15 ÷ 3 = ?',
        resposta: 5,
        opcoes: [3, 5, 6],
        fala: 'Missão 4: Presentes! Qual é a terça parte de 15 brinquedos?'
      },
      {
        titulo: 'Missão 5: Tesouro 🪙',
        decoracao: '👑 Coroa Dourada',
        enunciado: 'Qual é a quarta parte de 20 moedas de ouro?',
        operacao: '20 ÷ 4 = ?',
        resposta: 5,
        opcoes: [4, 5, 10],
        fala: 'Missão 5: Tesouro! Qual é a quarta parte de 20 moedas de ouro?'
      },
      {
        titulo: 'Missão 6: Multiplicação e Divisão 🏠',
        decoracao: '🎵 Música',
        enunciado: 'Se 3 × 4 = 12, quanto é 12 ÷ 3?',
        operacao: '12 ÷ 3 = ?',
        resposta: 4,
        opcoes: [3, 4, 6],
        fala: 'Missão 6: Multiplicação e Divisão! Se 3 vezes 4 é 12, quanto é 12 dividido por 3?'
      },
      {
        titulo: 'Missão 7: Saltos do Sapinho 🐸',
        decoracao: '🏮 Lanternas',
        enunciado: 'O sapinho precisa chegar ao 20 pulando de 4 em 4. Quantos saltos ele dá?',
        operacao: '20 ÷ 4 = ?',
        resposta: 5,
        opcoes: [4, 5, 6],
        fala: 'Missão 7: Saltos! O sapinho precisa chegar ao 20 pulando de 4 em 4. Quantos saltos ele dá?'
      },
      {
        titulo: 'Missão 8: Desafio da Coruja 🦉',
        decoracao: '🎆 Fogos e Estrelas',
        enunciado: 'Temos 12 flores para colocar igualmente em 3 cestos. Quantas flores vão em cada cesto?',
        operacao: '12 ÷ 3 = ?',
        resposta: 4,
        opcoes: [3, 4, 6],
        fala: 'Missão 8: Desafio final da Coruja! Temos 12 flores para colocar igualmente em 3 cestos. Quantas flores vão em cada cesto?'
      }
    ];

    let idx = 0;

    function desenharMissao() {
      const m = missoes[idx];
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🎉 Jogo 10: A Festa dos Animais — Missão ${idx + 1} de ${missoes.length}`,
        '🦉 Cada missão concluída acende uma decoração para a grande festa!',
        true,
        'f20-jogo-festa'
      );

      const decoracoesHTML = missoes
        .map(
          (item, i) => `
          <span class="f20-festa-deco ${i < idx ? 'acesa' : i === idx ? 'proxima' : ''}">
            ${item.decoracao}
          </span>
        `
        )
        .join('');

      palco.innerHTML = `
        <div class="f20-festa-arena">
          <div class="f20-festa-decoracoes">${decoracoesHTML}</div>

          <div class="f20-festa-missao-card">
            <div class="f20-festa-missao-titulo">${m.titulo}</div>
            <div class="f20-festa-missao-texto">${m.enunciado}</div>
            <div class="f20-festa-operacao">${m.operacao}</div>
            <div class="f20-opcoes-grid">
              ${embaralhar(m.opcoes)
                .map(
                  (op) => `<button type="button" class="f20-btn-opcao" data-valor="${op}">${op}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      atualizarStatus(status, 'Resolva a missão para iluminar a festa!');
      falar(
        idx === 0
          ? `Chegou o grande dia da festa dos animais! ${m.fala}`
          : m.fala
      );

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const val = Number(btn.dataset.valor);

          if (val === m.resposta) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();
            const msgAcerto = `Fantástico! Você desbloqueou: ${m.decoracao}!`;
            atualizarStatus(status, `🎉 ${msgAcerto}`, 'sucesso');
            falar(msgAcerto, () => {
              idx++;
              if (idx < missoes.length) {
                desenharMissao();
              } else {
                etapaAtual++;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            const msgErro = 'Pense com calma e tente outro número para ajudar os animais da festa!';
            atualizarStatus(status, `💡 ${msgErro}`, 'erro');
            falar(msgErro);
          }
        });
      });
    }

    desenharMissao();
  }

  /* ========================================================================
     ETAPA 13: REVISÃO DA PARTE 2
     ======================================================================== */
  function renderizarEtapa13Revisao2() {
    const todas =
      revisadasParte2.has('terca') &&
      revisadasParte2.has('quarta') &&
      revisadasParte2.has('inversa');

    const { palco, status } = criarLayoutBase(
      '📙 Revisão da Parte 2 (Antes de Concluir)',
      todas
        ? '🦉 Você revisou toda a Parte 2! Vamos celebrar na Grande Festa!'
        : '🦉 Toque em cada quadro para revisar a Parte 2!'
    );

    palco.innerHTML = `
      <div class="f20-revisao-grid">
        <button type="button" class="f20-rev-card ${revisadasParte2.has('terca') ? 'revisada' : ''}" data-chave="terca">
          <strong>1️⃣ Terça Parte (÷ 3) ${revisadasParte2.has('terca') ? '✅' : '🔍'}</strong>
          <span>Dividir em 3 partes iguais.<br>Ex.: <em>12 ÷ 3 = 4</em></span>
        </button>

        <button type="button" class="f20-rev-card ${revisadasParte2.has('quarta') ? 'revisada' : ''}" data-chave="quarta">
          <strong>2️⃣ Quarta Parte (÷ 4) ${revisadasParte2.has('quarta') ? '✅' : '🔍'}</strong>
          <span>Metade da metade.<br>Ex.: <em>20 ÷ 4 = 5</em></span>
        </button>

        <button type="button" class="f20-rev-card ${revisadasParte2.has('inversa') ? 'revisada' : ''}" data-chave="inversa">
          <strong>3️⃣ × e ÷ Amigas ${revisadasParte2.has('inversa') ? '✅' : '🔍'}</strong>
          <span>3 × 4 = 12 ↔ 12 ÷ 3 = 4<br><em>Operações inversas</em></span>
        </button>
      </div>

      <button type="button" class="f20-btn-acao-primaria" id="f20-btn-ir-conclusao">
        🏆 Concluir a Fase 20!
      </button>
    `;

    atualizarStatus(status, 'Revise os quadros ou toque em Concluir a Fase 20!');
    falar(
      todas
        ? 'Excelente! Você revisou tudo! Toque no botão para concluir a Fase 20!'
        : 'Toque nos quadros para relembrar a terça parte, a quarta parte e como a multiplicação e a divisão trabalham juntas!'
    );

    palco.querySelectorAll('.f20-rev-card').forEach((card) => {
      card.addEventListener('click', () => {
        const chave = card.dataset.chave;
        revisadasParte2.add(chave);
        abrirCartazRevisaoF20(chave, renderizarEtapa13Revisao2);
      });
    });

    palco.querySelector('#f20-btn-ir-conclusao').addEventListener('click', () => {
      pararFala();
      etapaAtual = 14;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     ETAPA 14: CONCLUSÃO DA FASE 20
     ======================================================================== */
  function renderizarEtapa14Conclusao() {
    limparCheckpoint();
    const { palco, status } = criarLayoutBase(
      '🏆 Parabéns! Fase 20 Concluída!',
      '🦉 A Festa da Floresta foi um sucesso graças a você!'
    );

    palco.innerHTML = `
      <div class="f20-conclusao-card">
        <div class="f20-conclusao-estrelas">⭐⭐⭐ 🎈🎉🎈 ⭐⭐⭐</div>
        <div class="f20-conclusao-corpo">
          ${renderizarCorujaSVG()}
          <div class="f20-conclusao-texto">
            <p>
              Você aprendeu a <strong>repartir igualmente</strong>, <strong>formar grupos iguais</strong>,
              encontrar a <strong>metade (÷ 2)</strong>, a <strong>terça parte (÷ 3)</strong> e a <strong>quarta parte (÷ 4)</strong>,
              e descobriu que <strong>multiplicação e divisão</strong> são grandes amigas!
            </p>
            <div class="f20-proxima-aventura">
              🌟 Próxima aventura desbloqueada: <strong>Fase 21 – Sequências Numéricas</strong>!
            </div>
          </div>
        </div>

        <div class="f20-conclusao-acoes">
          <button type="button" class="f20-btn-secundario" id="f20-btn-jogar-novamente">
            🔄 Jogar Novamente
          </button>
          <button type="button" class="f20-btn-acao-primaria" id="f20-btn-concluir-fase">
            ✅ Concluir Fase 20
          </button>
        </div>
      </div>
    `;

    tocarSomAcerto();
    atualizarStatus(status, 'Fase 20 concluída com sucesso!');
    falar(
      'Parabéns, pequeno matemático! Você aprendeu a repartir igualmente, formar grupos, encontrar a metade, a terça parte e a quarta parte! E descobriu que a multiplicação e a divisão podem trabalhar juntas! Agora você está pronto para novas aventuras matemáticas!'
    );

    palco.querySelector('#f20-btn-jogar-novamente').addEventListener('click', () => {
      pararFala();
      revisadasParte1.clear();
      revisadasParte2.clear();
      etapaAtual = 0;
      renderizarEtapa();
    });

    palco.querySelector('#f20-btn-concluir-fase').addEventListener('click', () => {
      pararFala();
      if (typeof window.concluirFase === 'function') {
        window.concluirFase(FASE_NUMERO);
      } else if (typeof window.avancarParaProximaFase === 'function') {
        window.avancarParaProximaFase(FASE_NUMERO);
      } else {
        etapaAtual = 0;
        renderizarEtapa();
      }
    });
  }

  /* ========================================================================
     ROTEADOR DE ETAPAS E INICIALIZAÇÃO GLOBAL
     ======================================================================== */
  function renderizarEtapa() {
    if (!containerRaiz) return;

    switch (etapaAtual) {
      case 0:
        renderizarEtapa0Abertura();
        break;
      case 1:
        renderizarJogo1Coelhinhos();
        break;
      case 2:
        renderizarJogo2Pizzaria();
        break;
      case 3:
        renderizarJogo3Trenzinho();
        break;
      case 4:
        renderizarJogo4Fabrica();
        break;
      case 5:
        renderizarJogo5Metades();
        break;
      case 6:
        renderizarEtapa6Revisao1();
        break;
      case 7:
        renderizarEtapa7Checkpoint();
        break;
      case 8:
        renderizarJogo6TercaParte();
        break;
      case 9:
        renderizarJogo7QuartaParte();
        break;
      case 10:
        renderizarJogo8Casinhas();
        break;
      case 11:
        renderizarJogo9Sapinho();
        break;
      case 12:
        renderizarJogo10FestaFinal();
        break;
      case 13:
        renderizarEtapa13Revisao2();
        break;
      case 14:
        renderizarEtapa14Conclusao();
        break;
      default:
        etapaAtual = 0;
        renderizarEtapa0Abertura();
        break;
    }
  }

  function iniciar(container, opcoes = {}) {
    pararFala();
    document.body.classList.add('f20-fundo-2ano');
    containerRaiz =
      typeof container === 'string'
        ? document.querySelector(container)
        : container ||
          document.getElementById('area-jogo') ||
          document.getElementById('conteudo-fase') ||
          document.body;

    if (!containerRaiz) return;

    if (typeof opcoes.etapaInicial === 'number') {
      etapaAtual = opcoes.etapaInicial;
    } else {
      etapaAtual = 0;
    }

    renderizarEtapa();
  }

  function destruir() {
    pararFala();
    document.body.classList.remove('f20-fundo-2ano');
    if (containerRaiz) containerRaiz.innerHTML = '';
  }

  window.Fase20 = {
    iniciar,
    destruir,
    irParaEtapa: (n) => {
      pararFala();
      etapaAtual = n;
      renderizarEtapa();
    }
  };

  window.iniciarFase20 = function (container, opcoes) {
    iniciar(container, opcoes);
  };
})();