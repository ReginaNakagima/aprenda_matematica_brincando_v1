// =========================================================================
// FASE 14 (1º ANO): SISTEMA MONETÁRIO BRASILEIRO — MERCADINHO DO REAL
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[14] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

    let tokenSessao = Date.now();
    let timerBipGlobal = null;
    let acaoOuvirAtual = () => {};

    function limparTimers() {
      if (timerBipGlobal) {
        clearInterval(timerBipGlobal);
        timerBipGlobal = null;
      }
    }

    function faseEstaAtiva() {
      const telaFase = document.getElementById('tela-fase');
      const estaNoMapa = telaFase && telaFase.classList.contains('oculto');
      const mudouDeFase = typeof Jogo !== 'undefined' && Jogo.faseAtual !== 14;
      return !estaNoMapa && !mudouDeFase;
    }

    function pararFala() {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    function falar(texto, aoTerminar = null, atualizarBanner = true) {
      if (!faseEstaAtiva()) {
        pararFala();
        return;
      }

      const sessaoAtual = tokenSessao;

      if (atualizarBanner && typeof Jogo !== 'undefined' && typeof Jogo.definirInstrucao === 'function') {
        Jogo.definirInstrucao(texto, false);
      }

      if (!('speechSynthesis' in window)) {
        if (typeof aoTerminar === 'function') {
          setTimeout(() => {
            if (sessaoAtual === tokenSessao && faseEstaAtiva()) aoTerminar();
          }, 900);
        }
        return;
      }

      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();

        const fala = new SpeechSynthesisUtterance(texto);
        fala.lang = 'pt-BR';
        fala.rate = 0.98;
        fala.pitch = 1.15;

        const mascoteFase = document.getElementById('mascote-fase');
        let concluido = false;

        const finalizar = () => {
          if (concluido) return;
          concluido = true;
          clearTimeout(timerFallback);
          if (mascoteFase) mascoteFase.classList.remove('falando');
          if (sessaoAtual === tokenSessao && faseEstaAtiva() && typeof aoTerminar === 'function') {
            aoTerminar();
          }
        };

        let timerFallback = setTimeout(finalizar, Math.max(2200, texto.length * 130 + 2000));

        fala.onstart = () => {
          if (!faseEstaAtiva()) {
            window.speechSynthesis.cancel();
            return;
          }
          clearTimeout(timerFallback);
          timerFallback = setTimeout(finalizar, Math.max(2200, texto.length * 130 + 1800));
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase14 = fala;
        window.speechSynthesis.speak(fala);
      } catch (e) {
        if (typeof aoTerminar === 'function') {
          setTimeout(() => {
            if (sessaoAtual === tokenSessao && faseEstaAtiva()) aoTerminar();
          }, 900);
        }
      }
    }

    // Monta o card branco padrão uma única vez e só troca o miolo
    function montarCardPadrao(conteudoHTML) {
      area.innerHTML = `
        <div class="card-fase f14-card">
          <div class="card-fase-header">
            <span class="card-fase-titulo">Notas e moedas do Brasil</span>
            <button type="button" class="btn-ouvir-novamente" id="btn-ouvir-f14">
              🔊 Ouvir de novo
            </button>
          </div>
          <div class="f14-conteudo">
            ${conteudoHTML}
          </div>
        </div>
      `;

      const btnOuvir = document.getElementById('btn-ouvir-f14');
      if (btnOuvir) {
        btnOuvir.onclick = () => {
          tokenSessao++;
          pararFala();
          setTimeout(() => {
            if (faseEstaAtiva() && typeof acaoOuvirAtual === 'function') {
              acaoOuvirAtual();
            }
          }, 120);
        };
      }
    }

    function tocarSom(tipo) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (tipo === 'bip') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(980, ctx.currentTime);
          gain.gain.setValueAtTime(0.14, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
          osc.start();
          osc.stop(ctx.currentTime + 0.12);
          return;
        }

        osc.type = tipo === 'acerto' ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(tipo === 'acerto' ? 523.25 : 190, ctx.currentTime);
        if (tipo === 'acerto') {
          osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        }
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch (e) {}
    }

    function formatarReal(valor) {
      return `R$ ${valor},00`;
    }

    function textoReaisPorExtenso(valor) {
      if (valor === 1) return 'um real';
      if (valor === 2) return 'dois reais';
      return `${valor} reais`;
    }

    // Pré-carrega as imagens reais das cédulas
    [2, 5, 10, 20, 50, 100, 200].forEach(v => {
      const img = new Image();
      img.src = `img/nota_${v}.jpg`;
    });

    function svgMoeda(valorTexto, unidade, corBorda, corMiolo) {
      return `
        <svg class="svg-moeda-f14" viewBox="0 0 80 80" aria-label="${valorTexto} ${unidade}">
          <circle cx="40" cy="40" r="36" fill="${corBorda}" stroke="#5D4037" stroke-width="3" />
          <circle cx="40" cy="40" r="26" fill="${corMiolo}" stroke="#8D6E63" stroke-width="1.5" />
          <text x="40" y="39" text-anchor="middle" fill="#263238" font-size="21" font-weight="900" font-family="inherit">${valorTexto}</text>
          <text x="40" y="54" text-anchor="middle" fill="#37474F" font-size="9.5" font-weight="800" font-family="inherit">${unidade}</text>
        </svg>
      `;
    }

    function imgCedula(valor, label) {
      return `
        <img
          src="img/nota_${valor}.jpg"
          alt="Nota de ${label}"
          class="img-nota-f14"
          draggable="false"
        />
      `;
    }

    const MOEDAS_BRASIL = [
      { id: 'm1',  label: '1 centavo',   fala: '1 centavo',   svg: svgMoeda('1', 'CENTAVO', '#D87A4A', '#E59866') },
      { id: 'm5',  label: '5 centavos',  fala: '5 centavos',  svg: svgMoeda('5', 'CENTAVOS', '#D87A4A', '#E59866') },
      { id: 'm10', label: '10 centavos', fala: '10 centavos', svg: svgMoeda('10', 'CENTAVOS', '#F4C430', '#F9E79F') },
      { id: 'm25', label: '25 centavos', fala: '25 centavos', svg: svgMoeda('25', 'CENTAVOS', '#F4C430', '#F9E79F') },
      { id: 'm50', label: '50 centavos', fala: '50 centavos', svg: svgMoeda('50', 'CENTAVOS', '#BDC3C7', '#ECF0F1') },
      { id: 'm1r', label: '1 real',      fala: 'um real',     svg: svgMoeda('1', 'REAL', '#F4C430', '#ECF0F1') }
    ];

    const NOTAS_BRASIL = [
      { id: 'n2',   valor: 2,   label: '2 reais',   fala: 'dois reais', svg: imgCedula(2, '2 reais') },
      { id: 'n5',   valor: 5,   label: '5 reais',   fala: '5 reais',    svg: imgCedula(5, '5 reais') },
      { id: 'n10',  valor: 10,  label: '10 reais',  fala: '10 reais',   svg: imgCedula(10, '10 reais') },
      { id: 'n20',  valor: 20,  label: '20 reais',  fala: '20 reais',   svg: imgCedula(20, '20 reais') },
      { id: 'n50',  valor: 50,  label: '50 reais',  fala: '50 reais',   svg: imgCedula(50, '50 reais') },
      { id: 'n100', valor: 100, label: '100 reais', fala: '100 reais',  svg: imgCedula(100, '100 reais') },
      { id: 'n200', valor: 200, label: '200 reais', fala: '200 reais',  svg: imgCedula(200, '200 reais') }
    ];

    const ICONES_HIGIENE = {
      sabonete: (cls = 'svg-produto-f14') => `
        <svg class="${cls}" viewBox="0 0 100 80" aria-hidden="true">
          <circle cx="20" cy="24" r="7" fill="#B3E5FC" stroke="#4FC3F7" stroke-width="2"/>
          <circle cx="80" cy="20" r="6" fill="#B3E5FC" stroke="#4FC3F7" stroke-width="2"/>
          <circle cx="85" cy="34" r="4" fill="#E1F5FE" stroke="#4FC3F7" stroke-width="1.5"/>
          <path d="M16 58 Q22 46 34 52 Q44 45 55 52 Q68 46 78 54 Q88 56 84 66 Q50 72 18 66 Z" fill="#E1F5FE" stroke="#81D4FA" stroke-width="2"/>
          <rect x="24" y="24" width="52" height="32" rx="15" fill="#26C6DA" stroke="#00838F" stroke-width="2.5"/>
          <rect x="31" y="29" width="38" height="16" rx="8" fill="#80DEEA"/>
          <ellipse cx="42" cy="34" rx="8" ry="3" fill="#E0F7FA" opacity="0.85"/>
        </svg>`,
      pasta: (cls = 'svg-produto-f14') => `
        <svg class="${cls}" viewBox="0 0 110 80" aria-hidden="true">
          <g transform="rotate(-12 55 40)">
            <rect x="10" y="31" width="14" height="18" rx="3" fill="#ECEFF1" stroke="#78909C" stroke-width="2.2"/>
            <path d="M24 27 L84 20 L84 60 L24 53 Z" fill="#1E88E5" stroke="#0D47A1" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="84" y="19" width="9" height="42" rx="2" fill="#BBDEFB" stroke="#0D47A1" stroke-width="2"/>
            <path d="M58 42 Q70 30 82 40 L82 48 Q70 39 58 49 Z" fill="#FFFFFF"/>
            <path d="M58 45 Q70 35 82 44" fill="none" stroke="#E53935" stroke-width="3"/>
            <path d="M40 31 C35 31 33 36 35 42 C36 47 38 51 40 51 C42 51 43 46 44 46 C45 46 46 51 48 51 C50 51 52 47 53 42 C55 36 53 31 48 31 C46 31 45 33 44 33 C43 33 42 31 40 31 Z" fill="#FFFFFF" stroke="#0D47A1" stroke-width="1.6"/>
            <circle cx="41.5" cy="38" r="1.3" fill="#0D47A1"/>
            <circle cx="46.5" cy="38" r="1.3" fill="#0D47A1"/>
            <path d="M41.5 41.5 Q44 44 46.5 41.5" fill="none" stroke="#0D47A1" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>`,
      escova: (cls = 'svg-produto-f14') => `
        <svg class="${cls}" viewBox="0 0 110 80" aria-hidden="true">
          <g transform="rotate(-18 55 42)">
            <rect x="16" y="22" width="26" height="14" rx="3" fill="#FFFFFF" stroke="#90CAF9" stroke-width="2"/>
            <line x1="22" y1="22" x2="22" y2="36" stroke="#90CAF9" stroke-width="1.6"/>
            <line x1="29" y1="22" x2="29" y2="36" stroke="#90CAF9" stroke-width="1.6"/>
            <line x1="36" y1="22" x2="36" y2="36" stroke="#90CAF9" stroke-width="1.6"/>
            <path d="M16 22 Q22 17 29 21 Q36 17 42 22 L42 26 L16 26 Z" fill="#29B6F6"/>
            <path d="M12 36 L46 36 Q54 36 62 40 L94 40 Q100 40 100 45 Q100 50 94 50 L60 49 Q50 48 44 44 L12 44 Q8 44 8 40 Q8 36 12 36 Z" fill="#1E88E5" stroke="#0D47A1" stroke-width="2.4"/>
            <ellipse cx="78" cy="45" rx="12" ry="2.5" fill="#64B5F6"/>
          </g>
        </svg>`,
      shampoo: (cls = 'svg-produto-f14') => `
        <svg class="${cls}" viewBox="0 0 100 80" aria-hidden="true">
          <circle cx="22" cy="32" r="5" fill="#E1F5FE" stroke="#4FC3F7" stroke-width="1.6"/>
          <circle cx="80" cy="48" r="6" fill="#E1F5FE" stroke="#4FC3F7" stroke-width="1.6"/>
          <path d="M44 10 L62 10 L62 15 L54 15 L54 21 L46 21 L46 15 L44 15 Z" fill="#5E35B1" stroke="#311B92" stroke-width="2"/>
          <rect x="41" y="20" width="18" height="7" rx="3" fill="#7E57C2" stroke="#311B92" stroke-width="2"/>
          <rect x="29" y="27" width="42" height="46" rx="14" fill="#9575CD" stroke="#4527A0" stroke-width="2.5"/>
          <rect x="34" y="34" width="32" height="32" rx="10" fill="#D1C4E9"/>
          <circle cx="50" cy="50" r="10" fill="#FFCCBC" stroke="#6D4C41" stroke-width="1.5"/>
          <path d="M40 48 Q42 39 50 39 Q58 39 60 48 Q55 43 50 44 Q45 43 40 48 Z" fill="#6D4C41"/>
          <circle cx="47" cy="50" r="1.3" fill="#3E2723"/>
          <circle cx="53" cy="50" r="1.3" fill="#3E2723"/>
          <path d="M47.5 53.5 Q50 56 52.5 53.5" fill="none" stroke="#3E2723" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="38" cy="60" r="4.5" fill="#FFFFFF" stroke="#81D4FA" stroke-width="1.3"/>
          <circle cx="62" cy="60" r="4.5" fill="#FFFFFF" stroke="#81D4FA" stroke-width="1.3"/>
        </svg>`,
      protetor: (cls = 'svg-produto-f14') => `
        <svg class="${cls}" viewBox="0 0 100 80" aria-hidden="true">
          <line x1="16" y1="30" x2="26" y2="34" stroke="#FBC02D" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="14" y1="44" x2="25" y2="44" stroke="#FBC02D" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="84" y1="30" x2="74" y2="34" stroke="#FBC02D" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="86" y1="44" x2="75" y2="44" stroke="#FBC02D" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M31 12 L69 12 L63 62 L37 62 Z" fill="#FFCA28" stroke="#EF6C00" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="39" y="62" width="22" height="10" rx="3" fill="#FF7043" stroke="#D84315" stroke-width="2.2"/>
          <circle cx="50" cy="28" r="8" fill="#FFF176" stroke="#F57F17" stroke-width="1.6"/>
          <circle cx="47.5" cy="27" r="1.1" fill="#E65100"/>
          <circle cx="52.5" cy="27" r="1.1" fill="#E65100"/>
          <path d="M48 30 Q50 32 52 30" fill="none" stroke="#E65100" stroke-width="1.3" stroke-linecap="round"/>
          <text x="50" y="46" text-anchor="middle" fill="#BF360C" font-size="8.5" font-weight="900" font-family="inherit">FPS</text>
          <text x="50" y="56" text-anchor="middle" fill="#BF360C" font-size="11" font-weight="900" font-family="inherit">50</text>
        </svg>`,
      colonia: (cls = 'svg-produto-f14') => `
        <svg class="${cls}" viewBox="0 0 100 80" aria-hidden="true">
          <circle cx="24" cy="30" r="5" fill="#F48FB1"/>
          <circle cx="24" cy="30" r="2" fill="#FFF59D"/>
          <circle cx="18" cy="48" r="4" fill="#F48FB1"/>
          <circle cx="78" cy="28" r="5" fill="#F48FB1"/>
          <circle cx="78" cy="28" r="2" fill="#FFF59D"/>
          <rect x="44" y="10" width="12" height="11" rx="3" fill="#EC407A" stroke="#AD1457" stroke-width="2"/>
          <rect x="42" y="21" width="16" height="6" rx="2" fill="#F8BBD0" stroke="#AD1457" stroke-width="2"/>
          <circle cx="50" cy="49" r="23" fill="#FCE4EC" stroke="#AD1457" stroke-width="2.5"/>
          <path d="M29 50 A21 21 0 0 0 71 50 Z" fill="#F8BBD0"/>
          <circle cx="50" cy="44" r="3.5" fill="#F06292"/>
          <circle cx="55" cy="48" r="3.5" fill="#F06292"/>
          <circle cx="53" cy="54" r="3.5" fill="#F06292"/>
          <circle cx="47" cy="54" r="3.5" fill="#F06292"/>
          <circle cx="45" cy="48" r="3.5" fill="#F06292"/>
          <circle cx="50" cy="49.5" r="3" fill="#FDD835"/>
        </svg>`
    };

    // ETAPA 1: CONHECENDO AS MOEDAS E NOTAS COM DESTAQUE INDIVIDUAL
    function renderizarEtapa1() {
      limparTimers();
      let seqId = 0;

      montarCardPadrao(`
        <div class="f14-wrap-etapa">
          <div class="f14-topo-etapa">
            <h2 class="titulo-f14">💰 O Dinheiro do Brasil: O Real (R$)</h2>
            <p class="subtitulo-f14">
              No Brasil usamos o <strong>Real (R$)</strong>. Temos <strong>moedas</strong> (centavos e 1 real) e <strong>cédulas</strong> (notas de papel):
            </p>
          </div>

          <div class="vitrine-dinheiro-f14">
            <div class="bloco-moedas-notas" id="bloco-moedas-f14">
              <div class="label-bloco-dinheiro">🪙 Moedas Brasileiras:</div>
              <div class="grade-itens-dinheiro grade-moedas-f14">
                ${MOEDAS_BRASIL.map(m => `
                  <div class="item-moeda-card" id="card-${m.id}">
                    ${m.svg}
                    <span>${m.label}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="bloco-moedas-notas" id="bloco-notas-f14">
              <div class="label-bloco-dinheiro">💵 Notas (Cédulas) Brasileiras:</div>
              <div class="grade-itens-dinheiro grade-notas-f14">
                ${NOTAS_BRASIL.map(n => `
                  <div class="item-moeda-card" id="card-${n.id}">
                    ${n.svg}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="botoes-explicacao-ordem f14-botoes-acao">
            <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f14-ouvir1" aria-label="Ouvir novamente">❓</button>
            <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f14-avancar1" aria-label="Ir ao Mercadinho">👍</button>
          </div>
        </div>
      `);

      const blocoMoedas = document.getElementById('bloco-moedas-f14');
      const blocoNotas = document.getElementById('bloco-notas-f14');

      function limparDestaques() {
        if (blocoMoedas) blocoMoedas.classList.remove('destaque-dinheiro');
        if (blocoNotas) blocoNotas.classList.remove('destaque-dinheiro');
        area.querySelectorAll('.item-falando-destaque').forEach(el => el.classList.remove('item-falando-destaque'));
      }

      function destacarListaSequencial(lista, idx, atual, aoConcluirLista) {
        if (atual !== seqId || !faseEstaAtiva()) return;
        area.querySelectorAll('.item-falando-destaque').forEach(el => el.classList.remove('item-falando-destaque'));

        if (idx >= lista.length) {
          aoConcluirLista();
          return;
        }

        const item = lista[idx];
        const card = document.getElementById(`card-${item.id}`);
        if (card) card.classList.add('item-falando-destaque');

        falar(item.fala, () => {
          destacarListaSequencial(lista, idx + 1, atual, aoConcluirLista);
        }, false);
      }

      function narrarEtapa1() {
        seqId++;
        const atual = seqId;
        limparDestaques();

        falar('O dinheiro do Brasil se chama Real! Ele existe em moedas e em notas de papel.', () => {
          if (atual !== seqId) return;
          if (blocoMoedas) blocoMoedas.classList.add('destaque-dinheiro');

          falar('As moedas são:', () => {
            destacarListaSequencial(MOEDAS_BRASIL, 0, atual, () => {
              if (atual !== seqId) return;
              limparDestaques();
              if (blocoNotas) blocoNotas.classList.add('destaque-dinheiro');

              falar('E as notas são:', () => {
                destacarListaSequencial(NOTAS_BRASIL, 0, atual, () => {
                  if (atual !== seqId) return;
                  limparDestaques();
                  falar('Aperte o joinha para ir ao mercadinho!');
                });
              });
            });
          });
        });
      }

      acaoOuvirAtual = narrarEtapa1;
      document.getElementById('btn-f14-ouvir1').onclick = narrarEtapa1;
      document.getElementById('btn-f14-avancar1').onclick = () => {
        seqId++;
        tokenSessao++;
        pararFala();
        tocarSom('acerto');
        renderizarMercadinho();
      };

      narrarEtapa1();
    }

    // ETAPA 2 e 3: MERCADINHO
    function renderizarMercadinho() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      const metasCompras = [
        {
          setor: '🍎 Setor de Alimentos',
          minItens: 3,
          maxItens: 3,
          orcamento: null,
          notasCarteira: null,
          texto: 'Escolha 3 produtos da prateleira para colocar na cesta e depois vá ao caixa!',
          produtos: [
            { id: 'maca', emoji: '🍎', nome: 'Maçã', preco: 2 },
            { id: 'leite', emoji: '🥛', nome: 'Leite', preco: 4 },
            { id: 'pao', emoji: '🍞', nome: 'Pão', preco: 3 },
            { id: 'suco', emoji: '🧃', nome: 'Suco', preco: 5 },
            { id: 'queijo', emoji: '🧀', nome: 'Queijo', preco: 7 },
            { id: 'bolo', emoji: '🎂', nome: 'Bolo', preco: 10 }
          ]
        },
        {
          setor: '🧼 Setor de Higiene',
          minItens: 1,
          maxItens: 3,
          orcamento: 40,
          notasCarteira: [20, 10, 5, 5],
          texto: 'Você tem 40 reais na carteira! Escolha até 3 produtos de higiene sem passar desse valor.',
          produtos: [
            { id: 'sabonete', emoji: '🧼', icone: ICONES_HIGIENE.sabonete, nome: 'Sabonete', preco: 4 },
            { id: 'pasta', emoji: '🪥', icone: ICONES_HIGIENE.pasta, nome: 'Pasta Dental', preco: 6 },
            { id: 'escova', emoji: '✨', icone: ICONES_HIGIENE.escova, nome: 'Escova', preco: 8 },
            { id: 'shampoo', emoji: '🧴', icone: ICONES_HIGIENE.shampoo, nome: 'Shampoo', preco: 15 },
            { id: 'protetor', emoji: '☀️', icone: ICONES_HIGIENE.protetor, nome: 'Protetor Solar', preco: 25 },
            { id: 'perfume', emoji: '🫧', icone: ICONES_HIGIENE.colonia, nome: 'Colônia', preco: 30 }
          ]
        },
        {
          setor: '🧸 Setor de Brinquedos',
          minItens: 1,
          maxItens: 3,
          orcamento: 50,
          notasCarteira: [20, 10, 10, 5, 5],
          texto: 'Você ganhou 50 reais para gastar nos brinquedos! Escolha bem o que deseja levar sem ultrapassar os 50 reais.',
          produtos: [
            { id: 'bola', emoji: '⚽', nome: 'Bola', preco: 10 },
            { id: 'carrinho', emoji: '🚗', nome: 'Carrinho', preco: 18 },
            { id: 'quebracabeca', emoji: '🧩', nome: 'Quebra-Cabeça', preco: 20 },
            { id: 'boneca', emoji: '🪆', nome: 'Boneca', preco: 22 },
            { id: 'urso', emoji: '🧸', nome: 'Ursinho', preco: 35 },
            { id: 'patinete', emoji: '🛴', nome: 'Patinete', preco: 48 }
          ]
        }
      ];

      let rodada = 0;
      let cesta = [];

      function mostrarPrateleiras(falarInstrucao = true) {
        limparTimers();
        const meta = metasCompras[rodada];
        const totalCesta = cesta.reduce((acc, item) => acc + item.preco, 0);
        const restante = meta.orcamento !== null ? meta.orcamento - totalCesta : null;
        const podeIrCaixa = cesta.length >= meta.minItens && (meta.orcamento === null || totalCesta <= meta.orcamento);

        const badgeOrcamento = meta.orcamento !== null
          ? `<div class="badge-orcamento-f14">
               💰 Na carteira: <strong>${formatarReal(meta.orcamento)}</strong> | Na cesta: <strong>${formatarReal(totalCesta)}</strong> | Sobra: <strong>${formatarReal(restante)}</strong>
             </div>`
          : '';

        montarCardPadrao(`
          <div class="f14-wrap-etapa">
            <div class="barra-topo-f14">
              <div>${meta.setor} (${rodada + 1}/${metasCompras.length}): ${meta.texto}</div>
              ${badgeOrcamento}
            </div>

            <div class="layout-mercadinho-f14">
              <div class="gondola-mercadinho">
                ${meta.produtos.map(p => {
                  const estouraOrcamento = meta.orcamento !== null && (totalCesta + p.preco > meta.orcamento);
                  return `
                    <button type="button" class="produto-prateleira" data-id="${p.id}" style="${estouraOrcamento ? 'opacity:0.52;' : ''}">
                      ${p.icone ? p.icone('svg-produto-f14') : `<span class="emoji-produto-f14">${p.emoji}</span>`}
                      <span class="nome-produto-f14">${p.nome}</span>
                      <span class="etiqueta-preco-f14">${formatarReal(p.preco)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="painel-cesta-f14">
                <div class="titulo-cesta-f14">
                  🧺 Cesta (${cesta.length}/${meta.maxItens} ${meta.minItens === meta.maxItens ? 'itens' : 'até ' + meta.maxItens})
                </div>

                <div class="lista-itens-cesta">
                  ${cesta.length === 0
                    ? '<span class="cesta-vazia-msg">Toque nos produtos ao lado para colocar na cesta!</span>'
                    : cesta.map((item, idx) => `
                        <div class="linha-item-cesta">
                          <span>${item.icone ? item.icone('svg-produto-mini-f14') : item.emoji} ${item.nome} (${formatarReal(item.preco)})</span>
                          <button type="button" class="btn-remover-item-cesta" data-idx="${idx}" aria-label="Remover">✕</button>
                        </div>
                      `).join('')}
                </div>

                <div class="botoes-cesta-f14">
                  <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f14-ouvir-loja" aria-label="Ouvir novamente">❓</button>
                  <button type="button" class="btn-ir-caixa-f14" id="btn-ir-caixa" ${!podeIrCaixa ? 'disabled' : ''}>
                    🛒 Ir para o Caixa
                  </button>
                </div>
              </div>
            </div>
          </div>
        `);

        acaoOuvirAtual = () => falar(meta.texto);
        if (falarInstrucao) {
          falar(meta.texto);
        }

        document.getElementById('btn-f14-ouvir-loja').onclick = () => falar(meta.texto);

        area.querySelectorAll('.produto-prateleira').forEach(btn => {
          btn.addEventListener('click', () => {
            if (cesta.length >= meta.maxItens) {
              tocarSom('erro');
              falar(`Sua cesta já tem ${meta.maxItens} produtos! Aperte em Ir para o Caixa ou tire um item.`);
              return;
            }
            const prod = meta.produtos.find(p => p.id === btn.dataset.id);
            if (!prod) return;

            if (meta.orcamento !== null && totalCesta + prod.preco > meta.orcamento) {
              tocarSom('erro');
              falar(`Com esse item o valor passa dos seus ${textoReaisPorExtenso(meta.orcamento)}! Escolha outro produto ou vá para o caixa.`);
              return;
            }

            tocarSom('bip');
            cesta.push(prod);
            mostrarPrateleiras(false);
          });
        });

        area.querySelectorAll('.btn-remover-item-cesta').forEach(btn => {
          btn.addEventListener('click', () => {
            cesta.splice(Number(btn.dataset.idx), 1);
            mostrarPrateleiras(false);
          });
        });

        const btnCaixa = document.getElementById('btn-ir-caixa');
        if (btnCaixa) {
          btnCaixa.onclick = () => {
            if (!podeIrCaixa) return;
            tocarSom('acerto');
            abrirCaixaRegistradora();
          };
        }
      }

      // ETAPA 3: CAIXA REGISTRADORA
      function abrirCaixaRegistradora() {
        limparTimers();
        const meta = metasCompras[rodada];
        const totalCompra = cesta.reduce((acc, item) => acc + item.preco, 0);
        const carteiraLimitada = Array.isArray(meta.notasCarteira);

        const listaNotasExibir = carteiraLimitada
          ? meta.notasCarteira.map((v, idx) => ({
              uid: idx,
              valor: v,
              svg: NOTAS_BRASIL.find(n => n.valor === v).svg
            }))
          : NOTAS_BRASIL.filter(n => n.valor <= 50).map((n, idx) => ({
              uid: idx,
              valor: n.valor,
              svg: n.svg
            }));

        let valorPago = 0;
        let notasUsadas = [];
        let itensComputados = 0;
        let finalizado = false;

        montarCardPadrao(`
          <div class="f14-wrap-etapa">
            <div class="barra-topo-f14" id="titulo-caixa-f14">
              🧾 Caixa Registradora — Passando suas compras...
            </div>

            <div class="layout-caixa-f14">
              <div class="visor-caixa-registradora">
                <div class="cabecalho-visor-caixa">DISPLAY DIGITAL DO CAIXA</div>
                <div class="cupom-itens-caixa" id="cupom-itens-caixa"></div>
                <div class="total-visor-caixa">
                  <span>TOTAL:</span>
                  <span id="valor-total-caixa">R$ 0,00</span>
                </div>
              </div>

              <div class="painel-pagamento-f14">
                <div class="resumo-pago-troco">
                  <div>💵 Você entregou: <span id="valor-pago-f14" style="color:#1565C0;">R$ 0,00</span></div>
                  <div id="notas-selecionadas-texto" class="notas-selecionadas-msg">Nenhuma nota selecionada</div>
                </div>

                <div class="destaque-troco-box" id="box-troco-f14">
                  Aguardando passar os produtos no caixa...
                </div>

                <div class="acoes-pagamento-f14">
                  <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f14-ouvir-caixa" aria-label="Ouvir novamente">❓</button>
                  <button type="button" class="btn-limpar-pagamento" id="btn-limpar-notas" disabled>🔄 Limpar</button>
                  <button type="button" class="btn-confirmar-pagamento" id="btn-pagar-caixa" disabled>💰 Pagar</button>
                </div>
              </div>
            </div>

            <div class="carteira-notas-f14">
              <div class="titulo-carteira-f14">
                ${carteiraLimitada
                  ? `👇 Suas notas na carteira (Total: ${formatarReal(meta.orcamento)}) — toque para pagar:`
                  : '👇 Toque nas notas abaixo para pagar a compra:'}
              </div>
              <div class="botoes-notas-pagamento">
                ${listaNotasExibir.map(n => `
                  <button type="button" class="btn-nota-pagar" data-uid="${n.uid}" data-valor="${n.valor}" disabled>
                    ${n.svg}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `);

        const cupomEl = document.getElementById('cupom-itens-caixa');
        const totalEl = document.getElementById('valor-total-caixa');
        const tituloCaixaEl = document.getElementById('titulo-caixa-f14');
        const boxTrocoEl = document.getElementById('box-troco-f14');
        const pagoEl = document.getElementById('valor-pago-f14');
        const notasTextoEl = document.getElementById('notas-selecionadas-texto');
        const btnLimpar = document.getElementById('btn-limpar-notas');
        const btnPagar = document.getElementById('btn-pagar-caixa');
        const btnsNotas = area.querySelectorAll('.btn-nota-pagar');

        acaoOuvirAtual = () => {
          falar(`O total da sua compra deu ${textoReaisPorExtenso(totalCompra)}! Escolha as notas abaixo para pagar!`);
        };

        function atualizarDisplayPagamento() {
          pagoEl.textContent = formatarReal(valorPago);
          notasTextoEl.textContent = notasUsadas.length > 0
            ? `Notas: ${notasUsadas.map(v => formatarReal(v)).join(' + ')}`
            : 'Nenhuma nota selecionada';
        }

        let somaParcial = 0;
        timerBipGlobal = setInterval(() => {
          if (!faseEstaAtiva()) {
            limparTimers();
            return;
          }

          if (itensComputados < cesta.length) {
            const item = cesta[itensComputados];
            somaParcial += item.preco;
            tocarSom('bip');

            const linha = document.createElement('div');
            linha.className = 'linha-cupom-caixa';
            linha.innerHTML = `<span class="cupom-nome-item">${item.icone ? item.icone('svg-produto-mini-f14') : item.emoji} ${item.nome}</span><span class="cupom-preco-item">${formatarReal(item.preco)}</span>`;
            cupomEl.appendChild(linha);

            totalEl.textContent = formatarReal(somaParcial);
            itensComputados++;
          } else {
            limparTimers();
            tituloCaixaEl.textContent = `🧾 Total da Compra: ${formatarReal(totalCompra)} — Escolha as notas para pagar!`;
            boxTrocoEl.textContent = `Total a pagar: ${formatarReal(totalCompra)}. Toque nas notas abaixo!`;

            btnsNotas.forEach(b => (b.disabled = false));
            btnLimpar.disabled = false;
            btnPagar.disabled = false;

            acaoOuvirAtual();
          }
        }, 550);

        document.getElementById('btn-f14-ouvir-caixa').onclick = () => acaoOuvirAtual();

        btnsNotas.forEach(btn => {
          btn.addEventListener('click', () => {
            if (finalizado) return;
            const v = Number(btn.dataset.valor);
            tocarSom('bip');
            valorPago += v;
            notasUsadas.push(v);

            if (carteiraLimitada) {
              btn.classList.add('nota-usada');
            }

            atualizarDisplayPagamento();
          });
        });

        btnLimpar.onclick = () => {
          if (finalizado) return;
          valorPago = 0;
          notasUsadas = [];
          btnsNotas.forEach(b => b.classList.remove('nota-usada'));
          atualizarDisplayPagamento();
          boxTrocoEl.textContent = `Total a pagar: ${formatarReal(totalCompra)}. Escolha suas notas!`;
        };

        btnPagar.onclick = () => {
          if (finalizado) return;

          if (valorPago < totalCompra) {
            const falta = totalCompra - valorPago;
            tocarSom('erro');
            boxTrocoEl.textContent = `⚠️ Falta ${formatarReal(falta)}! Adicione mais notas.`;
            falar(`Ainda falta ${textoReaisPorExtenso(falta)} para pagar a compra!`);
            return;
          }

          finalizado = true;
          tocarSom('acerto');
          const troco = valorPago - totalCompra;

          let mensagemTrocoTela = '';
          let mensagemTrocoFala = '';

          if (troco === 0) {
            mensagemTrocoTela = `✅ Pagamento exato de ${formatarReal(totalCompra)}! Sem troco.`;
            mensagemTrocoFala = `Pagamento exato de ${textoReaisPorExtenso(totalCompra)}! Não sobrou troco. Parabéns!`;
          } else {
            mensagemTrocoTela = `✅ Pago: ${formatarReal(valorPago)} | Troco: ${formatarReal(troco)}!`;
            mensagemTrocoFala = `Muito bem! A compra custou ${textoReaisPorExtenso(totalCompra)}, você pagou com ${textoReaisPorExtenso(valorPago)} e recebeu ${textoReaisPorExtenso(troco)} de troco!`;
          }

          boxTrocoEl.textContent = mensagemTrocoTela;

          falar(mensagemTrocoFala, () => {
            rodada++;
            if (rodada < metasCompras.length) {
              cesta = [];
              mostrarPrateleiras(true);
            } else {
              falar('Parabéns! Você aprendeu a usar as notas e moedas do Real no mercadinho!', () => {
                if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
                  Jogo.concluirFase();
                } else if (window.Jogo && typeof window.Jogo.concluirFase === 'function') {
                  window.Jogo.concluirFase();
                }
              });
            }
          });
        };
      }

      mostrarPrateleiras(true);
    }

    renderizarEtapa1();
  }
};