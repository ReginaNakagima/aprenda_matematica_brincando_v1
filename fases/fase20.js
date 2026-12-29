/* ============================================================================
   FASE 20: A FLORESTA DA DIVISÃO (2º ANO - INTRODUÇÃO À DIVISÃO)
   Parte 1: Abertura + Jogos 1 a 5 + Revisão Parte 1 + Checkpoint
   Parte 2: Jogos 6 a 10 (Desafio Final) + Revisão Parte 2 + Conclusão
   ============================================================================ */
window.Fases = window.Fases || {};

window.Fases[20] = (function () {
  const STORAGE_CHECKPOINT_KEY = 'amb_2ano_fase20_checkpoint_v1';

  let containerRaiz = null;
  let etapaAtual = 0; // 0 = Abertura, 1..5 = Parte 1, 6 = Rev1, 7 = Checkpoint, 8..12 = Parte 2, 13 = Rev2, 14 = Conclusão
  let falaIdAtual = 0;
  let timerAvancoAtual = null;
  let timerDemoAtual = null;
  let textoFalaAtual = '';
  let ultimaFala = '';
  let demoEmAndamento = false;
  let repetirFalaOriginal = null;

  const revisadasParte1 = new Set();
  const revisadasParte2 = new Set();

  /* ========================================================================
     UTILITÁRIOS DE ÁUDIO, FALA, CHECKPOINT E TIMERS
     ======================================================================== */
  function limparTimers() {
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

  function setCorujaFalando(ativa) {
    const ligado = Boolean(ativa);
    document.body.classList.toggle('f20-coruja-falando', ligado);
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) {
      mascoteFase.classList.toggle('falando', ligado);
    }
  }

  function prepararTextoFala(texto) {
    return String(texto || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\b1\s+(fatia|caixa|cesta|parte|bolinha|pizza|estrela)\b/gi, 'uma $1')
      .replace(/\b2\s+(fatias|caixas|cestas|partes|bolinhas|pizzas|estrelas)\b/gi, 'duas $1')
      .replace(/\s+/g, ' ')
      .replace(/×/g, ' vezes ')
      .replace(/÷/g, ' dividido por ')
      .trim();
  }

  function pararFala() {
    falaIdAtual++;
    limparTimers();
    setCorujaFalando(false);
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
    if (typeof Jogo !== 'undefined' && typeof Jogo.pararFala === 'function') {
      Jogo.pararFala();
    }
  }

  function falar(texto, aoTerminar = null) {
    pararFala();
    const idEstaFala = falaIdAtual;

    if (!texto) {
      if (typeof aoTerminar === 'function') aoTerminar();
      return;
    }

    const textoFalado = prepararTextoFala(texto);
    textoFalaAtual = textoFalado;
    ultimaFala = textoFalado;

    const inicioChamada = Date.now();
    // Garante tempo mínimo proporcional ao texto para o Android não cortar a fala no final
    const duracaoMinimaMs = Math.min(14000, Math.max(1600, textoFalado.length * 68));
    const tempoSeguranca = Math.min(28000, Math.max(5000, textoFalado.length * 145));
    let finalizado = false;
    let iniciouFala = false;

    const concluir = (ignorarTempoMinimo = false) => {
      if (finalizado || idEstaFala !== falaIdAtual) return;
      finalizado = true;
      setCorujaFalando(false);
      limparTimers();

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
            const utter = new SpeechSynthesisUtterance(textoFalado);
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

            utter.onend = () => {
              concluir(false);
            };

            utter.onerror = (ev) => {
              if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
              concluir(!iniciouFala);
            };

            window.speechSynthesis.speak(utter);
          } catch (err) {
            concluir(false);
          }
        }, 80);
        return;
      }

      if (typeof Jogo !== 'undefined' && typeof Jogo.falar === 'function') {
        Jogo.falar(textoFalado, aoTerminar);
        return;
      }
    } catch (e) {}

    timerAvancoAtual = setTimeout(() => concluir(false), duracaoMinimaMs);
  }

  function tocarSomAcerto() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notas = [523.25, 659.25, 783.99];
      notas.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.09);
        gain.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.09 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.09);
        osc.stop(ctx.currentTime + i * 0.09 + 0.23);
      });
    } catch (e) {}
  }

  function tocarSomErro() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(180, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.13, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  }

  function lerCheckpoint() {
    try {
      const raw = localStorage.getItem(STORAGE_CHECKPOINT_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function salvarCheckpointParte1() {
    try {
      localStorage.setItem(
        STORAGE_CHECKPOINT_KEY,
        JSON.stringify({ concluidoParte1: true, etapa: 8, data: Date.now() })
      );
    } catch (e) {}
  }

  function limparCheckpoint() {
    try {
      localStorage.removeItem(STORAGE_CHECKPOINT_KEY);
    } catch (e) {}
  }

  function embaralhar(lista) {
    const arr = [...lista];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ========================================================================
     SVGs TEMÁTICOS DA FLORESTA DA DIVISÃO
     ======================================================================== */
  function renderizarCorujaSVG() {
    return `
      <svg class="f20-coruja-svg" viewBox="0 0 80 84" aria-hidden="true">
        <ellipse cx="40" cy="48" rx="26" ry="28" fill="#8B5A2B" />
        <ellipse cx="40" cy="54" rx="18" ry="20" fill="#FDE68A" />
        <polygon points="18,24 26,10 34,24" fill="#6D431D" />
        <polygon points="62,24 54,10 46,24" fill="#6D431D" />
        <circle cx="30" cy="36" r="10" fill="#FFFFFF" stroke="#451A03" stroke-width="2" />
        <circle cx="50" cy="36" r="10" fill="#FFFFFF" stroke="#451A03" stroke-width="2" />
        <circle cx="31" cy="36" r="4.5" fill="#1E293B" />
        <circle cx="49" cy="36" r="4.5" fill="#1E293B" />
        <circle cx="32.5" cy="34.5" r="1.5" fill="#FFFFFF" />
        <circle cx="50.5" cy="34.5" r="1.5" fill="#FFFFFF" />
        <polygon points="36,43 44,43 40,51" fill="#F59E0B" />
        <path d="M27,54 Q32,59 37,54 M43,54 Q48,59 53,54" stroke="#B45309" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>
    `;
  }

  const PALETAS_COELHO_F20 = [
    { pelo: '#FFFFFF', borda: '#94A3B8', orelha: '#FBCFE8', bochecha: '#FDA4AF', mancha: false }, // Branco
    { pelo: '#FEF3C7', borda: '#D97706', orelha: '#FDE68A', bochecha: '#FCA5A5', mancha: false }, // Creme
    { pelo: '#F1F5F9', borda: '#64748B', orelha: '#E2E8F0', bochecha: '#FDA4AF', mancha: false }, // Cinza
    { pelo: '#FFEDD5', borda: '#C2410C', orelha: '#FED7AA', bochecha: '#FCA5A5', mancha: false }, // Caramelo
    { pelo: '#FFFFFF', borda: '#475569', orelha: '#FBCFE8', bochecha: '#FDA4AF', mancha: true }   // Branco com manchinha
  ];

  function renderizarCoelhoSVG(corOuIndice = '#FFFFFF') {
    let p;
    if (typeof corOuIndice === 'number') {
      p = PALETAS_COELHO_F20[corOuIndice % PALETAS_COELHO_F20.length];
    } else if (corOuIndice && typeof corOuIndice === 'object') {
      p = corOuIndice;
    } else {
      const c = String(corOuIndice).toLowerCase();
      if (c.includes('fef') || c.includes('fde') || c.includes('ffed')) {
        p = PALETAS_COELHO_F20[1];
      } else if (c.includes('e2e') || c.includes('cbd') || c.includes('94a')) {
        p = PALETAS_COELHO_F20[2];
      } else if (c.includes('fed') || c.includes('fdba') || c.includes('f97')) {
        p = PALETAS_COELHO_F20[3];
      } else {
        p = { ...PALETAS_COELHO_F20[0], pelo: corOuIndice };
      }
    }

    const mancha = p.mancha
      ? `<ellipse cx="43" cy="43" rx="6.8" ry="5.5" fill="#92400e" opacity="0.72"/>`
      : '';

    return `
      <svg class="f20-coelho-svg" viewBox="0 0 72 68" aria-hidden="true">
        <ellipse cx="26" cy="18" rx="6.5" ry="16" fill="${p.pelo}" stroke="${p.borda}" stroke-width="2.5"/>
        <ellipse cx="26" cy="18" rx="3.2" ry="11" fill="${p.orelha}"/>
        <ellipse cx="46" cy="18" rx="6.5" ry="16" fill="${p.pelo}" stroke="${p.borda}" stroke-width="2.5"/>
        <ellipse cx="46" cy="18" rx="3.2" ry="11" fill="${p.orelha}"/>
        <ellipse cx="36" cy="44" rx="20" ry="17" fill="${p.pelo}" stroke="${p.borda}" stroke-width="2.5"/>
        ${mancha}
        <circle cx="29" cy="42" r="2.6" fill="#1e293b"/>
        <circle cx="43" cy="42" r="2.6" fill="#1e293b"/>
        <circle cx="29.8" cy="41.2" r="0.9" fill="#ffffff"/>
        <circle cx="43.8" cy="41.2" r="0.9" fill="#ffffff"/>
        <ellipse cx="23" cy="47" rx="3.5" ry="2.2" fill="${p.bochecha}" opacity="0.8"/>
        <ellipse cx="49" cy="47" rx="3.5" ry="2.2" fill="${p.bochecha}" opacity="0.8"/>
        <polygon points="36,46 33,49 39,49" fill="#fb7185"/>
        <path d="M32 51 Q36 55 40 51" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="25" cy="60" rx="6" ry="3.8" fill="${p.pelo}" stroke="${p.borda}" stroke-width="2"/>
        <ellipse cx="47" cy="60" rx="6" ry="3.8" fill="${p.pelo}" stroke="${p.borda}" stroke-width="2"/>
      </svg>
    `;
  }

  function renderizarCenouraSVG() {
    return `<span class="f20-cenoura-emoji" aria-hidden="true">🥕</span>`;
  }

  function renderizarPizzaSVG(fatias) {
    const cx = 50;
    const cy = 50;
    const r = 42;
    let linhas = '';
    if (fatias > 1) {
      for (let i = 0; i < fatias; i++) {
        const ang = (i * 2 * Math.PI) / fatias - Math.PI / 2;
        const x2 = cx + r * Math.cos(ang);
        const y2 = cy + r * Math.sin(ang);
        linhas += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#9A3412" stroke-width="2.2" />`;
      }
    }
    const pepperonis = [
      [35, 34], [64, 33], [34, 62], [65, 62], [50, 26], [50, 72], [28, 49], [72, 49]
    ]
      .slice(0, Math.min(8, fatias + 2))
      .map(([px, py]) => `<circle cx="${px}" cy="${py}" r="4.2" fill="#DC2626" />`)
      .join('');

    return `
      <svg class="f20-pizza-svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="45" fill="#D97706" stroke="#92400E" stroke-width="2"/>
        <circle cx="50" cy="50" r="39" fill="#FDE047"/>
        ${pepperonis}
        ${linhas}
        <circle cx="50" cy="50" r="3.5" fill="#9A3412"/>
      </svg>
    `;
  }

  /* ========================================================================
     LAYOUT BASE DA FASE 20
     ======================================================================== */
  function criarLayoutBase(titulo, dicaCoruja, mostrarTopo = true, classeExtra = '') {
    if (!containerRaiz) return { palco: document.createElement('div'), status: document.createElement('div') };

    const ehParte2 = etapaAtual >= 8;
    const parteTexto = ehParte2 ? '🏅 Parte 2/2' : '🌱 Parte 1/2';

    const listaEtapas = ehParte2 ? [8, 9, 10, 11, 12, 13, 14] : [0, 1, 2, 3, 4, 5, 6, 7];
    const bolinhasHTML = listaEtapas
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
            ${
              mostrarTopo
                ? `
              <div class="f20-progresso-grupo">
                <span class="f20-badge-parte">${parteTexto}</span>
                <div class="f20-pontos">${bolinhasHTML}</div>
              </div>
            `
                : `<div class="f20-progresso-grupo" aria-hidden="true"></div>`
            }
            <span class="f20-titulo-fase">Introdução à Divisão</span>
            <button type="button" class="f20-btn-topo" id="f20-btn-ouvir">🔊 Ouvir de novo</button>
          </div>
          ${titulo ? `<h2 class="f20-titulo-etapa">${titulo}</h2>` : ''}
          ${dicaCoruja ? `<div class="f20-dica-coruja">${dicaCoruja}</div>` : ''}
          <div class="f20-palco" id="f20-palco"></div>
          <div class="f20-status" id="f20-status"></div>
        </div>
      </div>
    `;

    const btnOuvir = containerRaiz.querySelector('#f20-btn-ouvir');
    if (btnOuvir) {
      btnOuvir.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (textoFalaAtual) falar(textoFalaAtual);
      });
    }

    return {
      palco: containerRaiz.querySelector('#f20-palco'),
      status: containerRaiz.querySelector('#f20-status')
    };
  }

  function atualizarStatus(elStatus, texto, tipo = '') {
    if (!elStatus) return;
    elStatus.textContent = texto;
    elStatus.className = 'f20-status' + (tipo ? ` ${tipo}` : '');
  }

  /* ========================================================================
     ETAPA 0: ABERTURA — A GRANDE FESTA DA FLORESTA
     ======================================================================== */
  function renderizarEtapa0Abertura() {
    const ck = lerCheckpoint();
    const { palco, status } = criarLayoutBase('', '', false, 'f20-tela-intro-subida');
    // Texto da abertura (garanta que ultimaFalaF20 receba esse texto)
    const textoAbertura =
      'Bem-vindo à Floresta da Divisão! Vamos ajudar os animais a organizar a grande festa repartindo tudo com justiça! ' +
      'Você vai aprender a repartir em partes iguais e a formar grupos iguais. Toque em Começar a Aventura para iniciar!';
    ultimaFalaF20 = textoAbertura;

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

    const btnComecar = palco.querySelector('#f20-btn-comecar');
    if (btnComecar) {
      btnComecar.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pararFala();
        etapaAtual = 1;
        renderizarEtapa();
      });
    }

    const btnP2 = palco.querySelector('#f20-btn-continuar-p2');
    if (btnP2) {
      btnP2.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pararFala();
        etapaAtual = 8;
        renderizarEtapa();
      });
    }
  }

  /* ========================================================================
     ETAPA 1 (JOGO 1): COELHINHOS GULOSOS — REPARTIR IGUALMENTE
     ======================================================================== */
  function renderizarEtapa1Jogo1Coelhos() {
    const rodadas = [
      { totalCenouras: 6, qtdCoelhos: 2, nomes: ['Pipoca', 'Algodão'], cores: ['#FFFFFF', '#FDE68A'] },
      { totalCenouras: 9, qtdCoelhos: 3, nomes: ['Bolinha', 'Canela', 'Neve'], cores: ['#FFFFFF', '#FED7AA', '#E2E8F0'] },
      { totalCenouras: 12, qtdCoelhos: 4, nomes: ['Lili', 'Tico', 'Mimi', 'Dudu'], cores: ['#FFFFFF', '#FDE68A', '#FBCFE8', '#E2E8F0'] }
    ];

    let idxRodada = 0;

    function desenharRodada() {
      const r = rodadas[idxRodada];
      const esperadoPorCoelho = r.totalCenouras / r.qtdCoelhos;
      const pratos = Array(r.qtdCoelhos).fill(0);
      let restantes = r.totalCenouras;
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🐰 Jogo 1: Coelhinhos Gulosos (${idxRodada + 1} de ${rodadas.length})`,
        `Reparta <strong>${r.totalCenouras} cenouras</strong> igualmente entre <strong>${r.qtdCoelhos} coelhinhos</strong>! (${r.totalCenouras} ÷ ${r.qtdCoelhos})`
      );

      function atualizarTela() {
        palco.innerHTML = `
          <div class="f20-coelhos-fila">
            ${pratos
              .map(
                (qtd, i) => `
              <button type="button" class="f20-coelho-box" data-coelho="${i}">
                ${renderizarCoelhoSVG(r.cores[i])}
                <div class="f20-coelho-nome">${r.nomes[i]}</div>
                <div class="f20-prato-coelho">
                  ${Array.from({ length: qtd }, () => renderizarCenouraSVG()).join('')}
                </div>
                <div class="f20-prato-qtd">${qtd} ${qtd === 1 ? 'cenoura' : 'cenouras'}</div>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="f20-cesta-area">
            <div class="f20-cesta-header">
              🧺 Cesta da Horta: <strong>${restantes}</strong> ${restantes === 1 ? 'cenoura restante' : 'cenouras restantes'}
            </div>
            <div class="f20-cesta-itens">
              ${Array.from({ length: restantes }, () => renderizarCenouraSVG()).join('')}
            </div>
          </div>

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-limpar" id="f20-btn-limpar">🔄 Zerar pratos</button>
            <button type="button" class="f20-btn-conferir" id="f20-btn-conferir">✅ Conferir divisão</button>
          </div>
        `;

        palco.querySelectorAll('.f20-coelho-box').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (travado) return;
            const i = Number(btn.dataset.coelho);
            if (restantes > 0) {
              pratos[i]++;
              restantes--;
              atualizarTela();
              atualizarStatus(
                status,
                restantes > 0
                  ? `Toque nos coelhos para eles receberem as cenouras! Faltam ${restantes} na cesta.`
                  : 'Todas as cenouras foram distribuídas! Agora toque em "Conferir divisão".'
              );
            } else {
              atualizarStatus(status, 'A cesta já está vazia! Toque em "Conferir divisão" ou em "Zerar pratos".');
            }
          });
        });

        palco.querySelector('#f20-btn-limpar').addEventListener('click', () => {
          if (travado) return;
          pratos.fill(0);
          restantes = r.totalCenouras;
          atualizarTela();
          atualizarStatus(status, 'Pratos zerados! Toque nos coelhos para eles receberem as cenouras.');
        });

        palco.querySelector('#f20-btn-conferir').addEventListener('click', () => {
          if (travado) return;
          if (restantes > 0) {
            tocarSomErro();
            atualizarStatus(status, `Ainda restam ${restantes} cenouras na cesta! Reparta todas antes de conferir.`, 'erro');
            falar(`Ainda faltam ${restantes} cenouras na cesta. Toque nos coelhos para distribuir todas!`);
            return;
          }

          const todosIguais = pratos.every((q) => q === esperadoPorCoelho);
          if (todosIguais) {
            travado = true;
            tocarSomAcerto();
            const frase = `Perfeito! ${r.totalCenouras} dividido por ${r.qtdCoelhos} é igual a ${esperadoPorCoelho}! Cada coelhinho ganhou ${esperadoPorCoelho} cenouras!`;
            atualizarStatus(status, `🎉 ${frase}`, 'sucesso');
            falar(frase, () => {
              idxRodada++;
              if (idxRodada < rodadas.length) {
                desenharRodada();
              } else {
                etapaAtual = 2;
                renderizarEtapa();
              }
            });
          } else {
            tocarSomErro();
            atualizarStatus(
              status,
              'Ops! Nem todos os coelhinhos receberam a mesma quantidade. Zere os pratos e tente novamente!',
              'erro'
            );
            falar('Ops! Os pratos não ficaram iguais. Para ser justo, todos devem ter a mesma quantidade!');
          }
        });
      }

      atualizarTela();
      atualizarStatus(status, 'Toque nos coelhos para eles receberem as cenouras!');
      falar(
        `Rodada ${idxRodada + 1}: reparta ${r.totalCenouras} cenouras igualmente entre ${r.qtdCoelhos} coelhinhos! Toque nos coelhos para eles receberem as cenouras.`
      );
    }

    desenharRodada();
  }

/* ========================================================================
     AUXILIARES VISUAIS DO JOGO 2 (RAPOSINHAS E FATIAS NAS PATAS)
     ======================================================================== */
  function renderizarFatiaRaposaSVG(totalFatias = 2, qtdFatiasNaMao = 1) {
    // Desenha 1 fatia triangular (ou 2 fatias lado a lado na rodada 8 ÷ 4)
    const desenharUmaFatia = (offsetX = 0, rotacao = 0) => `
      <g transform="translate(${offsetX}, 0) rotate(${rotacao}, 50, 32)">
        <path d="M 18 14 Q 50 2 82 14 L 50 44 Z" fill="#facc15" stroke="#9a3412" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 18 14 Q 50 2 82 14" fill="none" stroke="#ea580c" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="40" cy="18" r="4.2" fill="#dc2626"/>
        <circle cx="60" cy="18" r="4.2" fill="#dc2626"/>
        ${totalFatias <= 3 ? '<circle cx="50" cy="29" r="3.8" fill="#dc2626"/>' : ''}
      </g>
    `;

    return `
      <svg viewBox="0 0 100 48" class="f20-fatia-raposa-svg" aria-hidden="true">
        ${
          qtdFatiasNaMao === 2
            ? desenharUmaFatia(-15, -10) + desenharUmaFatia(15, 10)
            : desenharUmaFatia(0, 0)
        }
      </svg>
    `;
  }

  function renderizarRaposaSVG(comFatia = false, totalFatias = 2, qtdFatiasNaMao = 1) {
    return `
      <div class="f20-raposa-boneco ${comFatia ? 'f20-raposa-comendo' : ''}">
        <svg viewBox="0 0 140 135" class="f20-raposa-svg" aria-hidden="true">
          <!-- Rabo fofo -->
          <path d="M 96 98 C 128 84, 134 56, 118 48 C 106 42, 96 62, 92 84 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="3"/>
          <path d="M 118 48 C 128 52, 130 66, 118 74 C 112 66, 112 56, 118 48 Z" fill="#fff7ed"/>

          <!-- Orelhas -->
          <path d="M 32 52 L 24 14 L 56 32 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/>
          <path d="M 35 46 L 30 22 L 50 34 Z" fill="#fda4af"/>
          <path d="M 108 52 L 116 14 L 84 32 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/>
          <path d="M 105 46 L 110 22 L 90 34 Z" fill="#fda4af"/>

          <!-- Corpinho e peito branco -->
          <ellipse cx="70" cy="100" rx="28" ry="26" fill="#ea580c" stroke="#7c2d12" stroke-width="3"/>
          <path d="M 52 84 Q 70 118 88 84 Q 70 92 52 84 Z" fill="#fff7ed"/>

          <!-- Patinhas inferiores -->
          <ellipse cx="55" cy="123" rx="10" ry="6" fill="#431407"/>
          <ellipse cx="85" cy="123" rx="10" ry="6" fill="#431407"/>

          <!-- Bracinhos (abertos esperando ou dobrados segurando a pizza) -->
          ${
            comFatia
              ? `
                <!-- Braço esquerdo dobrado segurando a fatia -->
                <path d="M 43 88 C 32 94, 34 106, 48 105" fill="none" stroke="#ea580c" stroke-width="9" stroke-linecap="round"/>
                <path d="M 43 88 C 32 94, 34 106, 48 105" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="49" cy="105" r="5" fill="#431407"/>
                <!-- Braço direito dobrado segurando a fatia -->
                <path d="M 97 88 C 108 94, 106 106, 92 105" fill="none" stroke="#ea580c" stroke-width="9" stroke-linecap="round"/>
                <path d="M 97 88 C 108 94, 106 106, 92 105" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="91" cy="105" r="5" fill="#431407"/>
              `
              : `
                <!-- Braço esquerdo ao lado do corpo -->
                <path d="M 44 88 C 33 96, 33 108, 42 112" fill="none" stroke="#ea580c" stroke-width="9" stroke-linecap="round"/>
                <path d="M 44 88 C 33 96, 33 108, 42 112" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="42" cy="112" r="4.8" fill="#431407"/>
                <!-- Braço direito ao lado do corpo -->
                <path d="M 96 88 C 107 96, 107 108, 98 112" fill="none" stroke="#ea580c" stroke-width="9" stroke-linecap="round"/>
                <path d="M 96 88 C 107 96, 107 108, 98 112" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="98" cy="112" r="4.8" fill="#431407"/>
              `
          }

          <!-- Cabeça -->
          <path d="M 26 56 C 26 30, 114 30, 114 56 C 114 78, 92 88, 70 88 C 48 88, 26 78, 26 56 Z" fill="#f97316" stroke="#7c2d12" stroke-width="3"/>
          <!-- Bochechas brancas -->
          <path d="M 27 58 C 36 56, 52 66, 70 87 C 46 87, 28 76, 27 58 Z" fill="#fff7ed"/>
          <path d="M 113 58 C 104 56, 88 66, 70 87 C 94 87, 112 76, 113 58 Z" fill="#fff7ed"/>

          <!-- Olhos brilhantes -->
          <circle cx="51" cy="55" r="7.5" fill="#1c1917"/>
          <circle cx="48.5" cy="52.5" r="2.6" fill="#ffffff"/>
          <circle cx="89" cy="55" r="7.5" fill="#1c1917"/>
          <circle cx="86.5" cy="52.5" r="2.6" fill="#ffffff"/>

          <!-- Bochechas rosadas -->
          <ellipse cx="40" cy="66" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="100" cy="66" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.8"/>

          <!-- Focinho e sorriso -->
          <ellipse cx="70" cy="68" rx="6" ry="4.2" fill="#1c1917"/>
          <path d="M 60 74 Q 70 84 80 74 Z" fill="#dc2626" stroke="#7c2d12" stroke-width="2"/>
          <path d="M 65 78 Q 70 82 75 78" fill="#fca5a5"/>
        </svg>

        <!-- Fatia entregue nas patinhas quando acerta -->
        <div class="f20-raposa-fatia-slot">
          ${comFatia ? renderizarFatiaRaposaSVG(totalFatias, qtdFatiasNaMao) : ''}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     ETAPA 2 (JOGO 2): PIZZARIA DA RAPOSA — PARTES IGUAIS
     ======================================================================== */
  function renderizarEtapa2Jogo2Pizzaria() {
    const perguntas = [
      {
        enunciado: 'A Raposa quer dividir 1 pizza igualmente entre 2 amigos (Metade). Qual pizza tem 2 fatias iguais?',
        fala: 'A Raposa quer dividir uma pizza igualmente entre 2 amigos. Qual pizza tem 2 fatias iguais?',
        qtdRaposas: 2,
        totalFatias: 2,
        opcoes: [
          { fatias: 2, legenda: '2 fatias iguais', correta: true },
          { fatias: 3, legenda: '3 fatias iguais', correta: false },
          { fatias: 4, legenda: '4 fatias iguais', correta: false }
        ]
      },
      {
        enunciado: 'Agora chegaram 4 amigos na pizzaria! Qual pizza está dividida em 4 partes iguais?',
        fala: 'Agora chegaram 4 amigos na pizzaria! Qual pizza está dividida em 4 partes iguais?',
        qtdRaposas: 4,
        totalFatias: 4,
        opcoes: [
          { fatias: 2, legenda: '2 fatias iguais', correta: false },
          { fatias: 4, legenda: '4 fatias iguais', correta: true },
          { fatias: 6, legenda: '6 fatias iguais', correta: false }
        ]
      },
      {
        enunciado: 'Chegaram 3 amigos para dividir 1 pizza em partes iguais. Qual pizza escolher?',
        fala: 'Chegaram 3 amigos para dividir uma pizza em partes iguais. Qual pizza escolher?',
        qtdRaposas: 3,
        totalFatias: 3,
        opcoes: [
          { fatias: 4, legenda: '4 fatias iguais', correta: false },
          { fatias: 3, legenda: '3 fatias iguais', correta: true },
          { fatias: 2, legenda: '2 fatias iguais', correta: false }
        ]
      },
      {
        enunciado: 'A Raposa tem 8 fatias de pizza para dividir igualmente entre 4 amigos (8 ÷ 4). Quantas fatias cada um ganha?',
        fala: 'A Raposa tem 8 fatias de pizza para dividir igualmente entre 4 amigos. 8 dividido por 4. Quantas fatias cada um ganha?',
        qtdRaposas: 4,
        totalFatias: 8,
        qtdFatiasPorRaposa: 2,
        modoNumero: true,
        opcoesNumericas: [2, 3, 4],
        corretaNumero: 2
      }
    ];

    let idx = 0;

    function desenhar() {
      const q = perguntas[idx];
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🍕 Jogo 2: Pizzaria da Raposa (${idx + 1} de ${perguntas.length})`,
        '🦊 Dividir em partes iguais garante que cada amigo receba o mesmo tamanho!'
      );

      const renderizarFilaRaposas = (comFatia = false) =>
        Array.from({ length: q.qtdRaposas })
          .map(() =>
            renderizarRaposaSVG(comFatia, q.totalFatias, q.qtdFatiasPorRaposa || 1)
          )
          .join('');

      if (q.modoNumero) {
        const opcoesEmb = embaralhar(q.opcoesNumericas);
        palco.innerHTML = `
          <div class="f20-pergunta-texto">${q.enunciado}</div>
          <div class="f20-pizzaria-palco-duplo">
            <div class="f20-pizzaria-coluna-esq">
              <div class="f20-pizza-card f20-pizza-card-fixo" id="f20-pizza-mesa-8">
                ${renderizarPizzaSVG(8)}
                <div class="f20-pizza-legenda">8 fatias ÷ 4 amigos</div>
              </div>
              <div class="f20-opcoes-grid f20-opcoes-pizzaria-num">
                ${opcoesEmb
                  .map(
                    (num) =>
                      `<button type="button" class="f20-btn-opcao" data-num="${num}">${num} fatias</button>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="f20-pizzaria-coluna-dir f20-raposas-grid-${q.qtdRaposas}" id="f20-raposas-area">
              ${renderizarFilaRaposas(false)}
            </div>
          </div>
        `;

        palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (travado) return;
            const val = Number(btn.dataset.num);
            if (val === q.corretaNumero) {
              travado = true;
              btn.classList.add('correta');
              tocarSomAcerto();

              // Esvazia a pizza da mesa e entrega 2 fatias para cada raposinha
              const card8 = document.getElementById('f20-pizza-mesa-8');
              if (card8) card8.classList.add('f20-pizza-vazia');
              const raposasArea = document.getElementById('f20-raposas-area');
              if (raposasArea) raposasArea.innerHTML = renderizarFilaRaposas(true);

              const msg = 'Isso mesmo! 8 dividido por 4 é igual a 2 fatias para cada amigo!';
              atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
              falar(msg, () => {
                etapaAtual = 3;
                renderizarEtapa();
              });
            } else {
              btn.classList.add('errada');
              btn.disabled = true;
              tocarSomErro();
              atualizarStatus(status, 'Quase! Pense: 4 amigos recebendo a mesma quantidade de 8 fatias.', 'erro');
              falar('Quase! Pense em repartir 8 fatias igualmente entre 4 amigos.');
            }
          });
        });
      } else {
        const opcoesEmb = embaralhar(q.opcoes);
        palco.innerHTML = `
          <div class="f20-pergunta-texto">${q.enunciado}</div>
          <div class="f20-pizzaria-palco-duplo">
            <div class="f20-pizzaria-coluna-esq">
              ${opcoesEmb
                .map(
                  (op, i) => `
                <button type="button" class="f20-pizza-card f20-pizza-card-lateral" data-idx="${i}" data-correta="${op.correta}">
                  <div class="f20-pizza-card-conteudo">
                    ${renderizarPizzaSVG(op.fatias)}
                    <div class="f20-pizza-legenda">${op.legenda}</div>
                  </div>
                </button>
              `
                )
                .join('')}
            </div>
            <div class="f20-pizzaria-coluna-dir f20-raposas-grid-${q.qtdRaposas}" id="f20-raposas-area">
              ${renderizarFilaRaposas(false)}
            </div>
          </div>
        `;

        palco.querySelectorAll('.f20-pizza-card').forEach((card) => {
          card.addEventListener('click', () => {
            if (travado) return;
            const ok = card.dataset.correta === 'true';
            if (ok) {
              travado = true;
              card.classList.add('correta', 'f20-pizza-vazia');
              tocarSomAcerto();

              // Distribui as fatias nas patinhas de cada raposa!
              const raposasArea = document.getElementById('f20-raposas-area');
              if (raposasArea) {
                raposasArea.innerHTML = renderizarFilaRaposas(true);
              }

              const msg = 'Muito bem! Cada amigo recebeu uma fatia igual da pizza!';
              atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
              falar(msg, () => {
                idx++;
                if (idx < perguntas.length) {
                  desenhar();
                } else {
                  etapaAtual = 3;
                  renderizarEtapa();
                }
              });
            } else {
              card.classList.add('errada');
              card.disabled = true;
              tocarSomErro();
              atualizarStatus(status, 'Conte quantas fatias a pizza tem e tente novamente!', 'erro');
              falar('Conte quantas fatias a pizza tem e tente outra!');
            }
          });
        });
      }

      atualizarStatus(status, 'Toque na pizza correta para dividir entre os amigos!');
      falar(q.fala);
    }

    desenhar();
  }

  /* ========================================================================
     AUXILIARES VISUAIS DO JOGO 3 (CARNEIRINHOS, LOCOMOTIVA E VAGÕES SVG)
     ======================================================================== */
  function renderizarCarneirinhoSVG(tamanho = 36) {
    return `
      <svg viewBox="0 0 64 60" width="${tamanho}" height="${tamanho}" class="f20-carneirinho-svg" aria-hidden="true">
        <!-- Orelhinhas -->
        <ellipse cx="14" cy="27" rx="7" ry="4.2" transform="rotate(-18 14 27)" fill="#f5d0a9" stroke="#78350f" stroke-width="2.2"/>
        <ellipse cx="50" cy="27" rx="7" ry="4.2" transform="rotate(18 50 27)" fill="#f5d0a9" stroke="#78350f" stroke-width="2.2"/>

        <!-- Lã fofinha em volta da cabeça -->
        <circle cx="22" cy="15" r="8.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>
        <circle cx="32" cy="12" r="9.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>
        <circle cx="42" cy="15" r="8.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>
        <circle cx="17" cy="24" r="7.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>
        <circle cx="47" cy="24" r="7.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>
        <circle cx="18" cy="36" r="7.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>
        <circle cx="46" cy="36" r="7.5" fill="#fffbeb" stroke="#78350f" stroke-width="2.2"/>

        <!-- Rostinho bege -->
        <ellipse cx="32" cy="30" rx="14.5" ry="13.5" fill="#fde68a" stroke="#78350f" stroke-width="2.2"/>

        <!-- Topete de lã no topo da testa -->
        <circle cx="26" cy="17" r="5.5" fill="#fffbeb" stroke="#78350f" stroke-width="1.8"/>
        <circle cx="32" cy="16" r="6" fill="#fffbeb" stroke="#78350f" stroke-width="1.8"/>
        <circle cx="38" cy="17" r="5.5" fill="#fffbeb" stroke="#78350f" stroke-width="1.8"/>

        <!-- Olhinhos -->
        <circle cx="26.5" cy="28" r="2.5" fill="#1c1917"/>
        <circle cx="25.7" cy="27.2" r="0.9" fill="#ffffff"/>
        <circle cx="37.5" cy="28" r="2.5" fill="#1c1917"/>
        <circle cx="36.7" cy="27.2" r="0.9" fill="#ffffff"/>

        <!-- Bochechas rosadas -->
        <ellipse cx="22.5" cy="33" rx="2.8" ry="1.7" fill="#fca5a5" opacity="0.85"/>
        <ellipse cx="41.5" cy="33" rx="2.8" ry="1.7" fill="#fca5a5" opacity="0.85"/>

        <!-- Focinho e sorrisinho -->
        <path d="M 29.5 33.5 L 34.5 33.5 L 32 36.2 Z" fill="#f472b6"/>
        <path d="M 28.5 37.5 Q 32 40.5 35.5 37.5" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>

        <!-- Patinhas apoiadas na janela -->
        <rect x="21" y="42" width="7" height="6" rx="3.2" fill="#f5d0a9" stroke="#78350f" stroke-width="2"/>
        <rect x="36" y="42" width="7" height="6" rx="3.2" fill="#f5d0a9" stroke="#78350f" stroke-width="2"/>
      </svg>
    `;
  }

  function renderizarLocomotivaSVG() {
    return `
      <div class="f20-locomotiva-svg-wrap" aria-hidden="true">
        <svg viewBox="0 0 135 96" class="f20-locomotiva-svg">
          <!-- Fumacinha animada -->
          <circle cx="34" cy="14" r="6" fill="#e2e8f0" opacity="0.85" class="f20-fumaca-1"/>
          <circle cx="46" cy="8" r="8" fill="#cbd5e1" opacity="0.7" class="f20-fumaca-2"/>

          <!-- Chaminé -->
          <path d="M 26 42 L 23 22 L 41 22 L 38 42 Z" fill="#334155" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="21" y="19" width="22" height="5" rx="2.5" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>

          <!-- Farol frontal -->
          <rect x="11" y="47" width="8" height="12" rx="2" fill="#fbbf24" stroke="#0f172a" stroke-width="2"/>

          <!-- Caldeira preta com faixas douradas -->
          <rect x="18" y="40" width="54" height="32" rx="6" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
          <rect x="34" y="40" width="4" height="32" fill="#f59e0b"/>
          <rect x="54" y="40" width="4" height="32" fill="#f59e0b"/>

          <!-- Cabine vermelha do maquinista -->
          <rect x="70" y="24" width="46" height="48" rx="4" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>
          <path d="M 65 24 L 121 24 L 117 17 L 69 17 Z" fill="#b91c1c" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Janela da cabine -->
          <rect x="79" y="31" width="28" height="20" rx="3" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.2"/>

          <!-- Limpa-trilhos frontal (vermelho) -->
          <path d="M 18 72 L 5 84 L 22 84 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>

          <!-- Chassi e engate traseiro -->
          <rect x="16" y="71" width="104" height="8" rx="3" fill="#475569" stroke="#0f172a" stroke-width="2.2"/>
          <rect x="120" y="72" width="11" height="5" rx="2" fill="#64748b" stroke="#0f172a" stroke-width="2"/>

          <!-- Rodas -->
          <circle cx="33" cy="82" r="9.5" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="33" cy="82" r="4" fill="#f59e0b"/>
          <circle cx="57" cy="82" r="9.5" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="57" cy="82" r="4" fill="#f59e0b"/>
          <circle cx="93" cy="80" r="11.5" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="93" cy="80" r="5" fill="#f59e0b"/>
          <!-- Biela conectando as rodas -->
          <rect x="31" y="80" width="64" height="4" rx="2" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
        </svg>
      </div>
    `;
  }

  function renderizarVagaoSVG(numero, qtdOcupados, capacidade) {
    const paletas = [
      { corpo: '#38bdf8', teto: '#0284c7', faixa: '#bae6fd' }, // Azul (Vagão 1)
      { corpo: '#facc15', teto: '#ca8a04', faixa: '#fef08a' }, // Amarelo (Vagão 2)
      { corpo: '#fb923c', teto: '#ea580c', faixa: '#fed7aa' }, // Laranja (Vagão 3)
      { corpo: '#4ade80', teto: '#16a34a', faixa: '#bbf7d0' }, // Verde (Vagão 4)
      { corpo: '#c084fc', teto: '#9333ea', faixa: '#e9d5ff' }  // Roxo (Vagão 5)
    ];
    const cor = paletas[(numero - 1) % paletas.length];
    const tamCarneiro = capacidade > 2 ? 28 : 36;

    const assentosHTML = Array.from({ length: capacidade })
      .map((_, i) =>
        i < qtdOcupados
          ? `<div class="f20-vagao-slot cheio">${renderizarCarneirinhoSVG(tamCarneiro)}</div>`
          : `<div class="f20-vagao-slot vazio" title="Assento livre"></div>`
      )
      .join('');

    return `
      <div class="f20-vagao-ilustrado ${capacidade > 2 ? 'f20-vagao-largo' : ''}" style="--vagao-corpo:${cor.corpo}; --vagao-teto:${cor.teto}; --vagao-faixa:${cor.faixa};">
        <div class="f20-vagao-engate-esq"></div>
        <div class="f20-vagao-teto"></div>
        <div class="f20-vagao-caixa">
          <div class="f20-vagao-titulo-placa">Vagão ${numero}</div>
          <div class="f20-vagao-janela">
            ${assentosHTML}
          </div>
        </div>
        <div class="f20-vagao-chassi">
          <span class="f20-vagao-roda"></span>
          <span class="f20-vagao-roda"></span>
        </div>
        <div class="f20-vagao-engate-dir"></div>
      </div>
    `;
  }

  /* ========================================================================
     ETAPA 3 (JOGO 3): TRENZINHO DA FLORESTA — AGRUPAMENTO (MEDIDA)
     ======================================================================== */
  function renderizarEtapa3Jogo3Trem() {
    const rodadas = [
      { totalPassageiros: 6, porVagao: 2, vagoesEsperados: 3 },
      { totalPassageiros: 8, porVagao: 4, vagoesEsperados: 2 },
      { totalPassageiros: 10, porVagao: 2, vagoesEsperados: 5 }
    ];

    let idx = 0;

    function desenhar() {
      const r = rodadas[idx];
      let vagoesCriados = 0;
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🚂 Jogo 3: Trenzinho da Floresta (${idx + 1} de ${rodadas.length})`,
        `Há <strong>${r.totalPassageiros} bichinhos</strong> na estação. Cabem <strong>${r.porVagao} por vagão</strong>. Quantos vagões precisamos? (${r.totalPassageiros} ÷ ${r.porVagao})`
      );

      function atualizar() {
        const embarcaram = Math.min(r.totalPassageiros, vagoesCriados * r.porVagao);
        const esperando = Math.max(0, r.totalPassageiros - embarcaram);

        let vagoesHTML = '';
        for (let v = 0; v < vagoesCriados; v++) {
          const qtdNeste = Math.min(r.porVagao, Math.max(0, r.totalPassageiros - v * r.porVagao));
          vagoesHTML += renderizarVagaoSVG(v + 1, qtdNeste, r.porVagao);
        }

        const filaPlataformaHTML =
          esperando > 0
            ? Array.from({ length: esperando })
                .map(() => `<span class="f20-plataforma-bichinho">${renderizarCarneirinhoSVG(32)}</span>`)
                .join('')
            : '<span class="f20-todos-embarcaram">✨ Todos embarcaram!</span>';

        palco.innerHTML = `
          <div class="f20-estacao-box">
            <div class="f20-estacao-topo">
              <span>🚉 Na plataforma: <strong>${esperando}</strong> ${esperando === 1 ? 'bichinho' : 'bichinhos'}</span>
              <span>💺 Capacidade: <strong>${r.porVagao} por vagão</strong></span>
            </div>
            <div class="f20-estacao-fila">${filaPlataformaHTML}</div>
          </div>

          <div class="f20-trilho-trem-wrap" id="f20-trilho-scroll">
            <div class="f20-trilho-trem" id="f20-trem-conjunto">
              ${renderizarLocomotivaSVG()}
              ${
                vagoesHTML ||
                '<div class="f20-vagao-placeholder">Clique em <strong>+ Engatar 1 Vagão</strong></div>'
              }
            </div>
            <div class="f20-trilho-linha"></div>
          </div>

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-secundario" id="f20-btn-add-vagao">➕ Engatar 1 Vagão</button>
            <button type="button" class="f20-btn-limpar" id="f20-btn-rem-vagao">➖ Tirar 1 Vagão</button>
            <button type="button" class="f20-btn-conferir" id="f20-btn-partir">🚦 Partir Trem!</button>
          </div>
        `;

        // Rola automaticamente para mostrar o último vagão engatado, permitindo arrastar para ver o resto
        const trilhoScroll = palco.querySelector('#f20-trilho-scroll');
        if (trilhoScroll && vagoesCriados > 0) {
          requestAnimationFrame(() => {
            trilhoScroll.scrollTo({
              left: trilhoScroll.scrollWidth,
              behavior: 'smooth'
            });
          });
        }

        palco.querySelector('#f20-btn-add-vagao').addEventListener('click', () => {
          if (travado) return;
          if (vagoesCriados < 6) {
            vagoesCriados++;
            atualizar();
          }
        });

        palco.querySelector('#f20-btn-rem-vagao').addEventListener('click', () => {
          if (travado) return;
          if (vagoesCriados > 0) {
            vagoesCriados--;
            atualizar();
          }
        });

        palco.querySelector('#f20-btn-partir').addEventListener('click', () => {
          if (travado) return;
          if (vagoesCriados === r.vagoesEsperados) {
            travado = true;
            tocarSomAcerto();

            // Anima o trem partindo pelos trilhos!
            const tremEl = document.getElementById('f20-trem-conjunto');
            if (tremEl) tremEl.classList.add('f20-trem-partindo');

            const msg = `Excelente! ${r.totalPassageiros} dividido em grupos de ${r.porVagao} dá ${r.vagoesEsperados} vagões cheios!`;
            atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
            falar(msg, () => {
              idx++;
              if (idx < rodadas.length) {
                desenhar();
              } else {
                etapaAtual = 4;
                renderizarEtapa();
              }
            });
          } else if (vagoesCriados < r.vagoesEsperados) {
            tocarSomErro();
            atualizarStatus(status, `Ainda ficaram ${esperando} bichinhos na estação! Engate mais vagões.`, 'erro');
            falar('Ainda ficaram bichinhos na estação! Engate mais vagões.');
          } else {
            tocarSomErro();
            atualizarStatus(status, 'Sobrou vagão vazio! Tire um vagão para não desperdiçar.', 'erro');
            falar('Sobrou vagão vazio! Tire um vagão.');
          }
        });
      }

      atualizar();
      atualizarStatus(status, `Engate vagões de ${r.porVagao} lugares até embarcar todos os ${r.totalPassageiros} bichinhos!`);
      falar(
        `Rodada ${idx + 1}: temos ${r.totalPassageiros} bichinhos na estação e cabem ${r.porVagao} em cada vagão. Quantos vagões precisamos engatar?`
      );
    }

    desenhar();
  }

  /* ========================================================================
     AUXILIARES VISUAIS DO JOGO 4 (BRINQUEDOS SVG E ESTEIRA INDUSTRIAL)
     ======================================================================== */
  function renderizarBrinquedoFabricaSVG(tipo, indice = 0, tamanho = 34) {
    if (tipo === 'urso') {
      return `
        <svg viewBox="0 0 64 64" width="${tamanho}" height="${tamanho}" class="f20-brinquedo-svg" aria-hidden="true">
          <!-- Orelhas -->
          <circle cx="18" cy="16" r="8" fill="#b45309" stroke="#451a03" stroke-width="2.4"/>
          <circle cx="18" cy="16" r="4" fill="#fcd34d"/>
          <circle cx="46" cy="16" r="8" fill="#b45309" stroke="#451a03" stroke-width="2.4"/>
          <circle cx="46" cy="16" r="4" fill="#fcd34d"/>
          <!-- Corpinho e patas -->
          <ellipse cx="32" cy="44" rx="14" ry="13" fill="#d97706" stroke="#451a03" stroke-width="2.4"/>
          <ellipse cx="32" cy="45" rx="8" ry="8" fill="#fde68a"/>
          <circle cx="17" cy="40" r="5" fill="#b45309" stroke="#451a03" stroke-width="2"/>
          <circle cx="47" cy="40" r="5" fill="#b45309" stroke="#451a03" stroke-width="2"/>
          <ellipse cx="22" cy="54" rx="6" ry="4.5" fill="#b45309" stroke="#451a03" stroke-width="2"/>
          <ellipse cx="42" cy="54" rx="6" ry="4.5" fill="#b45309" stroke="#451a03" stroke-width="2"/>
          <!-- Cabeça -->
          <circle cx="32" cy="24" r="14" fill="#d97706" stroke="#451a03" stroke-width="2.4"/>
          <ellipse cx="32" cy="28" rx="7" ry="5.5" fill="#fef3c7"/>
          <!-- Olhos e focinho -->
          <circle cx="27" cy="21" r="2.2" fill="#1c1917"/>
          <circle cx="37" cy="21" r="2.2" fill="#1c1917"/>
          <ellipse cx="32" cy="25.5" rx="2.6" ry="1.8" fill="#451a03"/>
          <path d="M 29 29 Q 32 31.5 35 29" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `;
    }

    if (tipo === 'carro') {
      const amarelo = indice % 2 === 1;
      const corLataria = amarelo ? '#facc15' : '#ef4444';
      const corTeto = amarelo ? '#fef08a' : '#fca5a5';
      return `
        <svg viewBox="0 0 72 52" width="${tamanho + 4}" height="${tamanho}" class="f20-brinquedo-svg" aria-hidden="true">
          <!-- Teto / Cabine -->
          <path d="M 18 24 L 25 11 L 47 11 L 55 24 Z" fill="${corTeto}" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Vidros -->
          <path d="M 22 23 L 27 14 L 35 14 L 35 23 Z" fill="#e0f2fe" stroke="#1e293b" stroke-width="1.8"/>
          <path d="M 38 23 L 38 14 L 45 14 L 51 23 Z" fill="#e0f2fe" stroke="#1e293b" stroke-width="1.8"/>
          <!-- Lataria -->
          <rect x="8" y="23" width="56" height="15" rx="6" fill="${corLataria}" stroke="#1e293b" stroke-width="2.4"/>
          <!-- Farol -->
          <circle cx="12" cy="30" r="2.5" fill="#fef08a"/>
          <!-- Rodas -->
          <circle cx="21" cy="39" r="7" fill="#334155" stroke="#0f172a" stroke-width="2.2"/>
          <circle cx="21" cy="39" r="3" fill="#cbd5e1"/>
          <circle cx="51" cy="39" r="7" fill="#334155" stroke="#0f172a" stroke-width="2.2"/>
          <circle cx="51" cy="39" r="3" fill="#cbd5e1"/>
        </svg>
      `;
    }

    // Bola de futebol (clássica branca/preta e colorida laranja/azul/amarela alternadas)
    const modo = indice % 3;
    const c1 = modo === 0 ? '#1e293b' : modo === 1 ? '#ea580c' : '#0284c7';
    const c2 = modo === 0 ? '#ffffff' : modo === 1 ? '#fde047' : '#fb923c';
    return `
      <svg viewBox="0 0 60 60" width="${tamanho}" height="${tamanho}" class="f20-brinquedo-svg" aria-hidden="true">
        <circle cx="30" cy="30" r="24" fill="${c2}" stroke="#1e293b" stroke-width="2.6"/>
        <polygon points="30,19 39,26 36,36 24,36 21,26" fill="${c1}" stroke="#1e293b" stroke-width="1.6"/>
        <polygon points="30,6 37,11 30,15 23,11" fill="${c1}"/>
        <polygon points="52,22 49,31 42,27 45,19" fill="${c1}"/>
        <polygon points="8,22 15,19 18,27 11,31" fill="${c1}"/>
        <polygon points="16,49 14,40 22,39 24,47" fill="${c1}"/>
        <polygon points="44,49 36,47 38,39 46,40" fill="${c1}"/>
      </svg>
    `;
  }

  function renderizarEsteiraSVG() {
    return `
      <div class="f20-esteira-mecanica-wrap" aria-hidden="true">
        <div class="f20-esteira-perna esq"></div>
        <div class="f20-esteira-corpo">
          <span class="f20-engrenagem">⚙</span>
          <span class="f20-engrenagem">⚙</span>
          <span class="f20-esteira-trilho-central"></span>
          <span class="f20-engrenagem">⚙</span>
          <span class="f20-engrenagem">⚙</span>
        </div>
        <div class="f20-esteira-perna dir"></div>
      </div>
    `;
  }

  /* ========================================================================
     ETAPA 4 (JOGO 4): FÁBRICA DE BRINQUEDOS — QUANTAS CAIXAS?
     ======================================================================== */
  function renderizarEtapa4Jogo4Fabrica() {
    const rodadas = [
      { totalBrinquedos: 8, porCaixa: 2, caixasCorretas: 4, caixasVaziasPreview: 5, opcoes: [5, 4, 3], tipo: 'urso' },
      { totalBrinquedos: 9, porCaixa: 3, caixasCorretas: 3, caixasVaziasPreview: 4, opcoes: [3, 4, 2], tipo: 'carro' },
      { totalBrinquedos: 12, porCaixa: 4, caixasCorretas: 3, caixasVaziasPreview: 6, opcoes: [4, 3, 6], tipo: 'bola' }
    ];

    let idx = 0;

    function desenhar() {
      const r = rodadas[idx];
      const opcoesEmb = embaralhar(r.opcoes);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🏭 Jogo 4: Fábrica de Brinquedos (${idx + 1} de ${rodadas.length})`,
        `Embale <strong>${r.totalBrinquedos} brinquedos</strong> colocando <strong>${r.porCaixa} em cada caixa</strong>! (${r.totalBrinquedos} ÷ ${r.porCaixa})`
      );

      const renderizarCaixasHTML = (embalado = false) => {
        if (!embalado) {
          return Array.from({ length: r.caixasVaziasPreview })
            .map(
              () => `
              <div class="f20-caixa-plastica vazia">
                <div class="f20-caixa-plastica-borda"></div>
                <div class="f20-caixa-plastica-corpo">
                  <span class="f20-caixa-interrogacao">Caixa ?</span>
                </div>
              </div>
            `
            )
            .join('');
        }

        // Quando acerta: exibe exatamente as caixas corretas com os brinquedos dentro
        return Array.from({ length: r.caixasCorretas })
          .map((_, cIdx) => {
            const brinquedosDentro = Array.from({ length: r.porCaixa })
              .map((__, bIdx) =>
                renderizarBrinquedoFabricaSVG(r.tipo, cIdx * r.porCaixa + bIdx, r.porCaixa >= 4 ? 26 : 30)
              )
              .join('');

            return `
              <div class="f20-caixa-plastica cheia">
                <div class="f20-caixa-plastica-borda">Caixa ${cIdx + 1}</div>
                <div class="f20-caixa-plastica-corpo">
                  <div class="f20-caixa-itens-dentro">${brinquedosDentro}</div>
                </div>
              </div>
            `;
          })
          .join('');
      };

      const brinquedosEsteiraHTML = Array.from({ length: r.totalBrinquedos })
        .map((_, i) => renderizarBrinquedoFabricaSVG(r.tipo, i, r.totalBrinquedos >= 12 ? 28 : 34))
        .join('');

      palco.innerHTML = `
        <div class="f20-fabrica-palco">
          <div class="f20-esteira-brinquedos-fila" id="f20-esteira-fila">
            ${brinquedosEsteiraHTML}
          </div>
          ${renderizarEsteiraSVG()}
          <div class="f20-caixas-esteira-fila" id="f20-caixas-fila">
            ${renderizarCaixasHTML(false)}
          </div>
        </div>

        <div class="f20-pergunta-texto">De quantas caixas iguais vamos precisar?</div>
        <div class="f20-opcoes-grid">
          ${opcoesEmb
            .map(
              (op) =>
                `<button type="button" class="f20-btn-opcao" data-val="${op}">${op} caixas</button>`
            )
            .join('')}
        </div>
      `;

      atualizarStatus(status, 'Conte os grupos iguais e toque na quantidade de caixas!');
      falar(
        `Temos ${r.totalBrinquedos} brinquedos e colocamos ${r.porCaixa} em cada caixa. Quantas caixas vamos usar? ${r.totalBrinquedos} dividido por ${r.porCaixa}.`
      );

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const val = Number(btn.dataset.val);
          if (val === r.caixasCorretas) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();

            // Esvazia a esteira e mostra as caixas cheias com os brinquedos embalados!
            const esteiraEl = document.getElementById('f20-esteira-fila');
            if (esteiraEl) esteiraEl.classList.add('f20-esteira-embalada');

            const caixasEl = document.getElementById('f20-caixas-fila');
            if (caixasEl) caixasEl.innerHTML = renderizarCaixasHTML(true);

            const msg = `Isso aí! ${r.totalBrinquedos} dividido por ${r.porCaixa} é igual a ${r.caixasCorretas} caixas!`;
            atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
            falar(msg, () => {
              idx++;
              if (idx < rodadas.length) {
                desenhar();
              } else {
                etapaAtual = 5;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            atualizarStatus(status, `Conte quantos grupinhos de ${r.porCaixa} brinquedos formamos!`, 'erro');
            falar(`Conte quantos grupinhos de ${r.porCaixa} brinquedos foram formados!`);
          }
        });
      });
    }

    desenhar();
  }

  /* ========================================================================
     ETAPA 5 (JOGO 5): METADE (÷ 2) — DOIS CESTOS IGUAIS
     ======================================================================== */
  function renderizarEtapa5Jogo5Metades() {
    const rodadas = [
      { total: 6, emoji: '🍎', itemNome: 'maçãs' },
      { total: 10, emoji: '🍓', itemNome: 'morangos' },
      { total: 14, emoji: '🍪', itemNome: 'biscoitos' }
    ];

    let idx = 0;

    function desenhar() {
      const r = rodadas[idx];
      const metade = r.total / 2;
      const cestos = [0, 0];
      let monte = r.total;
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🧺 Jogo 5: Descobrindo a Metade (${idx + 1} de ${rodadas.length})`,
        `A <strong>METADE</strong> é dividir em <strong>2 partes iguais (÷ 2)</strong>! Descubra a metade de <strong>${r.total} ${r.itemNome}</strong>.`
      );

      function atualizar() {
        palco.innerHTML = `
          <div class="f20-frac-pergunta">Qual é a METADE de ${r.total}? (${r.total} ÷ 2)</div>
          <div class="f20-frac-cestos">
            ${[0, 1]
              .map(
                (i) => `
              <button type="button" class="f20-frac-cesto" data-cesto="${i}">
                <div class="f20-frac-cesto-titulo">🧺 Cesto ${i + 1}</div>
                <div class="f20-frac-cesto-itens">
                  ${Array.from({ length: cestos[i] }, () => `<span class="f20-frac-item-no-cesto">${r.emoji}</span>`).join('')}
                </div>
                <div class="f20-prato-qtd">${cestos[i]} ${r.itemNome}</div>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="f20-frac-monte-box">
            <div>Monte central: <strong>${monte}</strong> ${r.itemNome} restantes</div>
            <div class="f20-frac-monte-itens">${(r.emoji + ' ').repeat(monte)}</div>
          </div>

          <div class="f20-acoes-rodada">
            <button type="button" class="f20-btn-limpar" id="f20-btn-zerar-metade">🔄 Zerar cestos</button>
            <button type="button" class="f20-btn-conferir" id="f20-btn-conf-metade">✅ Conferir Metade</button>
          </div>
        `;

        palco.querySelectorAll('.f20-frac-cesto').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (travado) return;
            const c = Number(btn.dataset.cesto);
            if (monte > 0) {
              cestos[c]++;
              monte--;
              atualizar();
            }
          });
        });

        palco.querySelector('#f20-btn-zerar-metade').addEventListener('click', () => {
          if (travado) return;
          cestos[0] = 0;
          cestos[1] = 0;
          monte = r.total;
          atualizar();
        });

        palco.querySelector('#f20-btn-conf-metade').addEventListener('click', () => {
          if (travado) return;
          if (monte > 0) {
            tocarSomErro();
            atualizarStatus(status, `Distribua todos os ${r.total} ${r.itemNome} nos 2 cestos!`, 'erro');
            return;
          }
          if (cestos[0] === metade && cestos[1] === metade) {
            travado = true;
            tocarSomAcerto();
            const msg = `Parabéns! A metade de ${r.total} é ${metade}, porque ${r.total} dividido por 2 é igual a ${metade}!`;
            atualizarStatus(status, `🎉 ${msg}`, 'sucesso');

            let avancou = false;
            let timerSeguranca = null;

            const irParaProxima = () => {
              if (avancou) return;
              avancou = true;
              if (timerSeguranca) clearTimeout(timerSeguranca);

              idx++;
              if (idx < rodadas.length) {
                desenhar();
              } else {
                etapaAtual = 6;
                renderizarEtapa();
              }
            };

            falar(msg, irParaProxima);
            // Segurança longa (8s): deixa a voz terminar inteira e só atua se o navegador não disparar onend
            timerSeguranca = setTimeout(irParaProxima, 8000);
          }
        });
      }

      atualizar();
      atualizarStatus(status, 'Toque nos 2 cestos para dividir igualmente ao meio!');
      falar(`Divida ${r.total} ${r.itemNome} igualmente entre os dois cestos para descobrir a metade de ${r.total}!`);
    }

    desenhar();
  }

  /* ========================================================================
     ETAPA 6: REVISÃO DA PARTE 1 — CARTAZES + MODAL ANIMADO EM DESTAQUE
     ======================================================================== */
  function renderizarEtapa6RevisaoParte1() {
    const cartazes = [
      {
        id: 'repartir',
        numero: '1️⃣',
        titulo: 'Repartir Igualmente',
        conta: '12 ÷ 4 = 3',
        descricao: 'Dividir é repartir uma quantidade em partes iguais, sem deixar ninguém com menos.',
        fala: 'Repartir igualmente: 12 dividido por 4 é igual a 3. Repartimos 12 morangos em 4 cestas iguais, e cada cesta recebe 3 morangos!'
      },
      {
        id: 'grupos',
        numero: '2️⃣',
        titulo: 'Formar Grupos Iguais',
        conta: '10 ÷ 2 = 5',
        descricao: 'Quando agrupamos de 2 em 2, descobrimos quantos grupos iguais conseguimos formar.',
        fala: 'Formar grupos iguais: 10 dividido por 2 é igual a 5. Juntando 10 estrelas de 2 em 2, formamos 5 grupos iguais!'
      },
      {
        id: 'metade',
        numero: '3️⃣',
        titulo: 'Metade (÷ 2)',
        conta: 'Metade de 14 = 7',
        descricao: 'Para achar a metade de um número, dividimos por 2 em duas partes iguais.',
        fala: 'Metade: metade de 14 é igual a 7. Dividimos 14 bolinhas ao meio, ficando 7 de cada lado!'
      }
    ];

    let timerAnimacao = null;
    const cartazesRevisados = new Set();

    const { palco, status } = criarLayoutBase(
      '📚 Revisão da Parte 1 – O que já aprendemos!',
      '🦉 Toque em cada cartaz para abrir a demonstração animada antes do Checkpoint!'
    );

    palco.innerHTML = `
      <div class="f20-revisao-cards-grid">
        ${cartazes
          .map(
            (c) => `
          <button type="button" class="f20-revisao-card" data-card-id="${c.id}">
            <div class="f20-revisao-card-titulo">${c.numero} ${c.titulo}</div>
            <div class="f20-revisao-card-pill">${c.conta}</div>
            <div class="f20-revisao-card-desc">${c.descricao}</div>
          </button>
        `
          )
          .join('')}
      </div>

      <div class="f20-acoes-rodada" style="margin-top: 10px;">
        <button type="button" class="f20-btn-conferir" id="f20-btn-ir-checkpoint">
          🏅 Ir para o Checkpoint!
        </button>
      </div>
    `;

    function atualizarMensagemRevisao() {
      const todasRevisadas = cartazes.every((c) => cartazesRevisados.has(c.id));
      const falaRevisao = todasRevisadas
        ? 'Você já revisou Repartir Igualmente, Formar Grupos Iguais e sobre a Metade! Pode salvar e ir para a Parte 2!'
        : 'Toque em um cartaz para ver os detalhes ou salve seu progresso!';

      atualizarStatus(status, falaRevisao);
      falar(falaRevisao);
    }

    atualizarStatus(status, 'Toque nos cartazes para assistir à animação ou avance para o Checkpoint!');
    falar('Revisão da Parte 1! Toque em cada cartaz para ver a demonstração animada antes do Checkpoint!');

    function limparTimer() {
      if (timerAnimacao) {
        clearInterval(timerAnimacao);
        timerAnimacao = null;
      }
    }

    function fecharModalDemo(aoFechar = false) {
      limparTimer();
      const overlay = document.getElementById('f20-revisao-modal-overlay');
      if (overlay) {
        overlay.remove();
        if (aoFechar) {
          atualizarMensagemRevisao();
        }
      }
    }

    function abrirModalDemo(info) {
      fecharModalDemo(false);

      const overlay = document.createElement('div');
      overlay.id = 'f20-revisao-modal-overlay';
      overlay.className = 'f20-revisao-modal-overlay';
      overlay.innerHTML = `
        <div class="f20-revisao-modal-card" role="dialog" aria-modal="true" aria-label="${info.titulo}">
          <div class="f20-revisao-modal-topo">
            <div class="f20-revisao-modal-badge">${info.numero} ${info.titulo} • <strong>${info.conta}</strong></div>
            <button type="button" class="f20-revisao-modal-fechar" id="f20-modal-fechar" aria-label="Fechar demonstração">✕ Fechar</button>
          </div>

          <div class="f20-revisao-modal-corpo" id="f20-modal-demo-palco"></div>

          <div class="f20-revisao-modal-rodape">
            <button type="button" class="f20-demo-replay-btn" id="f20-modal-replay">↻ Ver de novo</button>
            <button type="button" class="f20-btn-conferir" id="f20-modal-entendi">👍 Entendi!</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      const modalPalco = overlay.querySelector('#f20-modal-demo-palco');
      const btnReplay = overlay.querySelector('#f20-modal-replay');

      overlay.querySelector('#f20-modal-fechar').addEventListener('click', () => fecharModalDemo(true));
      overlay.querySelector('#f20-modal-entendi').addEventListener('click', () => fecharModalDemo(true));
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fecharModalDemo(true);
      });

      function rodarRepartir() {
        limparTimer();
        let distribuidos = 0;
        const total = 12;
        const cestas = 4;

        function renderFrame() {
          const restantes = total - distribuidos;
          const filaMorangos =
            restantes > 0
              ? Array.from({ length: restantes })
                  .map(() => '<span class="f20-demo-item">🍓</span>')
                  .join('')
              : '<span class="f20-demo-concluido">✨ Todos os 12 morangos foram repartidos igualmente!</span>';

          const cestasHTML = Array.from({ length: cestas })
            .map((_, cIdx) => {
              let qtdNaCesta = Math.floor(distribuidos / cestas);
              if (cIdx < distribuidos % cestas) qtdNaCesta++;

              const itensCesta = Array.from({ length: qtdNaCesta })
                .map((__, iIdx) => {
                  const recemChegou =
                    distribuidos > 0 &&
                    (distribuidos - 1) % cestas === cIdx &&
                    iIdx === qtdNaCesta - 1;
                  return `<span class="f20-demo-item ${recemChegou ? 'pop' : ''}">🍓</span>`;
                })
                .join('');

              return `
                <div class="f20-demo-cesta">
                  <div class="f20-demo-cesta-titulo">Cesta ${cIdx + 1}</div>
                  <div class="f20-demo-cesta-itens">${itensCesta || '<span class="f20-demo-vazio-slot">...</span>'}</div>
                  <div class="f20-demo-cesta-contagem">${qtdNaCesta}</div>
                </div>
              `;
            })
            .join('');

          modalPalco.innerHTML = `
            <p class="f20-modal-explicacao">Repartindo <strong>12 morangos</strong> em <strong>4 cestas iguais</strong> (1 para cada cesta por vez):</p>
            <div class="f20-demo-monte">${filaMorangos}</div>
            <div class="f20-demo-cestas-grid">${cestasHTML}</div>
          `;
        }

        renderFrame();
        timerAnimacao = setInterval(() => {
          if (distribuidos < total) {
            distribuidos++;
            renderFrame();
          } else {
            limparTimer();
          }
        }, 250);
      }

      function rodarGrupos() {
        limparTimer();
        let gruposFormados = 0;
        const totalGrupos = 5;

        function renderFrame() {
          const estrelasSoltas = (totalGrupos - gruposFormados) * 2;
          const soltasHTML =
            estrelasSoltas > 0
              ? `<div class="f20-demo-monte">${Array.from({ length: estrelasSoltas })
                  .map(() => '<span class="f20-demo-item">⭐</span>')
                  .join('')}</div>`
              : '<div class="f20-demo-monte"><span class="f20-demo-concluido">✨ Formamos 5 grupos iguais de 2 estrelas!</span></div>';

          const gruposHTML = Array.from({ length: totalGrupos })
            .map((_, gIdx) => {
              const ativo = gIdx < gruposFormados;
              const ultimo = gIdx === gruposFormados - 1;
              return `
                <div class="f20-demo-grupo-pill ${ativo ? 'ativo' : ''} ${ultimo ? 'pop' : ''}">
                  <span class="f20-demo-grupo-num">Grupo ${gIdx + 1}</span>
                  <div class="f20-demo-grupo-par">${ativo ? '⭐⭐' : '• •'}</div>
                </div>
              `;
            })
            .join('');

          modalPalco.innerHTML = `
            <p class="f20-modal-explicacao">Agrupando <strong>10 estrelas</strong> de <strong>2 em 2</strong>:</p>
            ${soltasHTML}
            <div class="f20-demo-grupos-grid">${gruposHTML}</div>
          `;
        }

        renderFrame();
        timerAnimacao = setInterval(() => {
          if (gruposFormados < totalGrupos) {
            gruposFormados++;
            renderFrame();
          } else {
            limparTimer();
          }
        }, 420);
      }

      function rodarMetade() {
        limparTimer();
        let passo = 0;

        function renderFrame() {
          const restantes = 14 - passo * 2;
          const topoHTML =
            restantes > 0
              ? `<div class="f20-demo-monte">${Array.from({ length: restantes })
                  .map(() => '<span class="f20-demo-bolinha">🔵</span>')
                  .join('')}</div>`
              : '<div class="f20-demo-monte"><span class="f20-demo-concluido">✨ Metade de 14 é 7! (7 de cada lado)</span></div>';

          const ladoEsq = Array.from({ length: passo })
            .map((_, i) => `<span class="f20-demo-bolinha ${i === passo - 1 ? 'pop' : ''}">🔵</span>`)
            .join('');
          const ladoDir = Array.from({ length: passo })
            .map((_, i) => `<span class="f20-demo-bolinha ${i === passo - 1 ? 'pop' : ''}">🟠</span>`)
            .join('');

          modalPalco.innerHTML = `
            <p class="f20-modal-explicacao">Dividindo <strong>14 bolinhas</strong> ao meio em <strong>2 partes iguais</strong>:</p>
            ${topoHTML}
            <div class="f20-demo-metade-wrap">
              <div class="f20-demo-metade-lado">
                <div class="f20-demo-metade-titulo">1ª Metade: <strong>${passo}</strong></div>
                <div class="f20-demo-metade-itens">${ladoEsq || '<span class="f20-demo-vazio-slot">...</span>'}</div>
              </div>
              <div class="f20-demo-metade-divisor">÷ 2</div>
              <div class="f20-demo-metade-lado">
                <div class="f20-demo-metade-titulo">2ª Metade: <strong>${passo}</strong></div>
                <div class="f20-demo-metade-itens">${ladoDir || '<span class="f20-demo-vazio-slot">...</span>'}</div>
              </div>
            </div>
          `;
        }

        renderFrame();
        timerAnimacao = setInterval(() => {
          if (passo < 7) {
            passo++;
            renderFrame();
          } else {
            limparTimer();
          }
        }, 320);
      }

      const iniciar = () => {
        falar(info.fala);
        if (info.id === 'repartir') rodarRepartir();
        else if (info.id === 'grupos') rodarGrupos();
        else if (info.id === 'metade') rodarMetade();
      };

      btnReplay.addEventListener('click', iniciar);
      iniciar();
    }

    palco.querySelectorAll('.f20-revisao-card').forEach((cardEl) => {
      cardEl.addEventListener('click', () => {
        const id = cardEl.dataset.cardId;
        const info = cartazes.find((c) => c.id === id);
        if (!info) return;

        cartazesRevisados.add(id);

        palco.querySelectorAll('.f20-revisao-card').forEach((c) => c.classList.remove('ativo'));
        cardEl.classList.add('ativo');
        atualizarStatus(status, `👀 Vendo demonstração: ${info.titulo} (${info.conta})`);
        abrirModalDemo(info);
      });
    });

    const btnCheckpoint = palco.querySelector('#f20-btn-ir-checkpoint');
    if (btnCheckpoint) {
      btnCheckpoint.addEventListener('click', () => {
        fecharModalDemo(false);
        etapaAtual = 7;
        renderizarEtapa();
      });
    }
  }

  /* ========================================================================
     ETAPA 7: CHECKPOINT — PARTE 1 CONCLUÍDA!
     ======================================================================== */
  function renderizarEtapa7Checkpoint() {
    salvarCheckpointParte1();
    tocarSomAcerto();

    const { palco, status } = criarLayoutBase(
      '🏅 Checkpoint Alcançado! Parte 1 Concluída!',
      '🦉 Seu progresso até aqui foi salvo com sucesso!'
    );

    palco.innerHTML = `
      <div class="f20-checkpoint-card">
        <div class="f20-checkpoint-badge">🌟 Parte 1 Salva! 🌟</div>
        <p class="f20-checkpoint-texto">
          Você já domina <strong>repartir igualmente</strong>, <strong>formar grupos</strong> e calcular a <strong>metade (÷ 2)</strong>!
          Agora vamos para a <strong>Parte 2</strong> aprender a <strong>Terça Parte (÷ 3)</strong>, a <strong>Quarta Parte (÷ 4)</strong> e a ligação com a <strong>Multiplicação</strong>!
        </p>
        <div class="f20-acoes-rodada">
          <button type="button" class="f20-btn-acao-primaria" id="f20-btn-iniciar-p2">
            🚀 Continuar para a Parte 2!
          </button>
        </div>
      </div>
    `;

    atualizarStatus(status, 'Checkpoint salvo! Toque no botão para começar a Parte 2.', 'sucesso');
    falar('Parabéns! Você chegou ao Checkpoint e salvou seu progresso! Vamos continuar para a segunda parte da Floresta da Divisão!');

    palco.querySelector('#f20-btn-iniciar-p2').addEventListener('click', () => {
      pararFala();
      etapaAtual = 8;
      renderizarEtapa();
    });
  }

/* ========================================================================
     AUXILIARES VISUAIS DO JOGO 6 (GATINHO PINTOR SVG + TINTAS + PINCÉIS)
     ======================================================================== */
  function renderizarPaletaEPinceisHTML(cores, corAtiva, modoPincel) {
    const botoesTintas = cores
      .map(
        (c) => `
        <button
          type="button"
          class="f20-tinta-gota ${corAtiva === c.hex ? 'selecionada' : ''}"
          data-cor="${c.hex}"
          style="--cor-tinta: ${c.hex}; --cor-borda: ${c.borda};"
          aria-label="Cor ${c.nome}"
          title="${c.nome}"
        ></button>
      `
      )
      .join('');

    return `
      <div class="f20-atelie-ferramentas">
        <!-- Gatinho Pintor de Boina Vermelha + Bandeja de Tintas -->
        <div class="f20-gatinho-pintor-box">
          <svg class="f20-gatinho-svg" viewBox="0 0 140 120" width="74" height="64" aria-hidden="true">
            <!-- Orelha esquerda (atrás da boina) -->
            <path d="M 30 46 L 26 22 L 46 34 Z" fill="#fffdf9" stroke="#3b322c" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- Orelha direita -->
            <path d="M 92 34 L 114 18 L 112 52 Z" fill="#fffdf9" stroke="#3b322c" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M 96 35 L 109 25 L 108 47 Z" fill="#fbcfe8"/>

            <!-- Cabeça fofa do gatinho -->
            <path d="M 28 62 C 24 42, 44 28, 70 28 C 96 28, 116 42, 112 62 C 118 68, 116 74, 111 76 C 115 82, 112 86, 107 87 C 102 102, 86 108, 70 108 C 54 108, 38 102, 33 87 C 28 86, 25 82, 29 76 C 24 74, 22 68, 28 62 Z" fill="#fffdf9" stroke="#3b322c" stroke-width="3.2" stroke-linejoin="round"/>

            <!-- Boina vermelha francesa -->
            <path d="M 22 56 C 16 40, 44 18, 78 20 C 98 21, 106 31, 102 39 C 80 38, 45 48, 26 62 Z" fill="#ef4444" stroke="#3b322c" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M 25 57 C 46 44, 78 36, 101 38 L 100 44 C 78 42, 46 50, 27 62 Z" fill="#dc2626" stroke="#3b322c" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- Cabinho da boina -->
            <path d="M 52 21 C 50 14, 55 11, 59 13 C 60 16, 58 19, 57 20" fill="#ef4444" stroke="#3b322c" stroke-width="2.8" stroke-linecap="round"/>

            <!-- Olhos brilhantes -->
            <circle cx="51" cy="70" r="7.5" fill="#292524"/>
            <circle cx="48.5" cy="67.5" r="2.6" fill="#ffffff"/>
            <circle cx="89" cy="70" r="7.5" fill="#292524"/>
            <circle cx="86.5" cy="67.5" r="2.6" fill="#ffffff"/>

            <!-- Bochechas rosadas -->
            <ellipse cx="42" cy="82" rx="6" ry="3.4" fill="#fda4af" opacity="0.75"/>
            <ellipse cx="98" cy="82" rx="6" ry="3.4" fill="#fda4af" opacity="0.75"/>

            <!-- Narizinho e boquinha -->
            <path d="M 66 78 Q 70 76 74 78 Q 72 82 70 83 Q 68 82 66 78 Z" fill="#f472b6" stroke="#3b322c" stroke-width="2"/>
            <path d="M 70 83 L 70 87 M 61 87 Q 65.5 92 70 87 Q 74.5 92 79 87" fill="none" stroke="#3b322c" stroke-width="2.6" stroke-linecap="round"/>

            <!-- Bigodinhos -->
            <path d="M 31 75 L 14 72 M 30 81 L 13 82 M 32 87 L 16 91" stroke="#3b322c" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M 109 75 L 126 72 M 110 81 L 127 82 M 108 87 L 124 91" stroke="#3b322c" stroke-width="2.2" stroke-linecap="round"/>
          </svg>

          <div class="f20-paleta-tintas-row" aria-label="Escolha uma cor">
            ${botoesTintas}
          </div>
        </div>

        <!-- Pincel Fino (Contornar) e Pincel Grosso (Pintar) -->
        <div class="f20-pinceis-coluna">
          <button
            type="button"
            class="f20-btn-pincel ${modoPincel === 'fino' ? 'ativo' : ''}"
            data-pincel="fino"
          >
            <svg viewBox="0 0 110 24" width="68" height="16" aria-hidden="true">
              <path d="M 4 12 Q 28 8 68 9 L 68 15 Q 28 16 4 12 Z" fill="#d97706" stroke="#451a03" stroke-width="1.8"/>
              <rect x="68" y="8.5" width="12" height="7" rx="1.5" fill="#cbd5e1" stroke="#334155" stroke-width="1.6"/>
              <path d="M 80 9 Q 96 7 106 12 Q 96 17 80 15 Z" fill="${corAtiva}" stroke="#1e293b" stroke-width="1.6"/>
            </svg>
            <span>Pincel Fino</span>
          </button>

          <button
            type="button"
            class="f20-btn-pincel ${modoPincel === 'grosso' ? 'ativo' : ''}"
            data-pincel="grosso"
          >
            <svg viewBox="0 0 110 28" width="68" height="18" aria-hidden="true">
              <path d="M 4 14 Q 30 7 64 8 L 64 20 Q 30 21 4 14 Z" fill="#b45309" stroke="#451a03" stroke-width="1.8"/>
              <rect x="64" y="7" width="14" height="14" rx="2" fill="#94a3b8" stroke="#334155" stroke-width="1.6"/>
              <path d="M 78 6 L 104 5 Q 108 14 104 23 L 78 22 Z" fill="${corAtiva}" stroke="#1e293b" stroke-width="1.6"/>
            </svg>
            <span>Pincel Grosso</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     ETAPA 8 (JOGO 6): TERÇA PARTE (÷ 3) — CONTORNAR E PINTAR BLOCOS
     ======================================================================== */
  function renderizarEtapa8Jogo6TercaParte() {
    const rodadas = [
      { total: 6 },
      { total: 9 },
      { total: 12 }
    ];

    const coresPaleta = [
      { nome: 'Amarelo', hex: '#facc15', borda: '#ca8a04' },
      { nome: 'Laranja', hex: '#fb923c', borda: '#c2410c' },
      { nome: 'Vermelho', hex: '#ef4444', borda: '#b91c1c' },
      { nome: 'Azul', hex: '#3b82f6', borda: '#1d4ed8' },
      { nome: 'Verde', hex: '#22c55e', borda: '#15803d' }
    ];

    let idx = 0;

    function desenhar() {
      const r = rodadas[idx];
      const terca = r.total / 3;
      const cortesCorretos = [terca, terca * 2];

      let etapaPintura = 'contornar'; // 'contornar' -> 'pintar'
      let modoPincel = 'fino';
      let corSelecionada = coresPaleta[3].hex;
      const cortesFeitos = {};
      const blocosPintados = new Array(r.total).fill(null);
      let arrastando = false;
      let ultimoAlvoArrasto = null;
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🎨 Jogo 6: Descobrindo a Terça Parte (${idx + 1} de ${rodadas.length})`,
        `1º) Com o <strong>Pincel Fino</strong>, contorne os pontilhados para dividir os <strong>${r.total} blocos em 3 partes iguais</strong>!`
      );

      function atualizar() {
        const enunciadoTopo =
          etapaPintura === 'contornar'
            ? `🖌️ Passo 1: Use o <strong>Pincel Fino</strong> para dividir a barra em <strong>3 partes iguais</strong>!`
            : `🧹 Passo 2: Agora com o <strong>Pincel Grosso</strong>, pinte a <strong>TERÇA PARTE</strong> de ${r.total}! (${r.total} ÷ 3)`;

        let blocosHTML = '';
        for (let i = 0; i < r.total; i++) {
          const corBloco = blocosPintados[i];
          const estiloPreenchimento = corBloco
            ? `background-color: ${corBloco};`
            : `background-color: #ffffff;`;

          blocosHTML += `
            <div
              class="f20-barra-bloco ${corBloco ? 'pintado' : ''}"
              data-bloco="${i}"
              style="${estiloPreenchimento}"
            >
              <span class="f20-barra-bloco-num">${i + 1}</span>
            </div>
          `;

          if (i < r.total - 1) {
            const indiceCorte = i + 1;
            const corCorte = cortesFeitos[indiceCorte];
            blocosHTML += `
              <div
                class="f20-barra-pontilhado ${corCorte ? 'contornado' : ''} ${etapaPintura === 'pintar' ? 'somente-visual' : ''}"
                data-corte="${indiceCorte}"
                style="${corCorte ? `--cor-corte: ${corCorte};` : ''}"
                aria-label="Linha divisória ${indiceCorte}"
              >
                <span class="f20-pontilhado-traco"></span>
              </div>
            `;
          }
        }

        const qtdPintada = blocosPintados.filter(Boolean).length;

        palco.innerHTML = `
          <div class="f20-frac-pergunta">${enunciadoTopo}</div>

          <div class="f20-atelie-palco">
            ${renderizarPaletaEPinceisHTML(coresPaleta, corSelecionada, modoPincel)}

            <div class="f20-barra-canvas-wrap">
              <div class="f20-barra-blocos-container" id="f20-barra-container">
                ${blocosHTML}
              </div>
              <div class="f20-barra-legenda">
                ${
                  etapaPintura === 'contornar'
                    ? `Divisões feitas: <strong>${Object.keys(cortesFeitos).length} de 2</strong> (toque ou passe o dedo nos pontilhados)`
                    : `Blocos pintados: <strong>${qtdPintada}</strong> (toque ou passe o dedo em 1 das 3 partes)`
                }
              </div>
            </div>
          </div>

          <div class="f20-acoes-rodada">
            ${
              etapaPintura === 'pintar'
                ? `
              <button type="button" class="f20-btn-limpar" id="f20-btn-limpar-pintura">🧽 Limpar pintura</button>
              <button type="button" class="f20-btn-conferir" id="f20-btn-conf-terca">✅ Conferir Terça Parte</button>
            `
                : `<div class="f20-dica-passo1">💡 Dica: Conte ${terca} blocos e marque a linha!</div>`
            }
          </div>
        `;

        // 1. Seleção de cor na paleta
        palco.querySelectorAll('.f20-tinta-gota').forEach((btnCor) => {
          btnCor.addEventListener('click', () => {
            if (travado) return;
            corSelecionada = btnCor.dataset.cor;
            atualizar();
          });
        });

        // 2. Seleção manual de pincel
        palco.querySelectorAll('.f20-btn-pincel').forEach((btnPincel) => {
          btnPincel.addEventListener('click', () => {
            if (travado) return;
            const escolhido = btnPincel.dataset.pincel;
            if (etapaPintura === 'contornar' && escolhido === 'grosso') {
              tocarSomErro();
              atualizarStatus(status, 'Primeiro use o Pincel Fino para dividir os blocos em 3 partes iguais!', 'erro');
              return;
            }
            modoPincel = escolhido;
            atualizar();
          });
        });

        // Ação no Passo 1 (Contornar linha)
        const tentarContornarLinha = (indiceCorte, elLinha) => {
          if (travado || etapaPintura !== 'contornar') return;
          if (modoPincel !== 'fino') {
            tocarSomErro();
            atualizarStatus(status, 'Selecione o Pincel Fino para contornar os pontilhados!', 'erro');
            return;
          }
          if (cortesFeitos[indiceCorte]) return;

          if (cortesCorretos.includes(indiceCorte)) {
            cortesFeitos[indiceCorte] = corSelecionada;
            tocarSomAcerto();

            if (Object.keys(cortesFeitos).length === 2) {
              etapaPintura = 'pintar';
              modoPincel = 'grosso';
              arrastando = false;
              const perguntaFala = `Muito bem! Você dividiu em 3 partes iguais! Agora pegue o pincel grosso, escolha uma cor e pinte a terça parte de ${r.total}. Qual é a terça parte de ${r.total}?`;
              atualizarStatus(status, `✨ Ótimo! Agora pinte 1 das 3 partes com o Pincel Grosso!`, 'sucesso');
              falar(perguntaFala);
            } else {
              atualizarStatus(status, `👍 Primeira linha marcada! Falta marcar a outra divisão para formar 3 partes iguais.`);
            }
            atualizar();
          } else {
            tocarSomErro();
            if (elLinha) {
              elLinha.classList.add('erro-corte');
              setTimeout(() => elLinha.classList.remove('erro-corte'), 450);
            }
            atualizarStatus(status, `Ops! Essa linha não deixa as 3 partes com o mesmo tamanho. Conte ${terca} blocos para cada parte!`, 'erro');
          }
        };

        // Ação no Passo 2 (Pintar / alternar bloco sem re-renderizar o container inteiro durante o toque)
        const aplicarPinturaNoBloco = (elBloco, alternarSeMesmaCor) => {
          if (travado || etapaPintura !== 'pintar') return;
          if (modoPincel !== 'grosso') {
            tocarSomErro();
            atualizarStatus(status, 'Selecione o Pincel Grosso para pintar os blocos!', 'erro');
            return;
          }
          const indiceBloco = Number(elBloco.dataset.bloco);
          if (alternarSeMesmaCor && blocosPintados[indiceBloco] === corSelecionada) {
            blocosPintados[indiceBloco] = null;
          } else {
            blocosPintados[indiceBloco] = corSelecionada;
          }

          // Atualiza visualmente na hora sem destruir os elementos sob o dedo!
          elBloco.style.backgroundColor = blocosPintados[indiceBloco] || '#ffffff';
          elBloco.classList.toggle('pintado', Boolean(blocosPintados[indiceBloco]));
          const legenda = palco.querySelector('.f20-barra-legenda');
          if (legenda) {
            const qtd = blocosPintados.filter(Boolean).length;
            legenda.innerHTML = `Blocos pintados: <strong>${qtd}</strong> (toque ou passe o dedo em 1 das 3 partes)`;
          }
        };

        const barraContainer = palco.querySelector('#f20-barra-container');
        if (barraContainer) {
          const processarPonto = (clientX, clientY, ehToqueInicial) => {
            const alvo = document.elementFromPoint(clientX, clientY);
            if (!alvo) return;

            if (etapaPintura === 'contornar') {
              const linha = alvo.closest('.f20-barra-pontilhado');
              if (linha && linha !== ultimoAlvoArrasto) {
                ultimoAlvoArrasto = linha;
                tentarContornarLinha(Number(linha.dataset.corte), linha);
              }
            } else if (etapaPintura === 'pintar') {
              const bloco = alvo.closest('.f20-barra-bloco');
              if (bloco && (ehToqueInicial || bloco !== ultimoAlvoArrasto)) {
                ultimoAlvoArrasto = bloco;
                aplicarPinturaNoBloco(bloco, ehToqueInicial);
              }
            }
          };

          barraContainer.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            arrastando = true;
            ultimoAlvoArrasto = null;
            processarPonto(e.clientX, e.clientY, true);
          });

          barraContainer.addEventListener('pointermove', (e) => {
            if (!arrastando) return;
            e.preventDefault();
            processarPonto(e.clientX, e.clientY, false);
          });
        }

        window.onpointerup = () => {
          arrastando = false;
          ultimoAlvoArrasto = null;
        };
        window.onpointercancel = () => {
          arrastando = false;
          ultimoAlvoArrasto = null;
        };

        // Botões do Passo 2
        const btnLimpar = palco.querySelector('#f20-btn-limpar-pintura');
        if (btnLimpar) {
          btnLimpar.addEventListener('click', () => {
            if (travado) return;
            blocosPintados.fill(null);
            atualizar();
          });
        }

        const btnConferir = palco.querySelector('#f20-btn-conf-terca');
        if (btnConferir) {
          btnConferir.addEventListener('click', () => {
            if (travado) return;

            const parte1 = blocosPintados.slice(0, terca).every(Boolean);
            const parte2 = blocosPintados.slice(terca, terca * 2).every(Boolean);
            const parte3 = blocosPintados.slice(terca * 2, r.total).every(Boolean);
            const totalPintados = blocosPintados.filter(Boolean).length;

            if (totalPintados === terca && (parte1 || parte2 || parte3)) {
              travado = true;
              tocarSomAcerto();
              const msg = `Excelente! Você pintou ${terca} blocos! A terça parte de ${r.total} é ${terca}, pois ${r.total} dividido por 3 é igual a ${terca}!`;
              atualizarStatus(status, `🎉 ${msg}`, 'sucesso');

              let avancou = false;
              let timerSeg = null;
              const avancar = () => {
                if (avancou) return;
                avancou = true;
                if (timerSeg) clearTimeout(timerSeg);
                idx++;
                if (idx < rodadas.length) {
                  desenhar();
                } else {
                  etapaAtual = 9;
                  renderizarEtapa();
                }
              };

              falar(msg, () => {
                setTimeout(avancar, 500);
              });

              const tempoMaxFala = Math.max(10000, msg.length * 100 + 2500);
              timerSeg = setTimeout(avancar, tempoMaxFala);
            } else if (totalPintados === terca) {
              tocarSomErro();
              atualizarStatus(
                status,
                `Você pintou ${terca} blocos, mas misturou as partes! Pinte juntas as ${terca} casinhas de UMA das 3 partes que você separou.`,
                'erro'
              );
              falar(`Pinte juntas as ${terca} partes de um mesmo grupo que você separou!`);
            } else {
              tocarSomErro();
              atualizarStatus(
                status,
                `Pinte apenas UMA das 3 partes iguais (ou seja, ${terca} blocos)! Você pintou ${totalPintados}.`,
                'erro'
              );
              falar(`Pinte apenas uma das três partes iguais!`);
            }
          });
        }
      }

      atualizar();
      atualizarStatus(status, 'Escolha uma cor, pegue o Pincel Fino e contorne os pontilhados para formar 3 partes iguais!');
      falar(
        `Vamos descobrir a terça parte de ${r.total}! Primeiro, pegue o pincel fino, escolha uma cor e contorne os pontilhados para dividir os ${r.total} blocos em três partes iguais!`
      );
    }

    desenhar();
  }

