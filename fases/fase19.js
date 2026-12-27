/* ==========================================================================
   FASE 19: CIDADE DOS AGRUPAMENTOS (INTRODUÇÃO À MULTIPLICAÇÃO - 2º ANO)
   ========================================================================== */
window.Fases = window.Fases || {};

window.Fases[19] = (function () {
  const CHAVE_CHECKPOINT = 'progresso_fase_19';
  const ETAPA_CHECKPOINT = 8;
  const TOTAL_ETAPAS = 15; // 0..7 (Parte 1) + 8..14 (Parte 2, incluindo Revisão 2 e Chefe)

  let etapaAtual = 0;
  let containerPai = null;
  let textoFalaAtual = '';
  let timerAvancoAtual = null;
  let falaIdAtual = 0;
  let revisadasParte1 = new Set();
  let revisadasParte2 = new Set();

  function cancelarAvancoPendente() {
    if (timerAvancoAtual) {
      clearTimeout(timerAvancoAtual);
      timerAvancoAtual = null;
    }
  }

  function setCorujaFalando(ativa) {
    const ligado = Boolean(ativa);
    document.body.classList.toggle('f19-coruja-falando', ligado);
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) {
      mascoteFase.classList.toggle('falando', ligado);
    }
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
    // Garante tempo mínimo proporcional ao texto para o Android não cortar a fala no final
    const duracaoMinimaMs = Math.min(14000, Math.max(1600, texto.length * 68));
    const tempoSeguranca = Math.min(28000, Math.max(5000, texto.length * 145));
    let finalizado = false;
    let iniciouFala = false;

    const concluir = (ignorarTempoMinimo = false) => {
      if (finalizado || idEstaFala !== falaIdAtual) return;
      finalizado = true;
      setCorujaFalando(false);
      cancelarAvancoPendente();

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
      if (typeof window.falarTexto === 'function') {
        window.falarTexto(texto);
      }
    } catch (e) {}

    timerAvancoAtual = setTimeout(() => concluir(false), duracaoMinimaMs);
  }

  function tocarSomAcerto() {
    try {
      if (typeof window.tocarSom === 'function') window.tocarSom('acerto');
    } catch (e) {}
  }

  function tocarSomErro() {
    try {
      if (typeof window.tocarSom === 'function') window.tocarSom('erro');
    } catch (e) {}
  }

  function embaralhar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function salvarCheckpoint(etapa) {
    try {
      localStorage.setItem(CHAVE_CHECKPOINT, JSON.stringify({ etapa, data: Date.now() }));
    } catch (e) {}
  }

  function lerCheckpoint() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_CHECKPOINT));
      if (salvo && typeof salvo.etapa === 'number' && salvo.etapa >= ETAPA_CHECKPOINT && salvo.etapa < TOTAL_ETAPAS) {
        return salvo.etapa;
      }
    } catch (e) {}
    return 0;
  }

  function limparCheckpoint() {
    try {
      localStorage.removeItem(CHAVE_CHECKPOINT);
    } catch (e) {}
  }

  function obterContainer() {
    if (containerPai && document.body.contains(containerPai)) return containerPai;
    containerPai =
      document.getElementById('area-jogo') ||
      document.getElementById('conteudo-fase') ||
      document.getElementById('jogo-container') ||
      document.body;
    return containerPai;
  }

  let listenerGlobalRegistrado = false;

  function registrarListenerGlobal() {
    if (listenerGlobalRegistrado) return;
    listenerGlobalRegistrado = true;

    document.addEventListener(
      'click',
      function (e) {
        if (!document.querySelector('.f19-wrapper')) return;

        const alvo = e.target.closest('[data-f19-acao]');
        if (!alvo) return;

        const acao = alvo.getAttribute('data-f19-acao');
        e.preventDefault();
        e.stopPropagation();

        if (acao === 'ouvir') {
          falar(textoFalaAtual);
        } else if (acao === 'reiniciar-cp') {
          cancelarAvancoPendente();
          limparCheckpoint();
          revisadasParte1.clear();
          revisadasParte2.clear();
          etapaAtual = 0;
          renderizarEtapa();
        } else if (acao === 'comecar-fase') {
          cancelarAvancoPendente();
          tocarSomAcerto();
          etapaAtual = 1;
          renderizarEtapa();
        } else if (acao === 'ir-checkpoint') {
          cancelarAvancoPendente();
          tocarSomAcerto();
          salvarCheckpoint(ETAPA_CHECKPOINT);
          etapaAtual = ETAPA_CHECKPOINT;
          renderizarEtapa();
        } else if (acao === 'ir-chefe-final') {
          cancelarAvancoPendente();
          tocarSomAcerto();
          etapaAtual = 14;
          renderizarEtapa();
        } else if (acao === 'concluir-fase') {
          cancelarAvancoPendente();
          if (typeof window.concluirFase === 'function') {
            window.concluirFase(19);
          } else if (typeof window.voltarParaMapa === 'function') {
            window.voltarParaMapa();
          }
        }
      },
      true
    );
  }

  function criarLayoutBase(tituloEtapa, subtituloHTML = '', permitirReiniciarCheckpoint = false, classeExtraWrapper = '') {
    registrarListenerGlobal();
    cancelarAvancoPendente();
    const host = obterContainer();
    const ehParte2 = etapaAtual >= ETAPA_CHECKPOINT;
    const totalBolinhas = ehParte2 ? 7 : 8;
    const indiceBolinha = ehParte2 ? etapaAtual - ETAPA_CHECKPOINT : etapaAtual;
    const temCheckpointSalvo = lerCheckpoint() >= ETAPA_CHECKPOINT;

    const bolinhasHTML = Array.from({ length: totalBolinhas }, (_, idx) => {
      const classe = idx < indiceBolinha ? 'concluida' : idx === indiceBolinha ? 'ativa' : '';
      return `<span class="f19-bolinha ${classe}"></span>`;
    }).join('');

    const botaoReiniciarHTML =
      permitirReiniciarCheckpoint || temCheckpointSalvo
        ? `<button type="button" class="f19-btn-reiniciar-cp" data-f19-acao="reiniciar-cp" title="Voltar para o início da Fase 19">↺ Início</button>`
        : '';

    host.innerHTML = `
      <div class="f19-wrapper ${classeExtraWrapper}">
        <div class="f19-cartao">
          <div class="f19-topo">
            <div class="f19-progresso-wrap">
              <span class="f19-badge-parte">${ehParte2 ? '🏅 Parte 2/2' : '🏙️ Parte 1/2'}</span>
              <div class="f19-bolinhas">${bolinhasHTML}</div>
            </div>
            <div class="f19-titulo-fase">Introdução à Multiplicação</div>
            <div class="f19-topo-acoes">
              ${botaoReiniciarHTML}
              <button type="button" class="f19-btn-ouvir" data-f19-acao="ouvir" title="Ouvir instrução novamente">
                🔊 Ouvir de novo
              </button>
            </div>
          </div>

          ${tituloEtapa ? `<h2 class="f19-enunciado">${tituloEtapa}</h2>` : ''}
          ${subtituloHTML ? `<div class="f19-subhistoria">${subtituloHTML}</div>` : ''}

          <div class="f19-palco" id="f19-palco"></div>

          <div class="f19-status" id="f19-status"></div>
        </div>
      </div>
    `;

    return {
      palco: host.querySelector('#f19-palco'),
      status: host.querySelector('#f19-status')
    };
  }

  function atualizarStatus(elStatus, texto, tipo = 'neutro') {
    if (!elStatus) return;
    elStatus.textContent = texto;
    elStatus.className = `f19-status ${tipo}`;
  }

  /* ========================================================================
     ILUSTRAÇÕES SVG VETORIAIS
     ======================================================================== */
  function renderizarCorujaSVG(apontandoEsquerda = false) {
    return `
      <svg class="f19-coruja-svg" viewBox="0 0 90 92" aria-hidden="true">
        <ellipse cx="45" cy="54" rx="28" ry="31" fill="#8d5524" stroke="#4a2511" stroke-width="2.5"/>
        <ellipse cx="45" cy="60" rx="19" ry="21" fill="#f5deb3"/>
        <path d="M36 53 Q40 57 44 53 M46 53 Q50 57 54 53 M40 62 Q45 66 50 62" fill="none" stroke="#b08968" stroke-width="2" stroke-linecap="round"/>
        <polygon points="22,28 18,14 33,23" fill="#8d5524" stroke="#4a2511" stroke-width="2.5"/>
        <polygon points="68,28 72,14 57,23" fill="#8d5524" stroke="#4a2511" stroke-width="2.5"/>
        <circle cx="34" cy="36" r="12" fill="#fff8dc" stroke="#4a2511" stroke-width="2.5"/>
        <circle cx="56" cy="36" r="12" fill="#fff8dc" stroke="#4a2511" stroke-width="2.5"/>
        <circle cx="35" cy="36" r="6" fill="#1e293b"/>
        <circle cx="55" cy="36" r="6" fill="#1e293b"/>
        <circle cx="37" cy="34" r="2.2" fill="#ffffff"/>
        <circle cx="57" cy="34" r="2.2" fill="#ffffff"/>
        <polygon points="45,41 40,48 50,48" fill="#f59e0b" stroke="#b45309" stroke-width="1.8"/>
        ${
          apontandoEsquerda
            ? `<ellipse cx="16" cy="52" rx="11" ry="6" transform="rotate(-25 16 52)" fill="#7f4f24" stroke="#4a2511" stroke-width="2.2"/>
               <line x1="4" y1="36" x2="22" y2="62" stroke="#92400e" stroke-width="3.5" stroke-linecap="round"/>`
            : `<ellipse cx="74" cy="44" rx="12" ry="6" transform="rotate(-35 74 44)" fill="#7f4f24" stroke="#4a2511" stroke-width="2.2"/>`
        }
        <path d="M31 84 L31 89 M35 84 L35 89 M55 84 L55 89 M59 84 L59 89" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `;
  }

  function renderizarCestaMacaSVG() {
    return `
      <svg class="f19-cesta-svg" viewBox="0 0 92 74" aria-hidden="true">
        <circle cx="32" cy="28" r="14" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <ellipse cx="27" cy="23" rx="3" ry="5" fill="#fca5a5" opacity="0.7"/>
        <path d="M32 14 Q36 8 42 11 Q38 16 32 14 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.3"/>
        <circle cx="60" cy="28" r="14" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <ellipse cx="55" cy="23" rx="3" ry="5" fill="#fca5a5" opacity="0.7"/>
        <path d="M60 14 Q64 8 70 11 Q66 16 60 14 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.3"/>
        <path d="M12 36 L80 36 L70 66 Q68 69 63 69 L29 69 Q24 69 22 66 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
        <rect x="9" y="32" width="74" height="7" rx="3.5" fill="#fbbf24" stroke="#92400e" stroke-width="2.2"/>
        <line x1="15" y1="48" x2="77" y2="48" stroke="#b45309" stroke-width="2"/>
        <line x1="19" y1="59" x2="73" y2="59" stroke="#b45309" stroke-width="2"/>
        <line x1="34" y1="39" x2="36" y2="68" stroke="#b45309" stroke-width="2"/>
        <line x1="58" y1="39" x2="56" y2="68" stroke="#b45309" stroke-width="2"/>
      </svg>
    `;
  }

  function renderizarCestaMorangoSVG() {
    return `
      <svg class="f19-cesta-morango-svg" viewBox="0 0 118 68" aria-hidden="true">
        ${[24, 46, 68, 90]
          .map(
            (cx) => `
          <path d="M${cx} 14 C${cx - 10} 14, ${cx - 11} 28, ${cx} 36 C${cx + 11} 28, ${cx + 10} 14, ${cx} 14 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.8"/>
          <path d="M${cx - 6} 14 L${cx} 18 L${cx + 6} 14 L${cx} 10 Z" fill="#22c55e"/>
          <circle cx="${cx - 3}" cy="22" r="1" fill="#fef08a"/>
          <circle cx="${cx + 3}" cy="22" r="1" fill="#fef08a"/>
          <circle cx="${cx}" cy="28" r="1" fill="#fef08a"/>
        `
          )
          .join('')}
        <path d="M10 34 L108 34 L96 60 Q94 63 89 63 L29 63 Q24 63 22 60 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.2"/>
        <rect x="7" y="30" width="104" height="6" rx="3" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>
        <line x1="14" y1="45" x2="104" y2="45" stroke="#b45309" stroke-width="1.8"/>
        <line x1="18" y1="54" x2="100" y2="54" stroke="#b45309" stroke-width="1.8"/>
      </svg>
    `;
  }

  function renderizarCoelhoSVG(variante = 0) {
    const paletas = [
      { pelo: '#f8fafc', borda: '#94a3b8', orelha: '#fbcfe8', bochecha: '#f9a8d4' },
      { pelo: '#fef3c7', borda: '#d97706', orelha: '#fde68a', bochecha: '#fca5a5' },
      { pelo: '#f1f5f9', borda: '#64748b', orelha: '#ddd6fe', bochecha: '#f9a8d4' },
      { pelo: '#ffedd5', borda: '#c2410c', orelha: '#fed7aa', bochecha: '#fda4af' },
      { pelo: '#ffffff', borda: '#475569', orelha: '#fecdd3', bochecha: '#f472b6' }
    ];
    const p = paletas[variante % paletas.length];
    const mancha =
      variante === 4
        ? `<ellipse cx="47" cy="43" rx="8" ry="7" fill="#9a3412" opacity="0.75"/>`
        : '';

    return `
      <svg class="f19-coelho-svg" viewBox="0 0 72 68" aria-hidden="true">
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

  function renderizarPalcoTeatroSVG() {
    return `
      <svg class="f19-palco-novo-svg" viewBox="0 0 260 62" aria-hidden="true">
        <rect x="18" y="8" width="224" height="44" rx="6" fill="#7c3aed" stroke="#4c1d95" stroke-width="2.5"/>
        <line x1="65" y1="8" x2="65" y2="52" stroke="#6d28d9" stroke-width="2"/>
        <line x1="110" y1="8" x2="110" y2="52" stroke="#6d28d9" stroke-width="2"/>
        <line x1="150" y1="8" x2="150" y2="52" stroke="#6d28d9" stroke-width="2"/>
        <line x1="195" y1="8" x2="195" y2="52" stroke="#6d28d9" stroke-width="2"/>
        <path d="M18 8 L62 8 L46 52 L18 52 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <path d="M242 8 L198 8 L214 52 L242 52 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <path d="M18 8 Q75 24 130 10 Q185 24 242 8 L242 18 Q185 32 130 18 Q75 32 18 18 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
        <rect x="82" y="18" width="96" height="22" rx="11" fill="#fefce8" stroke="#92400e" stroke-width="2"/>
        <text x="130" y="34" text-anchor="middle" font-size="14" font-weight="900" fill="#3b0764" font-family="sans-serif">PALCO</text>
        <rect x="10" y="50" width="240" height="9" rx="4" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
      </svg>
    `;
  }

  function renderizarPalcoTeatroVerticalSVG() {
    return `
      <svg class="f19-palco-vertical-svg" viewBox="0 0 74 220" aria-hidden="true">
        <rect x="6" y="8" width="54" height="204" rx="8" fill="#6d28d9" stroke="#4c1d95" stroke-width="3"/>
        <line x1="6" y1="52" x2="60" y2="52" stroke="#5b21b6" stroke-width="2"/>
        <line x1="6" y1="110" x2="60" y2="110" stroke="#5b21b6" stroke-width="2"/>
        <line x1="6" y1="168" x2="60" y2="168" stroke="#5b21b6" stroke-width="2"/>
        <path d="M6 8 L58 8 L58 34 Q30 42 6 58 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
        <path d="M6 212 L58 212 L58 186 Q30 178 6 162 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
        <path d="M6 8 Q22 65 10 110 Q22 155 6 212 L17 212 Q30 155 18 110 Q30 65 17 8 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
        <rect x="57" y="4" width="11" height="212" rx="5" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
        <rect x="23" y="64" width="24" height="92" rx="12" fill="#fef9c3" stroke="#92400e" stroke-width="2"/>
        <text x="35" y="110" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 35 110)" font-size="16" font-weight="900" fill="#311042" letter-spacing="1.5">PALCO</text>
      </svg>
    `;
  }

  function renderizarPoltronaSVG() {
    return `
      <svg class="f19-poltrona-svg" viewBox="0 0 40 36" aria-hidden="true">
        <rect x="8" y="4" width="24" height="18" rx="5" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <rect x="4" y="14" width="6" height="14" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="1.8"/>
        <rect x="30" y="14" width="6" height="14" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="1.8"/>
        <rect x="8" y="20" width="24" height="9" rx="3" fill="#f87171" stroke="#991b1b" stroke-width="1.8"/>
      </svg>
    `;
  }

  function renderizarFogueteComAliensSVG() {
    return `
      <svg class="f19-foguete-aliens-svg" viewBox="0 0 110 78" aria-hidden="true">
        <polygon points="18,52 6,62 16,66 24,58" fill="#fb923c" stroke="#ea580c" stroke-width="1.5"/>
        <polygon points="34,26 24,18 42,20" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <polygon points="62,54 70,64 68,46" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <path d="M22 54 C30 24, 62 12, 92 16 C88 46, 76 78, 46 86 Z" transform="translate(0,-14)" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2.5"/>
        <path d="M74 16 L92 16 L88 32 Z" transform="translate(0,-14)" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <ellipse cx="54" cy="40" rx="22" ry="11" transform="rotate(-38 54 40)" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
        <circle cx="45" cy="47" r="4.5" fill="#4ade80" stroke="#166534" stroke-width="1.3"/>
        <circle cx="54" cy="40" r="4.5" fill="#4ade80" stroke="#166534" stroke-width="1.3"/>
        <circle cx="63" cy="33" r="4.5" fill="#4ade80" stroke="#166534" stroke-width="1.3"/>
      </svg>
    `;
  }

  function renderizarOnibusEspacialSVG() {
    return `
      <svg class="f19-onibus-svg" viewBox="0 0 54 68" aria-hidden="true">
        <polygon points="27,48 21,62 33,62" fill="#f97316"/>
        <polygon points="16,28 5,45 16,45" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
        <polygon points="38,28 49,45 38,45" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
        <path d="M18 46 L18 20 Q18 8 27 6 Q36 8 36 20 L36 46 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M21 13 Q27 6 33 13 Z" fill="#f97316"/>
        <path d="M21 20 Q27 17 33 20 L32 24 Q27 22 22 24 Z" fill="#1e293b"/>
      </svg>
    `;
  }

  function renderizarCarroComRodasSVG(cor = '#ef4444') {
    return `
      <svg class="f19-carro-svg" viewBox="0 0 96 54" aria-hidden="true">
        <path d="M18 26 L28 11 Q31 8 36 8 L58 8 Q63 8 66 11 L76 26 Z" fill="${cor}" stroke="#1e293b" stroke-width="2.2"/>
        <rect x="8" y="24" width="80" height="16" rx="7" fill="${cor}" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M31 12 L45 12 L45 23 L23 23 Z" fill="#bae6fd" stroke="#1e293b" stroke-width="1.6"/>
        <path d="M49 12 L63 12 L71 23 L49 23 Z" fill="#bae6fd" stroke="#1e293b" stroke-width="1.6"/>
        <circle cx="22" cy="40" r="6" fill="#334155" stroke="#0f172a" stroke-width="1.8"/>
        <circle cx="68" cy="40" r="6" fill="#334155" stroke="#0f172a" stroke-width="1.8"/>
        <circle cx="28" cy="42" r="7.5" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
        <circle cx="28" cy="42" r="3" fill="#e2e8f0"/>
        <circle cx="74" cy="42" r="7.5" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
        <circle cx="74" cy="42" r="3" fill="#e2e8f0"/>
      </svg>
    `;
  }

  /* ========================================================================
     CARTAZ DETALHADO DE QUALQUER TABUADA (USADO NAS REVISÕES PARTE 1 E 2)
     ======================================================================== */
  const DADOS_CARTAZ_TABUADA = {
    1: {
      titulo: 'Tabuada do 1',
      corTema: 'verde',
      visualTopo: () => renderizarCestaMorangoSVG(),
      grupoLabel: '1 grupo de 4',
      exemploEq: '1 × 4 = 4',
      dicaCoruja: 'Multiplicar por 1 não muda o número!',
      fala: 'Tabuada do 1! Multiplicar por 1 não muda o número! Veja: 1 grupo de 4 é igual a 4. 1 vezes 1 é 1, 1 vezes 2 é 2, até 1 vezes 10 que é 10!'
    },
    2: {
      titulo: 'Tabuada do 2 (Dobro)',
      corTema: 'azul',
      visualTopo: () => `<div class="f19-cartaz-mini-icons">🐇🐇 + 🐇🐇 + 🐇🐇</div>`,
      grupoLabel: '3 grupos de 2 (Dobro)',
      exemploEq: '3 × 2 = 6',
      dicaCoruja: 'Contamos de 2 em 2! Todo resultado é PAR!',
      fala: 'Tabuada do 2! Multiplicar por 2 é calcular o dobro, contando de 2 em 2! Todo resultado da tabuada do 2 é um número par! 2 vezes 1 é 2, 2 vezes 2 é 4, 2 vezes 3 é 6, até 2 vezes 10 que é 20!'
    },
    3: {
      titulo: 'Tabuada do 3 (Triplo)',
      corTema: 'roxo',
      visualTopo: () => `<div class="f19-cartaz-mini-icons">👽👽👽 &nbsp; 👽👽👽</div>`,
      grupoLabel: '2 grupos de 3 (Triplo)',
      exemploEq: '2 × 3 = 6',
      dicaCoruja: 'Triplo = 3 grupos iguais (de 3 em 3)!',
      fala: 'Tabuada do 3! Multiplicar por 3 é calcular o triplo, somando 3 grupos iguais de 3 em 3! 3 vezes 1 é 3, 3 vezes 2 é 6, 3 vezes 3 é 9, até 3 vezes 10 que é 30!'
    },
    4: {
      titulo: 'Tabuada do 4',
      corTema: 'laranja',
      visualTopo: () => `<div class="f19-cartaz-mini-icons">🚗 (4 rodas) + 🚗 (4 rodas)</div>`,
      grupoLabel: '2 carros de 4 rodas',
      exemploEq: '2 × 4 = 8',
      dicaCoruja: 'Somamos de 4 em 4 (o dobro do dobro)!',
      fala: 'Tabuada do 4! Na tabuada do 4 contamos de 4 em 4, como as 4 rodas de cada carro! 4 vezes 1 é 4, 4 vezes 2 é 8, 4 vezes 3 é 12, até 4 vezes 10 que é 40!'
    },
    5: {
      titulo: 'Tabuada do 5 (Quíntuplo)',
      corTema: 'dourado',
      visualTopo: () => `<div class="f19-cartaz-mini-icons">🖐️ + 🖐️ + 🖐️</div>`,
      grupoLabel: '3 mãos de 5 dedos',
      exemploEq: '3 × 5 = 15',
      dicaCoruja: 'Termina sempre em 0 ou 5!',
      fala: 'Tabuada do 5! Multiplicar por 5 é calcular o quíntuplo, contando de 5 em 5 como os dedos das mãos! Todos os resultados terminam em 0 ou 5! 5 vezes 1 é 5, 5 vezes 2 é 10, até 5 vezes 10 que é 50!'
    }
  };

  function renderizarModalTabuada(numeroTabuada, aoVoltar) {
    const info = DADOS_CARTAZ_TABUADA[numeroTabuada];
    const col1 = [1, 2, 3, 4, 5]
      .map((n) => `<div class="f19-t1-pill">${numeroTabuada} × ${n} = ${numeroTabuada * n}</div>`)
      .join('');
    const col2 = [6, 7, 8, 9, 10]
      .map((n) => `<div class="f19-t1-pill">${numeroTabuada} × ${n} = ${numeroTabuada * n}</div>`)
      .join('');

    let visualTopoHTML = info.visualTopo();

    if (numeroTabuada === 2) {
      visualTopoHTML = `
        <div class="f19-rev-grupos-coelhos">
          <div class="f19-rev-par-coelho">
            ${renderizarCoelhoSVG()}
            ${renderizarCoelhoSVG()}
          </div>
          <span class="f19-rev-mais">+</span>
          <div class="f19-rev-par-coelho">
            ${renderizarCoelhoSVG()}
            ${renderizarCoelhoSVG()}
          </div>
          <span class="f19-rev-mais">+</span>
          <div class="f19-rev-par-coelho">
            ${renderizarCoelhoSVG()}
            ${renderizarCoelhoSVG()}
          </div>
        </div>
      `;
    } else if (numeroTabuada === 3) {
      visualTopoHTML = `
        <div class="f19-rev-grupos-aliens">
          <span class="f19-rev-grupo-alien">👽👽👽</span>
          <span class="f19-rev-mais">+</span>
          <span class="f19-rev-grupo-alien">👽👽👽</span>
        </div>
      `;
    }

    const { palco, status } = criarLayoutBase(
      '',
      '',
      false,
      `f19-modo-cartaz-revisao f19-revisao-tab-${numeroTabuada}`
    );

    palco.innerHTML = `
      <div class="f19-quadro-dir f19-cartaz-tabuada-expandido tema-${info.corTema}">
        <div class="f19-cartaz-lado-esq">
          <div class="f19-tab1-banner">${info.titulo}</div>

          <div class="f19-tab1-top-visual">
            <div class="f19-morango-info">
              ${visualTopoHTML}
              <span class="f19-grupo4-pill">${info.grupoLabel}</span>
              <span class="f19-eq1x4-pill">${info.exemploEq}</span>
            </div>

            <div class="f19-coruja-balao-wrap">
              <div class="f19-balao-coruja">${info.dicaCoruja}</div>
              ${renderizarCorujaSVG(true)}
            </div>
          </div>

          <button type="button" class="f19-btn-acao-primaria f19-btn-voltar-rev" id="f19-voltar-revisao">
            ⬅️ Voltar para a Revisão
          </button>
        </div>

        <div class="f19-tab1-colunas">
          <div class="f19-tab1-col">${col1}</div>
          <div class="f19-tab1-col">${col2}</div>
        </div>
      </div>
    `;

    atualizarStatus(status, `Estudando a ${info.titulo}! Toque em Voltar quando terminar.`);
    falar(info.fala);

    palco.querySelector('#f19-voltar-revisao').addEventListener('click', () => {
      cancelarAvancoPendente();
      aoVoltar();
    });
  }

  /* ========================================================================
     HELPER PARA ETAPAS DE QUIZ (AVANÇA SOMENTE APÓS TERMINAR A FALA!)
     ======================================================================== */
  function renderizarRodadasQuiz({ tituloEtapa, dicaCoruja, questoes, renderVisual, aoConcluirEtapa, layoutLadoALadoLandscape = false, classeExtraEtapa = '' }) {
    let idx = 0;

    function desenhar() {
      const q = questoes[idx];
      const opcoesEmbaralhadas = embaralhar(q.opcoes);

      const { palco, status } = criarLayoutBase(
        `${tituloEtapa} (${idx + 1} de ${questoes.length})`,
        dicaCoruja ? `🦉 ${dicaCoruja}` : '',
        false,
        classeExtraEtapa
      );

      palco.innerHTML = `
        <div class="f19-quiz-layout ${layoutLadoALadoLandscape ? 'f19-split-landscape' : ''}">
          <div class="f19-quiz-visual">
            ${renderVisual(q, idx)}
          </div>
          <div class="f19-quiz-controles">
            <div class="f19-pergunta-texto">${q.pergunta}</div>
            <div class="f19-opcoes-grid">
              ${opcoesEmbaralhadas
                .map(
                  (op) =>
                    `<button type="button" class="f19-btn-opcao" data-valor="${op}">${op}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      atualizarStatus(status, q.statusInicial || 'Toque na resposta correta!');
      falar(q.falaInicial);

      const botoes = palco.querySelectorAll('.f19-btn-opcao');
      let travado = false;

      botoes.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const escolhido = Number(btn.dataset.valor);

          if (escolhido === q.correto) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();

            palco.querySelectorAll('.f19-incognita').forEach((el) => {
              el.textContent = q.correto;
              el.classList.add('resolvida');
            });

            atualizarStatus(status, `🎉 ${q.falaAcerto}`, 'sucesso');
            falar(q.falaAcerto, () => {
              idx++;
              if (idx < questoes.length) {
                desenhar();
              } else {
                aoConcluirEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            atualizarStatus(status, `💡 ${q.falaErro}`, 'erro');
            falar(q.falaErro);
          }
        });
      });
    }

    desenhar();
  }

  /* ========================================================================
     ETAPA 0: CARTAZ ILUSTRADO "O QUE É MULTIPLICAR?" + TABUADA DO 1
     ======================================================================== */
  function renderizarEtapa0Introducao() {
    const falaIntro =
      'O que é multiplicar? Multiplicar é somar grupos iguais! Tanto faz somar os números repetidos ou multiplicá-los, o resultado será o mesmo, mas a multiplicação facilita quando temos muitos grupos iguais! Veja: 2 mais 2 mais 2 é igual a 6, ou 3 vezes 2 é igual a 6, onde 3 são os grupos e 2 é a quantidade em cada grupo. Podemos usar o sinal de vezes ou um pontinho. E na Tabuada do 1: multiplicar por 1 não muda o número! 1 vezes 4 é igual a 4!';

    const { palco, status } = criarLayoutBase('', '', false, 'f19-tela-intro-subida');

    const col1Tab1 = [1, 2, 3, 4, 5]
      .map((n) => `<div class="f19-t1-pill">1 × ${n} = ${n}</div>`)
      .join('');
    const col2Tab1 = [6, 7, 8, 9, 10]
      .map((n) => `<div class="f19-t1-pill">1 × ${n} = ${n}</div>`)
      .join('');

    palco.innerHTML = `
      <div class="f19-cartaz-intro">
        <div class="f19-cartaz-header">
          <div class="f19-cartaz-coruja-esq">${renderizarCorujaSVG(false)}</div>
          <div class="f19-cartaz-titulos">
            <div class="f19-cartaz-titulo-pill">O que é multiplicar?</div>
            <div class="f19-cartaz-sub-pill">Multiplicar é somar grupos iguais.</div>
          </div>
        </div>

        <div class="f19-cartaz-corpo">
          <div class="f19-quadro-esq">
            <div class="f19-sinais-row">
              <div class="f19-sinal-box azul"><strong>+</strong> juntar</div>
              <div class="f19-sinal-box roxo"><strong>×</strong> ou <strong>•</strong>:<br>multiplicar</div>
              <div class="f19-sinal-box azul"><strong>=</strong> é igual a</div>
            </div>

            <div class="f19-cestas-row">
              ${renderizarCestaMacaSVG()}
              <span class="f19-op-mais">+</span>
              ${renderizarCestaMacaSVG()}
              <span class="f19-op-mais">+</span>
              ${renderizarCestaMacaSVG()}
            </div>

            <div class="f19-comparacao-row">
              <div class="f19-eq-soma-pill">2 + 2 + 2 = 6</div>
              <div class="f19-eq-mult-wrap">
                <div class="f19-eq-mult-pill">
                  <span class="f19-num-grupos">3</span> × <span class="f19-num-cada">2</span> = 6
                </div>
                <div class="f19-legendas-setas">
                  <span class="f19-leg-grupos">↗ grupos</span>
                  <span class="f19-leg-cada">↖ em cada grupo</span>
                </div>
              </div>
            </div>

            <div class="f19-ponto-pill">Ou: <strong>3 • 2 = 6</strong> &nbsp;(tanto faz somar ou multiplicar!)</div>
          </div>

          <div class="f19-quadro-dir">
            <div class="f19-tab1-banner">Tabuada do 1</div>

            <div class="f19-tab1-top-visual">
              <div class="f19-morango-info">
                ${renderizarCestaMorangoSVG()}
                <span class="f19-grupo4-pill">1 grupo de 4</span>
                <span class="f19-eq1x4-pill">1 × 4 = 4</span>
              </div>

              <div class="f19-coruja-balao-wrap">
                <div class="f19-balao-coruja">Multiplicar por 1 não muda o número!</div>
                ${renderizarCorujaSVG(true)}
              </div>
            </div>

            <div class="f19-tab1-colunas">
              <div class="f19-tab1-col">${col1Tab1}</div>
              <div class="f19-tab1-col">${col2Tab1}</div>
            </div>
          </div>
        </div>

        <div class="f19-intro-acoes-bar">
          <button type="button" class="f19-btn-ouvir f19-btn-ouvir-intro" data-f19-acao="ouvir">
            🔊 Ouvir de novo
          </button>
          <button type="button" class="f19-btn-acao-primaria f19-btn-iniciar-cartaz" data-f19-acao="comecar-fase">
            👍 Entendi! Começar os Desafios
          </button>
        </div>
      </div>
    `;

    atualizarStatus(status, 'Leia ou ouça a explicação e toque em 👍 Entendi! Começar os Desafios!');
    falar(falaIntro);
  }

  /* ========================================================================
     ETAPA 1: ALIMENTANDO OS COELHOS
     ======================================================================== */
  function renderizarEtapa1Coelhos() {
    const rodadas = [
      { coelhos: 3, porCoelho: 2, opcoes: [6, 5, 8] },
      { coelhos: 2, porCoelho: 3, opcoes: [6, 5, 9] },
      { coelhos: 3, porCoelho: 4, opcoes: [12, 7, 10] },
      { coelhos: 4, porCoelho: 2, opcoes: [8, 6, 10] },
      { coelhos: 5, porCoelho: 2, opcoes: [10, 7, 12] }
    ];

    let rodadaIdx = 0;

    function iniciarRodada() {
      const r = rodadas[rodadaIdx];
      const totalCenouras = r.coelhos * r.porCoelho;
      let cenourasDistribuidas = 0;
      const slotsPorCoelho = Array(r.coelhos).fill(0);

      const { palco, status } = criarLayoutBase(
        `🐇 Etapa 1: Alimentando os Coelhos (${rodadaIdx + 1} de ${rodadas.length})`,
        `Arraste ou toque nas <strong>${totalCenouras} cenouras</strong>. Cada coelho deve receber <strong>${r.porCoelho}</strong>.`
      );

      const textoCenourasPorCoelho = r.porCoelho === 2 ? 'duas cenouras' : `${r.porCoelho} cenouras`;
      falar(`Temos ${r.coelhos} coelhos e ${totalCenouras} cenouras. Dê ${textoCenourasPorCoelho} para cada coelho!`);

      function renderizarCenario() {
        const todosAlimentados = cenourasDistribuidas === totalCenouras;

        const coelhosHTML = slotsPorCoelho
          .map((qtd, idxCoelho) => {
            const slotsHTML = Array.from({ length: r.porCoelho }, (_, sIdx) => {
              const preenchido = sIdx < qtd;
              return `<div class="f19-slot-cenoura ${preenchido ? 'cheio' : ''}" data-coelho="${idxCoelho}">${preenchido ? '🥕' : ''}</div>`;
            }).join('');

            return `
              <div class="f19-coelho-box ${qtd === r.porCoelho ? 'completo' : ''}" data-coelho="${idxCoelho}">
                ${renderizarCoelhoSVG(idxCoelho)}
                <div class="f19-coelho-slots">${slotsHTML}</div>
              </div>
            `;
          })
          .join('');

        const bandejaHTML = Array.from({ length: totalCenouras }, (_, i) => {
          const usada = i < cenourasDistribuidas;
          return `<button type="button" class="f19-item-cenoura ${usada ? 'usada' : ''}" draggable="${!usada}" data-idx="${i}" ${usada ? 'disabled' : ''}>🥕</button>`;
        }).join('');

        const somaStr = Array(r.coelhos).fill(r.porCoelho).join(' + ');
        const opcoesEmbaralhadas = embaralhar(r.opcoes);

        palco.innerHTML = `
          <div class="f19-coelhos-layout">
            <div class="f19-coelhos-esquerda">
              <div class="f19-coelhos-grid">${coelhosHTML}</div>
              <div class="f19-bandeja-cenouras" id="f19-bandeja-cenouras">
                ${bandejaHTML}
              </div>
            </div>

            <div class="f19-coelhos-direita">
              ${
                todosAlimentados
                  ? `
                  <div class="f19-equacao-box">
                    <span>Soma: ${somaStr} = <span class="f19-incognita">?</span></span>
                    <span class="f19-tag-mult">Multiplicação: ${r.coelhos} × ${r.porCoelho} = <span class="f19-incognita">?</span></span>
                  </div>
                  <div class="f19-pergunta-texto">Quantas cenouras existem ao todo? (${r.coelhos} × ${r.porCoelho})</div>
                  <div class="f19-opcoes-grid">
                    ${opcoesEmbaralhadas
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-valor="${op}">${op}</button>`
                      )
                      .join('')}
                  </div>
                `
                  : `
                  <div class="f19-aguardando-box">
                    <span>🥕 Cenouras entregues: <strong>${cenourasDistribuidas} / ${totalCenouras}</strong></span>
                    <small>Toque nas cenouras para alimentar cada coelho igualmente!</small>
                  </div>
                `
              }
            </div>
          </div>
        `;

        if (!todosAlimentados) {
          atualizarStatus(status, `Faltam ${totalCenouras - cenourasDistribuidas} cenoura(s).`);

          const entregarCenoura = (idxAlvo = -1) => {
            if (cenourasDistribuidas >= totalCenouras) return;
            let alvo = idxAlvo;
            if (alvo < 0 || slotsPorCoelho[alvo] >= r.porCoelho) {
              alvo = slotsPorCoelho.findIndex((qtd) => qtd < r.porCoelho);
            }
            if (alvo !== -1) {
              slotsPorCoelho[alvo]++;
              cenourasDistribuidas++;
              renderizarCenario();

              if (cenourasDistribuidas === totalCenouras) {
                const falaSoma = `Muito bem! Veja que são ${r.coelhos} coelhos e cada um recebeu ${textoCenourasPorCoelho}. Na soma, o ${r.porCoelho} é repetido ${r.coelhos} vezes, então na multiplicação será ${r.coelhos} vezes ${r.porCoelho}. Tanto faz somar ou multiplicar, o resultado é o mesmo! Quantas cenouras existem ao todo?`;
                falar(falaSoma);
              }
            }
          };

          palco.querySelectorAll('.f19-item-cenoura:not(.usada)').forEach((btn) => {
            btn.addEventListener('click', () => entregarCenoura());
            btn.addEventListener('dragstart', (e) => {
              e.dataTransfer.setData('text/plain', 'cenoura');
            });
          });

          palco.querySelectorAll('.f19-coelho-box').forEach((box) => {
            const idxC = Number(box.dataset.coelho);
            box.addEventListener('click', () => entregarCenoura(idxC));
            box.addEventListener('dragover', (e) => e.preventDefault());
            box.addEventListener('drop', (e) => {
              e.preventDefault();
              entregarCenoura(idxC);
            });
          });
        } else {
          atualizarStatus(status, 'Agora escolha o total de cenouras!');
          let travado = false;

          palco.querySelectorAll('.f19-btn-opcao').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (travado) return;
              const val = Number(btn.dataset.valor);
              if (val === totalCenouras) {
                travado = true;
                btn.classList.add('correta');
                tocarSomAcerto();

                palco.querySelectorAll('.f19-incognita').forEach((el) => {
                  el.textContent = totalCenouras;
                  el.classList.add('resolvida');
                });

                const msg = `Excelente! ${r.coelhos} vezes ${r.porCoelho} é igual a ${totalCenouras} cenouras!`;
                atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
                falar(msg, () => {
                  rodadaIdx++;
                  if (rodadaIdx < rodadas.length) {
                    iniciarRodada();
                  } else {
                    etapaAtual++;
                    renderizarEtapa();
                  }
                });
              } else {
                btn.classList.add('errada');
                btn.disabled = true;
                tocarSomErro();
                atualizarStatus(status, 'Conte todas as cenouras nos pratos dos coelhos e tente novamente!', 'erro');
                falar('Conte todas as cenouras nos pratos dos coelhos e tente novamente!');
              }
            });
          });
        }
      }

      renderizarCenario();
    }

    iniciarRodada();
  }

