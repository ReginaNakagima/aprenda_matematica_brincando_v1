// =========================================================
// FASE 11: GRANDEZAS E MEDIDAS (PESO: kg/g E CAPACIDADE: L/ml)
// v2: Melancia realista em fatia + Camadas de líquidos sem misturar cores
// =========================================================

window.Fases[11] = {
  iniciar(areaJogo) {
    let telaAtual = 'explicacaoPeso';

    // Estado persistente para não zerar ao girar o celular
    const estadoBalanca = {
      pesados: new Set(),
      fasePerguntas: false,
      indicePergunta: 0,
      noPratoId: null
    };

    const estadoCilindro = {
      desafioIdx: 0,
      despejadosNoAtual: [], // Array ordenado para empilhar cada camada na ordem despejada
      aguardandoResposta: false
    };

    const aplicarFundoFase11 = () => {
      const telaJogo = document.getElementById('tela-jogo');
      if (telaJogo) {
        telaJogo.style.backgroundImage = "url('img/fundo_1ano.png')";
        telaJogo.style.backgroundSize = 'cover';
        telaJogo.style.backgroundPosition = 'center';
        telaJogo.style.backgroundRepeat = 'no-repeat';
      }
      areaJogo.style.background = 'transparent';
    };
    aplicarFundoFase11();

    function obterContextoTela() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ehPortrait = h > w && w < 850;
      const ehLandscape = w >= h && h < 540;

      const mascoteFase = document.getElementById('mascote-fase');
      if (mascoteFase) {
        if (ehPortrait) {
          mascoteFase.style.position = 'fixed';
          mascoteFase.style.left = '12px';
          mascoteFase.style.top = '10px';
          mascoteFase.style.transform = 'none';
          mascoteFase.style.width = '46px';
          mascoteFase.style.zIndex = '50';
        } else if (ehLandscape) {
          mascoteFase.style.position = 'fixed';
          mascoteFase.style.left = '8%';
          mascoteFase.style.top = '4px';
          mascoteFase.style.transform = 'none';
          mascoteFase.style.width = '46px';
          mascoteFase.style.zIndex = '50';
        } else {
          mascoteFase.style.position = '';
          mascoteFase.style.left = '';
          mascoteFase.style.top = '';
          mascoteFase.style.transform = '';
          mascoteFase.style.width = '';
          mascoteFase.style.zIndex = '';
        }
      }

      if (ehPortrait) {
        areaJogo.style.justifyContent = 'flex-start';
        areaJogo.style.paddingTop = '0px';
        areaJogo.style.marginTop = '-38px';
        const escPort = Math.max(0.68, Math.min(0.86, (h - 115) / 530));
        return { modo: 'portrait', esc: escPort, hUtil: h };
      }

      areaJogo.style.marginTop = '';

      if (ehLandscape) {
        areaJogo.style.justifyContent = 'flex-start';
        areaJogo.style.paddingTop = '2px';
        const hUtil = Math.max(210, h - 56);
        const escAlt = Math.max(0.55, Math.min(0.82, hUtil / 370));
        return { modo: 'landscape', esc: escAlt, hUtil };
      }

      areaJogo.style.justifyContent = '';
      areaJogo.style.paddingTop = '';

      if (w >= 860 && h >= 620) {
        return { modo: 'desktop', esc: 1.25, hUtil: h };
      }
      return { modo: 'tablet', esc: 0.92, hUtil: h };
    }

    function pontoDentro(x, y, el, margem = 28) {
      const r = el.getBoundingClientRect();
      return (
        x >= r.left - margem &&
        x <= r.right + margem &&
        y >= r.top - margem &&
        y <= r.bottom + margem
      );
    }

    // ---------------------------------------------------------
    // UTILITÁRIOS SVG: BALANÇA E OBJETOS DE PESO
    // ---------------------------------------------------------
    function svgBalancaDigital(visorTexto = '0 g', larguraCss = 185, pratoAfundado = false) {
      const dy = pratoAfundado ? 6 : 0;
      return `
        <svg viewBox="0 0 200 130" style="width:${larguraCss}px; height:auto; display:block; overflow:visible;">
          <!-- Prato superior -->
          <rect x="24" y="${12 + dy}" width="152" height="12" rx="6" fill="#B0BEC5" stroke="#546E7A" stroke-width="2.5"/>
          <rect x="86" y="${24 + dy}" width="28" height="${22 - dy}" fill="#78909C"/>
          <!-- Corpo da balança -->
          <path d="M 32 46 L 168 46 L 184 118 C 185 123 181 126 176 126 L 24 126 C 19 126 15 123 16 118 Z" fill="#26A69A" stroke="#00695C" stroke-width="3"/>
          <!-- Visor digital -->
          <rect x="48" y="62" width="104" height="42" rx="8" fill="#1B262C" stroke="#80CBC4" stroke-width="2.5"/>
          <text x="100" y="90" text-anchor="middle" fill="#69F0AE" font-size="21" font-weight="900" font-family="monospace, sans-serif">${visorTexto}</text>
        </svg>
      `;
    }

    function svgObjetoPeso(id, alturaPx) {
      if (id === 'melancia') {
        // Fatia suculenta de melancia (casca verde, camada branca, polpa vermelha e sementes)
        return `
          <svg viewBox="0 0 120 82" style="height:${alturaPx}px; width:auto; display:block;">
            <!-- Casca verde externa -->
            <path d="M 8 24 C 14 66, 106 66, 112 24 Z" fill="#2E7D32" stroke="#1B5E20" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- Camada interna clara -->
            <path d="M 14 24 C 20 58, 100 58, 106 24 Z" fill="#DCEDC8"/>
            <!-- Polpa vermelha -->
            <path d="M 18 24 C 24 52, 96 52, 102 24 Z" fill="#E53935"/>
            <!-- Brilho suave na polpa -->
            <path d="M 28 28 Q 60 32 92 28" fill="none" stroke="#FF8A80" stroke-width="2.5" stroke-linecap="round" opacity="0.65"/>
            <!-- Sementes -->
            <ellipse cx="40" cy="34" rx="2.2" ry="3.5" transform="rotate(-15 40 34)" fill="#212121"/>
            <ellipse cx="53" cy="39" rx="2.2" ry="3.5" fill="#212121"/>
            <ellipse cx="67" cy="39" rx="2.2" ry="3.5" fill="#212121"/>
            <ellipse cx="80" cy="34" rx="2.2" ry="3.5" transform="rotate(15 80 34)" fill="#212121"/>
            <ellipse cx="60" cy="31" rx="2" ry="3.2" fill="#212121"/>
          </svg>
        `;
      }
      if (id === 'livro') {
        return `
          <svg viewBox="0 0 90 100" style="height:${alturaPx}px; width:auto; display:block;">
            <rect x="14" y="10" width="64" height="80" rx="6" fill="#1E88E5" stroke="#0D47A1" stroke-width="3"/>
            <rect x="14" y="10" width="12" height="80" rx="3" fill="#1565C0"/>
            <rect x="32" y="24" width="36" height="18" rx="4" fill="#FFF9C4"/>
            <line x1="36" y1="30" x2="64" y2="30" stroke="#F57F17" stroke-width="2.5"/>
            <line x1="36" y1="36" x2="58" y2="36" stroke="#F57F17" stroke-width="2.5"/>
            <rect x="18" y="82" width="58" height="6" fill="#ECEFF1"/>
          </svg>
        `;
      }
      // Maçã (200 g)
      return `
        <svg viewBox="0 0 80 85" style="height:${alturaPx}px; width:auto; display:block;">
          <path d="M 40 22 C 20 14, 10 34, 14 54 C 18 72, 32 78, 40 74 C 48 78, 62 72, 66 54 C 70 34, 60 14, 40 22 Z" fill="#E53935" stroke="#B71C1C" stroke-width="2.5"/>
          <path d="M 40 22 Q 42 10 48 6" fill="none" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/>
          <ellipse cx="51" cy="12" rx="9" ry="5" transform="rotate(-20 51 12)" fill="#43A047"/>
          <ellipse cx="26" cy="36" rx="4" ry="8" transform="rotate(-15 26 36)" fill="#FFCDD2" opacity="0.7"/>
        </svg>
      `;
    }

    // ---------------------------------------------------------
    // UTILITÁRIOS SVG: CILINDRO MEDIDOR COM CAMADAS DE CORES SEPARADAS
    // ---------------------------------------------------------
    // camadas: array de objetos { ml: number, cor: string } empilhados de baixo para cima
    function svgCilindroMedidor(camadas = [], alturaCss = 225) {
      // Área interna do cilindro: de y=34 (1000 ml) até y=254 (0 ml) => altura total = 220px
      let yCursor = 254;
      let blocosLiquido = '';

      camadas.forEach((camada, idx) => {
        const mlClamped = Math.max(0, Math.min(1000, camada.ml));
        if (mlClamped <= 0) return;

        const hFaixa = (mlClamped / 1000) * 220;
        const yTopo = yCursor - hFaixa;
        const ehBase = idx === 0;

        blocosLiquido += `
          <rect
            x="32"
            y="${yTopo}"
            width="76"
            height="${hFaixa}"
            rx="${ehBase ? 6 : 0}"
            fill="${camada.cor}"
            opacity="0.92"
          />
          <line x1="32" y1="${yTopo}" x2="108" y2="${yTopo}" stroke="#FFFFFF" stroke-width="2" opacity="0.85"/>
        `;

        yCursor = yTopo;
      });

      let marcas = '';
      for (let ml = 100; ml <= 1000; ml += 100) {
        const y = 254 - (ml / 1000) * 220;
        const ehDestaque = ml === 500 || ml === 1000;
        marcas += `<line x1="${ehDestaque ? 74 : 84}" y1="${y}" x2="108" y2="${y}" stroke="#1A237E" stroke-width="${ehDestaque ? 2.2 : 1.4}"/>`;
        marcas += `<text x="${ehDestaque ? 70 : 80}" y="${y + 3.5}" text-anchor="end" fill="#1A237E" font-size="${ehDestaque ? 9.5 : 8.5}" font-weight="800" font-family="sans-serif">${ml}</text>`;
      }

      return `
        <svg viewBox="0 0 140 272" style="height:${alturaCss}px; width:auto; display:block; overflow:visible; flex-shrink:0;">
          <defs>
            <clipPath id="clip-interior-cilindro">
              <rect x="31.5" y="26" width="77" height="228" rx="8"/>
            </clipPath>
          </defs>
          <!-- Fundo do cilindro de vidro -->
          <rect x="30" y="24" width="80" height="232" rx="10" fill="rgba(227,242,253,0.55)" stroke="#1E88E5" stroke-width="3"/>
          <!-- Faixas de líquidos coloridos separadas -->
          <g clip-path="url(#clip-interior-cilindro)">
            ${blocosLiquido}
          </g>
          <!-- Borda superior e base -->
          <ellipse cx="70" cy="24" rx="42" ry="6" fill="#BBDEFB" stroke="#1E88E5" stroke-width="2.5"/>
          <rect x="18" y="254" width="104" height="12" rx="6" fill="#90CAF9" stroke="#1565C0" stroke-width="2.5"/>
          <!-- Escala em ml -->
          <text x="70" y="14" text-anchor="middle" fill="#0D47A1" font-size="10" font-weight="900" font-family="sans-serif">ml</text>
          ${marcas}
        </svg>
      `;
    }

    function svgFrascoLiquido(corHex, corBorda, nivelCheioPerc, alturaCss = 105) {
      const hLiq = Math.round((nivelCheioPerc / 100) * 72);
      const yLiq = 106 - hLiq;
      return `
        <svg viewBox="0 0 76 116" style="height:${alturaCss}px; width:auto; display:block;">
          <rect x="26" y="6" width="24" height="16" rx="3" fill="#E3F2FD" stroke="#546E7A" stroke-width="2.5"/>
          <rect x="23" y="4" width="30" height="6" rx="3" fill="${corBorda}"/>
          <path d="M 26 22 L 12 40 L 12 102 C 12 107 16 110 21 110 L 55 110 C 60 110 64 107 64 102 L 64 40 L 50 22 Z" fill="rgba(255,255,255,0.85)" stroke="#546E7A" stroke-width="2.5"/>
          ${hLiq > 0 ? `
            <rect x="14.5" y="${yLiq}" width="47" height="${hLiq}" rx="5" fill="${corHex}" opacity="0.92"/>
          ` : ''}
        </svg>
      `;
    }

    // ---------------------------------------------------------
    // 1. EXPLICAÇÃO 1: PESO (QUILOGRAMA E GRAMA)
    // ---------------------------------------------------------
    function mostrarExplicacaoPeso(silencioso = false) {
      telaAtual = 'explicacaoPeso';
      aplicarFundoFase11();
      areaJogo.classList.remove('bloqueado');
      const { modo, esc } = obterContextoTela();
      const ehLandscape = modo === 'landscape';
      const ehCompacto = modo !== 'desktop';

      const fraseFala = 'Para medir o peso das coisas e das pessoas, usamos a balança! Coisas mais pesadas medimos em quilogramas, e coisas bem levinhas medimos em gramas. Lembre-se: mil gramas formam um quilograma! Se entendeu, aperte o joinha; se não, aperte a interrogação!';

      areaJogo.innerHTML = `
        <div class="palco-ordem" style="${ehCompacto ? 'justify-content:flex-start; padding-top:2px;' : ''}">
          <div class="cartao-explicacao-ordem" style="padding: ${ehLandscape ? '5px 10px' : (ehCompacto ? '10px 12px' : '16px')}; gap: ${ehLandscape ? '4px' : (ehCompacto ? '8px' : '12px')}; max-width: 820px;">
            <h2 class="titulo-explicacao" style="font-size:${ehLandscape ? '0.95rem' : 'clamp(1.05rem, 3.5vw, 1.45rem)'}; margin:0;">Quilograma (kg) e Grama (g) ⚖️</h2>
            <p class="texto-explicacao" style="font-size:${ehLandscape ? '0.75rem' : 'clamp(0.84rem, 2.6vw, 1.05rem)'}; margin:0; line-height:1.22;">
              Usamos o <strong>quilograma (kg)</strong> para coisas mais pesadas e o <strong>grama (g)</strong> para coisas mais leves! <strong>1.000 g = 1 kg</strong>.
            </p>

            <div style="display:flex; flex-direction:row; align-items:stretch; justify-content:center; gap:${ehLandscape ? '8px' : '14px'}; width:100%; flex-wrap:${ehLandscape ? 'nowrap' : 'wrap'};">
              <div style="background:#E8F5E9; border:2px solid #81C784; border-radius:14px; padding:${ehLandscape ? '4px 8px' : '10px 14px'}; flex:1; min-width:${ehLandscape ? '0' : '165px'}; max-width:270px; display:flex; flex-direction:column; align-items:center; justify-content:space-between;">
                <div style="font-weight:800; color:#2E7D32; font-size:${ehLandscape ? '0.74rem' : '0.9rem'};">Mais Pesado (kg)</div>
                ${svgObjetoPeso('melancia', ehLandscape ? 46 : Math.round(68 * esc))}
                <div style="font-size:${ehLandscape ? '0.7rem' : '0.82rem'}; color:#1B5E20; font-weight:800;">Melancia: 2 kg</div>
              </div>

              <div style="background:#FFF3E0; border:2px solid #FFB74D; border-radius:14px; padding:${ehLandscape ? '4px 8px' : '10px 14px'}; flex:1; min-width:${ehLandscape ? '0' : '165px'}; max-width:270px; display:flex; flex-direction:column; align-items:center; justify-content:space-between;">
                <div style="font-weight:800; color:#E65100; font-size:${ehLandscape ? '0.74rem' : '0.9rem'};">Mais Leve (g)</div>
                ${svgObjetoPeso('maca', ehLandscape ? 46 : Math.round(68 * esc))}
                <div style="font-size:${ehLandscape ? '0.7rem' : '0.82rem'}; color:#BF360C; font-weight:800;">Maçã: 200 g</div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem" style="margin-top:${ehLandscape ? '2px' : '4px'};">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-peso" style="${ehLandscape ? 'width:38px; height:38px; font-size:1.15rem;' : ''}" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-peso" style="${ehLandscape ? 'width:38px; height:38px; font-size:1.15rem;' : ''}" aria-label="Vamos jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(fraseFala, !silencioso);

      document.getElementById('btn-duvida-peso').onclick = () => Jogo.falar(fraseFala);
      document.getElementById('btn-joinha-peso').onclick = () => iniciarJogoBalanca(false);
    }

    // ---------------------------------------------------------
    // 2. JOGO 1: BALANÇA DIGITAL (PESAR E COMPARAR)
    // ---------------------------------------------------------
    function iniciarJogoBalanca(silencioso = false) {
      telaAtual = 'balanca';
      aplicarFundoFase11();
      areaJogo.classList.remove('bloqueado');
      areaJogo.style.overflow = 'visible';

      const { modo, esc } = obterContextoTela();
      const ehPortrait = modo === 'portrait';
      const ehLandscape = modo === 'landscape';
      const compacto = modo !== 'desktop';

      const balancaW = ehLandscape ? 145 : (ehPortrait ? 165 : Math.round(215 * esc));

      const itensPeso = [
        {
          id: 'melancia',
          nome: 'Melancia',
          visor: '2 kg',
          falaPeso: 'A melancia pesa dois quilogramas!',
          alturaPx: ehLandscape ? 54 : (ehPortrait ? 62 : Math.round(86 * esc))
        },
        {
          id: 'livro',
          nome: 'Livro',
          visor: '500 g',
          falaPeso: 'O livro pesa quinhentos gramas!',
          alturaPx: ehLandscape ? 54 : (ehPortrait ? 62 : Math.round(86 * esc))
        },
        {
          id: 'maca',
          nome: 'Maçã',
          visor: '200 g',
          falaPeso: 'A maçã pesa duzentos gramas!',
          alturaPx: ehLandscape ? 46 : (ehPortrait ? 52 : Math.round(74 * esc))
        }
      ];

      const perguntasPeso = [
        {
          texto: '❓ Toque no objeto MAIS PESADO de todos!',
          fala: 'Agora que você pesou todos os objetos, toque no mais pesado!',
          correta: 'melancia'
        },
        {
          texto: '❓ Toque no objeto MAIS LEVE de todos!',
          fala: 'Muito bem! Agora toque no objeto mais leve de todos!',
          correta: 'maca'
        },
        {
          texto: '❓ Qual objeto pesa exatamente 500 g?',
          fala: 'Ótimo! Qual desses objetos pesa quinhentos gramas?',
          correta: 'livro'
        }
      ];

      let bloqueado = false;

      const cardsHTML = itensPeso
        .map(item => {
          const jaPesado = estadoBalanca.pesados.has(item.id);
          return `
            <div
              id="peso-card-${item.id}"
              style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:${ehLandscape ? '4px 10px' : (compacto ? '6px 10px' : '12px 22px')}; border-radius:${compacto ? '14px' : '20px'}; background:#FFFFFF; border:${compacto ? '2.5px' : '3px'} solid #26A69A; box-shadow:0 4px 0 rgba(0,121,107,0.2); cursor:${estadoBalanca.fasePerguntas ? 'pointer' : 'grab'}; user-select:none; touch-action:none; min-width:${ehPortrait ? '86px' : (ehLandscape ? '80px' : '145px')};"
            >
              ${svgObjetoPeso(item.id, item.alturaPx)}
              <span style="font-size:${ehLandscape ? '0.76rem' : (compacto ? '0.84rem' : '1.08rem')}; font-weight:800; color:#37474F; margin-top:${ehLandscape ? '2px' : '6px'};">${item.nome}</span>
              <span id="selo-peso-${item.id}" style="visibility:${jaPesado ? 'visible' : 'hidden'}; font-size:${ehLandscape ? '0.66rem' : (compacto ? '0.72rem' : '0.92rem')}; font-weight:900; color:#FFF; background:#43A047; padding:${compacto ? '1px 7px' : '3px 14px'}; border-radius:10px; margin-top:2px;">${item.visor}</span>
            </div>
          `;
        })
        .join('');

      areaJogo.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-start; width:100%; max-width:1280px; margin:0 auto; padding:${ehLandscape ? '2px 8px' : (compacto ? '2px 6px' : '8px 18px')}; gap:${ehLandscape ? '4px' : (ehPortrait ? '6px' : '14px')}; box-sizing:border-box;">
          <div id="titulo-jogo-balanca" style="width:100%; background:rgba(255,255,255,0.95); border:2.5px solid #FFB300; border-radius:14px; padding:${ehLandscape ? '3px 10px' : (compacto ? '5px 10px' : '11px 16px')}; text-align:center; font-size:${ehLandscape ? '0.82rem' : 'clamp(0.84rem, 2.8vw, 1.3rem)'}; font-weight:800; color:#E65100; box-shadow:0 3px 0 rgba(255,179,0,0.25); box-sizing:border-box;">
            ⚖️ Arraste cada objeto até a balança para descobrir o seu peso!
          </div>

          <div style="display:flex; flex-direction:${ehPortrait ? 'column' : 'row'}; align-items:center; justify-content:space-around; gap:${ehPortrait ? '8px' : (ehLandscape ? '14px' : '44px')}; width:100%; min-height:${compacto ? 'auto' : '415px'}; background:rgba(255,255,255,0.93); border:3px solid #26A69A; border-radius:${compacto ? '16px' : '26px'}; padding:${ehLandscape ? '5px 12px' : (ehPortrait ? '8px 8px' : '22px 28px')}; box-shadow:0 6px 0 rgba(0,121,107,0.18); box-sizing:border-box;">
            <div id="zona-balanca" style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:${ehLandscape ? '6px 14px' : (ehPortrait ? '8px 18px' : '16px 28px')}; background:#E0F2F1; border:2.5px dashed #26A69A; border-radius:18px; min-width:${ehLandscape ? '175px' : (ehPortrait ? '220px' : '290px')}; min-height:${ehLandscape ? '138px' : (ehPortrait ? '175px' : '270px')}; box-sizing:border-box; transition:all 0.2s ease;">
              <div id="prato-balanca-item" style="min-height:${ehLandscape ? '48px' : (ehPortrait ? '64px' : '96px')}; display:flex; align-items:flex-end; justify-content:center; margin-bottom:-4px;">
                <span style="font-size:${ehLandscape ? '0.72rem' : (compacto ? '0.8rem' : '0.96rem')}; font-weight:800; color:#00695C; text-align:center; padding-bottom:10px;">Solte aqui para pesar</span>
              </div>
              <div id="svg-balanca-box">
                ${svgBalancaDigital('0 g', balancaW, false)}
              </div>
            </div>

            <div style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:${ehPortrait ? '10px' : (ehLandscape ? '12px' : '34px')}; width:${ehPortrait ? '100%' : 'auto'}; flex:${ehPortrait ? 'none' : '1'};">
              ${cardsHTML}
            </div>
          </div>
        </div>
      `;

      const zonaBalanca = document.getElementById('zona-balanca');
      const pratoItem = document.getElementById('prato-balanca-item');
      const balancaBox = document.getElementById('svg-balanca-box');
      const tituloBalanca = document.getElementById('titulo-jogo-balanca');

      function limparBalanca(msg = 'Solte aqui para pesar') {
        zonaBalanca.style.borderStyle = 'dashed';
        pratoItem.innerHTML = `<span style="font-size:${ehLandscape ? '0.72rem' : (compacto ? '0.8rem' : '0.96rem')}; font-weight:800; color:#00695C; text-align:center; padding-bottom:10px;">${msg}</span>`;
        balancaBox.innerHTML = svgBalancaDigital('0 g', balancaW, false);
      }

      function mostrarItemNaBalanca(item) {
        zonaBalanca.style.borderStyle = 'solid';
        pratoItem.innerHTML = svgObjetoPeso(item.id, Math.round(item.alturaPx * 0.92));
        balancaBox.innerHTML = svgBalancaDigital(item.visor, balancaW, true);
      }

      if (estadoBalanca.fasePerguntas) {
        limparBalanca('Todos pesados! ✅');
        const p = perguntasPeso[estadoBalanca.indicePergunta];
        tituloBalanca.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, !silencioso);
      } else if (estadoBalanca.pesados.size > 0) {
        const restantes = itensPeso.filter(i => !estadoBalanca.pesados.has(i.id));
        if (restantes.length > 0) {
          limparBalanca(`Arraste: ${restantes[0].nome}`);
          tituloBalanca.textContent = `⚖️ Muito bem! Agora arraste ${restantes[0].nome} até a balança!`;
          Jogo.definirInstrucao(`Agora arraste ${restantes[0].nome} para pesar!`, !silencioso);
        }
      } else {
        Jogo.definirInstrucao('Arraste cada objeto para cima da balança digital para descobrir quantos quilogramas ou gramas ele pesa!', !silencioso);
      }

      itensPeso.forEach(item => {
        const card = document.getElementById(`peso-card-${item.id}`);
        const selo = document.getElementById(`selo-peso-${item.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado) return;

          if (estadoBalanca.fasePerguntas) {
            const p = perguntasPeso[estadoBalanca.indicePergunta];
            if (item.id === p.correta) {
              bloqueado = true;
              card.style.background = '#E8F5E9';
              card.style.borderColor = '#43A047';
              Jogo.falar(`Isso mesmo! ${item.falaPeso}`, () => {
                card.style.background = '#FFFFFF';
                card.style.borderColor = '#26A69A';
                bloqueado = false;
                estadoBalanca.indicePergunta++;
                if (estadoBalanca.indicePergunta < perguntasPeso.length) {
                  prepararPerguntaPeso();
                } else {
                  mostrarExplicacaoLitros(false);
                }
              });
            } else {
              card.classList.add('erro-cubo');
              setTimeout(() => card.classList.remove('erro-cubo'), 380);
              Jogo.falar(`Ainda não! ${item.falaPeso} Olhe as etiquetas e tente novamente!`);
            }
            return;
          }

          e.preventDefault();
          const rect = card.getBoundingClientRect();
          const offsetX = e.clientX - rect.left;
          const offsetY = e.clientY - rect.top;

          const clone = card.cloneNode(true);
          clone.style.position = 'fixed';
          clone.style.left = `${rect.left}px`;
          clone.style.top = `${rect.top}px`;
          clone.style.width = `${rect.width}px`;
          clone.style.zIndex = '9999';
          clone.style.pointerEvents = 'none';
          document.body.appendChild(clone);

          card.style.visibility = 'hidden';

          const aoMover = (ev) => {
            ev.preventDefault();
            clone.style.left = `${ev.clientX - offsetX}px`;
            clone.style.top = `${ev.clientY - offsetY}px`;

            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            if (pontoDentro(cx, cy, zonaBalanca, 30)) {
              zonaBalanca.style.background = '#B2DFDB';
              zonaBalanca.style.transform = 'scale(1.03)';
            } else {
              zonaBalanca.style.background = '#E0F2F1';
              zonaBalanca.style.transform = 'scale(1)';
            }
          };

          const aoSoltar = () => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            zonaBalanca.style.background = '#E0F2F1';
            zonaBalanca.style.transform = 'scale(1)';
            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            clone.remove();

            if (pontoDentro(cx, cy, zonaBalanca, 35)) {
              bloqueado = true;
              mostrarItemNaBalanca(item);
              selo.style.visibility = 'visible';
              estadoBalanca.pesados.add(item.id);
              estadoBalanca.noPratoId = item.id;

              const restantes = itensPeso.filter(i => !estadoBalanca.pesados.has(i.id));
              const falaProximo = restantes.length > 0
                ? ` Agora arraste ${restantes[0].nome} para pesar!`
                : '';

              Jogo.falar(item.falaPeso + falaProximo, () => {
                card.style.visibility = 'visible';
                card.style.opacity = '1';

                if (restantes.length > 0) {
                  limparBalanca(`Arraste: ${restantes[0].nome}`);
                  tituloBalanca.textContent = `⚖️ Muito bem! Agora arraste ${restantes[0].nome} até a balança!`;
                  bloqueado = false;
                } else {
                  limparBalanca('Todos pesados! ✅');
                  itensPeso.forEach(i => {
                    document.getElementById(`peso-card-${i.id}`).style.cursor = 'pointer';
                  });
                  bloqueado = false;
                  estadoBalanca.fasePerguntas = true;
                  estadoBalanca.indicePergunta = 0;
                  prepararPerguntaPeso();
                }
              });
            } else {
              card.style.visibility = 'visible';
              card.style.opacity = '1';
            }
          };

          document.addEventListener('pointermove', aoMover, { passive: false });
          document.addEventListener('pointerup', aoSoltar);
          document.addEventListener('pointercancel', aoSoltar);
        };
      });

      function prepararPerguntaPeso() {
        const p = perguntasPeso[estadoBalanca.indicePergunta];
        tituloBalanca.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, true);
      }
    }

    // ---------------------------------------------------------
    // 3. EXPLICAÇÃO 2: CAPACIDADE (LITRO E MILILITRO)
    // ---------------------------------------------------------
    function mostrarExplicacaoLitros(silencioso = false) {
      telaAtual = 'explicacaoLitros';
      aplicarFundoFase11();
      areaJogo.classList.remove('bloqueado');
      const { modo, esc } = obterContextoTela();
      const ehLandscape = modo === 'landscape';
      const ehCompacto = modo !== 'desktop';

      const fraseFala = 'Agora vamos aprender sobre os líquidos, como água, suco e leite! Medimos os líquidos em litros e mililitros. Quando juntamos mil mililitros, formamos um litro inteiro! Se entendeu, aperte o joinha; se não, aperte a interrogação!';

      areaJogo.innerHTML = `
        <div class="palco-ordem" style="${ehCompacto ? 'justify-content:flex-start; padding-top:2px;' : ''}">
          <div class="cartao-explicacao-ordem" style="padding: ${ehLandscape ? '5px 10px' : (ehCompacto ? '10px 12px' : '16px')}; gap: ${ehLandscape ? '4px' : (ehCompacto ? '8px' : '12px')}; max-width: 820px;">
            <h2 class="titulo-explicacao" style="font-size:${ehLandscape ? '0.95rem' : 'clamp(1.05rem, 3.5vw, 1.45rem)'}; margin:0;">Litro (L) e Mililitro (ml) 🧪</h2>
            <p class="texto-explicacao" style="font-size:${ehLandscape ? '0.75rem' : 'clamp(0.84rem, 2.6vw, 1.05rem)'}; margin:0; line-height:1.22;">
              Medimos os líquidos em <strong>mililitros (ml)</strong> e <strong>litros (L)</strong>. <strong>1.000 ml = 1 litro</strong>!
            </p>

            <div style="display:flex; flex-direction:row; align-items:center; justify-content:center; gap:${ehLandscape ? '12px' : '18px'}; width:100%;">
              <div style="background:#E3F2FD; border:2px solid #64B5F6; border-radius:14px; padding:${ehLandscape ? '4px 12px' : '10px 18px'}; display:flex; align-items:center; gap:12px;">
                ${svgCilindroMedidor([{ ml: 1000, cor: '#29B6F6' }], ehLandscape ? 78 : Math.round(125 * esc))}
                <div style="text-align:left; font-size:${ehLandscape ? '0.74rem' : '0.9rem'}; color:#0D47A1; font-weight:800; line-height:1.3;">
                  <div>• 500 ml = meio litro</div>
                  <div>• 1.000 ml = 1 litro</div>
                </div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem" style="margin-top:${ehLandscape ? '2px' : '4px'};">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-litro" style="${ehLandscape ? 'width:38px; height:38px; font-size:1.15rem;' : ''}" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-litro" style="${ehLandscape ? 'width:38px; height:38px; font-size:1.15rem;' : ''}" aria-label="Vamos jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(fraseFala, !silencioso);

      document.getElementById('btn-duvida-litro').onclick = () => Jogo.falar(fraseFala);
      document.getElementById('btn-joinha-litro').onclick = () => iniciarJogoCilindro(false);
    }

    // ---------------------------------------------------------
    // 4. JOGO 2: CILINDRO MEDIDOR COM CAMADAS DE CORES SEPARADAS
    // ---------------------------------------------------------
    function iniciarJogoCilindro(silencioso = false) {
      telaAtual = 'cilindro';
      aplicarFundoFase11();
      areaJogo.classList.remove('bloqueado');
      areaJogo.style.overflow = 'visible';

      const { modo, esc, hUtil } = obterContextoTela();
      const ehPortrait = modo === 'portrait';
      const ehLandscape = modo === 'landscape';
      const compacto = modo !== 'desktop';

      const cilindroAltura = ehLandscape
        ? Math.max(145, Math.min(200, hUtil - 75))
        : (ehPortrait ? Math.round(215 * esc) : Math.round(255 * esc));

      const frascoAltura = ehLandscape
        ? 68
        : (ehPortrait ? Math.round(82 * esc) : Math.round(115 * esc));

      const frascos = [
        { id: 'azul', nome: 'Azul', ml: 500, cor: '#29B6F6', borda: '#0288D1', nivel: 90 },
        { id: 'rosa', nome: 'Rosa', ml: 300, cor: '#F06292', borda: '#C2185B', nivel: 62 },
        { id: 'amarelo', nome: 'Amarelo', ml: 200, cor: '#FDD835', borda: '#F57F17', nivel: 44 }
      ];

      const desafios = [
        {
          titulo: '🧪 Despeje o líquido AZUL (500 ml) e o ROSA (300 ml) no medidor!',
          fala: 'Despeje o líquido azul de quinhentos mililitros e o líquido rosa de trezentos mililitros no cilindro medidor!',
          requeridos: ['azul', 'rosa'],
          totalMl: 800,
          pergunta: '❓ Juntando o Azul (500 ml) e o Rosa (300 ml), quanto deu?',
          falaPergunta: 'Olhe a marca no cilindro! Juntando quinhentos com trezentos mililitros, quanto deu?',
          opcoes: ['600 ml', '800 ml', '1.000 ml'],
          correta: '800 ml'
        },
        {
          titulo: '🧪 Agora despeje o ROSA (300 ml) e o AMARELO (200 ml) no medidor!',
          fala: 'Muito bem! Agora despeje o líquido rosa de trezentos mililitros e o amarelo de duzentos mililitros!',
          requeridos: ['rosa', 'amarelo'],
          totalMl: 500,
          pergunta: '❓ Juntando o Rosa (300 ml) e o Amarelo (200 ml), quanto deu?',
          falaPergunta: 'Olhe no cilindro! Juntando trezentos com duzentos mililitros, quanto deu?',
          opcoes: ['400 ml', '500 ml', '700 ml'],
          correta: '500 ml'
        },
        {
          titulo: '🧪 Desafio Final: Junte os TRÊS líquidos (Azul, Rosa e Amarelo)!',
          fala: 'Desafio final! Despeje os três líquidos no cilindro: o azul, o rosa e o amarelo!',
          requeridos: ['azul', 'rosa', 'amarelo'],
          totalMl: 1000,
          pergunta: '❓ Juntando os três líquidos, qual é o total no medidor?',
          falaPergunta: 'O cilindro encheu até o topo! Juntando os três líquidos, qual é o total?',
          opcoes: ['800 ml', '900 ml', '1.000 ml (1 L)'],
          correta: '1.000 ml (1 L)'
        }
      ];

      let bloqueado = false;
      const desafio = desafios[estadoCilindro.desafioIdx];

      // Calcula cada camada separada sem alterar a cor original
      function calcularCamadasCilindro() {
        let mlSoma = 0;
        const camadas = [];
        estadoCilindro.despejadosNoAtual.forEach(id => {
          const f = frascos.find(item => item.id === id);
          if (f) {
            mlSoma += f.ml;
            camadas.push({ ml: f.ml, cor: f.cor });
          }
        });
        return { mlSoma, camadas };
      }

      const { mlSoma: mlInicial, camadas: camadasIniciais } = calcularCamadasCilindro();

      const frascosHTML = frascos
        .map(f => {
          const jaDespejado = estadoCilindro.despejadosNoAtual.includes(f.id);
          return `
            <div
              id="frasco-card-${f.id}"
              style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:${ehLandscape ? '4px 8px' : (compacto ? '6px 8px' : '12px 18px')}; border-radius:${compacto ? '14px' : '20px'}; background:#FFFFFF; border:${compacto ? '2.5px' : '3px'} solid ${f.borda}; box-shadow:0 4px 0 rgba(0,0,0,0.12); cursor:${jaDespejado || estadoCilindro.aguardandoResposta ? 'default' : 'grab'}; opacity:${jaDespejado ? '0.45' : '1'}; user-select:none; touch-action:none; min-width:${ehPortrait ? '82px' : (ehLandscape ? '72px' : '122px')};"
            >
              <div id="frasco-svg-${f.id}">
                ${svgFrascoLiquido(f.cor, f.borda, jaDespejado ? 0 : f.nivel, frascoAltura)}
              </div>
              <span style="font-size:${ehLandscape ? '0.74rem' : (compacto ? '0.82rem' : '1.05rem')}; font-weight:800; color:#37474F; margin-top:${ehLandscape ? '2px' : '5px'};">${f.nome}</span>
              <span style="font-size:${ehLandscape ? '0.66rem' : (compacto ? '0.72rem' : '0.92rem')}; font-weight:900; color:#FFF; background:${f.borda}; padding:${compacto ? '1px 7px' : '3px 12px'}; border-radius:10px; margin-top:2px;">${f.ml} ml</span>
            </div>
          `;
        })
        .join('');

      areaJogo.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-start; width:100%; max-width:1280px; margin:0 auto; padding:${ehLandscape ? '2px 8px' : (compacto ? '2px 6px' : '8px 18px')}; gap:${ehLandscape ? '4px' : (ehPortrait ? '6px' : '14px')}; box-sizing:border-box;">
          <div id="titulo-jogo-cilindro" style="width:100%; background:rgba(255,255,255,0.95); border:2.5px solid #FFB300; border-radius:14px; padding:${ehLandscape ? '3px 10px' : (compacto ? '5px 10px' : '11px 16px')}; text-align:center; font-size:${ehLandscape ? '0.8rem' : 'clamp(0.82rem, 2.7vw, 1.28rem)'}; font-weight:800; color:#E65100; box-shadow:0 3px 0 rgba(255,179,0,0.25); box-sizing:border-box;">
            ${estadoCilindro.aguardandoResposta ? desafio.pergunta : desafio.titulo}
          </div>

          <div style="display:flex; flex-direction:${ehPortrait ? 'column' : 'row'}; align-items:center; justify-content:space-around; gap:${ehPortrait ? '8px' : (ehLandscape ? '12px' : '40px')}; width:100%; min-height:${compacto ? 'auto' : '415px'}; background:rgba(255,255,255,0.93); border:3px solid #1E88E5; border-radius:${compacto ? '16px' : '26px'}; padding:${ehLandscape ? '5px 12px' : (ehPortrait ? '8px 8px' : '22px 28px')}; box-shadow:0 6px 0 rgba(21,101,192,0.18); box-sizing:border-box;">
            <div id="zona-cilindro" style="display:flex; flex-direction:row; align-items:center; justify-content:center; gap:${compacto ? '10px' : '16px'}; padding:${ehLandscape ? '4px 12px' : (ehPortrait ? '6px 14px' : '14px 24px')}; background:#E3F2FD; border:2.5px dashed #1E88E5; border-radius:18px; flex-shrink:0; transition:all 0.2s ease;">
              <div id="cilindro-svg-box">
                ${svgCilindroMedidor(camadasIniciais, cilindroAltura)}
              </div>
              <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-width:${ehLandscape ? '78px' : '96px'}; text-align:center;">
                <span style="font-size:${ehLandscape ? '0.72rem' : '0.86rem'}; font-weight:800; color:#1565C0; line-height:1.15;">Arraste os<br>frascos aqui</span>
                <span id="badge-ml-atual" style="margin-top:6px; background:#1565C0; color:#FFF; font-weight:900; font-size:${ehLandscape ? '0.78rem' : '0.96rem'}; padding:3px 10px; border-radius:12px;">${mlInicial} ml</span>
              </div>
            </div>

            <div id="painel-direito-cilindro" style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:${ehLandscape ? '6px' : '12px'}; width:${ehPortrait ? '100%' : 'auto'}; flex:${ehPortrait ? 'none' : '1'};">
              <div id="lista-frascos" style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:${ehPortrait ? '10px' : (ehLandscape ? '10px' : '28px')}; width:100%;">
                ${frascosHTML}
              </div>
              <div id="opcoes-cilindro" style="display:${estadoCilindro.aguardandoResposta ? 'flex' : 'none'}; flex-direction:row; flex-wrap:wrap; align-items:center; justify-content:center; gap:${ehLandscape ? '8px' : '14px'}; width:100%; margin-top:${ehLandscape ? '2px' : '6px'};"></div>
            </div>
          </div>
        </div>
      `;

      const zonaCilindro = document.getElementById('zona-cilindro');
      const cilindroBox = document.getElementById('cilindro-svg-box');
      const badgeMl = document.getElementById('badge-ml-atual');
      const tituloCilindro = document.getElementById('titulo-jogo-cilindro');
      const opcoesBox = document.getElementById('opcoes-cilindro');

      function renderizarOpcoesResposta() {
        opcoesBox.style.display = 'flex';
        opcoesBox.innerHTML = desafio.opcoes
          .map(op => `
            <button
              type="button"
              class="btn-opcao-ml"
              data-valor="${op}"
              style="padding:${ehLandscape ? '6px 14px' : (compacto ? '9px 16px' : '13px 26px')}; font-size:${ehLandscape ? '0.88rem' : (compacto ? '1rem' : '1.22rem')}; font-weight:900; color:#FFF; background:#1E88E5; border:none; border-radius:16px; box-shadow:0 4px 0 #0D47A1; cursor:pointer; transition:transform 0.15s;"
            >
              ${op}
            </button>
          `)
          .join('');

        opcoesBox.querySelectorAll('.btn-opcao-ml').forEach(btn => {
          btn.onclick = () => {
            if (bloqueado) return;
            const escolha = btn.getAttribute('data-valor');
            if (escolha === desafio.correta) {
              bloqueado = true;
              btn.style.background = '#43A047';
              btn.style.boxShadow = '0 4px 0 #1B5E20';
              Jogo.falar(`Isso mesmo! Deu ${desafio.correta}!`, () => {
                bloqueado = false;
                estadoCilindro.desafioIdx++;
                estadoCilindro.despejadosNoAtual = [];
                estadoCilindro.aguardandoResposta = false;

                if (estadoCilindro.desafioIdx < desafios.length) {
                  iniciarJogoCilindro(false);
                } else {
                  Jogo.concluirFase();
                }
              });
            } else {
              btn.style.background = '#E53935';
              btn.style.boxShadow = '0 4px 0 #B71C1C';
              Jogo.falar('Ainda não! Olhe bem para o número onde o líquido parou no cilindro e tente de novo!');
              setTimeout(() => {
                btn.style.background = '#1E88E5';
                btn.style.boxShadow = '0 4px 0 #0D47A1';
              }, 600);
            }
          };
        });
      }

      if (estadoCilindro.aguardandoResposta) {
        renderizarOpcoesResposta();
        Jogo.definirInstrucao(desafio.falaPergunta, !silencioso);
      } else {
        Jogo.definirInstrucao(desafio.fala, !silencioso);
      }

      frascos.forEach(f => {
        const card = document.getElementById(`frasco-card-${f.id}`);
        const svgBox = document.getElementById(`frasco-svg-${f.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado || estadoCilindro.aguardandoResposta) return;
          if (estadoCilindro.despejadosNoAtual.includes(f.id)) return;

          e.preventDefault();
          const rect = card.getBoundingClientRect();
          const offsetX = e.clientX - rect.left;
          const offsetY = e.clientY - rect.top;

          const clone = card.cloneNode(true);
          clone.style.position = 'fixed';
          clone.style.left = `${rect.left}px`;
          clone.style.top = `${rect.top}px`;
          clone.style.width = `${rect.width}px`;
          clone.style.zIndex = '9999';
          clone.style.pointerEvents = 'none';
          document.body.appendChild(clone);

          card.style.visibility = 'hidden';

          const aoMover = (ev) => {
            ev.preventDefault();
            clone.style.left = `${ev.clientX - offsetX}px`;
            clone.style.top = `${ev.clientY - offsetY}px`;

            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            if (pontoDentro(cx, cy, zonaCilindro, 32)) {
              zonaCilindro.style.background = '#BBDEFB';
              zonaCilindro.style.transform = 'scale(1.03)';
            } else {
              zonaCilindro.style.background = '#E3F2FD';
              zonaCilindro.style.transform = 'scale(1)';
            }
          };

          const aoSoltar = () => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            zonaCilindro.style.background = '#E3F2FD';
            zonaCilindro.style.transform = 'scale(1)';
            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            clone.remove();

            if (pontoDentro(cx, cy, zonaCilindro, 36)) {
              if (!desafio.requeridos.includes(f.id)) {
                card.style.visibility = 'visible';
                card.classList.add('erro-cubo');
                setTimeout(() => card.classList.remove('erro-cubo'), 380);
                Jogo.falar(`Agora não precisamos do líquido ${f.nome}! Veja quais cores foram pedidas lá em cima.`);
                return;
              }

              bloqueado = true;
              estadoCilindro.despejadosNoAtual.push(f.id);

              // Esvazia visualmente o frasco usado
              svgBox.innerHTML = svgFrascoLiquido(f.cor, f.borda, 0, frascoAltura);
              card.style.visibility = 'visible';
              card.style.opacity = '0.45';
              card.style.cursor = 'default';

              const { mlSoma, camadas } = calcularCamadasCilindro();
              cilindroBox.innerHTML = svgCilindroMedidor(camadas, cilindroAltura);
              badgeMl.textContent = `${mlSoma} ml`;

              const faltam = desafio.requeridos.filter(reqId => !estadoCilindro.despejadosNoAtual.includes(reqId));

              if (faltam.length > 0) {
                const proximoFrasco = frascos.find(item => item.id === faltam[0]);
                Jogo.falar(`Despejou ${f.ml} mililitros! Agora despeje o líquido ${proximoFrasco.nome}!`, () => {
                  bloqueado = false;
                });
              } else {
                estadoCilindro.aguardandoResposta = true;
                tituloCilindro.textContent = desafio.pergunta;
                renderizarOpcoesResposta();
                Jogo.falar(desafio.falaPergunta, () => {
                  bloqueado = false;
                });
              }
            } else {
              card.style.visibility = 'visible';
            }
          };

          document.addEventListener('pointermove', aoMover, { passive: false });
          document.addEventListener('pointerup', aoSoltar);
          document.addEventListener('pointercancel', aoSoltar);
        };
      });
    }

    // Reajusta o layout ao girar o celular sem perder o progresso
    let timerResize = null;
    window.addEventListener('resize', () => {
      if (Jogo.faseAtual !== 11) return;
      clearTimeout(timerResize);
      timerResize = setTimeout(() => {
        if (telaAtual === 'explicacaoPeso') mostrarExplicacaoPeso(true);
        else if (telaAtual === 'balanca') iniciarJogoBalanca(true);
        else if (telaAtual === 'explicacaoLitros') mostrarExplicacaoLitros(true);
        else if (telaAtual === 'cilindro') iniciarJogoCilindro(true);
      }, 180);
    });

    mostrarExplicacaoPeso(false);
  }
};