/* ========================================================================
     ETAPA 9 (JOGO 7): QUARTA PARTE (÷ 4) — CONTORNAR E PINTAR BLOCOS
     ======================================================================== */
  function renderizarEtapa9Jogo7QuartaParte() {
    const rodadas = [
      { total: 8 },
      { total: 12 },
      { total: 16 }
    ];

    const coresPaleta = [
      { nome: 'Amarelo', hex: '#facc15', borda: '#ca8a04' },
      { nome: 'Laranja', hex: '#fb923c', borda: '#c2410c' },
      { nome: 'Vermelho', hex: '#ef4444', borda: '#b91c1c' },
      { nome: 'Azul', hex: '#3b82f6', borda: '#1d4ed8' },
      { nome: 'Verde', hex: '#22c55e', borda: '#15803d' }
    ];

    let idx = 0;

    function desenhar() {
      const r = rodadas[idx];
      const quarta = r.total / 4; // 2, 3 ou 4 blocos
      const cortesCorretos = [quarta, quarta * 2, quarta * 3]; // 3 divisões para formar 4 partes iguais

      let etapaPintura = 'contornar'; // 'contornar' -> 'pintar'
      let modoPincel = 'fino';
      let corSelecionada = coresPaleta[2].hex; // Vermelho por padrão para variar do azul da terça parte
      const cortesFeitos = {};
      const blocosPintados = new Array(r.total).fill(null);
      let arrastando = false;
      let ultimoAlvoArrasto = null;
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🎨 Jogo 7: Descobrindo a Quarta Parte (${idx + 1} de ${rodadas.length})`,
        `1º) Com o <strong>Pincel Fino</strong>, contorne os pontilhados para dividir os <strong>${r.total} blocos em 4 partes iguais</strong>!`
      );

      function atualizar() {
        const enunciadoTopo =
          etapaPintura === 'contornar'
            ? `🖌️ Passo 1: Use o <strong>Pincel Fino</strong> para dividir a barra em <strong>4 partes iguais</strong>!`
            : `🧹 Passo 2: Agora com o <strong>Pincel Grosso</strong>, pinte a <strong>QUARTA PARTE</strong> de ${r.total}! (${r.total} ÷ 4)`;

        let blocosHTML = '';
        for (let i = 0; i < r.total; i++) {
          const corBloco = blocosPintados[i];
          const estiloPreenchimento = corBloco
            ? `background-color: ${corBloco};`
            : `background-color: #ffffff;`;

          blocosHTML += `
            <div
              class="f20-barra-bloco ${r.total >= 16 ? 'compacto-16' : ''} ${corBloco ? 'pintado' : ''}"
              data-bloco="${i}"
              style="${estiloPreenchimento}"
            >
              <span class="f20-barra-bloco-num">${i + 1}</span>
            </div>
          `;

          if (i < r.total - 1) {
            const indiceCorte = i + 1;
            const corCorte = cortesFeitos[indiceCorte];
            blocosHTML += `
              <div
                class="f20-barra-pontilhado ${corCorte ? 'contornado' : ''} ${etapaPintura === 'pintar' ? 'somente-visual' : ''}"
                data-corte="${indiceCorte}"
                style="${corCorte ? `--cor-corte: ${corCorte};` : ''}"
                aria-label="Linha divisória ${indiceCorte}"
              >
                <span class="f20-pontilhado-traco"></span>
              </div>
            `;
          }
        }

        const qtdPintada = blocosPintados.filter(Boolean).length;

        palco.innerHTML = `
          <div class="f20-frac-pergunta">${enunciadoTopo}</div>

          <div class="f20-atelie-palco">
            ${renderizarPaletaEPinceisHTML(coresPaleta, corSelecionada, modoPincel)}

            <div class="f20-barra-canvas-wrap">
              <div class="f20-barra-blocos-container" id="f20-barra-container-quarta">
                ${blocosHTML}
              </div>
              <div class="f20-barra-legenda">
                ${
                  etapaPintura === 'contornar'
                    ? `Divisões feitas: <strong>${Object.keys(cortesFeitos).length} de 3</strong> (toque ou passe o dedo nos pontilhados)`
                    : `Blocos pintados: <strong>${qtdPintada}</strong> (toque ou passe o dedo em 1 das 4 partes)`
                }
              </div>
            </div>
          </div>

          <div class="f20-acoes-rodada">
            ${
              etapaPintura === 'pintar'
                ? `
              <button type="button" class="f20-btn-limpar" id="f20-btn-limpar-quarta">🧽 Limpar pintura</button>
              <button type="button" class="f20-btn-conferir" id="f20-btn-conf-quarta">✅ Conferir Quarta Parte</button>
            `
                : `<div class="f20-dica-passo1">💡 Dica da Coruja: A quarta parte é a <strong>metade da metade</strong> (${quarta} blocos em cada parte)!</div>`
            }
          </div>
        `;

        // 1. Seleção de cor na paleta
        palco.querySelectorAll('.f20-tinta-gota').forEach((btnCor) => {
          btnCor.addEventListener('click', () => {
            if (travado) return;
            corSelecionada = btnCor.dataset.cor;
            atualizar();
          });
        });

        // 2. Seleção manual de pincel
        palco.querySelectorAll('.f20-btn-pincel').forEach((btnPincel) => {
          btnPincel.addEventListener('click', () => {
            if (travado) return;
            const escolhido = btnPincel.dataset.pincel;
            if (etapaPintura === 'contornar' && escolhido === 'grosso') {
              tocarSomErro();
              atualizarStatus(status, 'Primeiro use o Pincel Fino para dividir os blocos em 4 partes iguais!', 'erro');
              return;
            }
            modoPincel = escolhido;
            atualizar();
          });
        });

        // Ação no Passo 1 (Contornar linha para formar 4 partes iguais)
        const tentarContornarLinha = (indiceCorte, elLinha) => {
          if (travado || etapaPintura !== 'contornar') return;
          if (modoPincel !== 'fino') {
            tocarSomErro();
            atualizarStatus(status, 'Selecione o Pincel Fino para contornar os pontilhados!', 'erro');
            return;
          }
          if (cortesFeitos[indiceCorte]) return;

          if (cortesCorretos.includes(indiceCorte)) {
            cortesFeitos[indiceCorte] = corSelecionada;
            tocarSomAcerto();

            const totalCortes = Object.keys(cortesFeitos).length;
            if (totalCortes === 3) {
              etapaPintura = 'pintar';
              modoPincel = 'grosso';
              arrastando = false;
              const perguntaFala = `Muito bem! Você dividiu em 4 partes iguais! Agora pegue o pincel grosso, escolha uma cor e pinte a quarta parte de ${r.total}. Qual é a quarta parte de ${r.total}?`;
              atualizarStatus(status, `✨ Ótimo! Agora pinte 1 das 4 partes com o Pincel Grosso!`, 'sucesso');
              falar(perguntaFala);
            } else {
              const faltam = 3 - totalCortes;
              atualizarStatus(
                status,
                `👍 Linha marcada! ${faltam === 1 ? 'Falta só 1 divisão' : 'Faltam 2 divisões'} para formar 4 partes iguais.`
              );
            }
            atualizar();
          } else {
            tocarSomErro();
            if (elLinha) {
              elLinha.classList.add('erro-corte');
              setTimeout(() => elLinha.classList.remove('erro-corte'), 450);
            }
            atualizarStatus(
              status,
              `Ops! Essa linha não deixa as 4 partes iguais. Conte ${quarta} blocos para cada parte!`,
              'erro'
            );
          }
        };

        // Ação no Passo 2 (Pintar / alternar bloco sem reconstruir o DOM durante o toque)
        const aplicarPinturaNoBloco = (elBloco, alternarSeMesmaCor) => {
          if (travado || etapaPintura !== 'pintar') return;
          if (modoPincel !== 'grosso') {
            tocarSomErro();
            atualizarStatus(status, 'Selecione o Pincel Grosso para pintar os blocos!', 'erro');
            return;
          }
          const indiceBloco = Number(elBloco.dataset.bloco);
          if (alternarSeMesmaCor && blocosPintados[indiceBloco] === corSelecionada) {
            blocosPintados[indiceBloco] = null;
          } else {
            blocosPintados[indiceBloco] = corSelecionada;
          }

          elBloco.style.backgroundColor = blocosPintados[indiceBloco] || '#ffffff';
          elBloco.classList.toggle('pintado', Boolean(blocosPintados[indiceBloco]));
          const legenda = palco.querySelector('.f20-barra-legenda');
          if (legenda) {
            const qtd = blocosPintados.filter(Boolean).length;
            legenda.innerHTML = `Blocos pintados: <strong>${qtd}</strong> (toque ou passe o dedo em 1 das 4 partes)`;
          }
        };

        const barraContainer = palco.querySelector('#f20-barra-container-quarta');
        if (barraContainer) {
          const processarPonto = (clientX, clientY, ehToqueInicial) => {
            const alvo = document.elementFromPoint(clientX, clientY);
            if (!alvo) return;

            if (etapaPintura === 'contornar') {
              const linha = alvo.closest('.f20-barra-pontilhado');
              if (linha && linha !== ultimoAlvoArrasto) {
                ultimoAlvoArrasto = linha;
                tentarContornarLinha(Number(linha.dataset.corte), linha);
              }
            } else if (etapaPintura === 'pintar') {
              const bloco = alvo.closest('.f20-barra-bloco');
              if (bloco && (ehToqueInicial || bloco !== ultimoAlvoArrasto)) {
                ultimoAlvoArrasto = bloco;
                aplicarPinturaNoBloco(bloco, ehToqueInicial);
              }
            }
          };

          barraContainer.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            arrastando = true;
            ultimoAlvoArrasto = null;
            processarPonto(e.clientX, e.clientY, true);
          });

          barraContainer.addEventListener('pointermove', (e) => {
            if (!arrastando) return;
            e.preventDefault();
            processarPonto(e.clientX, e.clientY, false);
          });
        }

        window.onpointerup = () => {
          arrastando = false;
          ultimoAlvoArrasto = null;
        };
        window.onpointercancel = () => {
          arrastando = false;
          ultimoAlvoArrasto = null;
        };

        // Botões do Passo 2
        const btnLimpar = palco.querySelector('#f20-btn-limpar-quarta');
        if (btnLimpar) {
          btnLimpar.addEventListener('click', () => {
            if (travado) return;
            blocosPintados.fill(null);
            atualizar();
          });
        }

        const btnConferir = palco.querySelector('#f20-btn-conf-quarta');
        if (btnConferir) {
          btnConferir.addEventListener('click', () => {
            if (travado) return;

            // Verifica qual das 4 partes iguais foi pintada
            const parte1 = blocosPintados.slice(0, quarta).every(Boolean);
            const parte2 = blocosPintados.slice(quarta, quarta * 2).every(Boolean);
            const parte3 = blocosPintados.slice(quarta * 2, quarta * 3).every(Boolean);
            const parte4 = blocosPintados.slice(quarta * 3, r.total).every(Boolean);
            const totalPintados = blocosPintados.filter(Boolean).length;

            if (totalPintados === quarta && (parte1 || parte2 || parte3 || parte4)) {
              travado = true;
              tocarSomAcerto();
              const msg = `Mandou bem! Você pintou ${quarta} blocos! A quarta parte de ${r.total} é ${quarta}, porque ${r.total} dividido por 4 é igual a ${quarta}!`;
              atualizarStatus(status, `🎉 ${msg}`, 'sucesso');

              falar(msg, () => {
                idx++;
                if (idx < rodadas.length) {
                  desenhar();
                } else {
                  etapaAtual = 10;
                  renderizarEtapa();
                }
              });
            } else if (totalPintados === quarta) {
              tocarSomErro();
              atualizarStatus(
                status,
                `Você pintou ${quarta} blocos, mas misturou as partes! Pinte juntas as ${quarta} casinhas de UMA das 4 partes que você separou.`,
                'erro'
              );
              falar(`Pinte juntas as ${quarta} partes de um mesmo grupo que você separou!`);
            } else {
              tocarSomErro();
              atualizarStatus(
                status,
                `Pinte apenas UMA das 4 partes iguais (ou seja, ${quarta} blocos)! Você pintou ${totalPintados}.`,
                'erro'
              );
              falar(`Pinte apenas uma das quatro partes iguais!`);
            }
          });
        }
      }

      atualizar();
      atualizarStatus(status, 'Escolha uma cor, pegue o Pincel Fino e contorne os pontilhados para formar 4 partes iguais!');
      falar(
        `Vamos descobrir a quarta parte de ${r.total}! Primeiro, pegue o pincel fino, escolha uma cor e contorne os pontilhados para dividir os ${r.total} blocos em quatro partes iguais!`
      );
    }

    desenhar();
  }

