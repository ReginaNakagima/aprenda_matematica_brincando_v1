/* ==========================================================================
   FASE 19: CIDADE DOS AGRUPAMENTOS (MULTIPLICAÇÃO - 2º ANO)
   ========================================================================== */
window.Fases = window.Fases || {};

window.Fases[19] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo') || document.body;
    if (!area) return;

    const CHAVE_PROGRESSO = 'fase19_progresso_v7';
    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase19Token = sessaoToken;

    const faseEstaAtiva = () => area && area.dataset.fase19Token === sessaoToken;

    const estado = {
      etapa: 0,
      sub: 0,
      coelhosPreenchidos: [],
      cadeirasPreenchidas: [],
      blocosEntrada: 0,
      maquinaLigada: false,
      blocosSaida: 0,
      animandoMaquina: false,
      bloqueado: false,
      respostaSelecionada: null,
      acertouAtual: false,
      errosNaAtual: 0,
      chefeVida: 4,
      audioAtivo: true,
      revisaoModal: null
    };

    let idFalaAtual = 0;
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

    function aplicarFundoFase19() {
      document.body.classList.add('fundo-2ano', 'f19-fundo-2ano');
    }

    function removerFundoFase19() {
      document.body.classList.remove('f19-fundo-2ano');
    }

    aplicarFundoFase19();

    /* -------------------- NARRAÇÃO E ÁUDIO -------------------- */
    function limparTextoParaFala(texto) {
      return String(texto || '')
        .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
        .replace(/[•·]/g, ' vezes ')
        .replace(/×/g, ' vezes ')
        .replace(/=/g, ' é igual a ')
        .replace(/\?/g, '')
        .replace(/\s+/g, ' ')
        .trim();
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

    function falar(texto, callback) {
      if (!faseEstaAtiva()) return;
      const meuIdFala = ++idFalaAtual;

      const concluido = () => {
        if (!faseEstaAtiva() || meuIdFala !== idFalaAtual) return;
        const mascoteFase = document.getElementById('mascote-fase');
        if (mascoteFase) mascoteFase.classList.remove('falando');
        if (typeof callback === 'function') callback();
      };

      if (!estado.audioAtivo || !('speechSynthesis' in window)) {
        agendar(concluido, 900);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const limpo = limparTextoParaFala(texto);
        const utter = new SpeechSynthesisUtterance(limpo);
        utter.lang = 'pt-BR';
        utter.rate = 0.96;
        utter.pitch = 1.08;

        const mascoteFase = document.getElementById('mascote-fase');
        if (mascoteFase) mascoteFase.classList.add('falando');

        let finalizou = false;
        const finalizarUmaVez = () => {
          if (finalizou) return;
          finalizou = true;
          clearTimeout(timerFallback);
          agendar(concluido, 350);
        };

        const tempoEstimado = Math.max(2200, limpo.length * 78 + 700);
        const timerFallback = agendar(finalizarUmaVez, tempoEstimado);

        utter.onend = finalizarUmaVez;
        utter.onerror = finalizarUmaVez;
        window.speechSynthesis.speak(utter);
      } catch (_) {
        agendar(concluido, 1200);
      }
    }

    /* -------------------- ENCERRAMENTO AO SAIR PARA O MAPA -------------------- */
    function encerrarTudoAoSair() {
      if (area) delete area.dataset.fase19Token;
      limparTimers();
      pararFala();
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

    /* -------------------- PROGRESSO -------------------- */
    function salvarProgresso() {
      try {
        localStorage.setItem(
          CHAVE_PROGRESSO,
          JSON.stringify({ etapa: estado.etapa, sub: estado.sub })
        );
      } catch (_) {}
    }

    function carregarProgresso() {
      try {
        const raw = localStorage.getItem(CHAVE_PROGRESSO);
        if (!raw) return;
        const dados = JSON.parse(raw);
        if (typeof dados.etapa === 'number' && dados.etapa >= 0 && dados.etapa <= 15) {
          estado.etapa = dados.etapa;
          estado.sub = typeof dados.sub === 'number' ? dados.sub : 0;
        }
      } catch (_) {}
    }

    function reiniciarDoZero() {
      limparTimers();
      pararFala();
      estado.etapa = 0;
      estado.sub = 0;
      estado.revisaoModal = null;
      try {
        localStorage.removeItem(CHAVE_PROGRESSO);
      } catch (_) {}
      prepararEtapa();
      renderizar(true);
    }

    /* -------------------- DADOS PEDAGÓGICOS -------------------- */
    const ETAPAS_COELHOS = [
      { coelhos: 2, porCoelho: 2, opcoes: [2, 4, 6] },
      { coelhos: 3, porCoelho: 2, opcoes: [5, 6, 8] },
      { coelhos: 4, porCoelho: 3, opcoes: [7, 10, 12] },
      { coelhos: 5, porCoelho: 2, opcoes: [8, 10, 12] }
    ];

    const ETAPAS_TEATRO = [
      { filas: 4, colunas: 3, opcoes: [7, 10, 12] },
      { filas: 3, colunas: 2, opcoes: [5, 6, 8] },
      { filas: 3, colunas: 4, opcoes: [7, 12, 14] },
      { filas: 4, colunas: 5, opcoes: [9, 15, 20] }
    ];

    const ETAPAS_TABUADA_2 = [
      { grupos: 2, opcoes: [2, 4, 6] },
      { grupos: 4, opcoes: [6, 8, 10] },
      { grupos: 6, opcoes: [10, 12, 14] },
      { grupos: 8, opcoes: [14, 16, 18] },
      { grupos: 10, opcoes: [20, 18, 22] }
    ];

    const ETAPAS_FOGUETES = [
      { grupos: 1, opcoes: [3, 4, 6] },
      { grupos: 2, opcoes: [5, 6, 9] },
      { grupos: 3, opcoes: [6, 9, 12] },
      { grupos: 4, opcoes: [10, 12, 15] },
      { grupos: 5, opcoes: [12, 15, 18] },
      { grupos: 7, opcoes: [21, 24, 18] }
    ];

    const ETAPAS_ESTACAO_3 = [
      { grupos: 6, opcoes: [15, 18, 21] },
      { grupos: 8, opcoes: [21, 24, 27] },
      { grupos: 9, opcoes: [24, 27, 30] },
      { grupos: 10, opcoes: [27, 30, 33] }
    ];

    const ETAPAS_ROBOS = [
      { grupos: 2, porGrupo: 4, opcoes: [6, 8, 10] },
      { grupos: 3, porGrupo: 4, opcoes: [10, 12, 16] },
      { grupos: 5, porGrupo: 4, opcoes: [16, 20, 24] },
      { grupos: 6, porGrupo: 4, opcoes: [20, 24, 28] }
    ];

    const ETAPAS_CARROS = [
      { carros: 4, opcoes: [12, 16, 20] },
      { carros: 7, opcoes: [24, 28, 32] },
      { carros: 8, opcoes: [28, 32, 36] },
      { carros: 10, opcoes: [36, 40, 44] }
    ];

    const ETAPAS_MAOS = [
      { maos: 2, opcoes: [7, 10, 15] },
      { maos: 4, opcoes: [15, 20, 25] },
      { maos: 6, opcoes: [25, 30, 35] },
      { maos: 8, opcoes: [35, 40, 45] }
    ];

    const ETAPAS_MOEDAS = [
      { grupos: 3, opcoes: [10, 15, 20] },
      { grupos: 5, opcoes: [20, 25, 30] },
      { grupos: 7, opcoes: [30, 35, 40] },
      { grupos: 9, opcoes: [40, 45, 50] },
      { grupos: 10, opcoes: [45, 50, 55] }
    ];

    const ETAPAS_DESAFIO = [
      {
        historia: 'Uma caixa tem 4 fileiras com 3 bombons em cada fileira.',
        visual: '🍫🍫🍫 | 🍫🍫🍫 | 🍫🍫🍫 | 🍫🍫🍫',
        a: 4,
        b: 3,
        opcoes: [7, 12, 16]
      },
      {
        historia: 'Há 5 aquários e cada aquário tem 2 peixinhos.',
        visual: '🐠🐠  🐠🐠  🐠🐠  🐠🐠  🐠🐠',
        a: 5,
        b: 2,
        opcoes: [7, 10, 12]
      },
      {
        historia: 'O triplo de 6 estrelas brilhando no céu.',
        visual: '⭐⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐⭐',
        a: 3,
        b: 6,
        opcoes: [9, 15, 18]
      },
      {
        historia: '6 pacotes com 5 figurinhas em cada pacote.',
        visual: '🃏×5  🃏×5  🃏×5  🃏×5  🃏×5  🃏×5',
        a: 6,
        b: 5,
        opcoes: [25, 30, 35]
      }
    ];

    const ETAPAS_CHEFE = [
      {
        pergunta: 'O Guardião mostra 3 caixas com 4 cristais em cada uma. Quantos cristais ao todo?',
        a: 3,
        b: 4,
        opcoes: [7, 12, 16]
      },
      {
        pergunta: 'Para abrir o portão, calcule o DOBRO de 8!',
        a: 2,
        b: 8,
        opcoes: [10, 16, 18]
      },
      {
        pergunta: 'Agora calcule o TRIPLO de 5!',
        a: 3,
        b: 5,
        opcoes: [8, 15, 20]
      },
      {
        pergunta: 'Ataque final! Quanto é 7 × 5?',
        a: 7,
        b: 5,
        opcoes: [30, 35, 40]
      }
    ];

    const CARTAZES_TABUADAS = {
      1: {
        titulo: 'Tabuada do 1',
        tema: 'tema-verde',
        icone: '🍓🍓🍓🍓',
        grupoTxt: '1 grupo de 4',
        eqTxt: '1 × 4 = 4',
        dica: 'Multiplicar por 1 não muda o número!',
        itens: [
          '1 × 1 = 1', '1 × 2 = 2', '1 × 3 = 3', '1 × 4 = 4', '1 × 5 = 5',
          '1 × 6 = 6', '1 × 7 = 7', '1 × 8 = 8', '1 × 9 = 9', '1 × 10 = 10'
        ]
      },
      2: {
        titulo: 'Tabuada do 2 (O Dobro)',
        tema: 'tema-azul',
        icone: '🐰🥕🥕  🐰🥕🥕',
        grupoTxt: '2 grupos de 2',
        eqTxt: '2 × 2 = 4',
        dica: 'Multiplicar por 2 é achar o DOBRO (pulos de 2 em 2)!',
        itens: [
          '1 × 2 = 2', '2 × 2 = 4', '3 × 2 = 6', '4 × 2 = 8', '5 × 2 = 10',
          '6 × 2 = 12', '7 × 2 = 14', '8 × 2 = 16', '9 × 2 = 18', '10 × 2 = 20'
        ]
      },
      3: {
        titulo: 'Tabuada do 3 (O Triplo)',
        tema: 'tema-roxo',
        icone: '🚀👽👽👽',
        grupoTxt: '3 grupos iguais',
        eqTxt: '3 × 3 = 9',
        dica: 'Multiplicar por 3 é achar o TRIPLO (3 grupos iguais)!',
        itens: [
          '1 × 3 = 3', '2 × 3 = 6', '3 × 3 = 9', '4 × 3 = 12', '5 × 3 = 15',
          '6 × 3 = 18', '7 × 3 = 21', '8 × 3 = 24', '9 × 3 = 27', '10 × 3 = 30'
        ]
      },
      4: {
        titulo: 'Tabuada do 4',
        tema: 'tema-laranja',
        icone: '🚗 (4 rodas)',
        grupoTxt: 'Grupos de 4',
        eqTxt: '3 × 4 = 12',
        dica: 'Multiplicar por 4 é contar de 4 em 4 (ou o dobro do dobro)!',
        itens: [
          '1 × 4 = 4', '2 × 4 = 8', '3 × 4 = 12', '4 × 4 = 16', '5 × 4 = 20',
          '6 × 4 = 24', '7 × 4 = 28', '8 × 4 = 32', '9 × 4 = 36', '10 × 4 = 40'
        ]
      },
      5: {
        titulo: 'Tabuada do 5',
        tema: 'tema-dourado',
        icone: '✋ (5 dedos)',
        grupoTxt: 'Grupos de 5',
        eqTxt: '4 × 5 = 20',
        dica: 'Na tabuada do 5, todos os resultados terminam em 0 ou 5!',
        itens: [
          '1 × 5 = 5', '2 × 5 = 10', '3 × 5 = 15', '4 × 5 = 20', '5 × 5 = 25',
          '6 × 5 = 30', '7 × 5 = 35', '8 × 5 = 40', '9 × 5 = 45', '10 × 5 = 50'
        ]
      }
    };

    /* -------------------- SVGs LÚDICOS -------------------- */
    function svgCoruja() {
      return `
        <svg class="f19-coruja-svg" viewBox="0 0 80 84" aria-hidden="true">
          <ellipse cx="40" cy="48" rx="26" ry="28" fill="#854d0e"/>
          <ellipse cx="40" cy="54" rx="18" ry="19" fill="#fef3c7"/>
          <polygon points="18,26 24,10 33,22" fill="#713f12"/>
          <polygon points="62,26 56,10 47,22" fill="#713f12"/>
          <circle cx="30" cy="34" r="11" fill="#ffffff" stroke="#713f12" stroke-width="2.5"/>
          <circle cx="50" cy="34" r="11" fill="#ffffff" stroke="#713f12" stroke-width="2.5"/>
          <circle cx="31" cy="34" r="5" fill="#0f172a"/>
          <circle cx="49" cy="34" r="5" fill="#0f172a"/>
          <circle cx="32.5" cy="32.5" r="1.8" fill="#ffffff"/>
          <circle cx="50.5" cy="32.5" r="1.8" fill="#ffffff"/>
          <polygon points="36,41 44,41 40,48" fill="#f59e0b"/>
          <path d="M28 75 L24 81 M32 75 L32 81 M48 75 L48 81 M52 75 L56 81" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
        </svg>
      `;
    }

    function svgCestaMacas() {
      return `
        <svg class="f19-cesta-svg" viewBox="0 0 90 72" aria-hidden="true">
          <circle cx="33" cy="27" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <path d="M33 14 Q36 8 41 10" stroke="#15803d" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="57" cy="27" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <path d="M57 14 Q60 8 65 10" stroke="#15803d" stroke-width="3" fill="none" stroke-linecap="round"/>
          <polygon points="14,34 76,34 66,64 24,64" fill="#d97706" stroke="#78350f" stroke-width="2.5" stroke-linejoin="round"/>
          <line x1="18" y1="45" x2="72" y2="45" stroke="#92400e" stroke-width="2"/>
          <line x1="21" y1="55" x2="69" y2="55" stroke="#92400e" stroke-width="2"/>
          <line x1="35" y1="34" x2="38" y2="64" stroke="#92400e" stroke-width="2"/>
          <line x1="55" y1="34" x2="52" y2="64" stroke="#92400e" stroke-width="2"/>
        </svg>
      `;
    }

    function svgCestaMorangos() {
      return `
        <svg class="f19-cesta-morango-svg" viewBox="0 0 120 66" aria-hidden="true">
          <g fill="#ef4444" stroke="#991b1b" stroke-width="1.8">
            <ellipse cx="26" cy="24" rx="9" ry="11"/>
            <ellipse cx="48" cy="24" rx="9" ry="11"/>
            <ellipse cx="70" cy="24" rx="9" ry="11"/>
            <ellipse cx="92" cy="24" rx="9" ry="11"/>
          </g>
          <g fill="#22c55e">
            <polygon points="21,14 31,14 26,19"/>
            <polygon points="43,14 53,14 48,19"/>
            <polygon points="65,14 75,14 70,19"/>
            <polygon points="87,14 97,14 92,19"/>
          </g>
          <polygon points="10,29 110,29 98,58 22,58" fill="#d97706" stroke="#78350f" stroke-width="2.5" stroke-linejoin="round"/>
          <line x1="15" y1="40" x2="105" y2="40" stroke="#92400e" stroke-width="2"/>
          <line x1="19" y1="50" x2="101" y2="50" stroke="#92400e" stroke-width="2"/>
        </svg>
      `;
    }

    function svgCoelho() {
      return `
        <svg class="f19-coelho-svg" viewBox="0 0 80 76" aria-hidden="true">
          <ellipse cx="29" cy="20" rx="7" ry="18" fill="#f8fafc" stroke="#64748b" stroke-width="2.5"/>
          <ellipse cx="29" cy="20" rx="3.5" ry="12" fill="#fbcfe8"/>
          <ellipse cx="51" cy="20" rx="7" ry="18" fill="#f8fafc" stroke="#64748b" stroke-width="2.5"/>
          <ellipse cx="51" cy="20" rx="3.5" ry="12" fill="#fbcfe8"/>
          <circle cx="40" cy="48" r="22" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
          <circle cx="33" cy="45" r="3" fill="#0f172a"/>
          <circle cx="47" cy="45" r="3" fill="#0f172a"/>
          <circle cx="26" cy="52" r="3.5" fill="#f9a8d4" opacity="0.75"/>
          <circle cx="54" cy="52" r="3.5" fill="#f9a8d4" opacity="0.75"/>
          <polygon points="37,51 43,51 40,55" fill="#ec4899"/>
          <path d="M35 58 Q40 62 45 58" stroke="#334155" stroke-width="2" fill="none" stroke-linecap="round"/>
        </svg>
      `;
    }

    function svgPalcoTeatro() {
      return `
        <svg class="f19-palco-svg" viewBox="0 0 260 66" aria-hidden="true">
          <rect x="14" y="6" width="232" height="48" rx="6" fill="#7c3aed" stroke="#4c1d95" stroke-width="2.5"/>
          <path d="M14 6 L72 6 Q55 34 14 48 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <path d="M246 6 L188 6 Q205 34 246 48 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <path d="M14 6 Q130 22 246 6 L246 15 Q130 28 14 15 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
          <rect x="6" y="50" width="248" height="11" rx="4" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
          <text x="130" y="38" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="900" font-family="sans-serif">PALCO</text>
        </svg>
      `;
    }

    function svgPoltrona() {
      return `
        <svg class="f19-poltrona-svg" viewBox="0 0 44 40" aria-hidden="true">
          <rect x="9" y="4" width="26" height="19" rx="6" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.2"/>
          <rect x="4" y="16" width="7" height="16" rx="3" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2"/>
          <rect x="33" y="16" width="7" height="16" rx="3" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2"/>
          <rect x="8" y="21" width="28" height="11" rx="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.2"/>
          <line x1="12" y1="32" x2="12" y2="37" stroke="#451a03" stroke-width="3" stroke-linecap="round"/>
          <line x1="32" y1="32" x2="32" y2="37" stroke="#451a03" stroke-width="3" stroke-linecap="round"/>
        </svg>
      `;
    }

    function svgFogueteAliens() {
      return `
        <svg class="f19-foguete-aliens-svg" viewBox="0 0 110 74" aria-hidden="true">
          <polygon points="18,46 8,62 28,56" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <polygon points="56,64 46,72 68,66" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <path d="M22 52 Q36 16 86 12 Q82 54 44 64 Z" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2.5"/>
          <path d="M68 14 Q86 12 86 12 Q85 28 82 32 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <ellipse cx="52" cy="39" rx="18" ry="11" transform="rotate(-32 52 39)" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
          <circle cx="43" cy="45" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
          <circle cx="52" cy="39" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
          <circle cx="61" cy="33" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
          <polygon points="20,54 10,67 27,61" fill="#f59e0b"/>
        </svg>
      `;
    }

    function svgOnibusVertical() {
      return `
        <svg class="f19-onibus-svg" viewBox="0 0 46 60" aria-hidden="true">
          <rect x="6" y="4" width="34" height="50" rx="8" fill="#facc15" stroke="#a16207" stroke-width="2.4"/>
          <rect x="11" y="9" width="24" height="10" rx="3" fill="#bae6fd" stroke="#0369a1" stroke-width="1.8"/>
          <rect x="11" y="23" width="10" height="8" rx="2" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.5"/>
          <rect x="25" y="23" width="10" height="8" rx="2" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.5"/>
          <rect x="11" y="34" width="10" height="8" rx="2" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.5"/>
          <rect x="25" y="34" width="10" height="8" rx="2" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.5"/>
          <circle cx="13" cy="48" r="3" fill="#fef08a" stroke="#854d0e" stroke-width="1.5"/>
          <circle cx="33" cy="48" r="3" fill="#fef08a" stroke="#854d0e" stroke-width="1.5"/>
          <rect x="10" y="54" width="7" height="4" rx="1.5" fill="#1e293b"/>
          <rect x="29" y="54" width="7" height="4" rx="1.5" fill="#1e293b"/>
        </svg>
      `;
    }

    function svgCarro4Rodas(corCarro) {
      const cor = corCarro || '#ef4444';
      return `
        <svg class="f19-carro-svg" viewBox="0 0 110 60" aria-hidden="true">
          <path d="M24 28 L36 12 L74 12 L86 28 Z" fill="${cor}" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="38" y="16" width="15" height="10" rx="2" fill="#bae6fd" stroke="#0369a1" stroke-width="1.6"/>
          <rect x="57" y="16" width="15" height="10" rx="2" fill="#bae6fd" stroke="#0369a1" stroke-width="1.6"/>
          <rect x="10" y="27" width="90" height="18" rx="7" fill="${cor}" stroke="#1e293b" stroke-width="2.4"/>
          <circle cx="26" cy="46" r="8.5" fill="#1e293b"/>
          <circle cx="26" cy="46" r="3.5" fill="#cbd5e1"/>
          <circle cx="44" cy="46" r="8.5" fill="#1e293b"/>
          <circle cx="44" cy="46" r="3.5" fill="#cbd5e1"/>
          <circle cx="68" cy="46" r="8.5" fill="#1e293b"/>
          <circle cx="68" cy="46" r="3.5" fill="#cbd5e1"/>
          <circle cx="86" cy="46" r="8.5" fill="#1e293b"/>
          <circle cx="86" cy="46" r="3.5" fill="#cbd5e1"/>
        </svg>
      `;
    }

    /* -------------------- PREPARAÇÃO DE ETAPA -------------------- */
    function prepararEtapa() {
      estado.bloqueado = false;
      estado.respostaSelecionada = null;
      estado.acertouAtual = false;
      estado.errosNaAtual = 0;
      estado.animandoMaquina = false;
      estado.revisaoModal = null;

      if (estado.etapa === 1) {
        const cfg = ETAPAS_COELHOS[estado.sub];
        estado.coelhosPreenchidos = Array(cfg.coelhos).fill(0);
      } else if (estado.etapa === 2) {
        const cfg = ETAPAS_TEATRO[estado.sub];
        estado.cadeirasPreenchidas = Array(cfg.filas * cfg.colunas).fill(false);
      } else if (estado.etapa === 3) {
        estado.blocosEntrada = 0;
        estado.maquinaLigada = false;
        estado.blocosSaida = 0;
      } else if (estado.etapa === 14) {
        estado.chefeVida = ETAPAS_CHEFE.length;
        estado.sub = 0;
      }
    }

    function textoInstrucaoAtual() {
      switch (estado.etapa) {
        case 0:
          return 'O que é multiplicar? Multiplicar é somar grupos iguais! Veja a Tabuada do 1 e toque em Começar Aventura.';
        case 1: {
          const c = ETAPAS_COELHOS[estado.sub];
          const palavraCenouras = c.porCoelho === 2 ? 'duas' : c.porCoelho;
          return `Distribua ${palavraCenouras} cenouras para cada um dos ${c.coelhos} coelhos!`;
        }
        case 2: {
          const t = ETAPAS_TEATRO[estado.sub];
          const palavraCadeiras = t.colunas === 2 ? 'duas' : t.colunas;
          return `Monte ${t.filas} filas com ${palavraCadeiras} cadeiras em cada fila no teatro!`;
        }
        case 3:
          return 'Máquina do dobro, coloque quantos blocos na esteira para ver a máquina dobrar e depois aperte o botão verde para ligar a máquina!';
        case 4: {
          const p = ETAPAS_TABUADA_2[estado.sub];
          return `O coelho deu ${p.grupos} saltos de 2 em 2. Quanto é ${p.grupos} vezes 2?`;
        }
        case 5: {
          const f = ETAPAS_FOGUETES[estado.sub];
          const prefixoTriplo = estado.sub === 0 ? 'Triplo significa multiplicar por 3! ' : '';
          return `${prefixoTriplo}Temos ${f.grupos} ${f.grupos === 1 ? 'foguete' : 'foguetes'} com 3 alienígenas cada. Qual é o triplo de ${f.grupos}?`;
        }
        case 6: {
          const e = ETAPAS_ESTACAO_3[estado.sub];
          return `Estação Espacial: ${e.grupos} grupos de 3 ônibus espaciais. Quanto é ${e.grupos} vezes 3?`;
        }
        case 7:
          return 'Revisão da Parte 1! Toque em cada card para revisar a tabuada do 1, do 2 ou do 3 antes de seguir.';
        case 8: {
          const r = ETAPAS_ROBOS[estado.sub];
          return `Oficina dos Robôs: ${r.grupos} robôs, cada um com ${r.porGrupo} parafusos. Quanto é ${r.grupos} vezes ${r.porGrupo}?`;
        }
        case 9: {
          const c = ETAPAS_CARROS[estado.sub];
          return `Cada carro tem 4 rodas. Temos ${c.carros} carros na pista. Quanto é ${c.carros} vezes 4?`;
        }
        case 10: {
          const m = ETAPAS_MAOS[estado.sub];
          const palavraMaos = m.maos === 2 ? 'duas' : m.maos;
          return `Mãozinha Mágica! Temos ${palavraMaos} mãos com 5 dedos cada. Quanto é ${m.maos} vezes 5?`;
        }
        case 11: {
          const mo = ETAPAS_MOEDAS[estado.sub];
          return `Coletando Moedas de 5 em 5! Pegamos ${mo.grupos} sacos com 5 moedas. Quanto é ${mo.grupos} vezes 5?`;
        }
        case 12:
          return ETAPAS_DESAFIO[estado.sub].historia;
        case 13:
          return 'Revisão da Parte 2! Toque nos cards para revisar as tabuadas do 4 e do 5 antes do Chefe Final.';
        case 14:
          return ETAPAS_CHEFE[estado.sub].pergunta;
        default:
          return 'Parabéns! Você conquistou a Cidade dos Agrupamentos!';
      }
    }

    /* -------------------- RENDERIZAÇÃO PRINCIPAL -------------------- */
    function renderizar(deveFalar) {
      if (!faseEstaAtiva()) return;
      aplicarFundoFase19();

      const parte = estado.etapa <= 7 ? 'Parte 1/2' : 'Parte 2/2';
      const totalBolinhas = 8;
      const indiceBolinha = estado.etapa <= 7 ? estado.etapa : Math.min(7, estado.etapa - 8);

      let bolinhasHtml = '';
      for (let i = 0; i < totalBolinhas; i++) {
        const cls =
          i < indiceBolinha ? 'concluida' : i === indiceBolinha ? 'ativa' : '';
        bolinhasHtml += `<span class="f19-bolinha ${cls}"></span>`;
      }

      const corpoHtml = renderizarCorpoEtapa();

      area.innerHTML = `
        <div class="f19-wrapper">
          <div class="f19-cartao">
            <div class="f19-topo">
              <div class="f19-progresso-wrap">
                <span class="f19-badge-parte">🏙️ ${parte}</span>
                <div class="f19-bolinhas">${bolinhasHtml}</div>
              </div>
              <div class="f19-topo-acoes">
                <button type="button" class="f19-btn-ouvir" id="f19-btn-ouvir">🔊 Ouvir de novo</button>
                ${
                  estado.etapa > 0
                    ? `<button type="button" class="f19-btn-reiniciar-cp" id="f19-btn-reiniciar">↺ Início</button>`
                    : ''
                }
              </div>
            </div>
            ${corpoHtml}
          </div>
        </div>
      `;

      vincularEventos();
      if (deveFalar) {
        falar(textoInstrucaoAtual());
      }
    }

    function renderizarCartazTabuada(num, expandido) {
      const t = CARTAZES_TABUADAS[num];
      return `
        <div class="f19-quadro-dir ${t.tema} ${expandido ? 'f19-cartaz-tabuada-expandido' : ''}">
          <div class="f19-tab1-banner">${t.titulo}</div>
          <div class="f19-tab1-top-visual">
            <div class="f19-morango-info">
              ${num === 1 ? svgCestaMorangos() : `<div class="f19-cartaz-mini-icons">${t.icone}</div>`}
              <span class="f19-grupo4-pill">${t.grupoTxt}</span>
              <span class="f19-eq1x4-pill">${t.eqTxt}</span>
            </div>
            <div class="f19-coruja-balao-wrap">
              <div class="f19-balao-coruja">${t.dica}</div>
              ${svgCoruja()}
            </div>
          </div>
          <div class="f19-tab1-grade">
            ${t.itens.map((l) => `<div class="f19-t1-pill">${l}</div>`).join('')}
          </div>
        </div>
      `;
    }

    function renderizarCorpoEtapa() {
      /* ETAPA 0: CARTAZ INICIAL */
      if (estado.etapa === 0) {
        return `
          <div class="f19-palco f19-palco-intro">
            <div class="f19-cartaz-intro">
              <div class="f19-cartaz-header">
                ${svgCoruja()}
                <div class="f19-cartaz-titulos">
                  <div class="f19-cartaz-titulo-pill">O que é multiplicar?</div>
                  <div class="f19-cartaz-sub-pill">Multiplicar é somar grupos iguais.</div>
                </div>
              </div>

              <div class="f19-cartaz-corpo">
                <div class="f19-quadro-esq">
                  <div class="f19-sinais-row">
                    <div class="f19-sinal-box">+ juntar</div>
                    <div class="f19-sinal-box roxo">× ou • : multiplicar</div>
                    <div class="f19-sinal-box">= é igual a</div>
                  </div>
                  <div class="f19-cestas-row">
                    ${svgCestaMacas()}
                    <span class="f19-op-mais">+</span>
                    ${svgCestaMacas()}
                    <span class="f19-op-mais">+</span>
                    ${svgCestaMacas()}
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
                  <div class="f19-ponto-pill">Ou: 3 • 2 = 6 (tanto faz somar ou multiplicar!)</div>
                </div>

                ${renderizarCartazTabuada(1, false)}
              </div>

              <button type="button" class="f19-btn-acao-primaria" id="f19-btn-iniciar">
                🚀 Começar Aventura!
              </button>
            </div>
          </div>
        `;
      }

      /* ETAPA 1: COELHOS E CENOURAS */
      if (estado.etapa === 1) {
        const cfg = ETAPAS_COELHOS[estado.sub];
        const totalNecessario = cfg.coelhos * cfg.porCoelho;
        const totalColocado = estado.coelhosPreenchidos.reduce((acc, v) => acc + v, 0);
        const completo = totalColocado >= totalNecessario;
        const resposta = totalNecessario;

        let coelhosHtml = '';
        for (let i = 0; i < cfg.coelhos; i++) {
          const qtd = estado.coelhosPreenchidos[i] || 0;
          const cheio = qtd >= cfg.porCoelho;
          let slots = '';
          for (let s = 0; s < cfg.porCoelho; s++) {
            slots += `<span class="f19-slot-cenoura ${s < qtd ? 'cheio' : ''}">${s < qtd ? '🥕' : '+'}</span>`;
          }
          coelhosHtml += `
            <div class="f19-coelho-box ${cheio ? 'completo' : ''}" data-coelho="${i}">
              ${svgCoelho()}
              <div class="f19-coelho-slots">${slots}</div>
            </div>
          `;
        }

        let bandejaHtml = '';
        for (let c = 0; c < totalNecessario; c++) {
          const usada = c < totalColocado;
          bandejaHtml += `<button type="button" class="f19-item-cenoura ${usada ? 'usada' : ''}" data-cenoura="${c}">🥕</button>`;
        }

        return `
          <h2 class="f19-enunciado">🐰 Etapa 1: Coelhos e Cenouras (${estado.sub + 1} de ${ETAPAS_COELHOS.length})</h2>
          <div class="f19-subhistoria">🦉 Dê ${cfg.porCoelho} cenouras para cada um dos ${cfg.coelhos} coelhos!</div>
          <div class="f19-palco">
            <div class="f19-coelhos-layout">
              <div class="f19-coelhos-esquerda">
                <div class="f19-coelhos-grid">${coelhosHtml}</div>
                ${
                  !completo
                    ? `<div class="f19-bandeja-cenouras">${bandejaHtml}</div>`
                    : ''
                }
              </div>
              <div class="f19-coelhos-direita">
                <div class="f19-equacao-box">
                  <span>${cfg.coelhos} coelhos × ${cfg.porCoelho} cenouras</span>
                  <span class="f19-tag-mult">${cfg.coelhos} × ${cfg.porCoelho} = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? resposta : '?'}</span></span>
                </div>
                ${
                  !completo
                    ? `
                      <div class="f19-aguardando-box">
                        <strong>🥕 Cenouras entregues: ${totalColocado} / ${totalNecessario}</strong>
                        <small>Toque nas cenouras ou nos coelhos para distribuir</small>
                      </div>
                      <button type="button" class="f19-btn-acao-primaria" id="f19-btn-auto-coelhos">🥕 Distribuir todas</button>
                    `
                    : `
                      <div class="f19-pergunta-texto">Quantas cenouras os ${cfg.coelhos} coelhos ganharam ao todo?</div>
                      ${renderizarOpcoes(cfg.opcoes, resposta)}
                    `
                }
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 2: TEATRO DAS CADEIRAS */
      if (estado.etapa === 2) {
        const cfg = ETAPAS_TEATRO[estado.sub];
        const total = cfg.filas * cfg.colunas;
        const colocadas = estado.cadeirasPreenchidas.filter(Boolean).length;
        const completo = colocadas >= total;

        let gradeHtml = '';
        for (let f = 0; f < cfg.filas; f++) {
          let botoes = '';
          for (let c = 0; c < cfg.colunas; c++) {
            const idx = f * cfg.colunas + c;
            const ocupada = estado.cadeirasPreenchidas[idx];
            botoes += `
              <button type="button" class="f19-cadeira-btn ${ocupada ? 'ocupada' : ''}" data-cadeira="${idx}">
                ${ocupada ? svgPoltrona() : '+'}
              </button>
            `;
          }
          gradeHtml += `
            <div class="f19-teatro-fila">
              <span class="f19-fila-tag">Fila ${f + 1}:</span>
              <div class="f19-teatro-cadeiras-row">${botoes}</div>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🎭 Etapa 2: Teatro das Cadeiras (${estado.sub + 1} de ${ETAPAS_TEATRO.length})</h2>
          <div class="f19-subhistoria">🦉 Organização retangular: ${cfg.filas} filas × ${cfg.colunas} cadeiras em cada fila!</div>
          <div class="f19-palco">
            <div class="f19-teatro-layout">
              <div class="f19-teatro-esquerda">
                <div class="f19-palco-teatro-wrap">${svgPalcoTeatro()}</div>
                <div class="f19-teatro-grade" style="--filas:${cfg.filas}; --cols:${cfg.colunas};">${gradeHtml}</div>
              </div>
              <div class="f19-teatro-direita">
                ${
                  !completo
                    ? `
                      <div class="f19-aguardando-box">
                        <strong>🪑 Cadeiras colocadas: ${colocadas} / ${total}</strong>
                        <small>Toque nos espaços vazios ou use o botão abaixo:</small>
                      </div>
                      <button type="button" class="f19-btn-acao-primaria" id="f19-btn-auto-teatro">🪑 Completar cadeiras</button>
                    `
                    : `
                      <div class="f19-equacao-box">
                        <span>${cfg.filas} filas × ${cfg.colunas} cadeiras</span>
                        <span class="f19-tag-mult">${cfg.filas} × ${cfg.colunas} = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                      </div>
                      <div class="f19-pergunta-texto">Quantas cadeiras foram montadas no teatro?</div>
                      ${renderizarOpcoes(cfg.opcoes, total)}
                    `
                }
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 3: MÁQUINA DO DOBRO */
      if (estado.etapa === 3) {
        let botoesBlocos = '';
        for (let i = 0; i < 10; i++) {
          const usado = i < estado.blocosEntrada;
          botoesBlocos += `<button type="button" class="f19-bloco-btn ${usado ? 'usado' : ''}" data-bloco="${i}"></button>`;
        }

        let blocosEsteira = '';
        for (let i = 0; i < estado.blocosEntrada; i++) {
          blocosEsteira += `<span class="f19-bloco-esteira"></span>`;
        }

        let blocosCaixa = '';
        for (let i = 0; i < estado.blocosSaida; i++) {
          blocosCaixa += `<span class="f19-bloco-esteira saida caindo" style="animation-delay:${(i % 6) * 0.05}s"></span>`;
        }

        const resultadoDobro = estado.blocosEntrada * 2;
        const opcoesDobro = gerarOpcoesDobro(resultadoDobro);

        return `
          <h2 class="f19-enunciado">⚙️ Etapa 3: Máquina do Dobro (2 × número)</h2>
          <div class="f19-subhistoria">🦉 Dobro significa multiplicar por 2! Escolha de 1 a 10 blocos e aperte o botão verde!</div>
          <div class="f19-palco">
            <div class="f19-maq-layout">
              <div class="f19-maq-esquerda">
                <div class="f19-bandeja-blocos">
                  <div class="f19-bandeja-topo">
                    <span>1️⃣ Toque nos blocos amarelos (${estado.blocosEntrada}/10):</span>
                    <button type="button" class="f19-btn-zerar" id="f19-btn-zerar-maq">↺ Zerar</button>
                  </div>
                  <div class="f19-blocos-grid">${botoesBlocos}</div>
                </div>

                <div class="f19-maquina-esteira">
                  <div class="f19-visor-maq">
                    <small>ENTRADA (${estado.blocosEntrada})</small>
                    <div class="f19-esteira-itens ${estado.animandoMaquina ? 'entrando-maq' : ''}">${blocosEsteira || '—'}</div>
                    <div class="f19-rolos-esteira"><span></span><span></span><span></span><span></span></div>
                  </div>

                  <div class="f19-engrenagem-maq ${estado.animandoMaquina ? 'girando' : ''}">
                    <div class="f19-luz-maq"></div>
                    <strong>⚙️ × 2</strong>
                    <span>DOBRO</span>
                  </div>

                  <div class="f19-caixa-coletora ${estado.acertouAtual && estado.blocosSaida > 0 ? 'ativa' : ''}">
                    <small>CAIXA (${estado.acertouAtual ? estado.blocosSaida : '?'})</small>
                    <div class="f19-caixa-interior">
                      ${
                        estado.acertouAtual && estado.blocosSaida > 0
                          ? blocosCaixa
                          : `<span class="f19-interrogacao-maq">?</span>`
                      }
                    </div>
                  </div>
                </div>
              </div>

              <div class="f19-maq-direita">
                ${
                  estado.blocosEntrada === 0
                    ? `
                      <div class="f19-aguardando-box">
                        <strong>👆 Coloque blocos na esteira!</strong>
                        <small>Depois aperte o botão verde para ligar a máquina</small>
                      </div>
                    `
                    : !estado.maquinaLigada
                    ? `
                      <div class="f19-equacao-box">
                        <span class="f19-tag-mult">Dobro de ${estado.blocosEntrada} = 2 × ${estado.blocosEntrada}</span>
                      </div>
                      <button type="button" class="f19-btn-acao-primaria" id="f19-btn-acionar-maq">⚡ Ligar Máquina do Dobro!</button>
                    `
                    : !estado.acertouAtual
                    ? `
                      <div class="f19-equacao-box">
                        <span class="f19-tag-mult">2 × ${estado.blocosEntrada} = <span class="f19-incognita">?</span></span>
                      </div>
                      <div class="f19-pergunta-texto">Quanto é o dobro de ${estado.blocosEntrada}?</div>
                      ${renderizarOpcoes(opcoesDobro, resultadoDobro)}
                    `
                    : `
                      <div class="f19-conclusao-etapa-box">
                        <div class="f19-equacao-box">
                          <span class="f19-tag-mult">2 × ${estado.blocosEntrada} = <span class="f19-incognita resolvida">${resultadoDobro}</span></span>
                        </div>
                        <div class="f19-acoes-duplas">
                          <button type="button" class="f19-btn-secundario" id="f19-btn-testar-outro">🔄 Testar outro número</button>
                          <button type="button" class="f19-btn-acao-primaria" id="f19-btn-avancar-maq">➡️ Próxima Etapa</button>
                        </div>
                      </div>
                    `
                }
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 4: TABUADA DO 2 (PULOS DE 2 EM 2) */
      if (estado.etapa === 4) {
        const cfg = ETAPAS_TABUADA_2[estado.sub];
        const total = cfg.grupos * 2;
        let paresHtml = '';
        for (let g = 1; g <= cfg.grupos; g++) {
          const valor = g * 2;
          const ehAlvo = g === cfg.grupos;
          const textoMarco = ehAlvo && !estado.acertouAtual ? '?' : valor;
          paresHtml += `
            <div class="f19-par-pulo">
              <div class="f19-par-arcos">
                <span class="f19-arco-pulo"></span>
                <span class="f19-arco-pulo"></span>
              </div>
              <span class="f19-marco-cor ${ehAlvo ? 'alvo' : ''}">${textoMarco}</span>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🐇 Etapa 4: Tabuada do 2 (Pulos de 2 em 2) (${estado.sub + 1} de ${ETAPAS_TABUADA_2.length})</h2>
          <div class="f19-subhistoria">🦉 Dica da Coruja: Cada cor tem 2 pulos! Todo resultado da tabuada do 2 é PAR!</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-cenario-pulos">
                  <div class="f19-gramado-pulos">
                    <div class="f19-coelho-corredor">${svgCoelho()}</div>
                    <div class="f19-pares-container">${paresHtml}</div>
                  </div>
                  <div class="f19-equacao-box">
                    <span>${cfg.grupos} grupos de 2 pulos</span>
                    <span class="f19-tag-mult">${cfg.grupos} × 2 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                  </div>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">O coelho deu ${cfg.grupos} saltos de 2 em 2 (${cfg.grupos} grupos de 2 pulos). Quanto é ${cfg.grupos} × 2?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 5: FOGUETES ESPACIAIS (O TRIPLO) */
      if (estado.etapa === 5) {
        const cfg = ETAPAS_FOGUETES[estado.sub];
        const total = cfg.grupos * 3;
        let foguetesHtml = '';
        for (let i = 1; i <= cfg.grupos; i++) {
          foguetesHtml += `
            <div class="f19-grupo-card">
              ${svgFogueteAliens()}
              <span class="f19-grupo-label">Foguete ${i} (3 aliens)</span>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🚀 Etapa 5: Foguetes Espaciais (O Triplo) (${estado.sub + 1} de ${ETAPAS_FOGUETES.length})</h2>
          <div class="f19-subhistoria">🦉 Triplo = multiplicar por 3 (3 grupos iguais)</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-grupos-grid f19-foguetes-grid ${cfg.grupos >= 6 ? 'muitos-foguetes' : ''}">${foguetesHtml}</div>
                <div class="f19-equacao-box">
                  <span>Triplo de ${cfg.grupos}:</span>
                  <span class="f19-tag-mult">${cfg.grupos} × 3 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">${cfg.grupos} ${cfg.grupos === 1 ? 'foguete' : 'foguetes'} com 3 alienígenas cada (Triplo de ${cfg.grupos}). Quantos alienígenas ao todo?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 6: ESTAÇÃO ESPACIAL (TABUADA DO 3) */
      if (estado.etapa === 6) {
        const cfg = ETAPAS_ESTACAO_3[estado.sub];
        const total = cfg.grupos * 3;
        let gruposHtml = '';
        for (let i = 1; i <= cfg.grupos; i++) {
          gruposHtml += `
            <div class="f19-grupo-card f19-onibus-card">
              <div class="f19-onibus-trio">
                ${svgOnibusVertical()}
                ${svgOnibusVertical()}
                ${svgOnibusVertical()}
              </div>
              <span class="f19-grupo-label">Grupo ${i}</span>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🛸 Etapa 6: Estação Espacial (Tabuada do 3) (${estado.sub + 1} de ${ETAPAS_ESTACAO_3.length})</h2>
          <div class="f19-subhistoria">🦉 Conte de 3 em 3 ônibus espaciais!</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-grupos-grid f19-onibus-grid">${gruposHtml}</div>
                <div class="f19-equacao-box">
                  <span>${cfg.grupos} grupos de 3 ônibus</span>
                  <span class="f19-tag-mult">${cfg.grupos} × 3 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">Quanto é ${cfg.grupos} × 3?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 7: REVISÃO DA PARTE 1 */
      if (estado.etapa === 7) {
        const cartazAtivo = estado.revisaoModal;
        return `
          <h2 class="f19-enunciado">🌟 Revisão da Parte 1: Tabuadas do 1, 2 e 3</h2>
          <div class="f19-subhistoria">🦉 ${cartazAtivo ? 'Estude o cartaz e toque em Voltar para ver os outros!' : 'Toque em cada card para abrir o cartaz completo da tabuada!'}</div>
          <div class="f19-palco">
            ${
              cartazAtivo
                ? `
                  <div class="f19-revisao-destaque-wrap">
                    <button type="button" class="f19-btn-secundario f19-btn-voltar-rev" id="f19-btn-fechar-rev">⬅ Voltar para a Revisão</button>
                    ${renderizarCartazTabuada(cartazAtivo, true)}
                  </div>
                `
                : `
                  <div class="f19-revisao-grid">
                    <button type="button" class="f19-rev-card f19-rev-clicavel" data-rev-tab="1">
                      <strong>1️⃣ Tabuada do 1</strong>
                      <span>Todo número vezes 1 continua ele mesmo.<br>Ex.: 1 × 7 = 7</span>
                      <small class="f19-rev-tap">👆 Toque para abrir</small>
                    </button>
                    <button type="button" class="f19-rev-card f19-rev-clicavel" data-rev-tab="2">
                      <strong>2️⃣ Tabuada do 2 (Dobro)</strong>
                      <span>É somar duas vezes (pulos de 2 em 2).<br>Ex.: 2 × 6 = 12</span>
                      <small class="f19-rev-tap">👆 Toque para abrir</small>
                    </button>
                    <button type="button" class="f19-rev-card f19-rev-clicavel" data-rev-tab="3">
                      <strong>3️⃣ Tabuada do 3 (Triplo)</strong>
                      <span>São 3 grupos iguais (pulos de 3 em 3).<br>Ex.: 3 × 5 = 15</span>
                      <small class="f19-rev-tap">👆 Toque para abrir</small>
                    </button>
                  </div>
                  <button type="button" class="f19-btn-acao-primaria" id="f19-btn-ir-parte2">🚀 Avançar para a Parte 2!</button>
                `
            }
          </div>
        `;
      }

      /* ETAPA 8: OFICINA DOS ROBÔS (TABUADA DO 4) */
      if (estado.etapa === 8) {
        const cfg = ETAPAS_ROBOS[estado.sub];
        const total = cfg.grupos * cfg.porGrupo;
        let robosHtml = '';
        for (let i = 1; i <= cfg.grupos; i++) {
          robosHtml += `
            <div class="f19-grupo-card">
              <div class="f19-grupo-itens">🤖<br>🔩🔩🔩🔩</div>
              <span class="f19-grupo-label">Robô ${i}</span>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🤖 Etapa 8: Oficina dos Robôs (Tabuada do 4) (${estado.sub + 1} de ${ETAPAS_ROBOS.length})</h2>
          <div class="f19-subhistoria">🦉 Cada robô precisa de 4 parafusos!</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-grupos-grid">${robosHtml}</div>
                <div class="f19-equacao-box">
                  <span>${cfg.grupos} robôs × 4 parafusos</span>
                  <span class="f19-tag-mult">${cfg.grupos} × 4 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">Quantos parafusos os ${cfg.grupos} robôs usam ao todo?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 9: RODINHAS DE CARRO (TABUADA DO 4) */
      if (estado.etapa === 9) {
        const cfg = ETAPAS_CARROS[estado.sub];
        const total = cfg.carros * 4;
        const cores = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'];
        let carrosHtml = '';
        for (let i = 1; i <= cfg.carros; i++) {
          const ehAlvo = i === cfg.carros;
          const acumulado = ehAlvo && !estado.acertouAtual ? '?' : i * 4;
          carrosHtml += `
            <div class="f19-grupo-card f19-carro-card">
              ${svgCarro4Rodas(cores[(i - 1) % cores.length])}
              <span class="f19-carro-acumulado ${ehAlvo ? 'alvo' : ''}">${acumulado} rodas</span>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🚗 Etapa 9: Rodinhas de Carro (Tabuada do 4) (${estado.sub + 1} de ${ETAPAS_CARROS.length})</h2>
          <div class="f19-subhistoria">🦉 Conte de 4 em 4 rodas: 4, 8, 12, 16, 20...</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-grupos-grid f19-carros-grid ${cfg.carros >= 8 ? 'muitos-carros' : ''}">${carrosHtml}</div>
                <div class="f19-equacao-box">
                  <span>${cfg.carros} carros × 4 rodas</span>
                  <span class="f19-tag-mult">${cfg.carros} × 4 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">Quanto é ${cfg.carros} × 4?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 10: MÃOZINHA MÁGICA (TABUADA DO 5) */
      if (estado.etapa === 10) {
        const cfg = ETAPAS_MAOS[estado.sub];
        const total = cfg.maos * 5;
        let maosHtml = '';
        for (let i = 1; i <= cfg.maos; i++) {
          maosHtml += `
            <div class="f19-grupo-card">
              <div class="f19-grupo-itens">✋</div>
              <span class="f19-grupo-label">Mão ${i} (5)</span>
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🖐️ Etapa 10: Mãozinha Mágica (Tabuada do 5) (${estado.sub + 1} de ${ETAPAS_MAOS.length})</h2>
          <div class="f19-subhistoria">🦉 Cada mão tem 5 dedos! Vamos contar de 5 em 5!</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-grupos-grid">${maosHtml}</div>
                <div class="f19-equacao-box">
                  <span>${cfg.maos} mãos × 5 dedos</span>
                  <span class="f19-tag-mult">${cfg.maos} × 5 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">Quantos dedos há em ${cfg.maos} mãos?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 11: COLETANDO MOEDAS DE 5 EM 5 */
      if (estado.etapa === 11) {
        const cfg = ETAPAS_MOEDAS[estado.sub];
        const total = cfg.grupos * 5;
        let pulosHtml = '';
        for (let g = 1; g <= cfg.grupos; g++) {
          const valor = g * 5;
          const ehAlvo = g === cfg.grupos;
          const ehAnterior = g === cfg.grupos - 1;
          pulosHtml += `
            <div class="f19-pulo-item ${ehAlvo ? 'alvo' : ''} ${ehAnterior ? 'anterior-destaque' : ''}">
              💰<br>${ehAlvo && !estado.acertouAtual ? '?' : valor}
            </div>
          `;
        }

        return `
          <h2 class="f19-enunciado">🪙 Etapa 11: Coletando Moedas de 5 em 5 (${estado.sub + 1} de ${ETAPAS_MOEDAS.length})</h2>
          <div class="f19-subhistoria">🦉 Dica da Coruja: Na tabuada do 5, todos os números terminam em 0 ou 5!</div>
          <div class="f19-palco">
            <div class="f19-quiz-layout f19-split-landscape">
              <div class="f19-quiz-visual">
                <div class="f19-trilha-pulos">${pulosHtml}</div>
                <div class="f19-equacao-box">
                  <span>${cfg.grupos} sacos × 5 moedas</span>
                  <span class="f19-tag-mult">${cfg.grupos} × 5 = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
                </div>
              </div>
              <div class="f19-quiz-controles">
                <div class="f19-pergunta-texto">Quanto é ${cfg.grupos} × 5?</div>
                ${renderizarOpcoes(cfg.opcoes, total)}
              </div>
            </div>
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 12: DESAFIO DOS AGRUPAMENTOS */
      if (estado.etapa === 12) {
        const cfg = ETAPAS_DESAFIO[estado.sub];
        const total = cfg.a * cfg.b;

        return `
          <h2 class="f19-enunciado">🧩 Etapa 12: Desafio dos Agrupamentos (${estado.sub + 1} de ${ETAPAS_DESAFIO.length})</h2>
          <div class="f19-subhistoria">🦉 ${cfg.historia}</div>
          <div class="f19-palco">
            <div class="f19-grupo-card">
              <div class="f19-grupo-itens">${cfg.visual}</div>
            </div>
            <div class="f19-equacao-box">
              <span class="f19-tag-mult">${cfg.a} × ${cfg.b} = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
            </div>
            <div class="f19-pergunta-texto">Qual é o total desse agrupamento?</div>
            ${renderizarOpcoes(cfg.opcoes, total)}
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 13: REVISÃO DA PARTE 2 */
      if (estado.etapa === 13) {
        const cartazAtivo = estado.revisaoModal;
        return `
          <h2 class="f19-enunciado">🌟 Revisão da Parte 2: Tabuadas do 4 e 5</h2>
          <div class="f19-subhistoria">🦉 ${cartazAtivo ? 'Estude o cartaz e toque em Voltar para ver o outro!' : 'Toque nos cards para abrir o cartaz completo antes do Chefe Final!'}</div>
          <div class="f19-palco">
            ${
              cartazAtivo
                ? `
                  <div class="f19-revisao-destaque-wrap">
                    <button type="button" class="f19-btn-secundario f19-btn-voltar-rev" id="f19-btn-fechar-rev">⬅ Voltar para a Revisão</button>
                    ${renderizarCartazTabuada(cartazAtivo, true)}
                  </div>
                `
                : `
                  <div class="f19-revisao-grid">
                    <button type="button" class="f19-rev-card f19-rev-clicavel" data-rev-tab="4">
                      <strong>4️⃣ Tabuada do 4</strong>
                      <span>Conte de 4 em 4 (como as 4 rodas de um carro).<br>Ex.: 4 × 5 = 20</span>
                      <small class="f19-rev-tap">👆 Toque para abrir</small>
                    </button>
                    <button type="button" class="f19-rev-card f19-rev-clicavel" data-rev-tab="5">
                      <strong>5️⃣ Tabuada do 5</strong>
                      <span>Conte de 5 em 5 (termina sempre em 0 ou 5).<br>Ex.: 5 × 7 = 35</span>
                      <small class="f19-rev-tap">👆 Toque para abrir</small>
                    </button>
                  </div>
                  <button type="button" class="f19-btn-acao-primaria" id="f19-btn-ir-chefe">⚔️ Enfrentar o Chefe Final!</button>
                `
            }
          </div>
        `;
      }

      /* ETAPA 14: CHEFE FINAL */
      if (estado.etapa === 14) {
        const cfg = ETAPAS_CHEFE[estado.sub];
        const total = cfg.a * cfg.b;
        const coracoes = '❤️'.repeat(estado.chefeVida) + '🤍'.repeat(ETAPAS_CHEFE.length - estado.chefeVida);

        return `
          <h2 class="f19-enunciado">👑 Chefe Final: Guardião da Cidade (${estado.sub + 1} de ${ETAPAS_CHEFE.length})</h2>
          <div class="f19-palco">
            <div class="f19-chefe-box">
              <div class="f19-chefe-avatar">🏰🤖👑</div>
              <div class="f19-chefe-vida">Energia do Guardião: ${coracoes}</div>
            </div>
            <div class="f19-pergunta-texto">${cfg.pergunta}</div>
            <div class="f19-equacao-box">
              <span class="f19-tag-mult">${cfg.a} × ${cfg.b} = <span class="f19-incognita ${estado.acertouAtual ? 'resolvida' : ''}">${estado.acertouAtual ? total : '?'}</span></span>
            </div>
            ${renderizarOpcoes(cfg.opcoes, total)}
          </div>
          ${renderizarStatus()}
        `;
      }

      /* ETAPA 15: VITÓRIA */
      return `
        <div class="f19-palco">
          <div class="f19-vitoria-box">
            <div class="f19-medalha">🏆🎉🌟</div>
            <h2 class="f19-enunciado">Parabéns! Você venceu a Cidade dos Agrupamentos!</h2>
            <p class="f19-vitoria-resumo">
              Você aprendeu o que é multiplicar e dominou as tabuadas do <strong>1, 2, 3, 4 e 5</strong>, além de <strong>dobro</strong> e <strong>triplo</strong>!
            </p>
            <button type="button" class="f19-btn-acao-primaria" id="f19-btn-jogar-novamente">🔄 Jogar Novamente</button>
          </div>
        </div>
      `;
    }

    function gerarOpcoesDobro(correto) {
      const set = new Set([correto]);
      set.add(correto + 2);
      set.add(Math.max(1, correto - 2));
      if (set.size < 3) set.add(correto + 4);
      return Array.from(set).sort((a, b) => a - b);
    }

    function renderizarOpcoes(opcoes, correta) {
      const botoes = opcoes
        .map((val) => {
          let cls = '';
          if (estado.respostaSelecionada === val) {
            cls = val === correta ? 'correta' : 'errada';
          }
          return `<button type="button" class="f19-btn-opcao ${cls}" data-opcao="${val}" ${estado.bloqueado ? 'disabled' : ''}>${val}</button>`;
        })
        .join('');

      return `<div class="f19-opcoes-grid">${botoes}</div>`;
    }

    function renderizarStatus() {
      if (estado.acertouAtual) {
        return `<div class="f19-status sucesso">✅ Muito bem! Resposta correta!</div>`;
      }
      if (estado.errosNaAtual > 0) {
        return `<div class="f19-status erro">💡 Quase! Conte os grupos iguais com atenção e tente novamente.</div>`;
      }
      return `<div class="f19-status">🦉 Toque na resposta certa!</div>`;
    }

    /* -------------------- EVENTOS E INTERAÇÕES -------------------- */
    function vincularEventos() {
      const btnOuvir = area.querySelector('#f19-btn-ouvir');
      if (btnOuvir) {
        btnOuvir.onclick = () => falar(textoInstrucaoAtual());
      }

      const btnReiniciar = area.querySelector('#f19-btn-reiniciar');
      if (btnReiniciar) {
        btnReiniciar.onclick = () => reiniciarDoZero();
      }

      const btnIniciar = area.querySelector('#f19-btn-iniciar');
      if (btnIniciar) {
        btnIniciar.onclick = () => avancarEtapa(1, 0);
      }

      /* Etapa 1: Coelhos */
      area.querySelectorAll('[data-coelho]').forEach((el) => {
        el.onclick = () => {
          const idx = Number(el.getAttribute('data-coelho'));
          const cfg = ETAPAS_COELHOS[estado.sub];
          if (estado.coelhosPreenchidos[idx] < cfg.porCoelho) {
            estado.coelhosPreenchidos[idx]++;
            renderizar(false);
          }
        };
      });

      area.querySelectorAll('[data-cenoura]').forEach((el) => {
        el.onclick = () => {
          const cfg = ETAPAS_COELHOS[estado.sub];
          const idxCoelho = estado.coelhosPreenchidos.findIndex((q) => q < cfg.porCoelho);
          if (idxCoelho !== -1) {
            estado.coelhosPreenchidos[idxCoelho]++;
            renderizar(false);
          }
        };
      });

      const btnAutoCoelhos = area.querySelector('#f19-btn-auto-coelhos');
      if (btnAutoCoelhos) {
        btnAutoCoelhos.onclick = () => {
          const cfg = ETAPAS_COELHOS[estado.sub];
          estado.coelhosPreenchidos = Array(cfg.coelhos).fill(cfg.porCoelho);
          renderizar(false);
        };
      }

      /* Etapa 2: Teatro */
      area.querySelectorAll('[data-cadeira]').forEach((el) => {
        el.onclick = () => {
          const idx = Number(el.getAttribute('data-cadeira'));
          if (!estado.cadeirasPreenchidas[idx]) {
            estado.cadeirasPreenchidas[idx] = true;
            renderizar(false);
          }
        };
      });

      const btnAutoTeatro = area.querySelector('#f19-btn-auto-teatro');
      if (btnAutoTeatro) {
        btnAutoTeatro.onclick = () => {
          estado.cadeirasPreenchidas = estado.cadeirasPreenchidas.map(() => true);
          renderizar(false);
        };
      }

      /* Etapa 3: Máquina do Dobro */
      area.querySelectorAll('[data-bloco]').forEach((el) => {
        el.onclick = () => {
          const idx = Number(el.getAttribute('data-bloco'));
          estado.blocosEntrada = idx + 1;
          estado.maquinaLigada = false;
          estado.blocosSaida = 0;
          estado.acertouAtual = false;
          estado.bloqueado = false;
          estado.respostaSelecionada = null;
          estado.errosNaAtual = 0;
          renderizar(false);
        };
      });

      const btnZerarMaq = area.querySelector('#f19-btn-zerar-maq');
      if (btnZerarMaq) {
        btnZerarMaq.onclick = () => {
          estado.blocosEntrada = 0;
          estado.maquinaLigada = false;
          estado.blocosSaida = 0;
          estado.acertouAtual = false;
          estado.bloqueado = false;
          estado.respostaSelecionada = null;
          renderizar(false);
        };
      }

      const btnAcionarMaq = area.querySelector('#f19-btn-acionar-maq');
      if (btnAcionarMaq) {
        btnAcionarMaq.onclick = () => {
          if (estado.blocosEntrada <= 0 || estado.animandoMaquina) return;
          estado.animandoMaquina = true;
          estado.bloqueado = false;
          renderizar(false);
          agendar(() => {
            estado.animandoMaquina = false;
            estado.maquinaLigada = true;
            estado.blocosSaida = 0;
            estado.bloqueado = false;
            renderizar(false);
            falar(`Quanto é o dobro de ${estado.blocosEntrada}?`);
          }, 500);
        };
      }

      const btnTestarOutro = area.querySelector('#f19-btn-testar-outro');
      if (btnTestarOutro) {
        btnTestarOutro.onclick = () => {
          estado.blocosEntrada = 0;
          estado.maquinaLigada = false;
          estado.blocosSaida = 0;
          estado.acertouAtual = false;
          estado.bloqueado = false;
          estado.respostaSelecionada = null;
          renderizar(false);
        };
      }

      const btnAvancarMaq = area.querySelector('#f19-btn-avancar-maq');
      if (btnAvancarMaq) {
        btnAvancarMaq.onclick = () => avancarEtapa(4, 0);
      }

      /* Revisões (Etapas 7 e 13) */
      area.querySelectorAll('[data-rev-tab]').forEach((el) => {
        el.onclick = () => {
          const tabNum = Number(el.getAttribute('data-rev-tab'));
          estado.revisaoModal = tabNum;
          renderizar(false);
          const t = CARTAZES_TABUADAS[tabNum];
          if (t) falar(`${t.titulo}. ${t.dica}`);
        };
      });

      const btnFecharRev = area.querySelector('#f19-btn-fechar-rev');
      if (btnFecharRev) {
        btnFecharRev.onclick = () => {
          estado.revisaoModal = null;
          renderizar(false);
        };
      }

      const btnIrParte2 = area.querySelector('#f19-btn-ir-parte2');
      if (btnIrParte2) {
        btnIrParte2.onclick = () => avancarEtapa(8, 0);
      }

      const btnIrChefe = area.querySelector('#f19-btn-ir-chefe');
      if (btnIrChefe) {
        btnIrChefe.onclick = () => avancarEtapa(14, 0);
      }

      const btnJogarNovamente = area.querySelector('#f19-btn-jogar-novamente');
      if (btnJogarNovamente) {
        btnJogarNovamente.onclick = () => reiniciarDoZero();
      }

      /* Opções de resposta */
      area.querySelectorAll('[data-opcao]').forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (estado.bloqueado) return;
          const escolhida = Number(btn.getAttribute('data-opcao'));
          processarResposta(escolhida);
        };
      });
    }

    function obterRespostaCorretaAtual() {
      switch (estado.etapa) {
        case 1: {
          const c = ETAPAS_COELHOS[estado.sub];
          return c.coelhos * c.porCoelho;
        }
        case 2: {
          const t = ETAPAS_TEATRO[estado.sub];
          return t.filas * t.colunas;
        }
        case 3:
          return estado.blocosEntrada * 2;
        case 4:
          return ETAPAS_TABUADA_2[estado.sub].grupos * 2;
        case 5:
          return ETAPAS_FOGUETES[estado.sub].grupos * 3;
        case 6:
          return ETAPAS_ESTACAO_3[estado.sub].grupos * 3;
        case 8: {
          const r = ETAPAS_ROBOS[estado.sub];
          return r.grupos * r.porGrupo;
        }
        case 9:
          return ETAPAS_CARROS[estado.sub].carros * 4;
        case 10:
          return ETAPAS_MAOS[estado.sub].maos * 5;
        case 11:
          return ETAPAS_MOEDAS[estado.sub].grupos * 5;
        case 12: {
          const d = ETAPAS_DESAFIO[estado.sub];
          return d.a * d.b;
        }
        case 14: {
          const ch = ETAPAS_CHEFE[estado.sub];
          return ch.a * ch.b;
        }
        default:
          return 0;
      }
    }

    function processarResposta(escolhida) {
      const correta = obterRespostaCorretaAtual();
      estado.respostaSelecionada = escolhida;

      if (escolhida !== correta) {
        estado.errosNaAtual++;
        renderizar(false);
        falar('Quase! Conte os grupos iguais com calma e tente de novo.');
        return;
      }

      estado.acertouAtual = true;
      estado.bloqueado = true;

      if (estado.etapa === 3) {
        estado.blocosSaida = correta;
        renderizar(false);
        falar(`Isso mesmo! O dobro de ${estado.blocosEntrada} é ${correta}!`);
        return;
      }

      if (estado.etapa === 14 && estado.chefeVida > 0) {
        estado.chefeVida--;
      }

      renderizar(false);

      falar(`Muito bem! A resposta é ${correta}!`, () => {
        avancarSubOuEtapa();
      });
    }

    function avancarSubOuEtapa() {
      const limitesSub = {
        1: ETAPAS_COELHOS.length,
        2: ETAPAS_TEATRO.length,
        4: ETAPAS_TABUADA_2.length,
        5: ETAPAS_FOGUETES.length,
        6: ETAPAS_ESTACAO_3.length,
        8: ETAPAS_ROBOS.length,
        9: ETAPAS_CARROS.length,
        10: ETAPAS_MAOS.length,
        11: ETAPAS_MOEDAS.length,
        12: ETAPAS_DESAFIO.length,
        14: ETAPAS_CHEFE.length
      };

      const maxSub = limitesSub[estado.etapa];
      if (typeof maxSub === 'number' && estado.sub + 1 < maxSub) {
        avancarEtapa(estado.etapa, estado.sub + 1);
      } else {
        avancarEtapa(estado.etapa + 1, 0);
      }
    }

    function avancarEtapa(novaEtapa, novaSub) {
      estado.etapa = novaEtapa;
      estado.sub = novaSub;
      prepararEtapa();
      salvarProgresso();
      renderizar(true);
    }

    /* -------------------- INICIALIZAÇÃO DA FASE 19 -------------------- */
    carregarProgresso();
    prepararEtapa();
    renderizar(true);
    observadorSaida.observe(area, { childList: true });
  }
};