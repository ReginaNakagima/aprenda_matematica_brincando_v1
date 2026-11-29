// =========================================================
// FASE 10 (1º ANO): GRANDEZAS E MEDIDAS (METRO E CENTÍMETRO)
// v10: Mantém formato exato e preserva progresso ao girar o celular
// =========================================================

window.Fases[10] = {
  iniciar(areaJogo) {
    let telaAtual = 'explicacao';

    // Estado persistente durante a fase (não zera ao girar o celular)
    const estadoGirafa = {
      medidasFeitas: new Set(),
      fasePerguntas: false,
      indicePergunta: 0,
      ultimaMedidaId: null
    };

    const estadoRegua = {
      medidosObj: new Set(),
      fasePerguntasObj: false,
      idxPerguntaObj: 0,
      ultimoObjId: null
    };

    const aplicarFundoFase10 = () => {
      const telaJogo = document.getElementById('tela-jogo');
      if (telaJogo) {
        telaJogo.style.backgroundImage = "url('img/fundo_1ano.png')";
        telaJogo.style.backgroundSize = 'cover';
        telaJogo.style.backgroundPosition = 'center';
        telaJogo.style.backgroundRepeat = 'no-repeat';
      }
      areaJogo.style.background = 'transparent';
    };
    aplicarFundoFase10();

    // Detecta o modo real da tela (Vertical vs Horizontal) e sobe o quadro no Portrait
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

    // ---------------------------------------------------------
    // UTILITÁRIOS SVG COM ESCALAS MATEMATICAMENTE EXATAS
    // ---------------------------------------------------------
    function calcularAlturaCriancaPx(cm, girafaAlturaCss) {
      const yCm = 248 - ((cm - 10) / 140) * 155;
      const alturaNoSvg = 254 - yCm;
      return Math.round((alturaNoSvg / 260) * girafaAlturaCss);
    }

    function svgMedidorGirafa(alturaCss) {
      let marcas = '';
      for (let cm = 10; cm <= 150; cm += 5) {
        const y = 248 - ((cm - 10) / 140) * 155;
        const ehDezena = cm % 10 === 0;
        const x1 = ehDezena ? 76 : 84;
        marcas += `<line x1="${x1}" y1="${y}" x2="96" y2="${y}" stroke="#5D4037" stroke-width="${ehDezena ? 2 : 1.2}"/>`;
        if (ehDezena) {
          marcas += `<text x="72" y="${y + 3.5}" text-anchor="end" fill="#4E342E" font-size="9.5" font-weight="800" font-family="sans-serif">${cm}</text>`;
        }
      }

      return `
        <svg viewBox="0 0 120 260" style="height:${alturaCss}px; width:auto; display:block; overflow:visible; flex-shrink:0;">
          <rect x="46" y="6" width="5" height="16" rx="2" fill="#FBC02D"/>
          <circle cx="48.5" cy="6" r="4.5" fill="#E65100"/>
          <rect x="69" y="6" width="5" height="16" rx="2" fill="#FBC02D"/>
          <circle cx="71.5" cy="6" r="4.5" fill="#E65100"/>
          <ellipse cx="32" cy="28" rx="11" ry="6" transform="rotate(-25 32 28)" fill="#FDD835"/>
          <ellipse cx="88" cy="28" rx="11" ry="6" transform="rotate(25 88 28)" fill="#FDD835"/>

          <ellipse cx="60" cy="40" rx="26" ry="24" fill="#FDD835" stroke="#F9A825" stroke-width="2"/>
          <circle cx="43" cy="26" r="4" fill="#F57F17" opacity="0.5"/>
          <circle cx="78" cy="30" r="3.5" fill="#F57F17" opacity="0.5"/>

          <circle cx="51" cy="34" r="5.5" fill="#FFF"/>
          <circle cx="52" cy="34" r="2.8" fill="#212121"/>
          <circle cx="69" cy="34" r="5.5" fill="#FFF"/>
          <circle cx="68" cy="34" r="2.8" fill="#212121"/>

          <ellipse cx="60" cy="51" rx="17" ry="12" fill="#FFF9C4"/>
          <circle cx="54" cy="48" r="2" fill="#6D4C41"/>
          <circle cx="66" cy="48" r="2" fill="#6D4C41"/>
          <path d="M 52 54 Q 60 61 68 54" fill="none" stroke="#6D4C41" stroke-width="2.2" stroke-linecap="round"/>

          <rect x="42" y="62" width="56" height="192" rx="6" fill="#FFEE58" stroke="#FBC02D" stroke-width="2"/>
          ${marcas}
        </svg>
      `;
    }

    function svgTrena(larguraCss = 105) {
      return `
        <svg viewBox="0 0 130 70" style="width:${larguraCss}px; height:auto; display:block;">
          <rect x="48" y="42" width="74" height="16" rx="2" fill="#FFF176" stroke="#FBC02D" stroke-width="2"/>
          <line x1="60" y1="42" x2="60" y2="50" stroke="#37474F" stroke-width="1.5"/>
          <line x1="72" y1="42" x2="72" y2="52" stroke="#37474F" stroke-width="2"/>
          <line x1="84" y1="42" x2="84" y2="50" stroke="#37474F" stroke-width="1.5"/>
          <line x1="96" y1="42" x2="96" y2="52" stroke="#37474F" stroke-width="2"/>
          <line x1="108" y1="42" x2="108" y2="50" stroke="#37474F" stroke-width="1.5"/>
          <path d="M 122 41 L 126 41 L 126 62 L 122 62" fill="none" stroke="#78909C" stroke-width="3"/>
          <path d="M 12 48 C 12 22, 34 10, 56 14 C 66 16, 72 26, 72 38 L 72 58 L 12 58 Z" fill="#FF8F00" stroke="#E65100" stroke-width="2.5"/>
          <circle cx="42" cy="36" r="13" fill="#37474F"/>
          <circle cx="42" cy="36" r="6" fill="#FFB300"/>
        </svg>
      `;
    }

    function svgCrianca(tipo, alturaPx) {
      if (tipo === 'ana') {
        return `
          <svg viewBox="0 10 80 124" style="height:${alturaPx}px; width:auto; display:block;">
            <circle cx="40" cy="32" r="22" fill="#5D4037"/>
            <circle cx="40" cy="34" r="18" fill="#FFCCBC"/>
            <path d="M 22 30 Q 40 20 58 30" fill="none" stroke="#F48FB1" stroke-width="6"/>
            <circle cx="34" cy="34" r="2.2" fill="#212121"/>
            <circle cx="46" cy="34" r="2.2" fill="#212121"/>
            <path d="M 35 42 Q 40 46 45 42" fill="none" stroke="#D84315" stroke-width="2" stroke-linecap="round"/>
            <polygon points="26,54 54,54 62,102 18,102" fill="#F48FB1"/>
            <rect x="31" y="102" width="6" height="28" fill="#FFCCBC"/>
            <rect x="43" y="102" width="6" height="28" fill="#FFCCBC"/>
            <rect x="28" y="128" width="10" height="6" rx="3" fill="#EC407A"/>
            <rect x="42" y="128" width="10" height="6" rx="3" fill="#EC407A"/>
          </svg>
        `;
      }
      if (tipo === 'pedro') {
        return `
          <svg viewBox="0 10 80 124" style="height:${alturaPx}px; width:auto; display:block;">
            <circle cx="40" cy="29" r="19" fill="#4E342E"/>
            <circle cx="40" cy="32" r="17" fill="#FFCCBC"/>
            <path d="M 23 27 Q 40 13 57 27" fill="#4E342E"/>
            <circle cx="34" cy="32" r="2.2" fill="#212121"/>
            <circle cx="46" cy="32" r="2.2" fill="#212121"/>
            <path d="M 35 40 Q 40 45 45 40" fill="none" stroke="#D84315" stroke-width="2" stroke-linecap="round"/>
            <rect x="24" y="50" width="32" height="38" rx="6" fill="#FDD835"/>
            <rect x="27" y="88" width="11" height="42" fill="#455A64"/>
            <rect x="42" y="88" width="11" height="42" fill="#455A64"/>
            <rect x="25" y="128" width="13" height="6" rx="3" fill="#1E88E5"/>
            <rect x="42" y="128" width="13" height="6" rx="3" fill="#1E88E5"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 10 80 124" style="height:${alturaPx}px; width:auto; display:block;">
          <circle cx="40" cy="29" r="19" fill="#212121"/>
          <circle cx="40" cy="32" r="17" fill="#D7CCC8"/>
          <path d="M 23 26 Q 40 11 57 26" fill="#212121"/>
          <circle cx="34" cy="32" r="2.2" fill="#212121"/>
          <circle cx="46" cy="32" r="2.2" fill="#212121"/>
          <path d="M 35 40 Q 40 45 45 40" fill="none" stroke="#5D4037" stroke-width="2" stroke-linecap="round"/>
          <rect x="23" y="50" width="34" height="38" rx="6" fill="#29B6F6"/>
          <rect x="26" y="88" width="11" height="42" fill="#2E7D32"/>
          <rect x="43" y="88" width="11" height="42" fill="#2E7D32"/>
          <rect x="24" y="128" width="13" height="6" rx="3" fill="#FF7043"/>
          <rect x="43" y="128" width="13" height="6" rx="3" fill="#FF7043"/>
        </svg>
      `;
    }

    function svgReguaHorizontal(maxCm = 30) {
      let ticks = '';
      for (let cm = 0; cm <= maxCm; cm++) {
        const x = 14 + (cm / maxCm) * 432;
        const ehMultiplo5 = cm % 5 === 0;
        const h = ehMultiplo5 ? 16 : 9;
        ticks += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#37474F" stroke-width="${ehMultiplo5 ? 2 : 1.1}"/>`;
        if (ehMultiplo5) {
          ticks += `<text x="${x}" y="29" text-anchor="middle" fill="#263238" font-size="11" font-weight="800" font-family="sans-serif">${cm}</text>`;
        }
      }
      return `
        <svg viewBox="0 0 460 36" style="width:100%; height:auto; display:block;">
          <rect x="2" y="0" width="456" height="35" rx="6" fill="#FFF176" stroke="#FBC02D" stroke-width="2"/>
          ${ticks}
        </svg>
      `;
    }

    function svgObjetoEmPe(id, alturaPx) {
      if (id === 'celular') {
        return `
          <svg viewBox="0 0 60 120" style="height:${alturaPx}px; width:auto; display:block;">
            <rect x="6" y="4" width="48" height="112" rx="10" fill="#263238" stroke="#546E7A" stroke-width="3"/>
            <rect x="11" y="14" width="38" height="86" rx="4" fill="#4FC3F7"/>
            <circle cx="30" cy="108" r="3.5" fill="#B0BEC5"/>
          </svg>
        `;
      }
      if (id === 'lapis') {
        return `
          <svg viewBox="0 0 44 150" style="height:${alturaPx}px; width:auto; display:block;">
            <rect x="11" y="4" width="22" height="16" rx="5" fill="#F48FB1"/>
            <rect x="11" y="16" width="22" height="9" fill="#B0BEC5"/>
            <rect x="11" y="25" width="22" height="94" fill="#FF9800"/>
            <line x1="18" y1="25" x2="18" y2="119" stroke="#F57C00" stroke-width="2"/>
            <line x1="26" y1="25" x2="26" y2="119" stroke="#FFB74D" stroke-width="2"/>
            <polygon points="11,119 33,119 22,146" fill="#FFE0B2"/>
            <polygon points="18.5,137 25.5,137 22,146" fill="#263238"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 0 80 175" style="height:${alturaPx}px; width:auto; display:block;">
          <circle cx="40" cy="26" r="21" fill="#FFB74D"/>
          <circle cx="40" cy="29" r="17" fill="#FFCCBC"/>
          <circle cx="34" cy="27" r="2.2" fill="#212121"/>
          <circle cx="46" cy="27" r="2.2" fill="#212121"/>
          <path d="M 35 35 Q 40 39 45 35" fill="none" stroke="#D84315" stroke-width="2" stroke-linecap="round"/>
          <polygon points="24,48 56,48 66,105 14,105" fill="#AB47BC"/>
          <rect x="27" y="105" width="9" height="56" rx="4" fill="#FFCCBC"/>
          <rect x="44" y="105" width="9" height="56" rx="4" fill="#FFCCBC"/>
          <circle cx="31.5" cy="164" r="6.5" fill="#E91E63"/>
          <circle cx="48.5" cy="164" r="6.5" fill="#E91E63"/>
        </svg>
      `;
    }

    function svgObjetoDeitadoExato(id, alturaCss) {
      if (id === 'celular') {
        return `
          <svg viewBox="0 0 120 56" preserveAspectRatio="none" style="width:100%; height:${alturaCss}px; display:block;">
            <rect x="1.5" y="4" width="117" height="48" rx="9" fill="#263238" stroke="#546E7A" stroke-width="2.5"/>
            <rect x="14" y="9" width="88" height="38" rx="4" fill="#4FC3F7"/>
            <circle cx="110" cy="28" r="3.5" fill="#B0BEC5"/>
          </svg>
        `;
      }
      if (id === 'lapis') {
        return `
          <svg viewBox="0 0 160 40" preserveAspectRatio="none" style="width:100%; height:${Math.round(alturaCss * 0.72)}px; display:block;">
            <rect x="1" y="9" width="16" height="22" rx="4" fill="#F48FB1"/>
            <rect x="14" y="9" width="9" height="22" fill="#B0BEC5"/>
            <rect x="23" y="9" width="108" height="22" fill="#FF9800"/>
            <line x1="23" y1="16" x2="131" y2="16" stroke="#F57C00" stroke-width="2"/>
            <line x1="23" y1="24" x2="131" y2="24" stroke="#FFB74D" stroke-width="2"/>
            <polygon points="131,9 131,31 159,20" fill="#FFE0B2"/>
            <polygon points="150,16.5 150,23.5 159,20" fill="#263238"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 0 180 66" preserveAspectRatio="none" style="width:100%; height:${Math.round(alturaCss * 1.12)}px; display:block;">
          <circle cx="21" cy="33" r="19" fill="#FFB74D"/>
          <circle cx="25" cy="33" r="15" fill="#FFCCBC"/>
          <circle cx="28" cy="28" r="2" fill="#212121"/>
          <circle cx="28" cy="38" r="2" fill="#212121"/>
          <polygon points="41,19 104,9 104,57 41,47" fill="#AB47BC"/>
          <rect x="104" y="22" width="62" height="8" rx="4" fill="#FFCCBC"/>
          <rect x="104" y="36" width="62" height="8" rx="4" fill="#FFCCBC"/>
          <circle cx="172" cy="26" r="6.5" fill="#E91E63"/>
          <circle cx="172" cy="40" r="6.5" fill="#E91E63"/>
        </svg>
      `;
    }

    function pontoDentro(x, y, el, margem = 26) {
      const r = el.getBoundingClientRect();
      return (
        x >= r.left - margem &&
        x <= r.right + margem &&
        y >= r.top - margem &&
        y <= r.bottom + margem
      );
    }

    // ---------------------------------------------------------
    // 1. EXPLICAÇÃO: RÉGUA (CENTÍMETRO) vs MEDIDOR E TRENA (METRO)
    // ---------------------------------------------------------
    function mostrarExplicacao(silencioso = false) {
      telaAtual = 'explicacao';
      aplicarFundoFase10();
      areaJogo.classList.remove('bloqueado');
      const { modo, esc } = obterContextoTela();
      const ehLandscape = modo === 'landscape';
      const ehCompacto = modo !== 'desktop';

      const girafaH = ehLandscape ? 72 : Math.round(130 * esc);
      const trenaW = ehLandscape ? 60 : Math.round(92 * esc);

      const fraseFala = 'Para medir coisas pequenas, como um lápis ou um celular, usamos a régua em centímetros. Para medir alturas das pessoas e coisas maiores, usamos o medidor ou a trena! Lembre-se: cem centímetros formam um metro. Se entendeu, aperte o joinha; se não, aperte a interrogação!';

      areaJogo.innerHTML = `
        <div class="palco-ordem" style="${ehCompacto ? 'justify-content:flex-start; padding-top:2px;' : ''}">
          <div class="cartao-explicacao-ordem" style="padding: ${ehLandscape ? '5px 10px' : (ehCompacto ? '10px 12px' : '16px')}; gap: ${ehLandscape ? '4px' : (ehCompacto ? '8px' : '12px')}; max-width: 820px;">
            <h2 class="titulo-explicacao" style="font-size:${ehLandscape ? '0.95rem' : 'clamp(1.05rem, 3.5vw, 1.45rem)'}; margin:0;">Metro e Centímetro 📏</h2>
            <p class="texto-explicacao" style="font-size:${ehLandscape ? '0.75rem' : 'clamp(0.84rem, 2.6vw, 1.05rem)'}; margin:0; line-height:1.22;">
              Usamos a <strong>régua</strong> para coisas pequenas (<strong>cm</strong>) e o <strong>medidor</strong> ou a <strong>trena</strong> para alturas e coisas maiores! <strong>100 cm = 1 metro</strong>.
            </p>

            <div style="display:flex; flex-direction:row; align-items:stretch; justify-content:center; gap:${ehLandscape ? '8px' : '12px'}; width:100%; flex-wrap:${ehLandscape ? 'nowrap' : 'wrap'};">
              <div style="background:#E3F2FD; border:2px solid #90CAF9; border-radius:14px; padding:${ehLandscape ? '4px 8px' : '10px 12px'}; flex:1; min-width:${ehLandscape ? '0' : '165px'}; max-width:270px; display:flex; flex-direction:column; justify-content:space-between;">
                <div style="font-weight:800; color:#1565C0; font-size:${ehLandscape ? '0.74rem' : '0.88rem'}; margin-bottom:2px;">Régua Escolar (cm)</div>
                ${svgReguaHorizontal(15)}
                <div style="font-size:${ehLandscape ? '0.68rem' : '0.78rem'}; color:#37474F; margin-top:2px; font-weight:700;">Coisas pequenas</div>
              </div>

              <div style="background:#FFF8E1; border:2px solid #FFE082; border-radius:14px; padding:${ehLandscape ? '4px 8px' : '10px 14px'}; flex:1; min-width:${ehLandscape ? '0' : '185px'}; max-width:310px; display:flex; flex-direction:column; align-items:center; justify-content:space-between;">
                <div style="font-weight:800; color:#E65100; font-size:${ehLandscape ? '0.74rem' : '0.88rem'}; margin-bottom:2px;">Medidor &amp; Trena (cm / m)</div>
                <div style="display:flex; align-items:flex-end; gap:8px;">
                  ${svgMedidorGirafa(girafaH)}
                  <div style="display:flex; flex-direction:column; align-items:center;">
                    ${svgTrena(trenaW)}
                    <span style="font-size:0.68rem; color:#5D4037; font-weight:800; margin-top:1px;">Trena</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem" style="margin-top:${ehLandscape ? '2px' : '4px'};">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-med" style="${ehLandscape ? 'width:38px; height:38px; font-size:1.15rem;' : ''}" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-med" style="${ehLandscape ? 'width:38px; height:38px; font-size:1.15rem;' : ''}" aria-label="Vamos jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(fraseFala, !silencioso);

      document.getElementById('btn-duvida-med').onclick = () => Jogo.falar(fraseFala);
      document.getElementById('btn-joinha-med').onclick = () => iniciarJogoGirafa(false);
    }

    // ---------------------------------------------------------
    // 2. JOGO 1: MEDIDOR DE GIRAFA COM CRIANÇAS (PRESERVA ESTADO)
    // ---------------------------------------------------------
    function iniciarJogoGirafa(silencioso = false) {
      telaAtual = 'girafa';
      aplicarFundoFase10();
      areaJogo.classList.remove('bloqueado');
      areaJogo.style.overflow = 'visible';

      const { modo, esc, hUtil } = obterContextoTela();
      const ehPortrait = modo === 'portrait';
      const ehLandscape = modo === 'landscape';
      const compacto = modo !== 'desktop';

      const girafaAltura = ehLandscape
        ? Math.max(145, Math.min(205, hUtil - 75))
        : (ehPortrait ? Math.round(230 * esc) : Math.round(256 * esc));

      const offsetBaseGirafaPx = Math.round((6 / 260) * girafaAltura);
      const zonaLargura = ehPortrait ? 115 : (ehLandscape ? 92 : Math.round(135 * esc));
      const zonaAltura = Math.round((242 / 260) * girafaAltura);

      const criancas = [
        { id: 'pedro', nome: 'Pedro', alturaCm: 120, alturaPx: calcularAlturaCriancaPx(120, girafaAltura) },
        { id: 'ana', nome: 'Ana', alturaCm: 90, alturaPx: calcularAlturaCriancaPx(90, girafaAltura) },
        { id: 'lucas', nome: 'Lucas', alturaCm: 135, alturaPx: calcularAlturaCriancaPx(135, girafaAltura) }
      ];

      const perguntas = [
        {
          texto: '❓ Toque na criança MAIOR (mais alta)!',
          fala: 'Agora que você mediu todo mundo, toque na criança maior, a mais alta!',
          correta: 'lucas'
        },
        {
          texto: '❓ Toque na criança MENOR (mais baixa)!',
          fala: 'Muito bem! Agora toque na criança menor, a mais baixa!',
          correta: 'ana'
        },
        {
          texto: '❓ Quem mede 120 centímetros?',
          fala: 'Perfeito! Qual dessas crianças mede cento e vinte centímetros?',
          correta: 'pedro'
        }
      ];

      let bloqueado = false;

      const cardsHTML = criancas
        .map(c => {
          const jaMedido = estadoGirafa.medidasFeitas.has(c.id);
          return `
            <div
              class="card-personagem-medida"
              id="card-${c.id}"
              data-id="${c.id}"
              style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:${ehLandscape ? '4px 8px' : (compacto ? '5px 8px' : '12px 22px')}; border-radius:${compacto ? '14px' : '20px'}; background:#FFFFFF; border:${compacto ? '2.5px' : '3px'} solid #26A69A; box-shadow:0 4px 0 rgba(0,121,107,0.2); cursor:${estadoGirafa.fasePerguntas ? 'pointer' : 'grab'}; user-select:none; touch-action:none; min-width:${ehPortrait ? '84px' : (ehLandscape ? '72px' : '130px')};"
            >
              ${svgCrianca(c.id, c.alturaPx)}
              <span style="font-size:${ehLandscape ? '0.76rem' : (compacto ? '0.82rem' : '1.08rem')}; font-weight:800; color:#37474F; margin-top:${ehLandscape ? '2px' : (compacto ? '3px' : '8px')};">${c.nome}</span>
              <span id="selo-${c.id}" style="visibility:${jaMedido ? 'visible' : 'hidden'}; font-size:${ehLandscape ? '0.64rem' : (compacto ? '0.68rem' : '0.9rem')}; font-weight:900; color:#FFF; background:#43A047; padding:${compacto ? '1px 6px' : '3px 14px'}; border-radius:10px; margin-top:2px;">${c.alturaCm} cm</span>
            </div>
          `;
        })
        .join('');

      areaJogo.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-start; width:100%; max-width:1280px; margin:0 auto; padding:${ehLandscape ? '2px 8px' : (compacto ? '2px 6px' : '8px 18px')}; gap:${ehLandscape ? '4px' : (ehPortrait ? '6px' : '14px')}; box-sizing:border-box;">
          <div id="titulo-jogo-girafa" style="width:100%; background:rgba(255,255,255,0.95); border:2.5px solid #FFB300; border-radius:14px; padding:${ehLandscape ? '3px 10px' : (compacto ? '5px 10px' : '11px 16px')}; text-align:center; font-size:${ehLandscape ? '0.82rem' : 'clamp(0.84rem, 2.8vw, 1.3rem)'}; font-weight:800; color:#E65100; box-shadow:0 3px 0 rgba(255,179,0,0.25); box-sizing:border-box;">
            🦒 Arraste cada criança até o medidor para descobrir sua altura!
          </div>

          <div style="display:flex; flex-direction:${ehPortrait ? 'column' : 'row'}; align-items:center; justify-content:space-around; gap:${ehPortrait ? '8px' : (ehLandscape ? '12px' : '44px')}; width:100%; min-height:${compacto ? 'auto' : '415px'}; background:rgba(255,255,255,0.93); border:3px solid #26A69A; border-radius:${compacto ? '16px' : '26px'}; padding:${ehLandscape ? '5px 12px' : (ehPortrait ? '8px 8px' : '22px 28px')}; box-shadow:0 6px 0 rgba(0,121,107,0.18); box-sizing:border-box;">
            <div style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:${ehLandscape ? '8px' : (compacto ? '10px' : '18px')}; padding:${ehLandscape ? '4px 10px' : (ehPortrait ? '6px 14px' : '14px 24px')}; background:#FFFDF5; border:2px solid #FFE082; border-radius:14px; flex-shrink:0;">
              ${svgMedidorGirafa(girafaAltura)}
              <div id="zona-girafa" style="width:${zonaLargura}px; height:${zonaAltura}px; border:2.5px dashed #FFB300; border-radius:12px; background:rgba(255,248,225,0.88); display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:${offsetBaseGirafaPx}px; box-sizing:border-box; position:relative; transition:all 0.2s ease;">
                <span style="font-size:${ehLandscape ? '0.7rem' : (compacto ? '0.75rem' : '0.98rem')}; font-weight:800; color:#EF6C00; text-align:center; margin:auto 0; line-height:1.15;">
                  Solte aqui<br>para medir
                </span>
              </div>
            </div>

            <div id="lista-criancas" style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:${ehPortrait ? '10px' : (ehLandscape ? '12px' : '36px')}; width:${ehPortrait ? '100%' : 'auto'}; flex:${ehPortrait ? 'none' : '1'};">
              ${cardsHTML}
            </div>
          </div>
        </div>
      `;

      const zonaGirafa = document.getElementById('zona-girafa');
      const tituloBarra = document.getElementById('titulo-jogo-girafa');

      function limparZonaGirafa(textoPlaceholder = 'Solte aqui<br>para medir') {
        zonaGirafa.style.borderStyle = 'dashed';
        zonaGirafa.style.background = 'rgba(255,248,225,0.88)';
        zonaGirafa.innerHTML = `
          <span style="font-size:${ehLandscape ? '0.7rem' : (compacto ? '0.75rem' : '0.98rem')}; font-weight:800; color:#EF6C00; text-align:center; margin:auto 0; line-height:1.15;">
            ${textoPlaceholder}
          </span>
        `;
      }

      function mostrarCriancaNoMedidor(crianca) {
        zonaGirafa.style.borderStyle = 'solid';
        zonaGirafa.style.background = '#FFF8E1';
        zonaGirafa.innerHTML = `
          <div style="position:relative; display:flex; flex-direction:column; align-items:center;">
            <div style="position:absolute; left:-28px; right:-6px; top:0; border-top:2.5px dashed #E53935; pointer-events:none; z-index:15;">
              <span style="position:absolute; top:-20px; left:55%; transform:translateX(-50%); background:#E53935; color:#FFF; font-size:${compacto ? '0.65rem' : '0.86rem'}; font-weight:900; padding:1px 6px; border-radius:10px; white-space:nowrap;">
                ${crianca.nome}: ${crianca.alturaCm} cm
              </span>
            </div>
            ${svgCrianca(crianca.id, crianca.alturaPx)}
          </div>
        `;
      }

      // Restaura o estado visual exato caso o celular tenha sido girado
      if (estadoGirafa.fasePerguntas) {
        limparZonaGirafa('Todos<br>medidos! ✅');
        const p = perguntas[estadoGirafa.indicePergunta];
        tituloBarra.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, !silencioso);
      } else if (estadoGirafa.medidasFeitas.size > 0) {
        const restantes = criancas.filter(item => !estadoGirafa.medidasFeitas.has(item.id));
        if (restantes.length > 0) {
          limparZonaGirafa(`Arraste<br>${restantes[0].nome}`);
          tituloBarra.textContent = `🦒 Muito bem! Agora arraste ${restantes[0].nome} para o medidor!`;
          Jogo.definirInstrucao(`Agora arraste ${restantes[0].nome} para medir!`, !silencioso);
        }
      } else {
        Jogo.definirInstrucao('Arraste cada criança até o medidor da girafa para ver quantos centímetros ela mede!', !silencioso);
      }

      criancas.forEach(c => {
        const card = document.getElementById(`card-${c.id}`);
        const selo = document.getElementById(`selo-${c.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado) return;

          if (estadoGirafa.fasePerguntas) {
            verificarRespostaPergunta(c, card);
            return;
          }

          e.preventDefault();
          const rectCard = card.getBoundingClientRect();
          const offsetX = e.clientX - rectCard.left;
          const offsetY = e.clientY - rectCard.top;

          const clone = card.cloneNode(true);
          clone.style.position = 'fixed';
          clone.style.left = `${rectCard.left}px`;
          clone.style.top = `${rectCard.top}px`;
          clone.style.width = `${rectCard.width}px`;
          clone.style.zIndex = '9999';
          clone.style.opacity = '0.95';
          clone.style.pointerEvents = 'none';
          document.body.appendChild(clone);

          card.style.visibility = 'hidden';

          const aoMover = (ev) => {
            ev.preventDefault();
            clone.style.left = `${ev.clientX - offsetX}px`;
            clone.style.top = `${ev.clientY - offsetY}px`;

            const rClone = clone.getBoundingClientRect();
            const cx = rClone.left + rClone.width / 2;
            const cy = rClone.top + rClone.height / 2;

            if (pontoDentro(cx, cy, zonaGirafa, 32)) {
              zonaGirafa.style.background = '#FFE082';
              zonaGirafa.style.transform = 'scale(1.04)';
            } else {
              zonaGirafa.style.background = 'rgba(255,248,225,0.88)';
              zonaGirafa.style.transform = 'scale(1)';
            }
          };

          const aoSoltar = () => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            zonaGirafa.style.transform = 'scale(1)';
            const rClone = clone.getBoundingClientRect();
            const cx = rClone.left + rClone.width / 2;
            const cy = rClone.top + rClone.height / 2;
            clone.remove();

            if (pontoDentro(cx, cy, zonaGirafa, 36)) {
              bloqueado = true;
              mostrarCriancaNoMedidor(c);
              selo.style.visibility = 'visible';
              estadoGirafa.medidasFeitas.add(c.id);
              estadoGirafa.ultimaMedidaId = c.id;

              const restantes = criancas.filter(item => !estadoGirafa.medidasFeitas.has(item.id));
              const textoAltura = c.alturaCm >= 100
                ? `${c.nome} mede ${c.alturaCm} centímetros, que é um metro e ${c.alturaCm - 100} centímetros!`
                : `${c.nome} mede ${c.alturaCm} centímetros!`;

              const textoProximo = restantes.length > 0
                ? ` Agora arraste ${restantes[0].nome} para medir!`
                : '';

              Jogo.falar(textoAltura + textoProximo, () => {
                card.style.visibility = 'visible';
                card.style.opacity = '1';

                if (restantes.length > 0) {
                  limparZonaGirafa(`Arraste<br>${restantes[0].nome}`);
                  tituloBarra.textContent = `🦒 Muito bem! Agora arraste ${restantes[0].nome} para o medidor!`;
                  bloqueado = false;
                } else {
                  limparZonaGirafa('Todos<br>medidos! ✅');
                  criancas.forEach(item => {
                    document.getElementById(`card-${item.id}`).style.cursor = 'pointer';
                  });
                  bloqueado = false;
                  estadoGirafa.fasePerguntas = true;
                  estadoGirafa.indicePergunta = 0;
                  prepararPerguntaGirafa();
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

      function prepararPerguntaGirafa() {
        const p = perguntas[estadoGirafa.indicePergunta];
        tituloBarra.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, true);
      }

      function verificarRespostaPergunta(criancaClicada, cardEl) {
        const p = perguntas[estadoGirafa.indicePergunta];

        if (criancaClicada.id === p.correta) {
          bloqueado = true;
          cardEl.style.background = '#E8F5E9';
          cardEl.style.borderColor = '#43A047';
          Jogo.falar(`Isso mesmo! ${criancaClicada.nome} mede ${criancaClicada.alturaCm} centímetros!`, () => {
            cardEl.style.background = '#FFFFFF';
            cardEl.style.borderColor = '#26A69A';
            bloqueado = false;
            estadoGirafa.indicePergunta++;
            if (estadoGirafa.indicePergunta < perguntas.length) {
              prepararPerguntaGirafa();
            } else {
              iniciarJogoReguaObjetos(false);
            }
          });
        } else {
          cardEl.classList.add('erro-cubo');
          setTimeout(() => cardEl.classList.remove('erro-cubo'), 380);
          Jogo.falar(`Ainda não! ${criancaClicada.nome} mede ${criancaClicada.alturaCm} centímetros. Olhe as etiquetas e tente de novo!`);
        }
      }
    }

    // ---------------------------------------------------------
    // 3. JOGO 2: RÉGUA ESCOLAR COM OBJETOS (PRESERVA ESTADO)
    // ---------------------------------------------------------
    function iniciarJogoReguaObjetos(silencioso = false) {
      telaAtual = 'regua';
      aplicarFundoFase10();
      areaJogo.classList.remove('bloqueado');

      const { modo, esc, hUtil } = obterContextoTela();
      const ehLandscape = modo === 'landscape';
      const compacto = modo !== 'desktop';

      const pxPorCm = ehLandscape
        ? Math.max(2.6, Math.min(3.6, (hUtil - 155) / 28))
        : (5.2 * esc);

      const objetos = [
        {
          id: 'lapis',
          nome: 'Lápis',
          cm: 20,
          alturaEmPePx: Math.round(20 * pxPorCm),
          alturaDeitadoPx: ehLandscape ? 32 : Math.round(48 * esc)
        },
        {
          id: 'celular',
          nome: 'Celular',
          cm: 15,
          alturaEmPePx: Math.round(15 * pxPorCm),
          alturaDeitadoPx: ehLandscape ? 30 : Math.round(46 * esc)
        },
        {
          id: 'boneca',
          nome: 'Boneca',
          cm: 28,
          alturaEmPePx: Math.round(28 * pxPorCm),
          alturaDeitadoPx: ehLandscape ? 36 : Math.round(52 * esc)
        }
      ];

      const perguntasObj = [
        {
          texto: '❓ Qual objeto é o MENOR de todos?',
          fala: 'Agora toque no objeto menor de todos!',
          correta: 'celular'
        },
        {
          texto: '❓ Qual objeto mede 28 centímetros?',
          fala: 'Muito bem! Agora toque no objeto que mede vinte e oito centímetros!',
          correta: 'boneca'
        }
      ];

      let bloqueado = false;

      const objHTML = objetos
        .map(o => {
          const jaMedido = estadoRegua.medidosObj.has(o.id);
          return `
            <div
              id="obj-${o.id}"
              style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:${ehLandscape ? '4px 10px' : (compacto ? '6px 10px' : '12px 24px')}; border-radius:${compacto ? '14px' : '20px'}; background:#FFFFFF; border:${compacto ? '2.5px' : '3px'} solid #42A5F5; box-shadow:0 4px 0 rgba(30,136,229,0.2); cursor:${estadoRegua.fasePerguntasObj ? 'pointer' : 'grab'}; user-select:none; touch-action:none; min-width:${ehLandscape ? '76px' : (compacto ? '80px' : '150px')};"
            >
              ${svgObjetoEmPe(o.id, o.alturaEmPePx)}
              <span style="font-size:${ehLandscape ? '0.76rem' : (compacto ? '0.82rem' : '1.08rem')}; font-weight:800; color:#37474F; margin-top:${ehLandscape ? '2px' : (compacto ? '3px' : '8px')};">${o.nome}</span>
              <span id="selo-obj-${o.id}" style="visibility:${jaMedido ? 'visible' : 'hidden'}; font-size:${ehLandscape ? '0.64rem' : (compacto ? '0.68rem' : '0.9rem')}; font-weight:900; color:#FFF; background:#43A047; padding:${compacto ? '1px 6px' : '3px 14px'}; border-radius:10px; margin-top:2px;">${o.cm} cm</span>
            </div>
          `;
        })
        .join('');

      areaJogo.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-start; width:100%; max-width:1280px; margin:0 auto; padding:${ehLandscape ? '2px 8px' : (compacto ? '2px 6px' : '8px 18px')}; gap:${ehLandscape ? '4px' : (compacto ? '6px' : '14px')}; box-sizing:border-box;">
          <div id="titulo-jogo-regua" style="width:100%; background:rgba(255,255,255,0.95); border:2.5px solid #FFB300; border-radius:14px; padding:${ehLandscape ? '3px 10px' : (compacto ? '5px 10px' : '11px 16px')}; text-align:center; font-size:${ehLandscape ? '0.82rem' : 'clamp(0.84rem, 2.8vw, 1.3rem)'}; font-weight:800; color:#E65100; box-shadow:0 3px 0 rgba(255,179,0,0.25); box-sizing:border-box;">
            📏 Arraste o Lápis, o Celular e a Boneca até a régua para medir!
          </div>

          <div style="display:flex; flex-direction:column; align-items:center; justify-content:space-around; width:100%; min-height:${compacto ? 'auto' : '430px'}; background:rgba(255,255,255,0.93); border:3px solid #42A5F5; border-radius:${compacto ? '16px' : '26px'}; padding:${ehLandscape ? '5px 10px' : (compacto ? '10px 8px' : '22px 28px')}; gap:${ehLandscape ? '6px' : (compacto ? '12px' : '22px')}; box-shadow:0 6px 0 rgba(30,136,229,0.18); box-sizing:border-box;">
            <div id="zona-regua" style="width:100%; max-width:1080px; min-height:${ehLandscape ? '66px' : (compacto ? '115px' : '215px')}; border:2.5px dashed #42A5F5; border-radius:14px; background:#E3F2FD; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-end; padding:${ehLandscape ? '4px 10px' : (compacto ? '8px 10px' : '14px 22px')}; box-sizing:border-box;">
              <div id="slot-objeto-regua" style="position:relative; min-height:${ehLandscape ? '38px' : (compacto ? '72px' : '145px')}; width:100%; display:flex; align-items:flex-end; justify-content:flex-start;">
                <span style="font-size:${ehLandscape ? '0.76rem' : (compacto ? '0.8rem' : '1.05rem')}; font-weight:800; color:#1565C0; padding-left:8px;">Solte o objeto aqui para deitar sobre a régua</span>
              </div>
              ${svgReguaHorizontal(30)}
            </div>

            <div style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:${ehLandscape ? '16px' : (compacto ? '12px' : '48px')}; width:100%;">
              ${objHTML}
            </div>
          </div>
        </div>
      `;

      const zonaRegua = document.getElementById('zona-regua');
      const slotObjeto = document.getElementById('slot-objeto-regua');
      const tituloRegua = document.getElementById('titulo-jogo-regua');

      function limparSlotRegua(msg = 'Solte o objeto aqui para deitar sobre a régua') {
        zonaRegua.style.borderStyle = 'dashed';
        slotObjeto.innerHTML = `
          <span style="font-size:${ehLandscape ? '0.76rem' : (compacto ? '0.8rem' : '1.05rem')}; font-weight:800; color:#1565C0; padding-left:8px;">${msg}</span>
        `;
      }

      function mostrarObjetoDeitadoNaRegua(obj) {
        zonaRegua.style.borderStyle = 'solid';
        const inicioZeroPerc = (14 / 460) * 100;
        const larguraExataPerc = ((obj.cm / 30) * 432 / 460) * 100;

        slotObjeto.innerHTML = `
          <div style="position:relative; margin-left:${inicioZeroPerc}%; width:${larguraExataPerc}%; border-left:2.5px dashed #1565C0; border-right:3px dashed #E53935; display:flex; align-items:flex-end; justify-content:center; box-sizing:border-box; padding-bottom:2px;">
            ${svgObjetoDeitadoExato(obj.id, obj.alturaDeitadoPx)}
            <span style="position:absolute; right:-18px; top:${ehLandscape ? '-18px' : '-24px'}; background:#E53935; color:#FFF; font-weight:900; font-size:${ehLandscape ? '0.68rem' : (compacto ? '0.72rem' : '0.94rem')}; padding:1px 8px; border-radius:10px; white-space:nowrap; z-index:10; box-shadow:0 2px 4px rgba(0,0,0,0.2);">
              ${obj.cm} cm
            </span>
          </div>
        `;
      }

      // Restaura o estado visual exato da régua caso o celular tenha sido girado
      if (estadoRegua.fasePerguntasObj) {
        limparSlotRegua('Todos os objetos foram medidos! ✅');
        const p = perguntasObj[estadoRegua.idxPerguntaObj];
        tituloRegua.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, !silencioso);
      } else if (estadoRegua.medidosObj.size > 0) {
        const restantes = objetos.filter(item => !estadoRegua.medidosObj.has(item.id));
        if (restantes.length > 0) {
          limparSlotRegua(`Agora solte: ${restantes[0].nome}`);
          tituloRegua.textContent = `📏 Muito bem! Agora arraste ${restantes[0].nome} até a régua!`;
          Jogo.definirInstrucao(`Agora arraste ${restantes[0].nome} para medir!`, !silencioso);
        }
      } else {
        Jogo.definirInstrucao('Arraste cada objeto para cima da régua para medir quantos centímetros ele tem!', !silencioso);
      }

      objetos.forEach(obj => {
        const card = document.getElementById(`obj-${obj.id}`);
        const selo = document.getElementById(`selo-obj-${obj.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado) return;

          if (estadoRegua.fasePerguntasObj) {
            const p = perguntasObj[estadoRegua.idxPerguntaObj];
            if (obj.id === p.correta) {
              bloqueado = true;
              card.style.background = '#E8F5E9';
              card.style.borderColor = '#43A047';
              Jogo.falar(`Parabéns! ${obj.nome} mede ${obj.cm} centímetros!`, () => {
                card.style.background = '#FFFFFF';
                card.style.borderColor = '#42A5F5';
                bloqueado = false;
                estadoRegua.idxPerguntaObj++;
                if (estadoRegua.idxPerguntaObj < perguntasObj.length) {
                  prepararPerguntaObj();
                } else {
                  Jogo.concluirFase();
                }
              });
            } else {
              card.classList.add('erro-cubo');
              setTimeout(() => card.classList.remove('erro-cubo'), 380);
              Jogo.falar(`Ops! ${obj.nome} mede ${obj.cm} centímetros. Tente outra opção!`);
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
            zonaRegua.style.background = pontoDentro(cx, cy, zonaRegua, 30) ? '#BBDEFB' : '#E3F2FD';
          };

          const aoSoltar = () => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            zonaRegua.style.background = '#E3F2FD';
            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            clone.remove();

            if (pontoDentro(cx, cy, zonaRegua, 34)) {
              bloqueado = true;
              mostrarObjetoDeitadoNaRegua(obj);
              selo.style.visibility = 'visible';
              estadoRegua.medidosObj.add(obj.id);
              estadoRegua.ultimoObjId = obj.id;

              const restantes = objetos.filter(item => !estadoRegua.medidosObj.has(item.id));
              const falaMedida = `${obj.nome} mede ${obj.cm} centímetros na régua!`;
              const falaProximo = restantes.length > 0
                ? ` Agora arraste ${restantes[0].nome} para medir!`
                : '';

              Jogo.falar(falaMedida + falaProximo, () => {
                card.style.visibility = 'visible';
                card.style.opacity = '1';

                if (restantes.length > 0) {
                  limparSlotRegua(`Agora solte: ${restantes[0].nome}`);
                  tituloRegua.textContent = `📏 Muito bem! Agora arraste ${restantes[0].nome} até a régua!`;
                  bloqueado = false;
                } else {
                  limparSlotRegua('Todos os objetos foram medidos! ✅');
                  objetos.forEach(item => {
                    document.getElementById(`obj-${item.id}`).style.cursor = 'pointer';
                  });
                  bloqueado = false;
                  estadoRegua.fasePerguntasObj = true;
                  estadoRegua.idxPerguntaObj = 0;
                  prepararPerguntaObj();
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

      function prepararPerguntaObj() {
        const p = perguntasObj[estadoRegua.idxPerguntaObj];
        tituloRegua.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, true);
      }
    }

    // Reajusta o layout ao girar o celular sem perder o progresso e sem repetir a fala
    let timerResize = null;
    window.addEventListener('resize', () => {
      if (Jogo.faseAtual !== 10) return;
      clearTimeout(timerResize);
      timerResize = setTimeout(() => {
        if (telaAtual === 'explicacao') mostrarExplicacao(true);
        else if (telaAtual === 'girafa') iniciarJogoGirafa(true);
        else if (telaAtual === 'regua') iniciarJogoReguaObjetos(true);
      }, 180);
    });

    mostrarExplicacao(false);
  }
};