/* ========================================================================
     ETAPA 10 (JOGO 8): CASINHAS AMIGAS — MULTIPLICAÇÃO E DIVISÃO JUNTAS
     ======================================================================== */
  function renderizarEtapa10Jogo8Casinhas() {
    const desafios = [
      {
        mult: '3 × 4 = 12',
        div: '12 ÷ 3 = ?',
        correto: 4,
        opcoes: [3, 4, 6],
        explicacao: 'Se 3 grupos de 4 dão 12, então 12 dividido por 3 é igual a 4!'
      },
      {
        mult: '5 × 2 = 10',
        div: '10 ÷ 5 = ?',
        correto: 2,
        opcoes: [2, 4, 5],
        explicacao: 'Se 5 vezes 2 é 10, então 10 dividido por 5 é igual a 2!'
      },
      {
        mult: '4 × 5 = 20',
        div: '20 ÷ 4 = ?',
        correto: 5,
        opcoes: [4, 5, 10],
        explicacao: 'Se 4 vezes 5 é 20, então 20 dividido por 4 é igual a 5!'
      },
      {
        mult: '3 × 6 = 18',
        div: '18 ÷ 3 = ?',
        correto: 6,
        opcoes: [3, 6, 9],
        explicacao: 'Se 3 vezes 6 é 18, então 18 dividido por 3 é igual a 6!'
      }
    ];

    let idx = 0;

    function desenhar() {
      const q = desafios[idx];
      const opcoesEmb = embaralhar(q.opcoes);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🏡 Jogo 8: Casinhas Amigas (${idx + 1} de ${desafios.length})`,
        '🦉 A Multiplicação junta grupos iguais, e a Divisão separa de volta! Use a pista da casinha vizinha!'
      );

      palco.innerHTML = `
        <div class="f20-casinhas-layout-split">
          <!-- COLUNA ESQUERDA: AS DUAS CASINHAS EMPILHADAS -->
          <div class="f20-casinhas-col-esq">
            <div class="f20-casinhas-pilha">
              <!-- CASINHA DA MULTIPLICAÇÃO (LILÁS + TELHADO COM TÍTULO + HAMSTER) -->
              <div class="f20-casinha-ilustrada mult">
                <!-- Hamster fofo apoiado no telhado direito -->
                <svg class="f20-casinha-bichinho" viewBox="0 0 80 68" width="56" height="48" aria-hidden="true">
                  <circle cx="23" cy="20" r="8" fill="#fed7aa" stroke="#7c2d12" stroke-width="2.6"/>
                  <circle cx="23" cy="20" r="4" fill="#fda4af"/>
                  <circle cx="57" cy="20" r="8" fill="#fed7aa" stroke="#7c2d12" stroke-width="2.6"/>
                  <circle cx="57" cy="20" r="4" fill="#fda4af"/>
                  <ellipse cx="40" cy="34" rx="22" ry="18" fill="#ffedd5" stroke="#7c2d12" stroke-width="2.6"/>
                  <path d="M 24 27 Q 40 16 56 27 Q 48 33 40 31 Q 32 33 24 27 Z" fill="#fdba74"/>
                  <circle cx="32" cy="33" r="2.8" fill="#1e293b"/>
                  <circle cx="31" cy="32" r="1" fill="#ffffff"/>
                  <circle cx="48" cy="33" r="2.8" fill="#1e293b"/>
                  <circle cx="47" cy="32" r="1" fill="#ffffff"/>
                  <ellipse cx="26" cy="39" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.8"/>
                  <ellipse cx="54" cy="39" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.8"/>
                  <ellipse cx="40" cy="37" rx="2.4" ry="1.8" fill="#f472b6"/>
                  <path d="M 36 40 Q 38 43 40 40 Q 42 43 44 40" fill="none" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/>
                  <ellipse cx="25" cy="51" rx="6" ry="4" fill="#ffedd5" stroke="#7c2d12" stroke-width="2.4"/>
                  <ellipse cx="55" cy="51" rx="6" ry="4" fill="#ffedd5" stroke="#7c2d12" stroke-width="2.4"/>
                </svg>

                <!-- TELHADO AMPLO DA CASA COM O TÍTULO CENTRALIZADO -->
                <div class="f20-casinha-telhado">
                  <div class="f20-casinha-chamine"></div>
                  <div class="f20-casinha-header-linha">
                    <span class="f20-casinha-icone-op">✖️</span>
                    <span class="f20-casinha-titulo">Casinha da Multiplicação</span>
                  </div>
                </div>

                <!-- CORPO DA CASA COM A CARINHA À ESQUERDA E A CONTA MAIS BAIXA -->
                <div class="f20-casinha-corpo">
                  <div class="f20-casinha-rosto" aria-hidden="true">
                    <span class="olho"></span>
                    <span class="boca"></span>
                    <span class="olho"></span>
                  </div>

                  <div class="f20-casinha-conteudo">
                    <div class="f20-casinha-conta-valor">${q.mult}</div>
                    <div class="f20-casinha-subtitulo">Juntando os grupos</div>
                  </div>
                </div>
              </div>

              <!-- SETAS VERDES DE IDA E VOLTA ENTRE AS CASINHAS -->
              <div class="f20-casinhas-setas-meio" aria-hidden="true">
                <svg viewBox="0 0 64 44" width="44" height="30">
                  <path d="M 14 15 L 42 15 L 42 9 L 54 18 L 42 27 L 42 21 L 14 21 Z" fill="#86efac" stroke="#15803d" stroke-width="2.5" stroke-linejoin="round"/>
                  <path d="M 50 29 L 22 29 L 22 23 L 10 32 L 22 41 L 22 35 L 50 35 Z" fill="#bbf7d0" stroke="#15803d" stroke-width="2.5" stroke-linejoin="round"/>
                </svg>
              </div>

              <!-- CASINHA DA DIVISÃO (AZUL + TELHADO COM TÍTULO + COELHINHO) -->
              <div class="f20-casinha-ilustrada div">
                <!-- Coelhinho fofo apoiado no telhado direito -->
                <svg class="f20-casinha-bichinho" viewBox="0 0 80 76" width="56" height="53" aria-hidden="true">
                  <ellipse cx="30" cy="18" rx="6" ry="15" transform="rotate(-10 30 18)" fill="#fff1f2" stroke="#881337" stroke-width="2.5"/>
                  <ellipse cx="30" cy="18" rx="3" ry="10" transform="rotate(-10 30 18)" fill="#fda4af"/>
                  <ellipse cx="50" cy="18" rx="6" ry="15" transform="rotate(10 50 18)" fill="#fff1f2" stroke="#881337" stroke-width="2.5"/>
                  <ellipse cx="50" cy="18" rx="3" ry="10" transform="rotate(10 50 18)" fill="#fda4af"/>
                  <ellipse cx="40" cy="42" rx="20" ry="16" fill="#fff1f2" stroke="#881337" stroke-width="2.5"/>
                  <path d="M 29 40 Q 32 36 35 40" fill="none" stroke="#881337" stroke-width="2.4" stroke-linecap="round"/>
                  <path d="M 45 40 Q 48 36 51 40" fill="none" stroke="#881337" stroke-width="2.4" stroke-linecap="round"/>
                  <ellipse cx="26" cy="45" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.85"/>
                  <ellipse cx="54" cy="45" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.85"/>
                  <ellipse cx="40" cy="44" rx="2.4" ry="1.8" fill="#fb7185"/>
                  <path d="M 36 47 Q 38 50 40 47 Q 42 50 44 47" fill="none" stroke="#881337" stroke-width="2" stroke-linecap="round"/>
                  <ellipse cx="26" cy="58" rx="6" ry="4" fill="#fff1f2" stroke="#881337" stroke-width="2.3"/>
                  <ellipse cx="54" cy="58" rx="6" ry="4" fill="#fff1f2" stroke="#881337" stroke-width="2.3"/>
                </svg>

                <!-- TELHADO AMPLO DA CASA COM O TÍTULO CENTRALIZADO -->
                <div class="f20-casinha-telhado">
                  <div class="f20-casinha-chamine"></div>
                  <div class="f20-casinha-header-linha">
                    <span class="f20-casinha-icone-op">➗</span>
                    <span class="f20-casinha-titulo">Casinha da Divisão</span>
                  </div>
                </div>

                <!-- CORPO DA CASA COM A CARINHA À ESQUERDA E A CONTA MAIS BAIXA -->
                <div class="f20-casinha-corpo">
                  <div class="f20-casinha-rosto" aria-hidden="true">
                    <span class="olho"></span>
                    <span class="boca"></span>
                    <span class="olho"></span>
                  </div>

                  <div class="f20-casinha-conteudo">
                    <div class="f20-casinha-conta-valor" id="f20-casinha-div-conta">${q.div}</div>
                    <div class="f20-casinha-subtitulo">Repartindo de volta</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- COLUNA DIREITA: PERGUNTA E BOTÕES DE RESPOSTA -->
          <div class="f20-casinhas-col-dir">
            <div class="f20-pergunta-texto f20-casinhas-pergunta">Qual número completa a Casinha da Divisão?</div>
            <div class="f20-opcoes-grid f20-casinhas-opcoes">
              ${opcoesEmb
                .map((op) => `<button type="button" class="f20-btn-opcao" data-val="${op}">${op}</button>`)
                .join('')}
            </div>
          </div>
        </div>
      `;

      atualizarStatus(status, 'Observe a multiplicação acima e descubra o resultado da divisão!');

      const multFalada = q.mult.replace('×', 'vezes').replace('=', 'é igual a');
      const divFalada = q.div.replace('÷', 'dividido por').replace(/\s*=\s*\?/, '');

      falar(`Olha a casinha da Multiplicação! ${multFalada}, agora na casinha da Divisão, quanto será ${divFalada}?`);

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const val = Number(btn.dataset.val);
          if (val === q.correto) {
            travado = true;
            btn.classList.add('correta');
            const contaDivEl = palco.querySelector('#f20-casinha-div-conta');
            if (contaDivEl) {
              contaDivEl.textContent = q.div.replace('?', String(q.correto));
            }
            tocarSomAcerto();
            atualizarStatus(status, `🎉 ${q.explicacao}`, 'sucesso');
            falar(q.explicacao, () => {
              idx++;
              if (idx < desafios.length) {
                desenhar();
              } else {
                etapaAtual = 11;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            atualizarStatus(status, 'Olhe os três números da casinha da multiplicação acima!', 'erro');
            falar('Olhe os números da casinha da multiplicação acima e tente novamente!');
          }
        });
      });
    }

    desenhar();
  }

  /* ========================================================================
     ETAPA 11 (JOGO 9): SAPINHO SALTADOR — DIVISÃO NA RETA / TRILHA EM CURVA
     ======================================================================== */
  function renderizarEtapa11Jogo9Sapinho() {
    const rodadas = [
      { inicio: 6, tamanhoPulo: 2, pulosEsperados: 3, opcoes: [1, 2, 3] },
      { inicio: 12, tamanhoPulo: 3, pulosEsperados: 4, opcoes: [3, 4, 6] },
      { inicio: 16, tamanhoPulo: 4, pulosEsperados: 4, opcoes: [2, 4, 8] }
    ];

    let idx = 0;

    function desenhar() {
      const r = rodadas[idx];
      let posicao = r.inicio;
      let pulosDados = 0;
      const pedrasVisitadas = new Set([r.inicio]);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🐸 Jogo 9: Sapinho Saltador (${idx + 1} de ${rodadas.length})`,
        `O sapinho está na pedra <strong>${r.inicio}</strong> e dá pulos de <strong>${r.tamanhoPulo} em ${r.tamanhoPulo}</strong> até o 0! (${r.inicio} ÷ ${r.tamanhoPulo})`
      );

      // Usa trilha em voltinha (curva) quando há muitas pedras (12 ou 16)
      const usarCurva = r.inicio >= 12;

      function criarPedraHTML(n) {
        const temMatinho = [1, 4, 7, 10, 11, 14].includes(n);
        return `
          <div class="f20-rio-pedra ${n === r.inicio ? 'visitada origem' : ''} ${usarCurva ? 'na-curva' : ''}" data-pedra="${n}">
            ${temMatinho ? `
              <svg class="f20-pedra-mato" viewBox="0 0 28 24" width="22" height="19" aria-hidden="true">
                <path d="M 14 22 Q 8 10 4 6 Q 11 11 14 18 Q 15 7 18 3 Q 18 11 17 18 Q 22 10 25 8 Q 21 15 17 22 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.6" stroke-linejoin="round"/>
              </svg>
            ` : ''}

            ${n === 0 ? `
              <div class="f20-pedra-bandeira" id="f20-bandeira-chegada" aria-hidden="true">
                <svg viewBox="0 0 42 46" width="34" height="38">
                  <rect x="6" y="4" width="3.5" height="38" rx="1.5" fill="#475569"/>
                  <circle cx="7.8" cy="4" r="2.6" fill="#facc15" stroke="#854d0e" stroke-width="1.2"/>
                  <g class="f20-bandeira-pano">
                    <rect x="9.5" y="6" width="26" height="17" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                    <rect x="9.5" y="6" width="6.5" height="5.6" fill="#1e293b"/>
                    <rect x="22.5" y="6" width="6.5" height="5.6" fill="#1e293b"/>
                    <rect x="16" y="11.6" width="6.5" height="5.6" fill="#1e293b"/>
                    <rect x="29" y="11.6" width="6.5" height="5.6" fill="#1e293b"/>
                    <rect x="9.5" y="17.2" width="6.5" height="5.6" fill="#1e293b"/>
                    <rect x="22.5" y="17.2" width="6.5" height="5.6" fill="#1e293b"/>
                  </g>
                </svg>
              </div>
            ` : ''}

            <svg class="f20-pedra-svg" viewBox="0 0 84 54" aria-hidden="true">
              <ellipse cx="42" cy="43" rx="38" ry="8" fill="none" stroke="#bae6fd" stroke-width="2.5"/>
              <path d="M 10 47 Q 42 53 74 47" fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round"/>
              <path class="f20-pedra-corpo" d="M 12 37 Q 10 21 26 15 Q 43 9 61 16 Q 74 22 72 37 Q 69 44 42 44 Q 15 44 12 37 Z" fill="#94a3b8" stroke="#475569" stroke-width="2.6"/>
              <path class="f20-pedra-brilho" d="M 22 20 Q 38 14 54 19" fill="none" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
            </svg>

            <span class="f20-pedra-numero">${n}</span>
          </div>
        `;
      }

      let trilhaConteudoHTML = '';

      if (!usarCurva) {
        // Trilha reta simples (0 a 6)
        const casas = [];
        for (let n = 0; n <= r.inicio; n++) {
          casas.push(criarPedraHTML(n));
        }
        trilhaConteudoHTML = `<div class="f20-trilha-reta">${casas.join('')}</div>`;
      } else {
        // Trilha em voltinha (curva estilo serpentina)
        // Linha superior: 0 até 10 (ou 0 até 7 no caso de 12)
        const pontoCurva = r.inicio === 12 ? 8 : 11;
        const linhaTopo = [];
        for (let n = 0; n < pontoCurva; n++) {
          linhaTopo.push(criarPedraHTML(n));
        }

        // Pedra da curva à direita (8 ou 11)
        const pedraCurva = criarPedraHTML(pontoCurva);

        // Linha inferior voltando para a esquerda (ex: 16, 15, 14, 13, 12)
        const linhaBase = [];
        for (let n = r.inicio; n > pontoCurva; n--) {
          linhaBase.push(criarPedraHTML(n));
        }

        trilhaConteudoHTML = `
          <div class="f20-trilha-serpentina">
            <div class="f20-serpentina-topo">
              ${linhaTopo.join('')}
            </div>
            <div class="f20-serpentina-curva-dir">
              ${pedraCurva}
            </div>
            <div class="f20-serpentina-base">
              ${linhaBase.join('')}
            </div>
          </div>
        `;
      }

      const coresBotoes = ['azul', 'verde', 'laranja'];

      palco.innerHTML = `
        <div class="f20-sapo-painel">
          <span>📍 Pedra atual: <strong id="f20-sapo-pedra-atual">${posicao}</strong></span>
          <span>🦘 Tamanho do pulo: <strong>-${r.tamanhoPulo}</strong></span>
          <span>🔢 Pulos dados: <strong id="f20-sapo-pulos-dados">${pulosDados}</strong></span>
        </div>

        <div class="f20-rio-palco ${usarCurva ? 'modo-curva' : ''}">
          <div class="f20-trilha-rio ${usarCurva ? 'modo-curva' : ''}" id="f20-trilha-rio">
            ${trilhaConteudoHTML}

            <!-- Sapinho SVG que salta em arco sobre as pedras (X e Y) -->
            <div class="f20-sapo-personagem" id="f20-sapo-personagem" aria-hidden="true">
              <svg viewBox="0 0 80 76" width="52" height="50">
                <ellipse cx="22" cy="58" rx="11" ry="6" fill="#4ade80" stroke="#166534" stroke-width="2.5"/>
                <ellipse cx="58" cy="58" rx="11" ry="6" fill="#4ade80" stroke="#166534" stroke-width="2.5"/>
                <ellipse cx="40" cy="48" rx="21" ry="17" fill="#4ade80" stroke="#166534" stroke-width="2.6"/>
                <ellipse cx="40" cy="51" rx="13" ry="10" fill="#fef08a"/>
                <ellipse cx="40" cy="29" rx="23" ry="15" fill="#4ade80" stroke="#166534" stroke-width="2.6"/>
                <circle cx="28" cy="16" r="8.5" fill="#4ade80" stroke="#166534" stroke-width="2.5"/>
                <circle cx="28" cy="16" r="5.5" fill="#ffffff"/>
                <circle cx="29" cy="15" r="3" fill="#0f172a"/>
                <circle cx="28" cy="14" r="1.1" fill="#ffffff"/>
                <circle cx="52" cy="16" r="8.5" fill="#4ade80" stroke="#166534" stroke-width="2.5"/>
                <circle cx="52" cy="16" r="5.5" fill="#ffffff"/>
                <circle cx="51" cy="15" r="3" fill="#0f172a"/>
                <circle cx="50" cy="14" r="1.1" fill="#ffffff"/>
                <ellipse cx="23" cy="31" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.85"/>
                <ellipse cx="57" cy="31" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.85"/>
                <path d="M 30 32 Q 40 40 50 32" fill="none" stroke="#166534" stroke-width="2.5" stroke-linecap="round"/>
                <ellipse cx="30" cy="61" rx="5.5" ry="4" fill="#86efac" stroke="#166534" stroke-width="2.2"/>
                <ellipse cx="50" cy="61" rx="5.5" ry="4" fill="#86efac" stroke="#166534" stroke-width="2.2"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="f20-sapo-opcoes-wrap">
          ${r.opcoes
            .map(
              (op, i) => `
            <button type="button" class="f20-btn-pulo-opcao ${coresBotoes[i % coresBotoes.length]}" data-pulos="${op}">
              🦘 ${op} ${op === 1 ? 'Pulo' : 'Pulos'}
            </button>
          `
            )
            .join('')}
        </div>
      `;

      const trilhaEl = palco.querySelector('#f20-trilha-rio');
      const sapoEl = palco.querySelector('#f20-sapo-personagem');
      const pedraAtualEl = palco.querySelector('#f20-sapo-pedra-atual');
      const pulosDadosEl = palco.querySelector('#f20-sapo-pulos-dados');

      // Posiciona o sapinho em X e Y exatamente em cima da pedra desejada
      function posicionarSapoNaPedra(numPedra, animarSalto = false) {
        if (!trilhaEl || !sapoEl) return;
        const pedraTarget = trilhaEl.querySelector(`.f20-rio-pedra[data-pedra="${numPedra}"]`);
        if (!pedraTarget) return;

        const trilhaRect = trilhaEl.getBoundingClientRect();
        const pedraRect = pedraTarget.getBoundingClientRect();
        const centroX = pedraRect.left - trilhaRect.left + pedraRect.width / 2;
        const topoY = pedraRect.top - trilhaRect.top - pedraRect.height * 0.55;

        sapoEl.style.left = `${centroX}px`;
        sapoEl.style.top = `${topoY}px`;

        if (animarSalto) {
          sapoEl.classList.remove('pulando');
          void sapoEl.offsetWidth;
          sapoEl.classList.add('pulando');
        }
      }

      requestAnimationFrame(() => posicionarSapoNaPedra(posicao, false));
      const aoRedimensionar = () => posicionarSapoNaPedra(posicao, false);
      window.addEventListener('resize', aoRedimensionar);

      function executarSequenciaDePulos(qtdPulos) {
        let passo = 0;

        function proximoSalto() {
          if (passo >= qtdPulos) {
            const bandeiraEl = palco.querySelector('#f20-bandeira-chegada');
            if (bandeiraEl) {
              bandeiraEl.classList.add('vibrando');
            }

            tocarSomAcerto();
            const msg = `Chegou no zero! De ${r.inicio} pulando de ${r.tamanhoPulo} em ${r.tamanhoPulo}, foram ${r.pulosEsperados} pulos! ${r.inicio} dividido por ${r.tamanhoPulo} é igual a ${r.pulosEsperados}!`;
            atualizarStatus(status, `🎉 ${msg}`, 'sucesso');

            falar(msg, () => {
              window.removeEventListener('resize', aoRedimensionar);
              idx++;
              if (idx < rodadas.length) {
                desenhar();
              } else {
                etapaAtual = 12;
                renderizarEtapa();
              }
            });
            return;
          }

          passo++;
          posicao = Math.max(0, posicao - r.tamanhoPulo);
          pulosDados = passo;

          if (pedraAtualEl) pedraAtualEl.textContent = String(posicao);
          if (pulosDadosEl) pulosDadosEl.textContent = String(pulosDados);

          posicionarSapoNaPedra(posicao, true);

          setTimeout(() => {
            const pedraEl = trilhaEl.querySelector(`.f20-rio-pedra[data-pedra="${posicao}"]`);
            if (pedraEl && !pedrasVisitadas.has(posicao)) {
              pedrasVisitadas.add(posicao);
              pedraEl.classList.add('visitada', 'acabou-de-pousar');
              setTimeout(() => pedraEl.classList.remove('acabou-de-pousar'), 450);
            }
          }, 260);

          setTimeout(proximoSalto, 560);
        }

        proximoSalto();
      }

      palco.querySelectorAll('.f20-btn-pulo-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const escolhido = Number(btn.dataset.pulos);

          if (escolhido === r.pulosEsperados) {
            travado = true;
            btn.classList.add('correta');
            palco.querySelectorAll('.f20-btn-pulo-opcao').forEach((b) => {
              if (b !== btn) b.disabled = true;
            });

            atualizarStatus(status, `🦘 Muito bem! Veja o sapinho dando ${r.pulosEsperados} pulos até o 0!`);
            executarSequenciaDePulos(r.pulosEsperados);
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            const destinoTeste = Math.max(0, r.inicio - escolhido * r.tamanhoPulo);
            atualizarStatus(
              status,
              `Com ${escolhido} ${escolhido === 1 ? 'pulo' : 'pulos'} de -${r.tamanhoPulo}, ele pararia na pedra ${destinoTeste}, e não no 0! Tente outro botão!`,
              'erro'
            );
            falar(`Com ${escolhido} ${escolhido === 1 ? 'pulo' : 'pulos'}, ele pararia na pedra ${destinoTeste}. Tente novamente!`);
          }
        });
      });

      atualizarStatus(status, `Toque no botão da quantidade de pulo(s) para o sapinho chegar na pedra 0!`);
      falar(
        `O sapinho está na pedra ${r.inicio} e pula de ${r.tamanhoPulo} em ${r.tamanhoPulo} para trás até o zero. Quantos pulos ele vai dar?`
      );
    }

    desenhar();
  }