/* ========================================================================
     ETAPA 2: TEATRO DAS CADEIRAS (PALCO À ESQUERDA + COLUNAS DE FILAS NO DEITADO)
     ======================================================================== */
  function renderizarEtapa2Teatro() {
    const desafios = [
      { linhas: 4, colunas: 3, opcoes: [12, 7, 15] },
      { linhas: 3, colunas: 2, opcoes: [6, 5, 8] },
      { linhas: 4, colunas: 2, opcoes: [8, 6, 10] },
      { linhas: 5, colunas: 3, opcoes: [15, 8, 18] }
    ];

    let idx = 0;

    function iniciarDesafio() {
      const d = desafios[idx];
      const total = d.linhas * d.colunas;
      const grade = Array.from({ length: d.linhas }, () => Array(d.colunas).fill(false));

      const textoCadeiras = d.colunas === 2 ? 'duas cadeiras' : `${d.colunas} cadeiras`;

      const { palco, status } = criarLayoutBase(
        `🎭 Etapa 2: Teatro das Cadeiras (${idx + 1} de ${desafios.length})`,
        `🦉 Organização retangular: <strong>${d.linhas} filas × ${d.colunas} cadeiras</strong> em cada fila!`,
        false,
        'f19-etapa-teatro'
      );

      falar(`Monte ${d.linhas} filas com ${textoCadeiras} em cada fila no teatro!`);

      function renderizarGrade() {
        const preenchidas = grade.flat().filter(Boolean).length;
        const completo = preenchidas === total;
        const opcoesEmbaralhadas = embaralhar(d.opcoes);

        const filasHTML = grade
          .map(
            (fila, rIdx) => `
            <div class="f19-fila-nova-item">
              <span class="f19-fila-nova-tag">Fila ${rIdx + 1}:</span>
              <div class="f19-fila-nova-cadeiras">
                ${fila
                  .map(
                    (ocupada, cIdx) => `
                    <button type="button" class="f19-cadeira-nova-btn ${ocupada ? 'ocupada' : 'vazia'}" data-r="${rIdx}" data-c="${cIdx}">
                      ${ocupada ? renderizarPoltronaSVG() : '➕'}
                    </button>
                  `
                  )
                  .join('')}
              </div>
            </div>
          `
          )
          .join('');

        palco.innerHTML = `
          <div class="f19-teatro-novo-layout">
            <div class="f19-teatro-novo-esquerda">
              <div class="f19-palco-novo-box">${renderizarPalcoTeatroSVG()}</div>
              <div class="f19-teatro-nova-grade">${filasHTML}</div>
            </div>

            <div class="f19-teatro-novo-direita">
              ${
                !completo
                  ? `
                  <div class="f19-aguardando-box">
                    <span>🪑 Cadeiras colocadas: <strong>${preenchidas} / ${total}</strong></span>
                    <small>Toque nos espaços vazios ou use o botão abaixo:</small>
                  </div>
                  <button type="button" class="f19-btn-acao-primaria" id="f19-completar-teatro">
                    🪑 Completar cadeiras
                  </button>
                `
                  : `
                  <div class="f19-equacao-box">
                    <span class="f19-tag-mult">${d.linhas} filas × ${d.colunas} cadeiras = <span class="f19-incognita">?</span></span>
                  </div>
                  <div class="f19-pergunta-texto">Quantas cadeiras existem no teatro? (${d.linhas} × ${d.colunas})</div>
                  <div class="f19-opcoes-grid">
                    ${opcoesEmbaralhadas
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-valor="${op}">${op}</button>`
                      )
                      .join('')}
                  </div>
                `
              }
            </div>
          </div>
        `;

        if (!completo) {
          atualizarStatus(status, `Monte ${d.linhas} filas com ${d.colunas} cadeiras em cada fila!`);

          palco.querySelectorAll('.f19-cadeira-nova-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              const r = Number(btn.dataset.r);
              const c = Number(btn.dataset.c);
              if (!grade[r][c]) {
                grade[r][c] = true;
                renderizarGrade();
                if (grade.flat().every(Boolean)) {
                  falar(`Muito bem! Agora temos ${d.linhas} filas com ${textoCadeiras}. Quanto é ${d.linhas} vezes ${d.colunas}?`);
                }
              }
            });
          });

          const btnCompletar = palco.querySelector('#f19-completar-teatro');
          if (btnCompletar) {
            btnCompletar.addEventListener('click', () => {
              for (let r = 0; r < d.linhas; r++) {
                for (let c = 0; c < d.colunas; c++) {
                  grade[r][c] = true;
                }
              }
              renderizarGrade();
              falar(`Muito bem! Agora temos ${d.linhas} filas com ${textoCadeiras}. Quanto é ${d.linhas} vezes ${d.colunas}?`);
            });
          }
        } else {
          atualizarStatus(status, 'Toque no total de cadeiras!');
          let travado = false;

          palco.querySelectorAll('.f19-btn-opcao').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (travado) return;
              const val = Number(btn.dataset.valor);
              if (val === total) {
                travado = true;
                btn.classList.add('correta');
                tocarSomAcerto();

                palco.querySelectorAll('.f19-incognita').forEach((el) => {
                  el.textContent = total;
                  el.classList.add('resolvida');
                });

                const msg = `Isso mesmo! ${d.linhas} vezes ${d.colunas} é igual a ${total} cadeiras!`;
                atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
                falar(msg, () => {
                  idx++;
                  if (idx < desafios.length) {
                    iniciarDesafio();
                  } else {
                    etapaAtual++;
                    renderizarEtapa();
                  }
                });
              } else {
                btn.classList.add('errada');
                btn.disabled = true;
                tocarSomErro();
                atualizarStatus(status, 'Conte as cadeiras fila por fila e tente novamente!', 'erro');
                falar('Conte as cadeiras fila por fila e tente novamente!');
              }
            });
          });
        }
      }

      renderizarGrade();
    }

    iniciarDesafio();
  }

  /* ========================================================================
     ETAPA 3: MÁQUINA DO DOBRO LIVRE E ANIMADA
     ======================================================================== */
  function renderizarEtapa3MaquinaDobro() {
    let rodadasConcluidas = 0;
    const metaRodadas = 4;

    function iniciarRodadaLivre() {
      let colocados = 0;
      let prontoParaPergunta = false;
      let animandoSaida = false;
      let concluidoRodada = false;

      const { palco, status } = criarLayoutBase(
        `⚙️ Etapa 3: Máquina do Dobro (${Math.min(rodadasConcluidas + 1, metaRodadas)} de ${metaRodadas})`,
        `🦉 Coloque <strong>quantos bloquinhos você quiser</strong> na esteira (de 1 a 10) e aperte <strong>Passar na Máquina</strong>!`
      );

      falar('Escolha quantos bloquinhos você quiser colocar na esteira da Máquina do Dobro e depois aperte em Passar na Máquina!');

      function gerarOpcoesDobro(n) {
        const dobro = n * 2;
        const distrator1 = n + 2 === dobro ? n + 3 : n + 2;
        const distrator2 = dobro + 2;
        return embaralhar([dobro, distrator1, distrator2]);
      }

      function renderizarMaquina() {
        const dobro = colocados * 2;
        const opcoes = prontoParaPergunta ? gerarOpcoesDobro(colocados) : [];

        const blocosDisponiveisHTML = Array.from({ length: 10 }, (_, i) => {
          const usado = i < colocados;
          return `<button type="button" class="f19-bloco-btn ${usado ? 'usado' : ''}" data-i="${i}" ${usado || prontoParaPergunta ? 'disabled' : ''}></button>`;
        }).join('');

        const blocosEntradaHTML = Array.from({ length: colocados }, () => `<span class="f19-bloco-esteira"></span>`).join('');

        const blocosCaixaHTML =
          animandoSaida || concluidoRodada
            ? Array.from(
                { length: dobro },
                (_, bIdx) =>
                  `<span class="f19-bloco-esteira saida caindo" style="animation-delay:${bIdx * 55}ms;"></span>`
              ).join('')
            : `<span class="f19-interrogacao-maq f19-incognita">?</span>`;

        palco.innerHTML = `
          <div class="f19-maq-layout">
            <div class="f19-maq-esquerda">
              <div class="f19-bandeja-blocos">
                <div class="f19-bandeja-topo">
                  <span>Bloquinhos na esteira: <strong>${colocados}</strong></span>
                  <button type="button" class="f19-btn-zerar" id="f19-zerar-maq" ${colocados === 0 || animandoSaida || concluidoRodada ? 'disabled' : ''}>↺ Zerar</button>
                </div>
                <div class="f19-blocos-grid f19-grid-10">${blocosDisponiveisHTML}</div>
              </div>

              <div class="f19-maquina-esteira">
                <div class="f19-visor-maq entrada">
                  <small>ENTRA (${colocados})</small>
                  <div class="f19-esteira-itens ${colocados > 5 ? 'duas-linhas' : ''} ${animandoSaida ? 'entrando-maq' : ''}">${blocosEntradaHTML || '—'}</div>
                  <div class="f19-rolos-esteira"><span></span><span></span><span></span></div>
                </div>

                <div class="f19-engrenagem-maq ${animandoSaida ? 'girando' : ''}">
                  <div class="f19-luz-maq"></div>
                  <strong>DOBRO<br>(× 2)</strong>
                  <div class="f19-engrenagens-icone">⚙️⚙️</div>
                </div>

                <div class="f19-caixa-coletora ${animandoSaida || concluidoRodada ? 'ativa' : ''}">
                  <small>CAIXA (2 × ${colocados || '?'})</small>
                  <div class="f19-caixa-interior">${blocosCaixaHTML}</div>
                </div>
              </div>
            </div>

            <div class="f19-maq-direita">
              ${
                prontoParaPergunta
                  ? `
                  <div class="f19-pergunta-texto">
                    Você colocou <strong>${colocados}</strong> ${colocados === 1 ? 'bloquinho' : 'bloquinhos'}. Depois que passar pela máquina do dobro, quantos sairão? (2 × ${colocados} = <span class="f19-incognita">?</span>)
                  </div>
                  <div class="f19-opcoes-grid">
                    ${opcoes
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-valor="${op}" ${concluidoRodada ? 'disabled' : ''}>${op}</button>`
                      )
                      .join('')}
                  </div>
                `
                  : `
                  <div class="f19-aguardando-box">
                    <span>🧱 Colocados: <strong>${colocados}</strong> ${colocados === 1 ? 'bloquinho' : 'bloquinhos'}</span>
                    <small>Toque nos bloquinhos amarelos para escolher a quantidade!</small>
                  </div>
                  <button type="button" class="f19-btn-acao-primaria" id="f19-iniciar-esteira" ${colocados === 0 ? 'disabled' : ''}>
                    ⚙️ Passar na Máquina!
                  </button>
                `
              }
            </div>
          </div>
        `;

        const btnZerar = palco.querySelector('#f19-zerar-maq');
        if (btnZerar) {
          btnZerar.addEventListener('click', () => {
            colocados = 0;
            prontoParaPergunta = false;
            renderizarMaquina();
          });
        }

        if (!prontoParaPergunta) {
          atualizarStatus(
            status,
            colocados === 0
              ? 'Toque nos bloquinhos amarelos para colocar na esteira!'
              : `Você escolheu ${colocados}! Toque em "Passar na Máquina!"`
          );

          palco.querySelectorAll('.f19-bloco-btn:not(.usado)').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (colocados < 10) {
                colocados++;
                renderizarMaquina();
              }
            });
          });

          const btnPassar = palco.querySelector('#f19-iniciar-esteira');
          if (btnPassar) {
            btnPassar.addEventListener('click', () => {
              if (colocados === 0) return;
              prontoParaPergunta = true;
              renderizarMaquina();
              const palavraBloquinho = colocados === 1 ? 'bloquinho' : 'bloquinhos';
              falar(`Você colocou ${colocados} ${palavraBloquinho}. Depois que passar pela máquina do dobro, quantos sairão?`);
            });
          }
        } else {
          atualizarStatus(status, 'Escolha quantos bloquinhos sairão na caixa!');
          let travado = false;

          palco.querySelectorAll('.f19-btn-opcao').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (travado) return;
              const val = Number(btn.dataset.valor);
              if (val === dobro) {
                travado = true;
                animandoSaida = true;
                concluidoRodada = true;
                tocarSomAcerto();
                renderizarMaquina();

                palco.querySelectorAll('.f19-btn-opcao').forEach((b) => {
                  if (Number(b.dataset.valor) === dobro) b.classList.add('correta');
                });
                palco.querySelectorAll('.f19-incognita').forEach((el) => {
                  el.textContent = dobro;
                  el.classList.add('resolvida');
                });

                const msg = `Muito bem! Entraram ${colocados} e saíram ${dobro} na caixa! O dobro de ${colocados} é ${dobro}!`;
                atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
                falar(msg, () => {
                  rodadasConcluidas++;
                  if (rodadasConcluidas < metaRodadas) {
                    iniciarRodadaLivre();
                  } else {
                    renderizarConclusaoMaquina();
                  }
                });
              } else {
                btn.classList.add('errada');
                btn.disabled = true;
                tocarSomErro();
                atualizarStatus(status, `Dobrar é somar ${colocados} + ${colocados}. Tente de novo!`, 'erro');
                falar(`Dobrar é somar ${colocados} mais ${colocados}. Tente de novo!`);
              }
            });
          });
        }
      }

      renderizarMaquina();
    }

    function renderizarConclusaoMaquina() {
      const { palco, status } = criarLayoutBase(
        '⚙️ Máquina do Dobro Concluída!',
        '🦉 Você testou a Máquina do Dobro! Quer continuar testando ou seguir para a Tabuada do 2?'
      );

      palco.innerHTML = `
        <div class="f19-conclusao-etapa-box">
          <p>Você completou <strong>${metaRodadas} experiências</strong> na Máquina do Dobro!</p>
          <div class="f19-acoes-duplas">
            <button type="button" class="f19-btn-secundario" id="f19-repetir-maq">
              🔁 Testar mais números
            </button>
            <button type="button" class="f19-btn-acao-primaria" id="f19-avancar-maq">
              🐇 Ir para a Tabuada do 2
            </button>
          </div>
        </div>
      `;

      atualizarStatus(status, 'Escolha se deseja testar mais números ou avançar!');
      falar('Parabéns! Você completou a Máquina do Dobro! Quer testar mais números ou seguir para a Tabuada do 2?');

      palco.querySelector('#f19-repetir-maq').addEventListener('click', () => {
        rodadasConcluidas = 0;
        iniciarRodadaLivre();
      });

      palco.querySelector('#f19-avancar-maq').addEventListener('click', () => {
        etapaAtual++;
        renderizarEtapa();
      });
    }

    iniciarRodadaLivre();
  }

  /* ========================================================================
     ETAPA 4: TABUADA DO 2 (RESPONSIVO NO CELULAR DEITADO)
     ======================================================================== */
  function renderizarEtapa4Tabuada2() {
    const coresArcos = [
      '#ef4444',
      '#3b82f6',
      '#22c55e',
      '#a855f7',
      '#f59e0b',
      '#ec4899',
      '#06b6d4',
      '#84cc16',
      '#f97316',
      '#6366f1'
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
      layoutLadoALadoLandscape: true,
      classeExtraEtapa: 'f19-etapa-tab2',
      renderVisual: (q) => {
        const temVolta = q.mult > 6;

        const paresHTML = Array.from({ length: q.mult }, (_, parIdx) => {
          const cor = coresArcos[parIdx % coresArcos.length];
          const valorNoFimDaCor = (parIdx + 1) * 2;
          const ehUltimo = parIdx === q.mult - 1;
          const segundaLinha = parIdx >= 6;

          return `
            <div class="f19-par-pulo ${segundaLinha ? 'linha-volta' : ''}">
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
            <div class="f19-gramado-pulos ${temVolta ? 'com-volta' : ''}">
              <div class="f19-coelho-corredor">${renderizarCoelhoSVG(0)}</div>
              <div class="f19-pares-container ${temVolta ? 'com-volta' : ''}">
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
     ETAPA 5: FOGUETES ESPACIAIS (TRIPLO = × 3)
     ======================================================================== */
  function renderizarEtapa5Triplo() {
    const questoes = [
      { mult: 4, correto: 12, opcoes: [12, 7, 15] },
      { mult: 2, correto: 6, opcoes: [6, 5, 9] },
      { mult: 3, correto: 9, opcoes: [9, 6, 12] },
      { mult: 5, correto: 15, opcoes: [15, 13, 18] },
      { mult: 6, correto: 18, opcoes: [18, 15, 21] },
      { mult: 7, correto: 21, opcoes: [21, 18, 24] }
    ].map((item) => ({
      ...item,
      pergunta: `${item.mult} foguetes com 3 alienígenas cada (Triplo de ${item.mult}). Quantos alienígenas ao todo?`,
      falaInicial: `Triplo significa multiplicar por 3! Temos ${item.mult} foguetes com 3 alienígenas em cada um. Quanto é o triplo de ${item.mult}?`,
      falaAcerto: `Perfeito! O triplo de ${item.mult} é ${item.correto}!`,
      falaErro: `Cada foguete tem 3 alienígenas. Conte de 3 em 3!`
    }));

    let idx = 0;

    function desenharFoguetes() {
      const q = questoes[idx];
      const opcoesEmbaralhadas = embaralhar(q.opcoes);

      const { palco, status } = criarLayoutBase(
        `🚀 Etapa 5: Foguetes Espaciais (O Triplo) (${idx + 1} de ${questoes.length})`,
        `🦉 Triplo = multiplicar por 3 (3 grupos iguais)`,
        false,
        `f19-etapa-foguetes f19-foguetes-${q.mult}`
      );

      const cardsHTML = Array.from(
        { length: q.mult },
        (_, i) => `
          <div class="f19-grupo-card f19-foguete-card">
            ${renderizarFogueteComAliensSVG()}
            <div class="f19-grupo-label">Foguete ${i + 1} (3 aliens)</div>
          </div>
        `
      ).join('');

      palco.innerHTML = `
        <div class="f19-quiz-layout f19-split-landscape f19-foguetes-layout">
          <div class="f19-quiz-visual">
            <div class="f19-grupos-grid f19-foguetes-grid">${cardsHTML}</div>
          </div>
          <div class="f19-quiz-controles">
            <div class="f19-equacao-box f19-eq-foguetes">
              <span>Triplo de ${q.mult}:</span>
              <span class="f19-tag-mult">${q.mult} × 3 = <span class="f19-incognita">?</span></span>
            </div>
            <div class="f19-pergunta-texto">${q.pergunta}</div>
            <div class="f19-opcoes-grid">
              ${opcoesEmbaralhadas
                .map(
                  (op) =>
                    `<button type="button" class="f19-btn-opcao" data-valor="${op}">${op}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      atualizarStatus(status, 'Toque na resposta correta!');
      falar(q.falaInicial);

      const botoes = palco.querySelectorAll('.f19-btn-opcao');
      let travado = false;

      botoes.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const escolhido = Number(btn.dataset.valor);

          if (escolhido === q.correto) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();

            palco.querySelectorAll('.f19-incognita').forEach((el) => {
              el.textContent = q.correto;
              el.classList.add('resolvida');
            });

            atualizarStatus(status, `🎉 ${q.falaAcerto}`, 'sucesso');
            falar(q.falaAcerto, () => {
              idx++;
              if (idx < questoes.length) {
                desenharFoguetes();
              } else {
                etapaAtual++;
                renderizarEtapa();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            atualizarStatus(status, `💡 ${q.falaErro}`, 'erro');
            falar(q.falaErro);
          }
        });
      });
    }

    desenharFoguetes();
  }

  /* ========================================================================
     ETAPA 6: ESTAÇÃO ESPACIAL (TABUADA DO 3)
     ======================================================================== */
  function renderizarEtapa6Tabuada3() {
    const questoes = [
      { mult: 2, correto: 6, opcoes: [6, 5, 9] },
      { mult: 3, correto: 9, opcoes: [9, 6, 12] },
      { mult: 4, correto: 12, opcoes: [12, 10, 15] },
      { mult: 5, correto: 15, opcoes: [15, 12, 18] },
      { mult: 6, correto: 18, opcoes: [18, 16, 21] }
    ].map((item) => ({
      ...item,
      pergunta: `Estação Espacial: ${item.mult} esquadrões com 3 ônibus espaciais cada (${item.mult} × 3). Total de naves?`,
      falaInicial: `Na Estação Espacial há ${item.mult} esquadrões com 3 ônibus espaciais cada. Quanto é ${item.mult} vezes 3?`,
      falaAcerto: `Excelente! ${item.mult} vezes 3 é igual a ${item.correto}!`,
      falaErro: `Some de 3 em 3 para descobrir o total de ônibus espaciais!`
    }));

    renderizarRodadasQuiz({
      tituloEtapa: '🛸 Etapa 6: Estação Espacial (Tabuada do 3)',
      dicaCoruja: 'Na tabuada do 3, somamos de 3 em 3: 3, 6, 9, 12, 15, 18...',
      questoes,
      layoutLadoALadoLandscape: true,
      renderVisual: (q) => {
        const cardsHTML = Array.from(
          { length: q.mult },
          (_, i) => `
            <div class="f19-grupo-card f19-esquadrao-card">
              <div class="f19-onibus-trio">
                ${renderizarOnibusEspacialSVG()}
                ${renderizarOnibusEspacialSVG()}
                ${renderizarOnibusEspacialSVG()}
              </div>
              <div class="f19-grupo-label">Esquadrão ${i + 1}</div>
            </div>
          `
        ).join('');

        return `
          <div class="f19-grupos-grid f19-grid-compacto">${cardsHTML}</div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.mult} × 3 = <span class="f19-incognita">?</span></span>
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
     ETAPA 7: REVISÃO DA PARTE 1 (CARDS CLICÁVEIS ABREM CARTAZ DE CADA TABUADA)
     ======================================================================== */
  function renderizarEtapa7RevisaoCheckpoint() {
    const todasRevisadas = revisadasParte1.has(1) && revisadasParte1.has(2) && revisadasParte1.has(3);

    const falaRevisao = todasRevisadas
      ? 'Você já fez a revisão da tabuada do 1, 2 e 3. Pode Salvar o Progresso e ir para a Parte 2.'
      : 'Antes de salvar seu progresso, vamos relembrar o que já aprendemos! Toque em qualquer quadro da Tabuada do 1, do 2 ou do 3 para ver a tabuada completa! Depois, toque no botão verde para ir para a Parte 2!';

    const { palco, status } = criarLayoutBase(
      '📘 Revisão da Parte 1 (Antes do Checkpoint)',
      todasRevisadas
        ? '🦉 Você já revisou as tabuadas do 1, 2 e 3! Salve o progresso para ir para a Parte 2!'
        : '🦉 Toque em um quadro para abrir a tabuada completa!'
    );

    palco.innerHTML = `
      <div class="f19-revisao-grid">
        <button type="button" class="f19-rev-card f19-rev-clicavel ${revisadasParte1.has(1) ? 'revisada' : ''}" data-tabuada="1">
          <strong>1️⃣ Tabuada do 1 ${revisadasParte1.has(1) ? '✅' : '🔍'}</strong>
          <span>O número continua igual.<br>Ex.: <em>1 × 7 = 7</em></span>
        </button>
        <button type="button" class="f19-rev-card f19-rev-clicavel ${revisadasParte1.has(2) ? 'revisada' : ''}" data-tabuada="2">
          <strong>2️⃣ Tabuada do 2 (Dobro) ${revisadasParte1.has(2) ? '✅' : '🔍'}</strong>
          <span>Pulos de 2 em 2 (sempre PAR).<br>Ex.: <em>4 × 2 = 8</em></span>
        </button>
        <button type="button" class="f19-rev-card f19-rev-clicavel ${revisadasParte1.has(3) ? 'revisada' : ''}" data-tabuada="3">
          <strong>3️⃣ Tabuada do 3 (Triplo) ${revisadasParte1.has(3) ? '✅' : '🔍'}</strong>
          <span>3 grupos iguais (de 3 em 3).<br>Ex.: <em>4 × 3 = 12</em></span>
        </button>
      </div>

      <button type="button" class="f19-btn-acao-primaria" data-f19-acao="ir-checkpoint">
        🏅 Salvar Progresso e Ir para a Parte 2!
      </button>
    `;

    atualizarStatus(
      status,
      todasRevisadas
        ? 'Você já revisou as tabuadas do 1, 2 e 3! Pode salvar e ir para a Parte 2!'
        : 'Toque em uma tabuada para ver detalhes ou salve seu progresso!'
    );
    falar(falaRevisao);

    palco.querySelectorAll('.f19-rev-clicavel').forEach((card) => {
      card.addEventListener('click', () => {
        const num = Number(card.dataset.tabuada);
        revisadasParte1.add(num);
        renderizarModalTabuada(num, renderizarEtapa7RevisaoCheckpoint);
      });
    });
  }

  /* ========================================================================
     ETAPA 8: OFICINA DOS ROBÔS (TABUADA DO 4 - SEM REPETIR "PARTE 2 DESBLOQUEADA")
     ======================================================================== */
  function renderizarEtapa8Tabuada4() {
    const questoes = [
      { mult: 2, correto: 8, opcoes: [8, 6, 10] },
      { mult: 3, correto: 12, opcoes: [12, 9, 16] },
      { mult: 4, correto: 16, opcoes: [16, 12, 20] },
      { mult: 5, correto: 20, opcoes: [20, 16, 24] },
      { mult: 6, correto: 24, opcoes: [24, 20, 28] }
    ].map((item, idx) => ({
      ...item,
      pergunta: `Oficina dos Robôs: ${item.mult} robôs com 4 parafusos cada (${item.mult} × 4). Quantos parafusos?`,
      falaInicial:
        idx === 0
          ? `Parte 2 desbloqueada! Na Oficina dos Robôs, temos ${item.mult} robôs com 4 parafusos em cada um. Quanto é ${item.mult} vezes 4?`
          : `Na Oficina dos Robôs, temos ${item.mult} robôs com 4 parafusos em cada um. Quanto é ${item.mult} vezes 4?`,
      falaAcerto: `Ótimo! ${item.mult} vezes 4 é igual a ${item.correto} parafusos!`,
      falaErro: `Conte os parafusos de 4 em 4!`
    }));

    renderizarRodadasQuiz({
      tituloEtapa: '🤖 Etapa 8: Oficina dos Robôs (Tabuada do 4)',
      dicaCoruja: 'Na tabuada do 4, contamos de 4 em 4: 4, 8, 12, 16, 20, 24...',
      questoes,
      layoutLadoALadoLandscape: true,
      renderVisual: (q) => {
        const cardsHTML = Array.from(
          { length: q.mult },
          (_, i) => `
            <div class="f19-grupo-card">
              <div class="f19-grupo-itens">🔩🔩<br>🔩🔩</div>
              <div class="f19-grupo-label">Robô ${i + 1}</div>
            </div>
          `
        ).join('');

        return `
          <div class="f19-grupos-grid">${cardsHTML}</div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.mult} × 4 = <span class="f19-incognita">?</span></span>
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
     ETAPA 9: RODINHAS DE CARRO (RESPONSIVO NO CELULAR PARA 4 E 5 CARROS)
     ======================================================================== */
  function renderizarEtapa9RodinhasCarro() {
    const coresCarros = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'];

    const questoes = [
      { mult: 2, correto: 8, opcoes: [8, 6, 10] },
      { mult: 3, correto: 12, opcoes: [12, 8, 16] },
      { mult: 4, correto: 16, opcoes: [16, 12, 20] },
      { mult: 5, correto: 20, opcoes: [20, 16, 24] }
    ].map((item) => {
      const somaRodas = Array(item.mult).fill(4).join(' + ');
      return {
        ...item,
        somaRodas,
        pergunta: `Cada carro tem 4 rodas (🚗 = 4 rodas). Quantas rodas têm ${item.mult} carros? (${somaRodas})`,
        falaInicial: `Cada carro tem 4 rodas! Veja os ${item.mult} carros na pista. Quantas rodas têm ${item.mult} carros ao todo?`,
        falaAcerto: `Isso mesmo! ${somaRodas} é igual a ${item.correto}! ${item.mult} carros têm ${item.correto} rodas!`,
        falaErro: `Cada carro tem 4 rodas. Some de 4 em 4: 4, 8, 12, 16, 20!`
      };
    });

    renderizarRodadasQuiz({
      tituloEtapa: '🚗 Etapa 9: Rodinhas de Carro (Tabuada do 4)',
      dicaCoruja: '🚗 = 4 rodas! Observe como aumentamos de 4 em 4 a cada novo carro!',
      questoes,
      layoutLadoALadoLandscape: true,
      classeExtraEtapa: 'f19-etapa-carros',
      renderVisual: (q) => {
        const carrosHTML = Array.from({ length: q.mult }, (_, i) => {
          const cor = coresCarros[i % coresCarros.length];
          const acumulado = (i + 1) * 4;
          const ehUltimo = i === q.mult - 1;
          return `
            <div class="f19-grupo-card f19-carro-card">
              ${renderizarCarroComRodasSVG(cor)}
              <div class="f19-grupo-label">Carro ${i + 1}</div>
              <div class="f19-carro-acumulado ${ehUltimo ? 'alvo' : ''}">
                ${ehUltimo ? `<span class="f19-incognita">?</span> rodas` : `${acumulado} rodas`}
              </div>
            </div>
          `;
        }).join('');

        return `
          <div class="f19-grupos-grid f19-carros-grid f19-carros-${q.mult}">${carrosHTML}</div>
          <div class="f19-equacao-box">
            <span>${q.somaRodas}</span>
            <span class="f19-tag-mult">${q.mult} × 4 = <span class="f19-incognita">?</span></span>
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
     ETAPA 10: MÃOZINHA MÁGICA ("DUAS MÃOS" CORRIGIDO)
     ======================================================================== */
  function renderizarEtapa10Quintuplo() {
    const questoes = [
      { mult: 2, correto: 10, opcoes: [10, 7, 15] },
      { mult: 3, correto: 15, opcoes: [15, 10, 20] },
      { mult: 4, correto: 20, opcoes: [20, 15, 25] },
      { mult: 5, correto: 25, opcoes: [25, 20, 30] },
      { mult: 6, correto: 30, opcoes: [30, 25, 35] }
    ].map((item, idx) => {
      const textoMaos = item.mult === 2 ? 'duas mãos' : `${item.mult} mãos`;
      return {
        ...item,
        pergunta: `${item.mult} mãos com 5 dedos cada (Quíntuplo de ${item.mult}). Quantos dedos ao todo?`,
        falaInicial:
          idx === 0
            ? `Você sabe o que é quíntuplo? Quíntuplo significa multiplicar por 5, ou seja, 5 grupos iguais! Temos ${textoMaos} com 5 dedos cada. Quanto é o quíntuplo de ${item.mult}?`
            : `Temos ${textoMaos} com 5 dedos cada. Quanto é o quíntuplo de ${item.mult}?`,
        falaAcerto: `Show! O quíntuplo de ${item.mult} é ${item.correto}!`,
        falaErro: `Quíntuplo é multiplicar por 5! Conte de 5 em 5 dedos!`
      };
    });

    renderizarRodadasQuiz({
      tituloEtapa: '🖐️ Etapa 10: Mãozinha Mágica (O Quíntuplo)',
      dicaCoruja: 'Quíntuplo = multiplicar por 5 (5 grupos iguais, como 5 dedos em cada mão!)',
      questoes,
      layoutLadoALadoLandscape: true,
      renderVisual: (q) => {
        const cardsHTML = Array.from(
          { length: q.mult },
          (_, i) => `
            <div class="f19-grupo-card">
              <div class="f19-grupo-itens">🖐️</div>
              <div class="f19-grupo-label">Mão ${i + 1} (5 dedos)</div>
            </div>
          `
        ).join('');

        return `
          <div class="f19-grupos-grid">${cardsHTML}</div>
          <div class="f19-equacao-box">
            <span>Quíntuplo de ${q.mult}:</span>
            <span class="f19-tag-mult">${q.mult} × 5 = <span class="f19-incognita">?</span></span>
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
     ETAPA 11: COLETANDO MOEDAS (RESPONSIVO NO CELULAR DEITADO)
     ======================================================================== */
  function renderizarEtapa11Tabuada5() {
    const questoes = [
      { mult: 7, correto: 35, opcoes: [35, 30, 40] },
      { mult: 8, correto: 40, opcoes: [40, 35, 45] },
      { mult: 9, correto: 45, opcoes: [45, 40, 50] },
      { mult: 10, correto: 50, opcoes: [50, 45, 55] }
    ].map((item) => {
      const anterior = (item.mult - 1) * 5;
      return {
        ...item,
        anterior,
        pergunta: `O personagem deu ${item.mult} pulos de 5 em 5. Quanto é ${item.mult} × 5?`,
        falaInicial: `Na tabuada do 5, todos os resultados terminam em 0 ou 5! Dica: olhando para o bloco anterior, que vale ${anterior}, e somando 5, você também encontra o resultado! Quanto é ${item.mult} vezes 5?`,
        falaAcerto: `Perfeito! ${anterior} mais 5 é igual a ${item.correto}! ${item.mult} vezes 5 é ${item.correto}!`,
        falaErro: `Olhe o número anterior (${anterior}) e some 5 para achar o próximo!`
      };
    });

    renderizarRodadasQuiz({
      tituloEtapa: '🪙 Etapa 11: Coletando Moedas (Tabuada do 5)',
      dicaCoruja: 'Dica: Olhe para o bloco anterior e some +5 para encontrar o próximo resultado!',
      questoes,
      layoutLadoALadoLandscape: true,
      renderVisual: (q) => {
        const pulosHTML = Array.from({ length: q.mult }, (_, i) => {
          const val = (i + 1) * 5;
          const ehUltimo = i === q.mult - 1;
          const ehAnterior = i === q.mult - 2;
          return `<div class="f19-pulo-item ${ehUltimo ? 'alvo' : ''} ${ehAnterior ? 'anterior-destaque' : ''}">🪙<br>${ehUltimo ? `<span class="f19-incognita">?</span>` : val}</div>`;
        }).join('');

        return `
          <div class="f19-trilha-pulos">${pulosHTML}</div>
          <div class="f19-equacao-box">
            <span>Bloco anterior: <strong>${q.anterior}</strong> + 5 =</span>
            <span class="f19-tag-mult">${q.mult} × 5 = <span class="f19-incognita">?</span></span>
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
     ETAPA 12: DESAFIO DOS AGRUPAMENTOS
     ======================================================================== */
  function renderizarEtapa12DesafioMisto() {
    const questoes = [
      { a: 6, b: 2, emoji: '🍒', correto: 12, opcoes: [12, 8, 14] },
      { a: 7, b: 3, emoji: '⭐', correto: 21, opcoes: [21, 18, 24] },
      { a: 6, b: 4, emoji: '🍀', correto: 24, opcoes: [24, 20, 28] },
      { a: 5, b: 7, emoji: '🪙', correto: 35, opcoes: [35, 30, 40] },
      { a: 8, b: 2, emoji: '👟', correto: 16, opcoes: [16, 10, 18] },
      { a: 5, b: 4, emoji: '🖐️', correto: 20, opcoes: [20, 15, 25] }
    ].map((item, idx) => ({
      ...item,
      pergunta: `Desafio dos Agrupamentos: Quanto é ${item.a} × ${item.b}?`,
      falaInicial:
        idx === 0
          ? `Chegou o Desafio dos Agrupamentos! Aqui vamos misturar todas as tabuadas que você aprendeu: do 2, do 3, do 4 e do 5! Observe os grupos na tela e descubra: quanto é ${item.a} vezes ${item.b}?`
          : `Desafio dos Agrupamentos! Observe os ${item.a} grupos de ${item.b} itens e calcule: quanto é ${item.a} vezes ${item.b}?`,
      falaAcerto: `Mandou bem! ${item.a} vezes ${item.b} é igual a ${item.correto}!`,
      falaErro: `Conte quantos grupos existem e quantos itens há em cada grupo!`
    }));

    renderizarRodadasQuiz({
      tituloEtapa: '🧩 Etapa 12: Desafio dos Agrupamentos',
      dicaCoruja: 'Misturando as tabuadas do 2, 3, 4 e 5! Observe os grupos e multiplique!',
      questoes,
      layoutLadoALadoLandscape: true,
      renderVisual: (q) => {
        const cardsHTML = Array.from(
          { length: q.a },
          () => `
            <div class="f19-grupo-card f19-misto-card">
              <div class="f19-grupo-itens">${q.emoji.repeat(Math.min(q.b, 5))}${q.b > 5 ? `+${q.b - 5}` : ''}</div>
              <div class="f19-grupo-label">${q.b} itens</div>
            </div>
          `
        ).join('');

        return `
          <div class="f19-grupos-grid f19-grid-compacto">${cardsHTML}</div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.a} × ${q.b} = <span class="f19-incognita">?</span></span>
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
     ETAPA 13: REVISÃO DA PARTE 2 (ANTES DO CHEFE FINAL)
     ======================================================================== */
  function renderizarEtapa13RevisaoParte2() {
    const todasRevisadas = revisadasParte2.has(4) && revisadasParte2.has(5);

    const falaRevisao2 = todasRevisadas
      ? 'Você já fez a revisão da tabuada do 4 e do 5. Pode Enfrentar o Chefe Final!'
      : 'Antes de enfrentar o Chefe Final na Torre da Multiplicação, vamos revisar a Parte 2! Toque no quadro da Tabuada do 4 ou da Tabuada do 5 para ver a tabuada completa! Quando estiver pronto, toque em Enfrentar o Chefe Final!';

    const { palco, status } = criarLayoutBase(
      '📘 Revisão da Parte 2 (Antes do Chefe Final)',
      todasRevisadas
        ? '🦉 Você já revisou as tabuadas do 4 e do 5! Pode enfrentar o Chefe Final!'
        : '🦉 Toque em um quadro para abrir a tabuada completa!'
    );

    palco.innerHTML = `
      <div class="f19-revisao-grid">
        <button type="button" class="f19-rev-card f19-rev-clicavel ${revisadasParte2.has(4) ? 'revisada' : ''}" data-tabuada="4">
          <strong>4️⃣ Tabuada do 4 ${revisadasParte2.has(4) ? '✅' : '🔍'}</strong>
          <span>Contamos de 4 em 4 (4 rodas).<br>Ex.: <em>3 × 4 = 12</em></span>
        </button>
        <button type="button" class="f19-rev-card f19-rev-clicavel ${revisadasParte2.has(5) ? 'revisada' : ''}" data-tabuada="5">
          <strong>5️⃣ Tabuada do 5 (Quíntuplo) ${revisadasParte2.has(5) ? '✅' : '🔍'}</strong>
          <span>De 5 em 5 (termina em 0 ou 5).<br>Ex.: <em>4 × 5 = 20</em></span>
        </button>
      </div>

      <button type="button" class="f19-btn-acao-primaria" data-f19-acao="ir-chefe-final">
        🏰 Enfrentar o Chefe Final!
      </button>
    `;

    atualizarStatus(
      status,
      todasRevisadas
        ? 'Você já revisou as tabuadas do 4 e do 5! Toque em Enfrentar o Chefe Final!'
        : 'Toque em uma tabuada para revisar ou vá para o Chefe Final!'
    );
    falar(falaRevisao2);

    palco.querySelectorAll('.f19-rev-clicavel').forEach((card) => {
      card.addEventListener('click', () => {
        const num = Number(card.dataset.tabuada);
        revisadasParte2.add(num);
        renderizarModalTabuada(num, renderizarEtapa13RevisaoParte2);
      });
    });
  }

/* ========================================================================
     ETAPA 14: CHEFE FINAL — TORRE DA MULTIPLICAÇÃO
     ======================================================================== */
  function renderizarEtapa14ChefeFinal() {
    const desafiosChefe = [
      { texto: 'Qual é o DOBRO de 9? (2 × 9)', falaTexto: 'Qual é o DOBRO de 9? 2 vezes 9', correto: 18, opcoes: [18, 16, 20] },
      { texto: 'Qual é o TRIPLO de 8? (3 × 8)', falaTexto: 'Qual é o TRIPLO de 8? 3 vezes 8', correto: 24, opcoes: [24, 21, 27] },
      { texto: '4 caixas com 6 brinquedos cada (4 × 6)', falaTexto: '4 caixas com 6 brinquedos cada. 4 vezes 6', correto: 24, opcoes: [24, 20, 28] },
      { texto: 'Qual é o QUÍNTUPLO de 7? (5 × 7)', falaTexto: 'Qual é o QUÍNTUPLO de 7? 5 vezes 7', correto: 35, opcoes: [35, 30, 40] },
      { texto: '9 pacotes com 5 figurinhas cada (9 × 5)', falaTexto: '9 pacotes com 5 figurinhas cada. 9 vezes 5', correto: 45, opcoes: [45, 40, 50] }
    ];

    let idx = 0;

    function desenharChefe() {
      const q = desafiosChefe[idx];
      const opcoesEmbaralhadas = embaralhar(q.opcoes);
      const energiaRestante = desafiosChefe.length - idx;

      const coracoesHTML = Array.from({ length: desafiosChefe.length }, (_, i) =>
        i < energiaRestante ? '❤️' : '🖤'
      ).join(' ');

      const { palco, status } = criarLayoutBase(
        `🏰 Etapa 14: Chefe Final — Torre da Multiplicação (${idx + 1} de ${desafiosChefe.length})`,
        `Vença os 5 desafios para conquistar a medalha da Cidade dos Agrupamentos!`
      );

      palco.innerHTML = `
        <div class="f19-chefe-box">
          <div class="f19-chefe-avatar">🧙‍♂️🦉</div>
          <div class="f19-chefe-vida">Energia da Torre: ${coracoesHTML}</div>
        </div>
        <div class="f19-pergunta-texto">${q.texto}</div>
        <div class="f19-opcoes-grid">
          ${opcoesEmbaralhadas
            .map(
              (op) =>
                `<button type="button" class="f19-btn-opcao" data-valor="${op}">${op}</button>`
            )
            .join('')}
        </div>
      `;

      atualizarStatus(status, 'Derrote o desafio escolhendo o resultado certo!');
      falar(`Desafio final ${idx + 1}: ${q.falaTexto}`);

      let travado = false;
      palco.querySelectorAll('.f19-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (travado) return;
          const val = Number(btn.dataset.valor);
          if (val === q.correto) {
            travado = true;
            btn.classList.add('correta');
            tocarSomAcerto();

            const msg = `Incrível! Resposta ${q.correto} correta!`;
            atualizarStatus(status, `🎉 ${msg}`, 'sucesso');
            falar(msg, () => {
              idx++;
              if (idx < desafiosChefe.length) {
                desenharChefe();
              } else {
                renderizarVitoriaFinal();
              }
            });
          } else {
            btn.classList.add('errada');
            btn.disabled = true;
            tocarSomErro();
            atualizarStatus(status, 'Quase lá! Pense nos grupos iguais e tente outro número!', 'erro');
            falar('Quase lá! Pense nos grupos iguais e tente outro número!');
          }
        });
      });
    }

    desenharChefe();
  }

  /* ========================================================================
     TELA FINAL DE VITÓRIA (CHAMA Jogo.concluirFase() AUTOMATICAMENTE)
     ======================================================================== */
  function renderizarVitoriaFinal() {
    limparCheckpoint();
    tocarSomAcerto();

    const { palco, status } = criarLayoutBase(
      '🏆 Parabéns! Você conquistou a Cidade dos Agrupamentos!',
      'Você dominou a introdução à multiplicação e as tabuadas do 1, 2, 3, 4 e 5!'
    );

    palco.innerHTML = `
      <div class="f19-vitoria-box">
        <div class="f19-medalha">🏅✖️🎉</div>
        <p class="f19-vitoria-resumo">
          Agora você já sabe calcular <strong>Dobro (×2)</strong>, <strong>Triplo (×3)</strong>, <strong>Tabuada do 4 (×4)</strong> e <strong>Quíntuplo (×5)</strong>!
        </p>
      </div>
    `;

    atualizarStatus(status, 'Fase 19 concluída com sucesso!', 'sucesso');

    falar(
      'Parabéns! Você venceu a Torre da Multiplicação e conquistou a medalha da Cidade dos Agrupamentos!',
      () => {
        document.body.classList.remove('f19-fundo-2ano');
        const mascoteFase = document.getElementById('mascote-fase');
        if (mascoteFase) mascoteFase.classList.remove('falando');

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
     TELA DE ESCOLHA AO REJOGAR A FASE 19 (INÍCIO OU 2ª PARTE)
     ======================================================================== */
  function renderizarEscolhaInicioOuParte2() {
    const { palco, status } = criarLayoutBase(
      '⭐ Cidade dos Agrupamentos — Onde você quer começar?',
      'Você já alcançou a 2ª Parte desta fase! Escolha como deseja jogar:'
    );

    palco.innerHTML = `
      <div class="f19-vitoria-box" style="gap: 12px;">
        <div class="f19-medalha">🦉🗺️</div>
        <p class="f19-vitoria-resumo">
          Você pode jogar tudo desde o começo ou ir direto para a <strong>2ª Parte (Tabuadas do 4 e 5)</strong>!
        </p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">
          <button type="button" class="f19-btn-acao-primaria" id="f19-btn-ir-inicio" style="background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%); box-shadow: 0 4px 0 #0369a1;">
            🔄 Voltar ao Início (Parte 1)
          </button>
          <button type="button" class="f19-btn-acao-primaria" id="f19-btn-ir-parte2">
            🚀 A partir da 2ª Parte
          </button>
        </div>
      </div>
    `;

    atualizarStatus(status, 'Toque em uma das opções para continuar!');
    falar('Você já desbloqueou a segunda parte desta fase! Quer voltar ao início ou começar a partir da segunda parte?');

    palco.querySelector('#f19-btn-ir-inicio').addEventListener('click', () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      limparCheckpoint();
      etapaAtual = 0;
      renderizarEtapa();
    });

    palco.querySelector('#f19-btn-ir-parte2').addEventListener('click', () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      etapaAtual = typeof ETAPA_CHECKPOINT === 'number' ? ETAPA_CHECKPOINT : 8;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     ROTEADOR E INICIALIZAÇÃO
     ======================================================================== */
  function renderizarEtapa() {
    switch (etapaAtual) {
      case 0:
        renderizarEtapa0Introducao();
        break;
      case 1:
        renderizarEtapa1Coelhos();
        break;
      case 2:
        renderizarEtapa2Teatro();
        break;
      case 3:
        renderizarEtapa3MaquinaDobro();
        break;
      case 4:
        renderizarEtapa4Tabuada2();
        break;
      case 5:
        renderizarEtapa5Triplo();
        break;
      case 6:
        renderizarEtapa6Tabuada3();
        break;
      case 7:
        renderizarEtapa7RevisaoCheckpoint();
        break;
      case 8:
        renderizarEtapa8Tabuada4();
        break;
      case 9:
        renderizarEtapa9RodinhasCarro();
        break;
      case 10:
        renderizarEtapa10Quintuplo();
        break;
      case 11:
        renderizarEtapa11Tabuada5();
        break;
      case 12:
        renderizarEtapa12DesafioMisto();
        break;
      case 13:
        renderizarEtapa13RevisaoParte2();
        break;
      case 14:
        renderizarEtapa14ChefeFinal();
        break;
      default:
        renderizarVitoriaFinal();
    }
  }

  function iniciar(container) {
    containerPai =
      container ||
      document.getElementById('area-jogo') ||
      document.getElementById('conteudo-fase') ||
      document.getElementById('jogo-container') ||
      document.body;
    document.body.classList.add('f19-fundo-2ano');

    const etapaSalva = lerCheckpoint();
    const fase19JaConcluida =
      typeof Jogo !== 'undefined' &&
      Array.isArray(Jogo.fasesConcluidas) &&
      Jogo.fasesConcluidas.includes(19);

    if (fase19JaConcluida || etapaSalva >= ETAPA_CHECKPOINT) {
      renderizarEscolhaInicioOuParte2();
    } else {
      etapaAtual = 0;
      renderizarEtapa();
    }
  }

  return {
    iniciar,
    init: iniciar,
    renderizar: iniciar
  };
})();