/* ========================================================================
     ETAPA 12 (JOGO 10): GRANDE FESTA FINAL DA FLORESTA (CHEFE FINAL LÚDICO)
     ======================================================================== */
  function renderizarEtapa12Jogo10FestaFinal() {
    const missoes = [
      {
        tipo: 'arvores-baloes',
        titulo: '🎈 Missão 1: Balões da Entrada',
        texto: 'Temos 12 balões coloridos para amarrar igualmente em 3 árvores.',
        operacao: '12 ÷ 3 = ?',
        fala: 'Missão 1: temos 12 balões coloridos para amarrar igualmente em 3 árvores. 12 dividido por 3. Quantos balões em cada árvore?',
        correto: 4,
        opcoes: [3, 4, 6]
      },
      {
        tipo: 'bolos-mesa',
        titulo: '🍰 Missão 2: Metade dos Bolos',
        texto: 'A Dona Ursa assou 16 bolinhos e vai colocar a METADE na mesa principal.',
        operacao: 'Metade de 16 (16 ÷ 2 = ?)',
        fala: 'Missão 2: a Dona Ursa assou 16 bolinhos e vai colocar a metade na mesa principal. Qual é a metade de 16?',
        correto: 8,
        opcoes: [6, 8, 10]
      },
      {
        tipo: 'morangos-bolo',
        titulo: '🍓 Missão 3: Terça Parte dos Morangos',
        texto: 'Temos 15 morangos docinhos. A TERÇA PARTE vai para o bolo da festa.',
        operacao: 'Terça parte de 15 (15 ÷ 3 = ?)',
        fala: 'Missão 3: temos 15 morangos docinhos. A terça parte vai para o bolo da festa. Qual é a terça parte de 15?',
        correto: 5,
        opcoes: [3, 5, 6]
      },
      {
        tipo: 'mesas-convidados',
        titulo: '🪑 Missão 4: Mesas dos Convidados',
        texto: 'Chegaram 20 convidados e cabem 4 bichinhos em cada mesa.',
        operacao: '20 ÷ 4 = ?',
        fala: 'Missão 4: chegaram 20 convidados e cabem 4 bichinhos em cada mesa. 20 dividido por 4. De quantas mesas precisamos?',
        correto: 5,
        opcoes: [4, 5, 6]
      },
      {
        tipo: 'lembrancinhas-grupos',
        titulo: '🎁 Missão 5: Lembrancinhas da Festa',
        texto: 'Sabemos que 4 × 6 = 24. Vamos repartir 24 lembrancinhas igualmente entre 4 grupos!',
        operacao: '24 ÷ 4 = ?',
        fala: 'Missão final: sabemos que 4 vezes 6 é 24. Vamos repartir 24 lembrancinhas igualmente entre 4 grupos! Quanto é 24 dividido por 4?',
        correto: 6,
        opcoes: [4, 6, 8]
      }
    ];

    let idx = 0;

    const preparativos = {
      1: {
        img: 'img/Preparativo_1.jpeg',
        titulo: '🎪 Preparativos da Festa (1 de 3)',
        texto: 'Olha que lindo! Os 12 balões já estão nas árvores e os 8 bolinhos estão na mesa principal!',
        fala: 'Olha que lindo como a festa está ficando! Os 12 balões já estão nas árvores e a metade dos bolinhos já está na mesa principal!',
        textoBotao: 'Ir para a Missão 3 ➜'
      },
      2: {
        img: 'img/Preparativo_2.jpeg',
        titulo: '🎪 Preparativos da Festa (2 de 3)',
        texto: 'O bolo de morango chegou no centro da mesa! Agora só falta arrumar os convidados!',
        fala: 'Que demais! O bolo de morango chegou no centro da mesa! Vamos continuar os preparativos!',
        textoBotao: 'Ir para a Missão 4 ➜'
      },
      3: {
        img: 'img/Preparativo_3.jpeg',
        titulo: '🎪 Preparativos da Festa (3 de 3)',
        texto: 'As 5 mesinhas coloridas já estão prontas! Só falta a última missão: as lembrancinhas!',
        fala: 'Uau! As 5 mesinhas coloridas já estão prontas! Só falta a missão final das lembrancinhas!',
        textoBotao: 'Ir para a Missão 5 ➜'
      },
      4: {
        img: 'img/Grande_Festa.jpeg',
        titulo: '🎉 A GRANDE FESTA DA FLORESTA!',
        texto: 'Parabéns! Todos os convidados chegaram e a festa ficou maravilhosa graças a você!',
        fala: 'Parabéns! Você completou todas as missões! Todos os bichinhos chegaram e a Grande Festa da Floresta ficou maravilhosa!',
        textoBotao: 'Ir para a Revisão ➜'
      }
    };

    function mostrarTelaPreparativo(numPrep, aoContinuar) {
      const p = preparativos[numPrep];
      const ehFinal = numPrep === 4;

      const { palco, status } = criarLayoutBase(
        p.titulo,
        ehFinal ? '🏆 Missões concluídas! Hora de comemorar!' : '✨ Veja como está ficando a nossa festa!'
      );

      palco.innerHTML = `
        <div class="f20-prep-card ${ehFinal ? 'final' : ''}">
          <div class="f20-prep-img-wrap">
            <img src="${p.img}" alt="${p.titulo}" class="f20-prep-img" />
          </div>
          <p class="f20-prep-texto">${p.texto}</p>
          <button type="button" class="f20-btn-continuar-prep" id="f20-btn-continuar-prep">
            ${p.textoBotao}
          </button>
        </div>
      `;

      atualizarStatus(
        status,
        ehFinal ? '🎉 Tudo pronto para a festa!' : 'Toque no botão para continuar a próxima missão!',
        'sucesso'
      );
      falar(p.fala);

      const btn = palco.querySelector('#f20-btn-continuar-prep');
      if (btn) {
        btn.addEventListener('click', () => {
          aoContinuar();
        });
      }
    }

    // Gera o SVG ilustrado de cada missão (antes e depois de acertar)
    function gerarCenarioFestaHTML(tipo) {
      if (tipo === 'arvores-baloes') {
        const cores = ['#ef4444', '#3b82f6', '#facc15', '#a855f7', '#fb923c', '#22c55e'];
        const baloes = [
          { c: cores[0], x0: 112, y0: 132, x1: 42, y1: 68 },
          { c: cores[1], x0: 128, y0: 124, x1: 58, y1: 54 },
          { c: cores[2], x0: 144, y0: 132, x1: 78, y1: 56 },
          { c: cores[3], x0: 115, y0: 148, x1: 94, y1: 72 },
          { c: cores[4], x0: 128, y0: 145, x1: 148, y1: 64 },
          { c: cores[5], x0: 142, y0: 148, x1: 166, y1: 48 },
          { c: cores[0], x0: 214, y0: 132, x1: 186, y1: 50 },
          { c: cores[1], x0: 230, y0: 124, x1: 204, y1: 66 },
          { c: cores[2], x0: 246, y0: 132, x1: 256, y1: 68 },
          { c: cores[3], x0: 216, y0: 148, x1: 274, y1: 54 },
          { c: cores[4], x0: 230, y0: 145, x1: 292, y1: 56 },
          { c: cores[5], x0: 244, y0: 148, x1: 308, y1: 72 }
        ];

        const arvoresX = [68, 175, 282];

        return `
          <svg class="f20-festa-svg" id="f20-festa-cenario-svg" viewBox="0 0 350 220" aria-hidden="true">
            <ellipse cx="175" cy="192" rx="164" ry="22" fill="#86efac" stroke="#22c55e" stroke-width="2"/>
            <ellipse cx="175" cy="189" rx="146" ry="15" fill="#bbf7d0" opacity="0.6"/>
            <circle cx="44" cy="196" r="3" fill="#ffffff"/>
            <circle cx="44" cy="196" r="1.2" fill="#facc15"/>
            <circle cx="306" cy="195" r="3" fill="#ffffff"/>
            <circle cx="306" cy="195" r="1.2" fill="#facc15"/>
            <circle cx="175" cy="204" r="3" fill="#ffffff"/>
            <circle cx="175" cy="204" r="1.2" fill="#facc15"/>

            ${arvoresX
              .map(
                (ax) => `
              <g class="f20-arvore-grupo">
                <path d="M ${ax - 9} 188 Q ${ax - 7} 145 ${ax - 14} 118 L ${ax - 6} 115 L ${ax} 126 L ${ax + 7} 114 L ${ax + 15} 118 Q ${ax + 7} 145 ${ax + 9} 188 Z" fill="#92400e" stroke="#451a03" stroke-width="2.2" stroke-linejoin="round"/>
                <ellipse cx="${ax}" cy="154" rx="3.2" ry="5.5" fill="#451a03"/>
                <path d="M ${ax - 44} 102 C ${ax - 54} 84, ${ax - 42} 58, ${ax - 24} 54 C ${ax - 20} 34, ${ax + 20} 34, ${ax + 24} 54 C ${ax + 44} 58, ${ax + 54} 84, ${ax + 42} 104 C ${ax + 34} 122, ${ax - 34} 122, ${ax - 44} 102 Z" fill="#4ade80" stroke="#166534" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M ${ax - 28} 66 Q ${ax - 18} 58 ${ax - 10} 66 M ${ax + 10} 64 Q ${ax + 20} 56 ${ax + 28} 65 M ${ax - 12} 96 Q ${ax} 88 ${ax + 12} 96" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
              </g>
            `
              )
              .join('')}

            <g class="f20-cachos-chao">
              <line x1="128" y1="158" x2="128" y2="188" stroke="#7c3aed" stroke-width="2"/>
              <path d="M 122 184 Q 128 188 134 184" fill="none" stroke="#7c3aed" stroke-width="2"/>
              <line x1="230" y1="158" x2="230" y2="188" stroke="#7c3aed" stroke-width="2"/>
              <path d="M 224 184 Q 230 188 236 184" fill="none" stroke="#7c3aed" stroke-width="2"/>
            </g>

            ${baloes
              .map(
                (b, idxB) => `
              <g class="f20-balao-item" style="--x0:${b.x0}px; --y0:${b.y0}px; --x1:${b.x1}px; --y1:${b.y1}px; transition-delay:${(idxB % 4) * 90}ms;">
                <line x1="0" y1="12" x2="0" y2="25" stroke="#475569" stroke-width="1.5"/>
                <ellipse cx="0" cy="0" rx="9.5" ry="12" fill="${b.c}" stroke="#1e293b" stroke-width="1.6"/>
                <ellipse cx="-3" cy="-4" rx="2.4" ry="4" fill="#ffffff" opacity="0.55"/>
                <polygon points="-2,12 2,12 0,15" fill="${b.c}"/>
              </g>
            `
              )
              .join('')}
          </svg>
        `;
      }

      if (tipo === 'bolos-mesa') {
        const bolinhos = Array.from({ length: 16 }, (_, i) => {
          const vaiParaMesa = i < 8;
          const col0 = i % 8;
          const row0 = Math.floor(i / 8);
          const x0 = 56 + col0 * 33;
          const y0 = 62 + row0 * 32;
          const x1 = vaiParaMesa ? 64 + i * 31 : 78 + (i - 8) * 27;
          const y1 = vaiParaMesa ? 148 : 54;
          return { x0, y0, x1, y1, vaiParaMesa };
        });

        return `
          <svg class="f20-festa-svg" id="f20-festa-cenario-svg" viewBox="0 0 350 220" aria-hidden="true">
            <rect x="34" y="42" width="282" height="66" rx="14" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
            <text x="175" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">Bandeja da Dona Ursa (16 bolinhos)</text>

            <rect x="38" y="160" width="274" height="16" rx="6" fill="#f87171" stroke="#991b1b" stroke-width="2.2"/>
            <rect x="54" y="176" width="12" height="32" fill="#92400e"/>
            <rect x="284" y="176" width="12" height="32" fill="#92400e"/>
            <text x="175" y="196" text-anchor="middle" font-size="12" font-weight="800" fill="#1e293b">Mesa Principal (Metade)</text>

            ${bolinhos
              .map(
                (b, idxB) => `
              <g class="f20-balao-item" style="--x0:${b.x0}px; --y0:${b.y0}px; --x1:${b.x1}px; --y1:${b.y1}px; transition-delay:${(idxB % 8) * 60}ms;">
                <polygon points="-9,2 9,2 7,12 -7,12" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
                <path d="M -10 2 Q -10 -7 0 -7 Q 10 -7 10 2 Z" fill="#f472b6" stroke="#9d174d" stroke-width="1.5"/>
                <circle cx="0" cy="-8" r="2.8" fill="#ef4444"/>
              </g>
            `
              )
              .join('')}
          </svg>
        `;
      }

      if (tipo === 'mesas-convidados') {
        const mesas = [
          {
            x: 42,
            toalha: '#fde047',
            borda: '#ca8a04',
            estiloToalha: 'lisa',
            cadTE: '#f87171', cadTD: '#fbbf24',
            cadFE: '#f87171', cadFD: '#fb923c',
            centro: 'flor'
          },
          {
            x: 108,
            toalha: '#fb923c',
            borda: '#c2410c',
            estiloToalha: 'lisa',
            cadTE: '#60a5fa', cadTD: '#fb923c',
            cadFE: '#38bdf8', cadFD: '#38bdf8',
            centro: 'chapeu-azul'
          },
          {
            x: 175,
            toalha: '#fef08a',
            borda: '#ca8a04',
            estiloToalha: 'bandeirinhas',
            bandCor1: '#f87171', bandCor2: '#4ade80',
            cadTE: '#d97706', cadTD: '#d97706',
            cadFE: '#f43f5e', cadFD: '#f43f5e',
            centro: 'chapeu-rosa'
          },
          {
            x: 242,
            toalha: '#7dd3fc',
            borda: '#0369a1',
            estiloToalha: 'bandeirinhas',
            bandCor1: '#f472b6', bandCor2: '#fde047',
            cadTE: '#fb923c', cadTD: '#94a3b8',
            cadFE: '#facc15', cadFD: '#c084fc',
            centro: 'flor'
          },
          {
            x: 308,
            toalha: '#f87171',
            borda: '#b91c1c',
            estiloToalha: 'bolinhas',
            cadTE: '#fbcfe8', cadTD: '#fbbf24',
            cadFE: '#fbbf24', cadFD: '#facc15',
            centro: 'chapeu-laranja'
          }
        ];

        function desenharCadeira(cx, cy, cor, ehFrente) {
          const w = ehFrente ? 14 : 13;
          const hEncosto = ehFrente ? 13 : 12;
          return `
            <g>
              <line x1="${cx - w / 2 + 2}" y1="${cy + 4}" x2="${cx - w / 2 + 1}" y2="${cy + 14}" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
              <line x1="${cx + w / 2 - 2}" y1="${cy + 4}" x2="${cx + w / 2 - 1}" y2="${cy + 14}" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
              <rect x="${cx - w / 2}" y="${cy}" width="${w}" height="6" rx="2" fill="${cor}" stroke="#78350f" stroke-width="1.3"/>
              <rect x="${cx - w / 2 + 0.5}" y="${cy - hEncosto + 1}" width="${w - 1}" height="${hEncosto}" rx="3.5" fill="${cor}" stroke="#78350f" stroke-width="1.3"/>
              <rect x="${cx - w / 2 + 3}" y="${cy - hEncosto + 4}" width="${w - 6}" height="${hEncosto - 6}" rx="1.5" fill="#ffffff" opacity="0.22"/>
            </g>
          `;
        }

        function desenharCentroMesa(cx, cy, tipoCentro) {
          if (tipoCentro === 'flor') {
            return `
              <g>
                <rect x="${cx - 4}" y="${cy - 8}" width="8" height="7" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="1"/>
                <circle cx="${cx - 3.5}" cy="${cy - 10}" r="2.6" fill="#f472b6"/>
                <circle cx="${cx + 3.5}" cy="${cy - 10}" r="2.6" fill="#fbbf24"/>
                <circle cx="${cx}" cy="${cy - 12}" r="2.6" fill="#fb7185"/>
              </g>
            `;
          }
          const corChap = tipoCentro === 'chapeu-azul' ? '#60a5fa' : tipoCentro === 'chapeu-rosa' ? '#f9a8d4' : '#fdba74';
          return `
            <g>
              <polygon points="${cx - 6},${cy - 2} ${cx + 6},${cy - 2} ${cx},${cy - 14}" fill="${corChap}" stroke="#78350f" stroke-width="1.2" stroke-linejoin="round"/>
              <circle cx="${cx}" cy="${cy - 14.5}" r="1.8" fill="#fef08a"/>
            </g>
          `;
        }

        return `
          <svg class="f20-festa-svg" id="f20-festa-cenario-svg" viewBox="0 0 350 190" aria-hidden="true">
            <ellipse cx="175" cy="144" rx="164" ry="26" fill="#86efac" stroke="#22c55e" stroke-width="2"/>
            <ellipse cx="175" cy="142" rx="146" ry="18" fill="#bbf7d0" opacity="0.55"/>
            <circle cx="52" cy="158" r="2.8" fill="#ffffff"/><circle cx="52" cy="158" r="1.1" fill="#facc15"/>
            <circle cx="140" cy="162" r="2.8" fill="#ffffff"/><circle cx="140" cy="162" r="1.1" fill="#facc15"/>
            <circle cx="298" cy="156" r="2.8" fill="#ffffff"/><circle cx="298" cy="156" r="1.1" fill="#facc15"/>

            <text x="175" y="24" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1e293b">20 Convidados • 4 por mesa</text>

            ${mesas
              .map(
                (m, mIdx) => `
              <g class="f20-mesa-grupo" style="transition-delay:${mIdx * 90}ms;">
                ${desenharCadeira(m.x - 16, 98, m.cadTE, false)}
                ${desenharCadeira(m.x + 16, 98, m.cadTD, false)}

                <rect x="${m.x - 3}" y="114" width="6" height="16" fill="#92400e"/>
                <ellipse cx="${m.x}" cy="130" rx="10" ry="3.5" fill="#78350f"/>

                <path d="M ${m.x - 21} 96 L ${m.x + 21} 96 L ${m.x + 23} 116 Q ${m.x} 122 ${m.x - 23} 116 Z" fill="${m.toalha}" stroke="${m.borda}" stroke-width="1.6" stroke-linejoin="round"/>
                <ellipse cx="${m.x}" cy="96" rx="21" ry="8.5" fill="${m.toalha}" stroke="${m.borda}" stroke-width="1.6"/>
                <ellipse cx="${m.x}" cy="96" rx="18" ry="6.5" fill="#ffffff" opacity="0.25"/>

                ${
                  m.estiloToalha === 'bandeirinhas'
                    ? `
                  <polygon points="${m.x - 18},105 ${m.x - 10},107 ${m.x - 14},114" fill="${m.bandCor1}"/>
                  <polygon points="${m.x - 9},107 ${m.x - 1},108 ${m.x - 5},115" fill="${m.bandCor2}"/>
                  <polygon points="${m.x + 1},108 ${m.x + 9},107 ${m.x + 5},115" fill="${m.bandCor1}"/>
                  <polygon points="${m.x + 10},107 ${m.x + 18},105 ${m.x + 14},114" fill="${m.bandCor2}"/>
                `
                    : m.estiloToalha === 'bolinhas'
                    ? `
                  <circle cx="${m.x - 12}" cy="110" r="1.7" fill="#ffffff" opacity="0.85"/>
                  <circle cx="${m.x - 3}" cy="113" r="1.7" fill="#ffffff" opacity="0.85"/>
                  <circle cx="${m.x + 6}" cy="111" r="1.7" fill="#ffffff" opacity="0.85"/>
                  <circle cx="${m.x + 14}" cy="108" r="1.7" fill="#ffffff" opacity="0.85"/>
                `
                    : ''
                }

                <ellipse cx="${m.x - 9}" cy="98" rx="4.5" ry="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
                <ellipse cx="${m.x + 9}" cy="98" rx="4.5" ry="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
                <rect x="${m.x - 12}" y="89" width="4" height="6" rx="1" fill="#f472b6"/>
                <rect x="${m.x + 8}" y="89" width="4" height="6" rx="1" fill="#38bdf8"/>
                ${desenharCentroMesa(m.x, 96, m.centro)}

                ${desenharCadeira(m.x - 16, 121, m.cadFE, true)}
                ${desenharCadeira(m.x + 16, 121, m.cadFD, true)}

                <text x="${m.x}" y="148" text-anchor="middle" font-size="11" font-weight="900" fill="#1e293b">Mesa ${mIdx + 1}</text>
              </g>
            `
              )
              .join('')}
          </svg>
        `;
      }

      if (tipo === 'morangos-bolo') {
        const morangos = Array.from({ length: 15 }, (_, i) => {
          const vaiNoBolo = i < 5;
          const col = i % 5;
          const row = Math.floor(i / 5);
          const x0 = 36 + col * 32;
          const y0 = 66 + row * 33;
          const posicoesBoloX = [232, 246, 260, 274, 288];
          const posicoesBoloY = [78, 74, 73, 74, 78];
          const x1 = vaiNoBolo ? posicoesBoloX[i] : x0;
          const y1 = vaiNoBolo ? posicoesBoloY[i] : y0;
          return { x0, y0, x1, y1 };
        });

        return `
          <svg class="f20-festa-svg" id="f20-festa-cenario-svg" viewBox="0 0 350 220" aria-hidden="true">
            <rect x="18" y="44" width="164" height="128" rx="16" fill="#ffe4e6" stroke="#f43f5e" stroke-width="2.2"/>
            <text x="100" y="34" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9f1239">15 Morangos</text>

            <g class="f20-bolo-festa-grupo">
              <ellipse cx="260" cy="176" rx="64" ry="11" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
              <path d="M 206 132 L 314 132 L 314 170 Q 260 182 206 170 Z" fill="#fde68a" stroke="#b45309" stroke-width="2.2"/>
              <path d="M 206 132 L 314 132 L 314 146 Q 305 154 296 145 Q 287 155 278 145 Q 269 156 260 145 Q 251 156 242 145 Q 233 155 224 145 Q 215 154 206 146 Z" fill="#fffbeb" stroke="#d97706" stroke-width="1.6"/>
              ${[214, 227, 240, 253, 267, 280, 293, 306]
                .map((cx) => `<circle cx="${cx}" cy="171" r="6" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>`)
                .join('')}

              <path d="M 220 86 L 300 86 L 300 128 Q 260 138 220 128 Z" fill="#f9a8d4" stroke="#be185d" stroke-width="2.2"/>
              <ellipse cx="260" cy="86" rx="40" ry="12" fill="#fbcfe8" stroke="#be185d" stroke-width="2"/>
              <path d="M 220 86 L 300 86 L 300 100 Q 292 110 284 100 Q 276 112 268 100 Q 260 113 252 100 Q 244 112 236 100 Q 228 110 220 100 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.6"/>
              ${[224, 236, 248, 260, 272, 284, 296]
                .map((cx) => `<circle cx="${cx}" cy="129" r="5.5" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>`)
                .join('')}
            </g>

            <text x="260" y="204" text-anchor="middle" font-size="12.5" font-weight="900" fill="#831843">Bolo (Terça Parte)</text>

            ${morangos
              .map(
                (m, idxM) => `
              <g class="f20-balao-item" style="--x0:${m.x0}px; --y0:${m.y0}px; --x1:${m.x1}px; --y1:${m.y1}px; transition-delay:${(idxM % 5) * 85}ms;">
                <path d="M -8 -4 Q 0 -9 8 -4 Q 7 9 0 13 Q -7 9 -8 -4 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5"/>
                <circle cx="-3" cy="1" r="0.8" fill="#fef08a"/>
                <circle cx="3" cy="1" r="0.8" fill="#fef08a"/>
                <circle cx="0" cy="5" r="0.8" fill="#fef08a"/>
                <circle cx="-2.5" cy="8" r="0.8" fill="#fef08a"/>
                <circle cx="2.5" cy="8" r="0.8" fill="#fef08a"/>
                <path d="M -7 -5 Q -3 -10 0 -6 Q 3 -10 7 -5 Q 3 -3 0 -5 Q -3 -3 -7 -5 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
                <path d="M 0 -6 L 0 -10" stroke="#14532d" stroke-width="1.4" stroke-linecap="round"/>
              </g>
            `
              )
              .join('')}
          </svg>
        `;
      }

      const coresPres = ['#3b82f6', '#ec4899', '#f59e0b', '#10b981'];
      const presentes = Array.from({ length: 24 }, (_, i) => {
        const grupo = Math.floor(i / 6);
        const itemNoGrupo = i % 6;
        const x0 = 42 + (i % 8) * 38;
        const y0 = 44 + Math.floor(i / 8) * 24;
        const baseGrupoX = 48 + grupo * 84;
        const x1 = baseGrupoX + (itemNoGrupo % 2) * 24 - 12;
        const y1 = 136 + Math.floor(itemNoGrupo / 2) * 20;
        return { x0, y0, x1, y1, cor: coresPres[grupo] };
      });

      return `
        <svg class="f20-festa-svg" id="f20-festa-cenario-svg" viewBox="0 0 350 220" aria-hidden="true">
          ${[0, 1, 2, 3]
            .map(
              (g) => `
            <rect x="${14 + g * 84}" y="120" width="70" height="82" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${49 + g * 84}" y="214" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">Grupo ${g + 1}</text>
          `
            )
            .join('')}

          ${presentes
            .map(
              (p, idxP) => `
            <g class="f20-balao-item" style="--x0:${p.x0}px; --y0:${p.y0}px; --x1:${p.x1}px; --y1:${p.y1}px; transition-delay:${(idxP % 6) * 55}ms;">
              <rect x="-8" y="-7" width="16" height="14" rx="2.5" fill="${p.cor}" stroke="#1e293b" stroke-width="1.4"/>
              <line x1="0" y1="-7" x2="0" y2="7" stroke="#fef08a" stroke-width="2.5"/>
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#fef08a" stroke-width="2.5"/>
            </g>
          `
            )
            .join('')}
        </svg>
      `;
    }

    function desenhar() {
      const m = missoes[idx];
      const opcoesEmb = embaralhar(m.opcoes);
      let travado = false;

      const { palco, status } = criarLayoutBase(
        `🎪 Jogo 10: Grande Festa Final (${idx + 1} de ${missoes.length})`,
        '🦉 Complete as 5 missões da festa para conquistar a medalha da Floresta da Divisão!'
      );

      palco.innerHTML = `
        <div class="f20-festa-decoracoes">
          ${missoes
            .map(
              (_, i) =>
                `<span class="f20-festa-deco ${i < idx ? 'ok' : ''} ${i === idx ? 'atual' : ''}">${i < idx ? '✅' : '🎈'} Missão ${i + 1}</span>`
            )
            .join('')}
        </div>

        <div class="f20-festa-layout-split">
          <div class="f20-festa-cenario-box" id="f20-festa-cenario-box">
            ${gerarCenarioFestaHTML(m.tipo)}
          </div>

          <div class="f20-festa-missao-card">
            <div class="f20-conceito-titulo">${m.titulo}</div>
            <p class="f20-festa-missao-texto">${m.texto}</p>
            <div class="f20-festa-operacao">${m.operacao}</div>
            <div class="f20-opcoes-grid">
              ${opcoesEmb
                .map((op) => `<button type="button" class="f20-btn-opcao" data-val="${op}">${op}</button>`)
                .join('')}
            </div>
          </div>
        </div>
      `;

      atualizarStatus(status, 'Escolha a resposta certa para concluir esta missão da festa!');
      falar(m.fala);

      palco.querySelectorAll('.f20-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const val = Number(btn.dataset.val);
          if (val === m.correto) {
            travado = true;
            btn.classList.add('correta');
            palco.querySelectorAll('.f20-btn-opcao').forEach((b) => {
              if (b !== btn) b.disabled = true;
            });

            const cenarioBox = palco.querySelector('#f20-festa-cenario-box');
            if (cenarioBox) {
              cenarioBox.classList.add('distribuido');
            }

            tocarSomAcerto();
            const msg = `Incrível! Resposta ${m.correto} correta!`;
            atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
            falar(msg, () => {
              const missaoConcluida = idx + 1;

              if (missaoConcluida === 2) {
                mostrarTelaPreparativo(1, () => {
                  idx++;
                  desenhar();
                });
              } else if (missaoConcluida === 3) {
                mostrarTelaPreparativo(2, () => {
                  idx++;
                  desenhar();
                });
              } else if (missaoConcluida === 4) {
                mostrarTelaPreparativo(3, () => {
                  idx++;
                  desenhar();
                });
              } else if (missaoConcluida === 5) {
                mostrarTelaPreparativo(4, () => {
                  etapaAtual = 13;
                  renderizarEtapa();
                });
              } else {
                idx++;
                desenhar();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            atualizarStatus(status, 'Quase lá! Pense na divisão em partes iguais e tente outro número!', 'erro');
            falar('Quase lá! Pense na divisão em partes iguais e tente outro número!');
          }
        });
      });
    }

    desenhar();
  }

  /* ========================================================================
     ETAPA 13: REVISÃO DA PARTE 2 — CARTAZES + MODAL ANIMADO EM DESTAQUE
     (Mesmo padrão visual e interativo da Revisão da Parte 1)
     ======================================================================== */
  function renderizarEtapa13Revisao2() {
    const cartazes = [
      {
        id: 'terca-parte',
        numero: '1️⃣',
        titulo: 'Terça Parte (÷ 3)',
        conta: '15 ÷ 3 = 5',
        descricao: 'Para achar a terça parte de um número, dividimos em 3 partes iguais.',
        fala: 'Terça parte: 15 dividido por 3 é igual a 5. Repartimos 15 morangos em 3 cestas iguais, e cada cesta recebe 5 morangos!'
      },
      {
        id: 'quarta-parte',
        numero: '2️⃣',
        titulo: 'Quarta Parte (÷ 4)',
        conta: '16 ÷ 4 = 4',
        descricao: 'Para achar a quarta parte, dividimos em 4 partes iguais (metade da metade).',
        fala: 'Quarta parte: 16 dividido por 4 é igual a 4. Repartimos 16 bolinhas em 4 caixas iguais, e cada caixa fica com 4 bolinhas!'
      },
      {
        id: 'mult-div',
        numero: '3️⃣',
        titulo: 'Multiplicação e Divisão',
        conta: '4 × 6 = 24 ⇄ 24 ÷ 4 = 6',
        descricao: 'São operações amigas: uma junta grupos iguais e a outra reparte de volta!',
        fala: 'Multiplicação e divisão são operações amigas: 4 vezes 6 é igual a 24, e 24 dividido por 4 volta a ser 6!'
      }
    ];

    let timerAnimacao = null;

    const { palco, status } = criarLayoutBase(
      '📚 Revisão da Parte 2 – Você dominou a Divisão!',
      '🦉 Toque em cada cartaz para abrir a demonstração animada antes de receber sua medalha!'
    );

    palco.innerHTML = `
      <div class="f20-revisao-cards-grid">
        ${cartazes
          .map(
            (c, i) => `
          <button type="button" class="f20-revisao-card ${revisadasParte2.has(i) ? 'ativo' : ''}" data-card-id="${c.id}" data-rev="${i}">
            <div class="f20-revisao-card-titulo">${c.numero} ${c.titulo}</div>
            <div class="f20-revisao-card-pill">${c.conta}</div>
            <div class="f20-revisao-card-desc">${c.descricao}</div>
            <div class="f20-revisao-card-acao">▶ Ver demonstração</div>
          </button>
        `
          )
          .join('')}
      </div>

      <div class="f20-acoes-rodada" style="margin-top: 10px;">
        <button type="button" class="f20-btn-conferir" id="f20-btn-ir-conclusao">
          🏆 Receber Medalha da Fase 20!
        </button>
      </div>
    `;

    atualizarStatus(status, 'Toque nos cartazes para assistir à animação ou avance para receber sua medalha!');
    falar('Revisão da Parte 2! Fantástico! Toque em cada cartaz para ver a demonstração animada antes de receber a sua medalha!');

    function limparTimer() {
      if (timerAnimacao) {
        clearInterval(timerAnimacao);
        timerAnimacao = null;
      }
    }

    function fecharModalDemo() {
      limparTimer();
      const overlay = document.getElementById('f20-revisao-modal-overlay');
      if (overlay) overlay.remove();
    }

    function abrirModalDemo(info) {
      fecharModalDemo();

      const overlay = document.createElement('div');
      overlay.id = 'f20-revisao-modal-overlay';
      overlay.className = 'f20-revisao-modal-overlay';
      overlay.innerHTML = `
        <div class="f20-revisao-modal-card" role="dialog" aria-modal="true" aria-label="${info.titulo}">
          <div class="f20-revisao-modal-topo">
            <div class="f20-revisao-modal-badge">${info.numero} ${info.titulo} • <strong>${info.conta}</strong></div>
            <button type="button" class="f20-revisao-modal-fechar" id="f20-modal-fechar" aria-label="Fechar demonstração">✕ Fechar</button>
          </div>

          <div class="f20-revisao-modal-corpo" id="f20-modal-demo-palco"></div>

          <div class="f20-revisao-modal-rodape">
            <button type="button" class="f20-demo-replay-btn" id="f20-modal-replay">↻ Ver de novo</button>
            <button type="button" class="f20-btn-conferir" id="f20-modal-entendi">👍 Entendi!</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      const modalPalco = overlay.querySelector('#f20-modal-demo-palco');
      const btnReplay = overlay.querySelector('#f20-modal-replay');

      overlay.querySelector('#f20-modal-fechar').addEventListener('click', fecharModalDemo);
      overlay.querySelector('#f20-modal-entendi').addEventListener('click', fecharModalDemo);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fecharModalDemo();
      });

      // Demo 1: Terça Parte (15 morangos ÷ 3 cestas = 5)
      function rodarTercaParte() {
        limparTimer();
        let distribuidos = 0;
        const total = 15;
        const cestas = 3;

        function renderFrame() {
          const restantes = total - distribuidos;
          const fila =
            restantes > 0
              ? Array.from({ length: restantes })
                  .map(() => '<span class="f20-demo-item">🍓</span>')
                  .join('')
              : '<span class="f20-demo-concluido">✨ Todos os 15 morangos foram repartidos em 3 partes iguais!</span>';

          const cestasHTML = Array.from({ length: cestas })
            .map((_, cIdx) => {
              let qtd = Math.floor(distribuidos / cestas);
              if (cIdx < distribuidos % cestas) qtd++;

              const itens = Array.from({ length: qtd })
                .map((__, iIdx) => {
                  const recemChegou =
                    distribuidos > 0 &&
                    (distribuidos - 1) % cestas === cIdx &&
                    iIdx === qtd - 1;
                  return `<span class="f20-demo-item ${recemChegou ? 'pop' : ''}">🍓</span>`;
                })
                .join('');

              return `
                <div class="f20-demo-cesta">
                  <div class="f20-demo-cesta-titulo">Parte ${cIdx + 1}</div>
                  <div class="f20-demo-cesta-itens">${itens || '<span class="f20-demo-vazio-slot">...</span>'}</div>
                  <div class="f20-demo-cesta-contagem">${qtd}</div>
                </div>
              `;
            })
            .join('');

          modalPalco.innerHTML = `
            <p class="f20-modal-explicacao">Repartindo <strong>15 morangos</strong> em <strong>3 partes iguais</strong> (1 para cada por vez):</p>
            <div class="f20-demo-monte">${fila}</div>
            <div class="f20-demo-cestas-grid" style="grid-template-columns: repeat(3, 1fr);">${cestasHTML}</div>
          `;
        }

        renderFrame();
        timerAnimacao = setInterval(() => {
          if (distribuidos < total) {
            distribuidos++;
            renderFrame();
          } else {
            limparTimer();
          }
        }, 230);
      }

      // Demo 2: Quarta Parte (16 bolinhas ÷ 4 caixas = 4)
      function rodarQuartaParte() {
        limparTimer();
        let distribuidos = 0;
        const total = 16;
        const caixas = 4;

        function renderFrame() {
          const restantes = total - distribuidos;
          const fila =
            restantes > 0
              ? Array.from({ length: restantes })
                  .map(() => '<span class="f20-demo-bolinha">🔵</span>')
                  .join('')
              : '<span class="f20-demo-concluido">✨ Quarta parte de 16 é 4! (4 em cada caixa)</span>';

          const caixasHTML = Array.from({ length: caixas })
            .map((_, cIdx) => {
              let qtd = Math.floor(distribuidos / caixas);
              if (cIdx < distribuidos % caixas) qtd++;

              const itens = Array.from({ length: qtd })
                .map((__, iIdx) => {
                  const recemChegou =
                    distribuidos > 0 &&
                    (distribuidos - 1) % caixas === cIdx &&
                    iIdx === qtd - 1;
                  return `<span class="f20-demo-bolinha ${recemChegou ? 'pop' : ''}">🔵</span>`;
                })
                .join('');

              return `
                <div class="f20-demo-cesta">
                  <div class="f20-demo-cesta-titulo">Parte ${cIdx + 1}</div>
                  <div class="f20-demo-cesta-itens">${itens || '<span class="f20-demo-vazio-slot">...</span>'}</div>
                  <div class="f20-demo-cesta-contagem">${qtd}</div>
                </div>
              `;
            })
            .join('');

          modalPalco.innerHTML = `
            <p class="f20-modal-explicacao">Dividindo <strong>16 bolinhas</strong> em <strong>4 partes iguais</strong>:</p>
            <div class="f20-demo-monte">${fila}</div>
            <div class="f20-demo-cestas-grid">${caixasHTML}</div>
          `;
        }

        renderFrame();
        timerAnimacao = setInterval(() => {
          if (distribuidos < total) {
            distribuidos++;
            renderFrame();
          } else {
            limparTimer();
          }
        }, 220);
      }

      // Demo 3: Multiplicação e Divisão (4 grupos de 6 = 24 ⇄ 24 ÷ 4 = 6)
      function rodarMultDiv() {
        limparTimer();
        let passo = 0; // 0..4 mostra os grupos; 5 mostra o total 24; 6 mostra a volta 24 ÷ 4 = 6

        function renderFrame() {
          const gruposAtivos = Math.min(passo, 4);
          const totalAtual = gruposAtivos * 6;

          const gruposHTML = Array.from({ length: 4 })
            .map((_, gIdx) => {
              const ativo = gIdx < gruposAtivos;
              const ultimo = gIdx === gruposAtivos - 1 && passo <= 4;
              return `
                <div class="f20-demo-grupo-pill ${ativo ? 'ativo' : ''} ${ultimo ? 'pop' : ''}">
                  <span class="f20-demo-grupo-num">Grupo ${gIdx + 1}</span>
                  <div class="f20-demo-grupo-par" style="font-size:0.85rem;">${ativo ? '⭐⭐⭐<br>⭐⭐⭐' : '• • •'}</div>
                </div>
              `;
            })
            .join('');

          let mensagemTopo = `Juntando <strong>4 grupos de 6 estrelas</strong>: <strong>${totalAtual} estrelas</strong>`;
          if (passo === 5) {
            mensagemTopo = `<span class="f20-demo-concluido">✨ Multiplicação: 4 × 6 = 24 estrelas!</span>`;
          } else if (passo >= 6) {
            mensagemTopo = `<span class="f20-demo-concluido">🔄 Divisão: 24 ÷ 4 = 6 estrelas em cada grupo!</span>`;
          }

          modalPalco.innerHTML = `
            <p class="f20-modal-explicacao">Veja como <strong>multiplicação</strong> e <strong>divisão</strong> são amigas:</p>
            <div class="f20-demo-monte">${mensagemTopo}</div>
            <div class="f20-demo-grupos-grid" style="grid-template-columns: repeat(4, 1fr);">${gruposHTML}</div>
          `;
        }

        renderFrame();
        timerAnimacao = setInterval(() => {
          if (passo < 6) {
            passo++;
            renderFrame();
          } else {
            limparTimer();
          }
        }, 700);
      }

      const iniciar = () => {
        falar(info.fala);
        if (info.id === 'terca-parte') rodarTercaParte();
        else if (info.id === 'quarta-parte') rodarQuartaParte();
        else if (info.id === 'mult-div') rodarMultDiv();
      };

      btnReplay.addEventListener('click', iniciar);
      iniciar();
    }

    palco.querySelectorAll('.f20-revisao-card').forEach((cardEl) => {
      cardEl.addEventListener('click', () => {
        const id = cardEl.dataset.cardId;
        const i = Number(cardEl.dataset.rev);
        const info = cartazes.find((c) => c.id === id);
        if (!info) return;

        revisadasParte2.add(i);
        palco.querySelectorAll('.f20-revisao-card').forEach((c) => c.classList.remove('ativo'));
        cardEl.classList.add('ativo');
        atualizarStatus(status, `👀 Vendo demonstração: ${info.titulo} (${info.conta})`);
        abrirModalDemo(info);
      });
    });

    const btnConclusao = palco.querySelector('#f20-btn-ir-conclusao');
    if (btnConclusao) {
      btnConclusao.addEventListener('click', () => {
        fecharModalDemo();
        pararFala();
        etapaAtual = 14;
        renderizarEtapa();
      });
    }
  }

  /* ========================================================================
     ETAPA 14: CONCLUSÃO DA FASE 20 (CHAMA Jogo.concluirFase() AUTOMATICAMENTE)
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
      </div>
    `;

    tocarSomAcerto();
    atualizarStatus(status, 'Fase 20 concluída com sucesso!', 'sucesso');
    falar(
      'Parabéns, pequeno matemático! Você aprendeu a repartir igualmente, formar grupos, encontrar a metade, a terça parte e a quarta parte! E descobriu que a multiplicação e a divisão podem trabalhar juntas! Agora você está pronto para novas aventuras matemáticas!',
      () => {
        encerrarTudoAoSair();
        if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
          Jogo.concluirFase();
        } else {
          const btnMapa = document.querySelector('#btn-mapa');
          if (btnMapa) btnMapa.click();
        }
      }
    );
  }

  /* ========================================================================
     TELA DE ESCOLHA AO REJOGAR A FASE 20 (INÍCIO OU 2ª PARTE)
     ======================================================================== */
  function renderizarEscolhaInicioOuParte2() {
    const { palco, status } = criarLayoutBase(
      '⭐ A Floresta da Divisão — Onde você quer começar?',
      '🦉 Você já alcançou a 2ª Parte desta fase! Escolha como deseja jogar:'
    );

    palco.innerHTML = `
      <div class="f20-checkpoint-card">
        <div class="f20-checkpoint-badge">🦉🗺️</div>
        <p class="f20-checkpoint-texto">
          Você pode jogar tudo desde o começo ou ir direto para a <strong>2ª Parte (Terça Parte, Quarta Parte e Festa Final)</strong>!
        </p>
        <div class="f20-conclusao-acoes">
          <button type="button" class="f20-btn-secundario" id="f20-btn-ir-inicio">
            🔄 Voltar ao Início (Parte 1)
          </button>
          <button type="button" class="f20-btn-acao-primaria" id="f20-btn-ir-parte2">
            🚀 A partir da 2ª Parte
          </button>
        </div>
      </div>
    `;

    atualizarStatus(status, 'Toque em uma das opções para continuar!');
    falar('Você já desbloqueou a segunda parte desta fase! Quer voltar ao início ou começar a partir da segunda parte?');

    palco.querySelector('#f20-btn-ir-inicio').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      pararFala();
      limparCheckpoint();
      revisadasParte1.clear();
      revisadasParte2.clear();
      etapaAtual = 0;
      renderizarEtapa();
    });

    palco.querySelector('#f20-btn-ir-parte2').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      pararFala();
      etapaAtual = 8;
      renderizarEtapa();
    });
  }

/* ========================================================================
     ROTEADOR E CICLO DE VIDA (PADRÃO OFICIAL)
     ======================================================================== */
  function injetarEstilosResponsivosF20() {
    let styleEl = document.getElementById('f20-mobile-fix');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'f20-mobile-fix';
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      /* ==================================================================
         ESTILOS GLOBAIS DA FASE 20 (TODAS AS TELAS)
         ================================================================== */
      body.f20-fundo-2ano .f20-wrapper,
      body.f20-fundo-2ano .f20-cartao,
      body.f20-fundo-2ano .f20-cartao button {
        position: relative;
        z-index: 25;
        pointer-events: auto !important;
      }

      body.f20-fundo-2ano .f20-topo {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      body.f20-fundo-2ano .f20-titulo-fase {
        font-size: 1.05rem;
        font-weight: 800;
        color: #1e293b;
        text-align: center;
        white-space: nowrap;
        margin: 0 auto;
        line-height: 1.15;
      }

      /* Centralização dos jogos de frações (Metade / Terça / Quarta Parte) */
      body.f20-fundo-2ano .f20-frac-pergunta {
        width: 100%;
        text-align: center;
      }
      body.f20-fundo-2ano .f20-frac-cestos {
        display: flex !important;
        flex-wrap: wrap;
        justify-content: center !important;
        align-items: stretch;
        gap: 14px;
        width: 100%;
        margin: 8px auto;
      }
      body.f20-fundo-2ano .f20-frac-cesto {
        text-align: center;
        align-items: center;
      }
      body.f20-fundo-2ano .f20-frac-monte-box {
        width: 100%;
        text-align: center;
        margin: 8px auto 0;
      }
      body.f20-fundo-2ano .f20-frac-monte-itens {
        display: flex !important;
        flex-wrap: wrap;
        justify-content: center !important;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
      }

      /* ==================================================================
         NOTEBOOK / DESKTOP (>= 1025px)
         ================================================================== */
      @media screen and (min-width: 1025px) {
        /* Estrutura base e topo */
        body.f20-fundo-2ano #area-jogo,
        body.f20-fundo-2ano #conteudo-fase {
          padding-top: 0 !important;
          margin-top: 0 !important;
        }
        body.f20-fundo-2ano .f20-wrapper {
          padding-top: 0 !important;
          padding-bottom: 10px !important;
          margin-top: 0 !important;
          align-items: flex-start !important;
          justify-content: center !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-cartao {
          width: min(92vw, 880px) !important;
          max-width: 880px !important;
          max-height: calc(100dvh - 230px) !important;
          overflow-y: auto !important;
          padding: 12px 24px 14px 24px !important;
          border-radius: 22px !important;
          border-width: 4px !important;
          margin-top: 0 !important;
          transform: translateY(-35px) !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-topo {
          margin-bottom: 6px !important;
          flex-wrap: nowrap !important;
        }
        body.f20-fundo-2ano .f20-titulo-fase {
          font-size: 1.05rem !important;
          white-space: nowrap !important;
        }
        body.f20-fundo-2ano .f20-badge-parte,
        body.f20-fundo-2ano .f20-btn-topo {
          font-size: 0.92rem !important;
          padding: 5px 14px !important;
        }
        body.f20-fundo-2ano .f20-titulo-etapa {
          font-size: 1.28rem !important;
          margin: 4px 0 6px 0 !important;
        }
        body.f20-fundo-2ano .f20-dica-coruja {
          font-size: 1.02rem !important;
          padding: 7px 14px !important;
          margin-bottom: 10px !important;
        }

        /* Jogo 1: Coelhinhos Gulosos */
        body.f20-fundo-2ano .f20-coelhos-fila { gap: 14px !important; }
        body.f20-fundo-2ano .f20-coelho-box { padding: 10px 14px !important; border-radius: 16px !important; }
        body.f20-fundo-2ano .f20-coelho-svg { width: 48px !important; height: 48px !important; }
        body.f20-fundo-2ano .f20-coelho-nome { font-size: 1.1rem !important; margin: 2px 0 !important; }
        body.f20-fundo-2ano .f20-prato-coelho { min-height: 36px !important; padding: 4px 8px !important; margin: 5px 0 !important; }
        body.f20-fundo-2ano .f20-cenoura-svg { width: 22px !important; height: 22px !important; }
        body.f20-fundo-2ano .f20-prato-qtd { font-size: 0.95rem !important; }
        body.f20-fundo-2ano .f20-cesta-area { padding: 8px 16px !important; margin-top: 10px !important; border-radius: 14px !important; }
        body.f20-fundo-2ano .f20-cesta-header { font-size: 1.02rem !important; }
        body.f20-fundo-2ano .f20-cesta-itens { min-height: 26px !important; margin-top: 4px !important; }

        /* Jogo 2: Pizzaria da Raposa */
        body.f20-fundo-2ano .f20-pizzaria-palco-duplo {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: space-around !important;
          gap: 28px !important;
          margin-top: 8px !important;
          padding: 6px 0 !important;
        }
        body.f20-fundo-2ano .f20-pizzaria-coluna-esq {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 12px !important;
          min-width: auto !important;
        }
        body.f20-fundo-2ano .f20-pizza-card-lateral {
          width: 125px !important;
          min-height: 125px !important;
          padding: 10px 8px !important;
          border-radius: 18px !important;
          border-width: 3px !important;
        }
        body.f20-fundo-2ano .f20-pizza-card-lateral svg { width: 66px !important; height: 66px !important; }
        body.f20-fundo-2ano .f20-pizza-card-lateral .f20-pizza-legenda { font-size: 0.9rem !important; line-height: 1.15 !important; margin-top: 6px !important; }
        body.f20-fundo-2ano .f20-pizzaria-coluna-dir { flex: 0 0 auto !important; gap: 8px !important; }
        body.f20-fundo-2ano .f20-raposa-boneco { width: 108px !important; height: 104px !important; }
        body.f20-fundo-2ano .f20-raposa-fatia-slot { bottom: 10px !important; width: 74px !important; }
        body.f20-fundo-2ano .f20-pizza-svg { width: 98px !important; height: 98px !important; }
        body.f20-fundo-2ano .f20-pizza-card { padding: 10px 16px !important; min-width: 150px !important; }
        body.f20-fundo-2ano .f20-pizza-legenda { font-size: 1rem !important; }

        /* Jogos 3 e 4: Trenzinho & Fábrica de Brinquedos */
        body.f20-fundo-2ano .f20-vagao,
        body.f20-fundo-2ano .f20-caixa-emb { padding: 8px 12px !important; min-width: 110px !important; }

        /* Jogo 5: Descobrindo a Metade */
        body.f20-fundo-2ano .f20-frac-cesto { padding: 8px 12px !important; }
        body.f20-fundo-2ano .f20-frac-cesto-itens { min-height: 40px !important; }
        body.f20-fundo-2ano .f20-frac-item-no-cesto,
        body.f20-fundo-2ano .f20-frac-monte-itens { font-size: 1.35rem !important; }

        /* Jogo 8: Casinhas Amigas */
        body.f20-fundo-2ano .f20-casinha-card { padding: 10px 16px !important; }
        body.f20-fundo-2ano .f20-casinha-conta { font-size: 1.5rem !important; }

        /* Jogo 9: Sapinho Saltador */
        body.f20-fundo-2ano .f20-trilha-casa { width: 50px !important; height: 52px !important; font-size: 1rem !important; }

        /* Botões e Textos Gerais */
        body.f20-fundo-2ano .f20-pergunta-texto,
        body.f20-fundo-2ano .f20-frac-pergunta { font-size: 1.12rem !important; margin-bottom: 8px !important; }
        body.f20-fundo-2ano .f20-btn-opcao { min-width: 88px !important; padding: 9px 20px !important; font-size: 1.15rem !important; }
        body.f20-fundo-2ano .f20-acoes-rodada { margin-top: 10px !important; gap: 12px !important; }
        body.f20-fundo-2ano .f20-btn-limpar,
        body.f20-fundo-2ano .f20-btn-conferir,
        body.f20-fundo-2ano .f20-btn-acao-primaria,
        body.f20-fundo-2ano .f20-btn-secundario {
          padding: 9px 20px !important;
          font-size: 1.02rem !important;
          border-radius: 13px !important;
        }
        body.f20-fundo-2ano .f20-status { font-size: 0.94rem !important; margin-top: 8px !important; }
      }

      /* ==================================================================
         CELULAR EM PÉ (PORTRAIT)
         ================================================================== */
      @media screen and (orientation: portrait) and (max-width: 900px) {
        /* Estrutura base e topo */
        body.f20-fundo-2ano #cabecalho-jogo,
        body.f20-fundo-2ano .placa-ano,
        body.f20-fundo-2ano .titulo-ano {
          transform: scale(0.74) !important;
          transform-origin: top center !important;
          margin-top: -12px !important;
          pointer-events: none !important;
        }
        body.f20-fundo-2ano .f20-wrapper {
          padding-top: 12px !important;
          padding-bottom: 6px !important;
          margin-top: 0 !important;
          align-items: flex-start !important;
          height: 100dvh !important;
          min-height: 100dvh !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-cartao {
          width: 96vw !important;
          max-height: calc(100dvh - 20px) !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
          padding: 8px 10px 10px 10px !important;
          border-radius: 16px !important;
          margin-top: 0 !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-topo {
          margin-bottom: 4px !important;
          flex-wrap: wrap !important;
          gap: 4px !important;
        }
        body.f20-fundo-2ano .f20-titulo-fase {
          order: 10 !important;
          width: 100% !important;
          font-size: 0.9rem !important;
          margin: 2px 0 0 0 !important;
        }
        body.f20-fundo-2ano .f20-badge-parte,
        body.f20-fundo-2ano .f20-btn-topo { font-size: 0.78rem !important; padding: 3px 9px !important; }
        body.f20-fundo-2ano .f20-titulo-etapa { font-size: 0.96rem !important; line-height: 1.15 !important; margin: 3px 0 4px 0 !important; }
        body.f20-fundo-2ano .f20-dica-coruja { font-size: 0.82rem !important; line-height: 1.18 !important; padding: 5px 8px !important; margin-bottom: 6px !important; }

        /* Jogo 1: Coelhinhos Gulosos */
        body.f20-fundo-2ano .f20-coelhos-fila { display: flex !important; flex-wrap: nowrap !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-coelhos-fila:has(> :nth-child(4)) { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-coelho-box { flex: 1 1 0 !important; min-width: 0 !important; width: 100% !important; max-width: 100% !important; padding: 6px !important; border-radius: 12px !important; margin: 0 !important; }
        body.f20-fundo-2ano .f20-coelho-svg { width: 32px !important; height: 32px !important; }
        body.f20-fundo-2ano .f20-coelho-nome { font-size: 0.86rem !important; line-height: 1.1 !important; margin: 2px 0 !important; }
        body.f20-fundo-2ano .f20-prato-coelho { min-height: 24px !important; margin: 3px 0 !important; padding: 2px 5px !important; }
        body.f20-fundo-2ano .f20-cenoura-svg { width: 17px !important; height: 17px !important; }
        body.f20-fundo-2ano .f20-prato-qtd { font-size: 0.78rem !important; line-height: 1.1 !important; }
        body.f20-fundo-2ano .f20-cesta-area { padding: 6px 8px !important; margin-top: 6px !important; border-radius: 12px !important; }
        body.f20-fundo-2ano .f20-cesta-header { display: flex !important; justify-content: center !important; align-items: center !important; gap: 5px !important; font-size: 0.82rem !important; white-space: nowrap !important; }
        body.f20-fundo-2ano .f20-cesta-itens { min-height: 20px !important; margin-top: 3px !important; }

        /* Jogo 2: Pizzaria da Raposa */
        body.f20-fundo-2ano .f20-pizzaria-palco-duplo {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 6px !important;
          width: 100% !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-pizzaria-coluna-esq {
          flex: 1 1 46% !important;
          min-width: 0 !important;
          gap: 6px !important;
        }
        body.f20-fundo-2ano .f20-pizza-card-lateral {
          width: 100% !important;
          min-width: 0 !important;
          padding: 6px !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-pizza-card-lateral svg { width: 54px !important; height: 54px !important; }
        body.f20-fundo-2ano .f20-pizzaria-coluna-dir {
          flex: 1 1 54% !important;
          min-width: 0 !important;
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          justify-items: center !important;
          align-items: center !important;
          gap: 4px !important;
          margin-left: -4px !important;
        }
        body.f20-fundo-2ano .f20-raposa-boneco { width: 100% !important; max-width: 72px !important; height: auto !important; }
        body.f20-fundo-2ano .f20-pizza-svg { width: 68px !important; height: 68px !important; }
        body.f20-fundo-2ano .f20-pizza-card { padding: 8px 10px !important; min-width: 104px !important; }

        /* Jogo 4: Fábrica de Brinquedos (2/3 e 3/3) */
        body.f20-fundo-2ano .f20-esteira-brinquedos-fila {
          display: flex !important;
          flex-wrap: wrap !important;
          justify-content: center !important;
          align-items: flex-end !important;
          gap: 2px !important;
          width: 100% !important;
          max-width: 100% !important;
          padding: 0 4px !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-esteira-brinquedos-fila svg,
        body.f20-fundo-2ano .f20-esteira-brinquedos-fila img {
          width: 24px !important;
          height: auto !important;
          max-width: 24px !important;
          max-height: 24px !important;
          flex: 0 0 auto !important;
        }

        /* Jogo 5: Descobrindo a Metade */
        body.f20-fundo-2ano .f20-frac-cestos { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-frac-cesto { padding: 6px !important; }
        body.f20-fundo-2ano .f20-frac-cesto-itens { min-height: 30px !important; }

        /* Jogos 6 e 7: Ateliê de Pintura */
        body.f20-fundo-2ano .f20-atelie-palco { gap: 8px !important; margin: 4px 0 !important; }
        body.f20-fundo-2ano .f20-atelie-ferramentas {
          padding: 6px 8px !important;
          gap: 8px !important;
          width: 100% !important;
          justify-content: center !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-barra-canvas-wrap,
        body.f20-fundo-2ano .f20-barra-blocos-container {
          width: 100% !important;
          max-width: 100% !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-barra-blocos-container { display: flex !important; }
        body.f20-fundo-2ano .f20-barra-bloco { flex: 1 1 0 !important; width: auto !important; min-width: 0 !important; height: 58px !important; }
        body.f20-fundo-2ano .f20-barra-bloco.compacto-16 .f20-barra-bloco-num { font-size: 0.52rem !important; }
        body.f20-fundo-2ano .f20-barra-bloco-num { font-size: 0.62rem !important; }
        body.f20-fundo-2ano .f20-barra-pontilhado { width: 8px !important; margin: 0 -4px !important; flex: 0 0 8px !important; }
        body.f20-fundo-2ano .f20-barra-legenda {
          width: 100% !important;
          max-width: 100% !important;
          white-space: normal !important;
          word-break: break-word !important;
          font-size: 0.72rem !important;
          line-height: 1.25 !important;
          padding: 0 4px !important;
          box-sizing: border-box !important;
        }

        /* Jogo 9: Sapinho Saltador */
        /* Jogo 9: Sapinho Saltador (pedras unidas e todas visíveis em 2/3 e 3/3) */
        body.f20-fundo-2ano .f20-rio-palco {
          margin: 4px 0 4px !important;
          padding: 18px 2px 4px !important;
          overflow: visible !important;
        }
        body.f20-fundo-2ano .f20-trilha-reta {
          gap: 3px !important;
          padding: 2px 0 !important;
          width: 100% !important;
          justify-content: center !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-trilha-serpentina {
          padding: 2px 2px !important;
          width: 100% !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-serpentina-topo {
          width: 100% !important;
          gap: 2px !important;
          justify-content: center !important;
          padding-right: 0 !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-serpentina-curva-dir {
          width: 100% !important;
          margin-top: -2px !important;
          margin-bottom: -2px !important;
          padding-right: 2px !important;
          justify-content: flex-end !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-serpentina-base {
          width: 100% !important;
          gap: 4px !important;
          justify-content: flex-end !important;
          padding-right: 2px !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-rio-pedra {
          width: 30px !important;
          height: 24px !important;
          flex: 0 0 auto !important;
        }
        body.f20-fundo-2ano .f20-rio-pedra.na-curva {
          width: 28px !important;
          height: 22px !important;
          flex: 0 0 auto !important;
        }
        body.f20-fundo-2ano .f20-pedra-numero {
          font-size: 0.64rem !important;
          bottom: 1px !important;
        }
        body.f20-fundo-2ano .f20-rio-pedra.na-curva .f20-pedra-numero {
          font-size: 0.6rem !important;
        }
        body.f20-fundo-2ano .f20-pedra-bandeira {
          top: -18px !important;
          transform: translateX(-35%) scale(0.68) !important;
        }
        body.f20-fundo-2ano .f20-sapo-personagem svg {
          width: 32px !important;
          height: 32px !important;
        }
        body.f20-fundo-2ano .f20-sapo-opcoes-wrap {
          gap: 6px !important;
          margin-top: 6px !important;
        }
        body.f20-fundo-2ano .f20-btn-pulo-opcao {
          padding: 7px 14px !important;
          font-size: 0.88rem !important;
          border-radius: 12px !important;
        }
        body.f20-fundo-2ano .f20-trilha-casa {
          width: 32px !important;
          height: 34px !important;
        }

        /* Jogo 10: Grande Festa Final & Preparativos */
        body.f20-fundo-2ano .f20-festa-layout-split {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 8px !important;
          margin: 4px auto 2px !important;
        }
        body.f20-fundo-2ano .f20-festa-cenario-box { padding: 2px !important; }
        body.f20-fundo-2ano .f20-festa-svg { max-width: 260px !important; }
        body.f20-fundo-2ano .f20-festa-missao-card { max-width: 100% !important; padding: 8px 10px !important; border-radius: 14px !important; }
        body.f20-fundo-2ano .f20-festa-missao-titulo { font-size: 0.88rem !important; }
        body.f20-fundo-2ano .f20-festa-missao-texto { font-size: 0.84rem !important; line-height: 1.2 !important; margin: 4px 0 !important; }
        body.f20-fundo-2ano .f20-festa-operacao { font-size: 1rem !important; padding: 3px 12px !important; margin-bottom: 4px !important; }
        body.f20-fundo-2ano .f20-prep-card { gap: 6px !important; }
        body.f20-fundo-2ano .f20-prep-img { max-height: 30vh !important; }
        body.f20-fundo-2ano .f20-prep-texto { font-size: 0.84rem !important; line-height: 1.2 !important; }
        body.f20-fundo-2ano .f20-btn-continuar-prep { padding: 7px 18px !important; font-size: 0.86rem !important; }

        /* Revisões (Partes 1 e 2) & Modais de Demonstração */
        body.f20-fundo-2ano .f20-abertura-conceitos,
        body.f20-fundo-2ano .f20-revisao-grid,
        body.f20-fundo-2ano .f20-revisao-cards-grid {
          display: grid !important;
          grid-template-columns: 1fr !important;
          gap: 5px !important;
          margin-bottom: 6px !important;
          width: 100% !important;
        }
        body.f20-fundo-2ano .f20-revisao-card,
        body.f20-fundo-2ano .f20-rev-card {
          width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          padding: 5px 9px !important;
        }
        body.f20-fundo-2ano .f20-revisao-card-acao { display: none !important; }
        body.f20-fundo-2ano .f20-demo-cestas-grid { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-demo-cesta { width: 100% !important; min-width: 0 !important; padding: 5px 6px !important; box-sizing: border-box !important; }
        body.f20-fundo-2ano .f20-demo-grupos-grid { display: flex !important; flex-wrap: wrap !important; justify-content: center !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-demo-grupo-pill { min-width: 78px !important; padding: 5px 6px !important; box-sizing: border-box !important; }
        body.f20-fundo-2ano .f20-demo-grupo-num { white-space: nowrap !important; font-size: 0.78rem !important; }
        body.f20-fundo-2ano .f20-cartaz-rev-box,
        body.f20-fundo-2ano .f20-conclusao-corpo { flex-direction: column !important; text-align: center !important; }

        /* Botões e Textos Gerais */
        body.f20-fundo-2ano .f20-pergunta-texto,
        body.f20-fundo-2ano .f20-frac-pergunta { font-size: 0.9rem !important; margin-bottom: 6px !important; }
        body.f20-fundo-2ano .f20-btn-opcao { min-width: 68px !important; padding: 8px 12px !important; font-size: 0.95rem !important; }
        body.f20-fundo-2ano .f20-acoes-rodada { margin-top: 8px !important; padding-right: 44px !important; gap: 8px !important; flex-wrap: wrap !important; }
        body.f20-fundo-2ano .f20-btn-limpar,
        body.f20-fundo-2ano .f20-btn-conferir,
        body.f20-fundo-2ano .f20-btn-acao-primaria,
        body.f20-fundo-2ano .f20-btn-secundario { padding: 7px 12px !important; font-size: 0.84rem !important; border-radius: 11px !important; }
        body.f20-fundo-2ano .f20-status { display: none !important; }
      }

      /* ==================================================================
         CELULAR DEITADO (LANDSCAPE)
         ================================================================== */
      @media screen and (orientation: landscape) and (max-width: 1024px) {
        /* Estrutura base, topo e abertura */
        body.f20-fundo-2ano #cabecalho-jogo,
        body.f20-fundo-2ano .placa-ano,
        body.f20-fundo-2ano .titulo-ano {
          transform: scale(0.52) !important;
          transform-origin: top center !important;
          margin-top: -19px !important;
          pointer-events: none !important;
        }
        body.f20-fundo-2ano .f20-wrapper {
          padding-top: 8px !important;
          padding-bottom: 4px !important;
          margin-top: 0 !important;
          align-items: flex-start !important;
          height: 100dvh !important;
          min-height: 100dvh !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-cartao {
          width: 94vw !important;
          max-width: 900px !important;
          max-height: calc(100dvh - 14px) !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
          padding: 4px 10px 5px 10px !important;
          border-radius: 12px !important;
          border-width: 2px !important;
          margin-top: 0 !important;
          box-sizing: border-box !important;
        }
        body.f20-fundo-2ano .f20-topo { margin-bottom: 1px !important; flex-wrap: nowrap !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-titulo-fase { font-size: 0.7rem !important; white-space: nowrap !important; }
        body.f20-fundo-2ano .f20-badge-parte { font-size: 0.64rem !important; padding: 1px 7px !important; }
        body.f20-fundo-2ano .f20-ponto { width: 7px !important; height: 7px !important; }
        body.f20-fundo-2ano .f20-btn-topo { padding: 1px 8px !important; font-size: 0.66rem !important; }
        body.f20-fundo-2ano .f20-titulo-etapa { font-size: 0.76rem !important; line-height: 1.04 !important; margin: 1px 0 !important; }
        body.f20-fundo-2ano .f20-dica-coruja { font-size: 0.66rem !important; line-height: 1.05 !important; padding: 2px 6px !important; margin-bottom: 2px !important; }
        body.f20-fundo-2ano .f20-coruja-svg { width: 28px !important; height: 30px !important; }
        body.f20-fundo-2ano .f20-abertura-cartaz { gap: 3px !important; }
        body.f20-fundo-2ano .f20-abertura-header { padding: 2px 8px !important; }
        body.f20-fundo-2ano .f20-abertura-badge { font-size: 0.84rem !important; }
        body.f20-fundo-2ano .f20-abertura-sub { font-size: 0.68rem !important; }
        body.f20-fundo-2ano .f20-conceito-card { padding: 2px 6px !important; }
        body.f20-fundo-2ano .f20-conceito-titulo { font-size: 0.72rem !important; }
        body.f20-fundo-2ano .f20-conceito-visual { padding: 2px !important; font-size: 0.74rem !important; }
        body.f20-fundo-2ano .f20-conceito-desc { font-size: 0.66rem !important; }

        /* Jogo 1: Coelhinhos Gulosos */
        body.f20-fundo-2ano .f20-coelhos-fila { display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; justify-content: center !important; gap: 5px !important; }
        body.f20-fundo-2ano .f20-coelho-box { flex: 1 1 0 !important; min-width: 0 !important; max-width: 165px !important; padding: 2px 4px !important; border-radius: 8px !important; margin: 0 !important; }
        body.f20-fundo-2ano .f20-coelho-svg { width: 18px !important; height: 18px !important; }
        body.f20-fundo-2ano .f20-coelho-nome { font-size: 0.66rem !important; line-height: 1.02 !important; }
        body.f20-fundo-2ano .f20-prato-coelho { min-height: 16px !important; margin: 1px 0 !important; padding: 1px 3px !important; }
        body.f20-fundo-2ano .f20-cenoura-svg { width: 12px !important; height: 12px !important; }
        body.f20-fundo-2ano .f20-prato-qtd { font-size: 0.62rem !important; line-height: 1.02 !important; }
        body.f20-fundo-2ano .f20-cesta-area { padding: 2px 8px !important; margin-top: 2px !important; }
        body.f20-fundo-2ano .f20-cesta-header { display: flex !important; justify-content: center !important; align-items: center !important; gap: 5px !important; font-size: 0.68rem !important; white-space: nowrap !important; }
        body.f20-fundo-2ano .f20-cesta-itens { min-height: 14px !important; margin-top: 1px !important; }

        /* Jogo 2: Pizzaria da Raposa */
        body.f20-fundo-2ano .f20-pizzaria-palco-duplo { display: flex !important; flex-direction: row !important; align-items: center !important; justify-content: center !important; gap: 10px !important; margin-top: 2px !important; padding: 0 !important; }
        body.f20-fundo-2ano .f20-pizzaria-coluna-esq { display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: center !important; gap: 4px !important; min-width: auto !important; }
        body.f20-fundo-2ano .f20-pizza-card-lateral { width: 82px !important; min-height: 82px !important; padding: 4px !important; border-radius: 10px !important; border-width: 2px !important; margin: 0 !important; }
        body.f20-fundo-2ano .f20-pizza-card-lateral svg { width: 42px !important; height: 42px !important; }
        body.f20-fundo-2ano .f20-pizza-card-lateral .f20-pizza-legenda { font-size: 0.62rem !important; line-height: 1.05 !important; margin-top: 2px !important; }
        body.f20-fundo-2ano .f20-pizzaria-coluna-dir { display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: center !important; gap: 2px !important; }
        body.f20-fundo-2ano .f20-raposa-boneco { width: 64px !important; height: 62px !important; margin: 0 !important; }
        body.f20-fundo-2ano .f20-pizza-svg { width: 42px !important; height: 42px !important; }
        body.f20-fundo-2ano .f20-pizza-card { padding: 3px 6px !important; min-width: 80px !important; gap: 2px !important; }
        body.f20-fundo-2ano .f20-pizza-legenda { font-size: 0.66rem !important; }

        /* Jogo 3: Trenzinho */
        body.f20-fundo-2ano .f20-estacao-fila { min-height: 0 !important; gap: 4px !important; margin: 0 !important; padding: 0 !important; }
        body.f20-fundo-2ano .f20-trilho-trem-wrap { padding: 0 6px 2px 6px !important; }
        body.f20-fundo-2ano .f20-trilho-trem { min-height: 48px !important; margin-top: -20px !important; margin-bottom: 0 !important; transform: scale(0.72) !important; transform-origin: center bottom !important; }
        body.f20-fundo-2ano .f20-trilho-linha { margin-top: -2px !important; }

        /* Jogo 4: Fábrica de Brinquedos */
        body.f20-fundo-2ano .f20-fabrica-palco { margin: 0 0 2px 0 !important; }
        body.f20-fundo-2ano .f20-esteira-brinquedos-fila { min-height: 22px !important; margin-bottom: -4px !important; gap: 3px !important; }
        body.f20-fundo-2ano .f20-esteira-brinquedos-fila svg,
        body.f20-fundo-2ano .f20-esteira-brinquedos-fila img { width: 24px !important; height: auto !important; max-height: 24px !important; }
        body.f20-fundo-2ano .f20-esteira-corpo { height: 16px !important; }
        body.f20-fundo-2ano .f20-esteira-perna { top: 14px !important; height: 20px !important; }
        body.f20-fundo-2ano .f20-caixas-esteira-fila { gap: 6px !important; margin-top: 2px !important; flex-wrap: nowrap !important; }
        body.f20-fundo-2ano .f20-caixa-plastica { min-width: 68px !important; max-width: none !important; }
        body.f20-fundo-2ano .f20-caixa-plastica-borda { min-height: 8px !important; font-size: 0.62rem !important; padding: 0 4px !important; }
        body.f20-fundo-2ano .f20-caixa-plastica-corpo { min-height: 24px !important; padding: 2px 6px !important; }
        body.f20-fundo-2ano .f20-caixa-itens-dentro { display: flex !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: center !important; gap: 3px !important; }
        body.f20-fundo-2ano .f20-caixa-itens-dentro svg,
        body.f20-fundo-2ano .f20-caixa-itens-dentro img { width: 22px !important; height: auto !important; max-height: 22px !important; flex: 0 0 auto !important; }
        body.f20-fundo-2ano .f20-caixa-interrogacao { font-size: 0.72rem !important; }

        /* Jogo 5: Descobrindo a Metade */
        body.f20-fundo-2ano .f20-frac-pergunta { font-size: 0.72rem !important; margin-bottom: 2px !important; }
        body.f20-fundo-2ano .f20-frac-cestos { gap: 6px !important; margin: 2px auto !important; }
        body.f20-fundo-2ano .f20-frac-cesto { padding: 2px 6px !important; }
        body.f20-fundo-2ano .f20-frac-cesto-itens { min-height: 16px !important; padding: 1px !important; }
        body.f20-fundo-2ano .f20-frac-item-no-cesto { font-size: 0.8rem !important; }
        body.f20-fundo-2ano .f20-frac-monte-box { padding: 2px 6px !important; margin-top: 2px !important; font-size: 0.66rem !important; }
        body.f20-fundo-2ano .f20-frac-monte-itens { min-height: 14px !important; font-size: 0.8rem !important; margin-top: 2px !important; }
        body.f20-fundo-2ano .f20-dica-extra-box { padding: 1px 6px !important; margin-top: 2px !important; font-size: 0.66rem !important; }

        /* Jogos 6 e 7: Ateliê de Pintura */
        body.f20-fundo-2ano .f20-atelie-palco { flex-wrap: nowrap !important; gap: 10px !important; margin: 2px 0 !important; align-items: center !important; justify-content: center !important; }
        body.f20-fundo-2ano .f20-atelie-ferramentas { flex: 0 0 auto !important; padding: 4px 8px !important; gap: 8px !important; border-radius: 12px !important; }
        body.f20-fundo-2ano .f20-gatinho-pintor-box { padding: 2px 6px 4px !important; border-radius: 10px !important; }
        body.f20-fundo-2ano .f20-gatinho-svg { width: 34px !important; height: 34px !important; }
        body.f20-fundo-2ano .f20-paleta-tintas-row { gap: 4px !important; margin-bottom: 0 !important; }
        body.f20-fundo-2ano .f20-tinta-gota { width: 18px !important; height: 18px !important; border-width: 2px !important; }
        body.f20-fundo-2ano .f20-pinceis-coluna { gap: 4px !important; }
        body.f20-fundo-2ano .f20-btn-pincel { padding: 3px 7px !important; font-size: 0.66rem !important; border-radius: 8px !important; gap: 4px !important; }
        body.f20-fundo-2ano .f20-barra-canvas-wrap { flex: 1 1 auto !important; min-width: 0 !important; gap: 3px !important; }
        body.f20-fundo-2ano .f20-barra-blocos-container { display: flex !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; }
        body.f20-fundo-2ano .f20-barra-bloco { flex: 1 1 0 !important; width: auto !important; min-width: 0 !important; height: 46px !important; }
        body.f20-fundo-2ano .f20-barra-bloco.compacto-16 .f20-barra-bloco-num { font-size: 0.5rem !important; }
        body.f20-fundo-2ano .f20-barra-bloco-num { font-size: 0.58rem !important; }
        body.f20-fundo-2ano .f20-barra-pontilhado { width: 8px !important; margin: 0 -4px !important; flex: 0 0 8px !important; }
        body.f20-fundo-2ano .f20-barra-legenda { font-size: 0.66rem !important; line-height: 1.15 !important; white-space: normal !important; }
        body.f20-fundo-2ano .f20-dica-passo1 { font-size: 0.68rem !important; padding: 2px 10px !important; }

        /* Jogo 8: Casinhas Amigas */
        body.f20-fundo-2ano .f20-casinhas-pilha { flex-direction: row !important; max-width: 100% !important; gap: 6px !important; align-items: stretch !important; justify-content: center !important; }
        body.f20-fundo-2ano .f20-casinha-ilustrada { flex: 1 1 0 !important; min-width: 0 !important; }
        body.f20-fundo-2ano .f20-casinha-bichinho { width: 28px !important; height: 24px !important; top: -10px !important; right: 12px !important; }
        body.f20-fundo-2ano .f20-casinha-telhado { min-height: 24px !important; padding: 2px 12px !important; border-radius: 12px 12px 6px 6px !important; border-width: 2px !important; }
        body.f20-fundo-2ano .f20-casinha-chamine { top: -7px !important; left: 16px !important; width: 12px !important; height: 7px !important; }
        body.f20-fundo-2ano .f20-casinha-header-linha { font-size: 0.72rem !important; gap: 4px !important; }
        body.f20-fundo-2ano .f20-casinha-corpo { padding: 4px 8px 4px !important; border-width: 2px !important; border-radius: 0 0 12px 12px !important; }
        body.f20-fundo-2ano .f20-casinha-rosto { display: none !important; }
        body.f20-fundo-2ano .f20-casinha-conta-valor { font-size: 1.05rem !important; margin: 0 !important; }
        body.f20-fundo-2ano .f20-casinha-subtitulo { font-size: 0.62rem !important; }
        body.f20-fundo-2ano .f20-casinhas-setas-meio { flex: 0 0 auto !important; align-self: center !important; }
        body.f20-fundo-2ano .f20-casinhas-setas-meio svg { width: 22px !important; height: 18px !important; }
        body.f20-fundo-2ano .f20-casinhas-pergunta { margin-top: 2px !important; margin-bottom: 2px !important; font-size: 0.72rem !important; }
        body.f20-fundo-2ano .f20-casinhas-opcoes .f20-btn-opcao { padding: 3px 14px !important; font-size: 0.85rem !important; }

        /* Jogo 9: Sapinho Saltador */
        body.f20-fundo-2ano .f20-rio-palco { margin: 2px 0 2px !important; padding: 14px 4px 2px !important; }
        body.f20-fundo-2ano .f20-trilha-reta { gap: 6px !important; padding: 2px 4px !important; }
        body.f20-fundo-2ano .f20-trilha-serpentina { padding: 2px 6px !important; }
        body.f20-fundo-2ano .f20-serpentina-topo,
        body.f20-fundo-2ano .f20-serpentina-base { width: 94% !important; gap: 3px !important; padding-right: 4px !important; }
        body.f20-fundo-2ano .f20-serpentina-curva-dir { margin-top: -6px !important; margin-bottom: -4px !important; }
        body.f20-fundo-2ano .f20-rio-pedra { width: 44px !important; height: 32px !important; }
        body.f20-fundo-2ano .f20-rio-pedra.na-curva { width: 40px !important; height: 28px !important; }
        body.f20-fundo-2ano .f20-pedra-numero { font-size: 0.78rem !important; bottom: 1px !important; }
        body.f20-fundo-2ano .f20-rio-pedra.na-curva .f20-pedra-numero { font-size: 0.72rem !important; }
        body.f20-fundo-2ano .f20-pedra-bandeira { top: -20px !important; transform: translateX(-35%) scale(0.72) !important; }
        body.f20-fundo-2ano .f20-sapo-personagem svg { width: 34px !important; height: 34px !important; }
        body.f20-fundo-2ano .f20-sapo-opcoes-wrap { gap: 8px !important; margin-top: 2px !important; }
        body.f20-fundo-2ano .f20-btn-pulo-opcao { padding: 4px 14px !important; font-size: 0.78rem !important; border-radius: 10px !important; box-shadow: 0 3px 0 rgba(0, 0, 0, 0.2) !important; }

        /* Jogo 10: Grande Festa Final & Preparativos */
        body.f20-fundo-2ano .f20-festa-decoracoes { margin-bottom: 2px !important; gap: 3px !important; }
        body.f20-fundo-2ano .f20-festa-deco { font-size: 0.64rem !important; padding: 1px 5px !important; }
        body.f20-fundo-2ano .f20-festa-layout-split { display: grid !important; grid-template-columns: 0.95fr 1.05fr !important; align-items: center !important; gap: 8px !important; margin: 2px auto 0 !important; }
        body.f20-fundo-2ano .f20-festa-cenario-box { padding: 0 !important; }
        body.f20-fundo-2ano .f20-festa-svg { max-width: 100% !important; max-height: 44dvh !important; width: auto !important; }
        body.f20-fundo-2ano .f20-festa-missao-card { padding: 4px 8px !important; border-width: 2px !important; border-radius: 12px !important; }
        body.f20-fundo-2ano .f20-festa-missao-titulo { font-size: 0.72rem !important; }
        body.f20-fundo-2ano .f20-festa-missao-texto { font-size: 0.7rem !important; line-height: 1.15 !important; margin: 2px 0 !important; }
        body.f20-fundo-2ano .f20-festa-operacao { font-size: 0.84rem !important; padding: 1px 8px !important; margin-bottom: 3px !important; }
        body.f20-fundo-2ano .f20-prep-card {
          display: grid !important;
          grid-template-columns: auto 1fr !important;
          grid-template-rows: auto auto !important;
          align-items: center !important;
          column-gap: 14px !important;
          row-gap: 8px !important;
          margin: 2px auto 0 !important;
          padding: 0 8px !important;
        }
        body.f20-fundo-2ano .f20-prep-img-wrap {
          grid-column: 1 !important;
          grid-row: 1 / span 2 !important;
          border-width: 2px !important;
          border-radius: 12px !important;
        }
        body.f20-fundo-2ano .f20-prep-img {
          max-height: 44dvh !important;
          width: auto !important;
        }
        body.f20-fundo-2ano .f20-prep-texto {
          grid-column: 2 !important;
          grid-row: 1 !important;
          align-self: end !important;
          text-align: center !important;
          font-size: 0.78rem !important;
          line-height: 1.25 !important;
          margin: 0 !important;
        }
        body.f20-fundo-2ano .f20-btn-continuar-prep {
          grid-column: 2 !important;
          grid-row: 2 !important;
          align-self: start !important;
          justify-self: center !important;
          padding: 6px 18px !important;
          font-size: 0.78rem !important;
          border-radius: 12px !important;
        }

        /* Revisões (Partes 1 e 2) */
        body.f20-fundo-2ano .f20-revisao-grid,
        body.f20-fundo-2ano .f20-revisao-cards-grid { gap: 5px !important; margin-top: 2px !important; margin-bottom: 4px !important; }
        body.f20-fundo-2ano .f20-revisao-card,
        body.f20-fundo-2ano .f20-rev-card { padding: 3px 7px !important; gap: 2px !important; border-width: 2px !important; border-radius: 10px !important; }
        body.f20-fundo-2ano .f20-revisao-card p,
        body.f20-fundo-2ano .f20-revisao-card div { line-height: 1.1 !important; margin: 1px 0 !important; }
        body.f20-fundo-2ano .f20-cartaz-rev-box { padding: 4px 10px !important; gap: 8px !important; }

        /* Botões e Textos Gerais */
        body.f20-fundo-2ano .f20-pergunta-texto { font-size: 0.68rem !important; margin: 2px 0 !important; }
        body.f20-fundo-2ano .f20-acoes-rodada { margin-top: 2px !important; padding-right: 40px !important; gap: 6px !important; }
        body.f20-fundo-2ano .f20-btn-limpar,
        body.f20-fundo-2ano .f20-btn-conferir,
        body.f20-fundo-2ano .f20-btn-acao-primaria,
        body.f20-fundo-2ano .f20-btn-secundario { padding: 3px 10px !important; font-size: 0.7rem !important; }
        body.f20-fundo-2ano .f20-btn-opcao { min-width: 46px !important; padding: 3px 9px !important; font-size: 0.76rem !important; border-radius: 9px !important; }
        body.f20-fundo-2ano .f20-status { display: none !important; }
      }
    `;
  }

  function renderizarEtapa() {
    if (!containerRaiz) return;

    switch (etapaAtual) {
      case 0: renderizarEtapa0Abertura(); break;
      case 1: renderizarEtapa1Jogo1Coelhos(); break;
      case 2: renderizarEtapa2Jogo2Pizzaria(); break;
      case 3: renderizarEtapa3Jogo3Trem(); break;
      case 4: renderizarEtapa4Jogo4Fabrica(); break;
      case 5: renderizarEtapa5Jogo5Metades(); break;
      case 6: renderizarEtapa6RevisaoParte1(); break;
      case 7: renderizarEtapa7Checkpoint(); // (mantenha o nome que já está no seu case 7)
        break;
      case 8: renderizarEtapa8Jogo6TercaParte(); break;
      case 9: renderizarEtapa9Jogo7QuartaParte(); break;
      case 10: renderizarEtapa10Jogo8Casinhas(); break;
      case 11: renderizarEtapa11Jogo9Sapinho(); break;
      case 12: renderizarEtapa12Jogo10FestaFinal(); break;
      case 13: renderizarEtapa13Revisao2(); break;
      case 14: renderizarEtapa14Conclusao(); break;
      default:
        etapaAtual = 0;
        renderizarEtapa0Abertura();
    }
  }

  function encerrarTudoAoSair() {
    pararFala();

    // Restaura a função global de repetir fala ao voltar para o mapa
    if (repetirFalaOriginal) {
      window.repetirFala = repetirFalaOriginal;
      repetirFalaOriginal = null;
    }

    document.body.classList.remove('f20-fundo-2ano');
    const styleEl = document.getElementById('f20-mobile-fix');
    if (styleEl) styleEl.remove();
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) mascoteFase.classList.remove('falando');
    if (containerRaiz) containerRaiz.innerHTML = '';
  }

  function iniciar(container, opcoes = {}) {
    pararFala();
    containerRaiz =
      typeof container === 'string'
        ? document.querySelector(container)
        : container ||
          document.getElementById('area-jogo') ||
          document.getElementById('conteudo-fase') ||
          document.body;

    if (!containerRaiz) return;

    // Faz o alto-falante global (#btn-ouvir) e a corujinha (#mascote-fase) repetirem a fala da Fase 20
    if (typeof window.repetirFala === 'function' && !repetirFalaOriginal) {
      repetirFalaOriginal = window.repetirFala;
    }
    window.repetirFala = () => {
      if (textoFalaAtual) {
        falar(textoFalaAtual);
      }
    };

    document.body.classList.add('f20-fundo-2ano');
    injetarEstilosResponsivosF20();

    if (typeof opcoes.etapaInicial === 'number') {
      etapaAtual = opcoes.etapaInicial;
      renderizarEtapa();
      return;
    }

    const ck = lerCheckpoint();
    const fase20JaConcluida =
      typeof Jogo !== 'undefined' &&
      Array.isArray(Jogo.fasesConcluidas) &&
      Jogo.fasesConcluidas.includes(20);

    if (fase20JaConcluida || (ck && ck.concluidoParte1)) {
      renderizarEscolhaInicioOuParte2();
    } else {
      etapaAtual = 0;
      renderizarEtapa();
    }
  }

  return {
    iniciar,
    init: iniciar,
    renderizar: iniciar,
    destruir: encerrarTudoAoSair,
    irParaEtapa: (n) => {
      pararFala();
      etapaAtual = n;
      renderizarEtapa();
    }
  };
})();