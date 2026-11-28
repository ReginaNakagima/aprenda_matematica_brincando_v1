// =========================================================
// FASE 10 (1º ANO): GRANDEZAS E MEDIDAS (METRO E CENTÍMETRO)
// 1. Explicação: Régua Escolar (cm) vs Medidor de Girafa (cm / m)
// 2. Jogo 1: Arrastar 3 crianças no Medidor de Girafa + perguntas
// 3. Jogo 2: Arrastar Celular, Bola e Boneca na Régua + perguntas
// =========================================================

window.Fases[10] = {
  iniciar(areaJogo) {
    // ---------------------------------------------------------
    // UTILITÁRIOS SVG (GIRAFA, CRIANÇAS, RÉGUA E OBJETOS)
    // ---------------------------------------------------------
    function svgMedidorGirafa(alturaCss = 225) {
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

    function svgCrianca(tipo, alturaPx) {
      if (tipo === 'ana') {
        return `
          <svg viewBox="0 0 80 140" style="height:${alturaPx}px; width:auto; display:block;">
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
          <svg viewBox="0 0 80 140" style="height:${alturaPx}px; width:auto; display:block;">
            <circle cx="40" cy="28" r="19" fill="#4E342E"/>
            <circle cx="40" cy="31" r="17" fill="#FFCCBC"/>
            <path d="M 23 26 Q 40 12 57 26" fill="#4E342E"/>
            <circle cx="34" cy="31" r="2.2" fill="#212121"/>
            <circle cx="46" cy="31" r="2.2" fill="#212121"/>
            <path d="M 35 39 Q 40 44 45 39" fill="none" stroke="#D84315" stroke-width="2" stroke-linecap="round"/>
            <rect x="24" y="50" width="32" height="38" rx="6" fill="#FDD835"/>
            <rect x="27" y="88" width="11" height="42" fill="#455A64"/>
            <rect x="42" y="88" width="11" height="42" fill="#455A64"/>
            <rect x="25" y="128" width="13" height="6" rx="3" fill="#1E88E5"/>
            <rect x="42" y="128" width="13" height="6" rx="3" fill="#1E88E5"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 0 80 140" style="height:${alturaPx}px; width:auto; display:block;">
          <circle cx="40" cy="26" r="19" fill="#212121"/>
          <circle cx="40" cy="29" r="17" fill="#D7CCC8"/>
          <path d="M 23 23 Q 40 8 57 23" fill="#212121"/>
          <circle cx="34" cy="29" r="2.2" fill="#212121"/>
          <circle cx="46" cy="29" r="2.2" fill="#212121"/>
          <path d="M 35 37 Q 40 42 45 37" fill="none" stroke="#5D4037" stroke-width="2" stroke-linecap="round"/>
          <rect x="23" y="48" width="34" height="40" rx="6" fill="#29B6F6"/>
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

    function svgObjetoPequeno(id, larguraPx) {
      if (id === 'celular') {
        return `
          <svg viewBox="0 0 120 60" style="width:${larguraPx}px; height:auto; display:block;">
            <rect x="4" y="6" width="112" height="48" rx="10" fill="#263238" stroke="#546E7A" stroke-width="3"/>
            <rect x="16" y="11" width="84" height="38" rx="4" fill="#4FC3F7"/>
            <circle cx="107" cy="30" r="3.5" fill="#B0BEC5"/>
          </svg>
        `;
      }
      if (id === 'bola') {
        return `
          <svg viewBox="0 0 100 100" style="width:${larguraPx}px; height:auto; display:block;">
            <circle cx="50" cy="50" r="46" fill="#FF7043" stroke="#D84315" stroke-width="3"/>
            <path d="M 16 25 Q 50 50 16 75" fill="none" stroke="#FFF" stroke-width="4"/>
            <path d="M 84 25 Q 50 50 84 75" fill="none" stroke="#FFF" stroke-width="4"/>
            <line x1="50" y1="4" x2="50" y2="96" stroke="#FFF" stroke-width="4"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 0 180 70" style="width:${larguraPx}px; height:auto; display:block;">
          <circle cx="28" cy="35" r="20" fill="#FFB74D"/>
          <circle cx="32" cy="35" r="16" fill="#FFCCBC"/>
          <circle cx="35" cy="30" r="2" fill="#212121"/>
          <circle cx="35" cy="40" r="2" fill="#212121"/>
          <polygon points="48,22 105,12 105,58 48,48" fill="#AB47BC"/>
          <rect x="105" y="24" width="58" height="8" rx="4" fill="#FFCCBC"/>
          <rect x="105" y="38" width="58" height="8" rx="4" fill="#FFCCBC"/>
          <circle cx="166" cy="28" r="6" fill="#E91E63"/>
          <circle cx="166" cy="42" r="6" fill="#E91E63"/>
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
    // 1. EXPLICAÇÃO: RÉGUA (CENTÍMETRO) E MEDIDOR (METRO)
    // ---------------------------------------------------------
    function mostrarExplicacao() {
      areaJogo.classList.remove('bloqueado');

      const fraseFala = 'Para medir coisas pequenas, como um lápis ou um celular, usamos a régua em centímetros. Para medir a altura das pessoas e coisas maiores, usamos o medidor! Lembre-se: cem centímetros formam um metro. Se entendeu, aperte o joinha; se não, aperte a interrogação!';

      areaJogo.innerHTML = `
        <div class="palco-ordem">
          <div class="cartao-explicacao-ordem" style="padding: 14px; gap: 10px;">
            <h2 class="titulo-explicacao">Metro e Centímetro 📏</h2>
            <p class="texto-explicacao">
              Usamos a <strong>régua</strong> para coisas pequenas (<strong>cm</strong>) e o <strong>medidor</strong> para alturas maiores! <strong>100 cm = 1 metro</strong>.
            </p>

            <div style="display:flex; align-items:center; justify-content:center; gap:16px; width:100%; flex-wrap:wrap;">
              <div style="background:#E3F2FD; border:2px solid #90CAF9; border-radius:16px; padding:10px 12px; max-width:220px;">
                <div style="font-weight:800; color:#1565C0; font-size:0.88rem; margin-bottom:6px;">Régua Escolar (cm)</div>
                ${svgReguaHorizontal(15)}
                <div style="font-size:0.8rem; color:#37474F; margin-top:6px; font-weight:700;">Coisas pequenas</div>
              </div>

              <div style="background:#FFF8E1; border:2px solid #FFE082; border-radius:16px; padding:8px 14px; display:flex; flex-direction:column; align-items:center;">
                <div style="font-weight:800; color:#E65100; font-size:0.88rem; margin-bottom:4px;">Medidor (cm / m)</div>
                ${svgMedidorGirafa(130)}
              </div>
            </div>

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-med" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-med" aria-label="Vamos jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(fraseFala, true);

      document.getElementById('btn-duvida-med').onclick = () => Jogo.falar(fraseFala);
      document.getElementById('btn-joinha-med').onclick = () => iniciarJogoGirafa();
    }

    // ---------------------------------------------------------
    // 2. JOGO 1: MEDIDOR DE GIRAFA COM CRIANÇAS LADO A LADO
    // ---------------------------------------------------------
    function iniciarJogoGirafa() {
      areaJogo.classList.remove('bloqueado');
      areaJogo.style.overflow = 'visible';

      // Ordem misturada (não sequencial de tamanho): Pedro (120), Ana (90), Lucas (135)
      const criancas = [
        { id: 'pedro', nome: 'Pedro', alturaCm: 120, alturaPx: 124 },
        { id: 'ana', nome: 'Ana', alturaCm: 90, alturaPx: 93 },
        { id: 'lucas', nome: 'Lucas', alturaCm: 135, alturaPx: 140 }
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

      const medidasFeitas = new Set();
      let criancaNoMedidorId = null;
      let fasePerguntas = false;
      let indicePergunta = 0;
      let bloqueado = false;

      const cardsHTML = criancas
        .map(c => `
          <div
            class="card-personagem-medida"
            id="card-${c.id}"
            data-id="${c.id}"
            style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:8px 10px; border-radius:16px; background:#FFFFFF; border:3px solid #26A69A; box-shadow:0 5px 0 rgba(0,121,107,0.2); cursor:grab; user-select:none; touch-action:none; min-width:74px;"
          >
            ${svgCrianca(c.id, c.alturaPx)}
            <span style="font-size:0.88rem; font-weight:800; color:#37474F; margin-top:4px;">${c.nome}</span>
            <span id="selo-${c.id}" style="visibility:hidden; font-size:0.76rem; font-weight:900; color:#FFF; background:#43A047; padding:2px 8px; border-radius:10px; margin-top:3px;">${c.alturaCm} cm</span>
          </div>
        `)
        .join('');

      areaJogo.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; width:100%; max-width:740px; margin:0 auto; padding:6px 10px; gap:10px; box-sizing:border-box;">
          <div id="titulo-jogo-girafa" style="width:100%; background:rgba(255,255,255,0.95); border:3px solid #FFB300; border-radius:18px; padding:8px 12px; text-align:center; font-size:clamp(0.95rem, 3vw, 1.15rem); font-weight:800; color:#E65100; box-shadow:0 4px 0 rgba(255,179,0,0.25); box-sizing:border-box;">
            🦒 Arraste cada criança até o medidor para descobrir sua altura!
          </div>

          <div style="display:flex; flex-direction:row; align-items:center; justify-content:center; gap:clamp(10px, 3vw, 24px); width:100%; background:rgba(255,255,255,0.9); border:3px solid #26A69A; border-radius:22px; padding:12px 10px; box-shadow:0 6px 0 rgba(0,121,107,0.18); box-sizing:border-box; flex-wrap:wrap;">
            <!-- Lado Esquerdo: Girafa + Tapete de Medição -->
            <div style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:6px; padding:8px 10px; background:#FFFDF5; border:2px solid #FFE082; border-radius:18px;">
              ${svgMedidorGirafa(215)}
              <div id="zona-girafa" style="width:94px; height:195px; border:3px dashed #FFB300; border-radius:16px; background:rgba(255,248,225,0.85); display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:6px; position:relative; transition:all 0.2s ease;">
                <span style="font-size:0.78rem; font-weight:800; color:#EF6C00; text-align:center; margin:auto 0;">
                  Solte aqui<br>para medir
                </span>
              </div>
            </div>

            <!-- Lado Direito: Crianças lado a lado -->
            <div id="lista-criancas" style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:clamp(8px, 2vw, 14px); flex:1; min-width:250px;">
              ${cardsHTML}
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao('Arraste cada criança até o medidor da girafa para ver quantos centímetros ela mede!', true);

      const zonaGirafa = document.getElementById('zona-girafa');
      const tituloBarra = document.getElementById('titulo-jogo-girafa');

      function colocarCriancaNoMedidor(crianca) {
        // Se já havia outra criança parada no medidor, devolve ela para a fileira
        if (criancaNoMedidorId && criancaNoMedidorId !== crianca.id) {
          const cardAnterior = document.getElementById(`card-${criancaNoMedidorId}`);
          if (cardAnterior) {
            cardAnterior.style.visibility = 'visible';
            cardAnterior.style.opacity = '1';
          }
        }

        criancaNoMedidorId = crianca.id;

        // Esconde o cartão da fila porque agora a criança está parada lá no medidor
        const cardAtual = document.getElementById(`card-${crianca.id}`);
        if (cardAtual) {
          cardAtual.style.visibility = 'hidden';
        }

        zonaGirafa.style.borderStyle = 'solid';
        zonaGirafa.style.background = '#FFF8E1';
        zonaGirafa.innerHTML = `
          <div style="position:relative; display:flex; flex-direction:column; align-items:center;">
            <div style="position:absolute; left:-18px; right:-12px; top:0; border-top:3px dashed #E53935; pointer-events:none; z-index:15;">
              <span style="position:absolute; top:-23px; left:50%; transform:translateX(-50%); background:#E53935; color:#FFF; font-size:0.74rem; font-weight:900; padding:2px 7px; border-radius:10px; white-space:nowrap;">
                ${crianca.nome}: ${crianca.alturaCm} cm
              </span>
            </div>
            ${svgCrianca(crianca.id, crianca.alturaPx)}
          </div>
        `;
      }

      function restaurarTodasNaFileiraParaPerguntas() {
        criancaNoMedidorId = null;
        zonaGirafa.style.borderStyle = 'dashed';
        zonaGirafa.innerHTML = `
          <span style="font-size:0.76rem; font-weight:800; color:#43A047; text-align:center; margin:auto 0;">
            Todos<br>medidos! ✅
          </span>
        `;
        criancas.forEach(c => {
          const card = document.getElementById(`card-${c.id}`);
          card.style.visibility = 'visible';
          card.style.opacity = '1';
          card.style.cursor = 'pointer';
        });
      }

      criancas.forEach(c => {
        const card = document.getElementById(`card-${c.id}`);
        const selo = document.getElementById(`selo-${c.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado) return;

          if (fasePerguntas) {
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

          card.style.opacity = '0.3';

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
              zonaGirafa.style.background = 'rgba(255,248,225,0.85)';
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
              // Fica parada no medidor!
              colocarCriancaNoMedidor(c);
              selo.style.visibility = 'visible';
              medidasFeitas.add(c.id);

              const textoAltura = c.alturaCm >= 100
                ? `${c.nome} mede ${c.alturaCm} centímetros, que é um metro e ${c.alturaCm - 100} centímetros!`
                : `${c.nome} mede ${c.alturaCm} centímetros!`;

              if (medidasFeitas.size === criancas.length) {
                bloqueado = true;
                Jogo.falar(textoAltura, () => {
                  bloqueado = false;
                  fasePerguntas = true;
                  indicePergunta = 0;
                  restaurarTodasNaFileiraParaPerguntas();
                  prepararPerguntaGirafa();
                });
              } else {
                Jogo.falar(textoAltura);
              }
            } else {
              card.style.opacity = '1';
            }
          };

          document.addEventListener('pointermove', aoMover, { passive: false });
          document.addEventListener('pointerup', aoSoltar);
          document.addEventListener('pointercancel', aoSoltar);
        };
      });

      function prepararPerguntaGirafa() {
        const p = perguntas[indicePergunta];
        tituloBarra.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, true);
      }

      function verificarRespostaPergunta(criancaClicada, cardEl) {
        const p = perguntas[indicePergunta];

        if (criancaClicada.id === p.correta) {
          bloqueado = true;
          cardEl.style.background = '#E8F5E9';
          cardEl.style.borderColor = '#43A047';
          Jogo.falar(`Isso mesmo! ${criancaClicada.nome} mede ${criancaClicada.alturaCm} centímetros!`, () => {
            cardEl.style.background = '#FFFFFF';
            cardEl.style.borderColor = '#26A69A';
            bloqueado = false;
            indicePergunta++;
            if (indicePergunta < perguntas.length) {
              prepararPerguntaGirafa();
            } else {
              iniciarJogoReguaObjetos();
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
    // 3. JOGO 2: RÉGUA ESCOLAR COM CELULAR, BOLA E BONECA
    // ---------------------------------------------------------
    function iniciarJogoReguaObjetos() {
      areaJogo.classList.remove('bloqueado');

      // Ordem misturada: Bola (20), Celular (15), Boneca (28)
      const objetos = [
        { id: 'bola', nome: 'Bola', cm: 20, larguraPx: 82 },
        { id: 'celular', nome: 'Celular', cm: 15, larguraPx: 110 },
        { id: 'boneca', nome: 'Boneca', cm: 28, larguraPx: 165 }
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

      const medidosObj = new Set();
      let objetoNaReguaId = null;
      let fasePerguntasObj = false;
      let idxPerguntaObj = 0;
      let bloqueado = false;

      const objHTML = objetos
        .map(o => `
          <div
            id="obj-${o.id}"
            style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:8px 10px; border-radius:16px; background:#FFFFFF; border:3px solid #42A5F5; box-shadow:0 5px 0 rgba(30,136,229,0.2); cursor:grab; user-select:none; touch-action:none;"
          >
            ${svgObjetoPequeno(o.id, o.larguraPx)}
            <span style="font-size:0.88rem; font-weight:800; color:#37474F; margin-top:4px;">${o.nome}</span>
            <span id="selo-obj-${o.id}" style="visibility:hidden; font-size:0.76rem; font-weight:900; color:#FFF; background:#43A047; padding:2px 8px; border-radius:10px; margin-top:3px;">${o.cm} cm</span>
          </div>
        `)
        .join('');

      areaJogo.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; width:100%; max-width:740px; margin:0 auto; padding:6px 10px; gap:10px; box-sizing:border-box;">
          <div id="titulo-jogo-regua" style="width:100%; background:rgba(255,255,255,0.95); border:3px solid #FFB300; border-radius:18px; padding:8px 12px; text-align:center; font-size:clamp(0.95rem, 3vw, 1.15rem); font-weight:800; color:#E65100; box-shadow:0 4px 0 rgba(255,179,0,0.25); box-sizing:border-box;">
            📏 Arraste o Celular, a Bola e a Boneca até a régua para medir!
          </div>

          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; width:100%; background:rgba(255,255,255,0.92); border:3px solid #42A5F5; border-radius:22px; padding:12px 10px; gap:12px; box-shadow:0 6px 0 rgba(30,136,229,0.18); box-sizing:border-box;">
            <div id="zona-regua" style="width:100%; max-width:520px; min-height:110px; border:3px dashed #42A5F5; border-radius:16px; background:#E3F2FD; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-end; padding:8px 12px; box-sizing:border-box;">
              <div id="slot-objeto-regua" style="min-height:66px; width:100%; display:flex; align-items:flex-end; justify-content:flex-start; padding-left:8px;">
                <span style="font-size:0.85rem; font-weight:800; color:#1565C0;">Solte o objeto aqui em cima da régua</span>
              </div>
              ${svgReguaHorizontal(30)}
            </div>

            <div style="display:flex; flex-direction:row; align-items:flex-end; justify-content:center; gap:clamp(8px, 2.5vw, 18px); width:100%; flex-wrap:wrap;">
              ${objHTML}
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao('Arraste a bola, o celular e a boneca para cima da régua para ver quantos centímetros cada um tem!', true);

      const zonaRegua = document.getElementById('zona-regua');
      const slotObjeto = document.getElementById('slot-objeto-regua');
      const tituloRegua = document.getElementById('titulo-jogo-regua');

      function colocarObjetoNaRegua(obj) {
        if (objetoNaReguaId && objetoNaReguaId !== obj.id) {
          const cardAnt = document.getElementById(`obj-${objetoNaReguaId}`);
          if (cardAnt) {
            cardAnt.style.visibility = 'visible';
            cardAnt.style.opacity = '1';
          }
        }

        objetoNaReguaId = obj.id;
        const cardAtual = document.getElementById(`obj-${obj.id}`);
        if (cardAtual) {
          cardAtual.style.visibility = 'hidden';
        }

        const percLargura = (obj.cm / 30) * 94;
        slotObjeto.innerHTML = `
          <div style="width:${percLargura}%; border-right:3px dashed #E53935; display:flex; align-items:center; justify-content:space-between; padding-right:4px;">
            ${svgObjetoPequeno(obj.id, Math.min(obj.larguraPx, 145))}
            <span style="background:#E53935; color:#FFF; font-weight:900; font-size:0.8rem; padding:2px 8px; border-radius:10px;">
              ${obj.cm} cm
            </span>
          </div>
        `;
      }

      objetos.forEach(obj => {
        const card = document.getElementById(`obj-${obj.id}`);
        const selo = document.getElementById(`selo-obj-${obj.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado) return;

          if (fasePerguntasObj) {
            const p = perguntasObj[idxPerguntaObj];
            if (obj.id === p.correta) {
              bloqueado = true;
              card.style.background = '#E8F5E9';
              card.style.borderColor = '#43A047';
              Jogo.falar(`Parabéns! ${obj.nome} mede ${obj.cm} centímetros!`, () => {
                bloqueado = false;
                idxPerguntaObj++;
                if (idxPerguntaObj < perguntasObj.length) {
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

          card.style.opacity = '0.3';

          const aoMover = (ev) => {
            ev.preventDefault();
            clone.style.left = `${ev.clientX - offsetX}px`;
            clone.style.top = `${ev.clientY - offsetY}px`;

            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            zonaRegua.style.background = pontoDentro(cx, cy, zonaRegua, 28) ? '#BBDEFB' : '#E3F2FD';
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

            if (pontoDentro(cx, cy, zonaRegua, 32)) {
              colocarObjetoNaRegua(obj);
              selo.style.visibility = 'visible';
              medidosObj.add(obj.id);

              const falaMedida = `${obj.nome} mede ${obj.cm} centímetros na régua!`;
              if (medidosObj.size === objetos.length) {
                bloqueado = true;
                Jogo.falar(falaMedida, () => {
                  bloqueado = false;
                  fasePerguntasObj = true;
                  idxPerguntaObj = 0;
                  objetoNaReguaId = null;
                  objetos.forEach(o => {
                    const c = document.getElementById(`obj-${o.id}`);
                    c.style.visibility = 'visible';
                    c.style.opacity = '1';
                    c.style.cursor = 'pointer';
                  });
                  prepararPerguntaObj();
                });
              } else {
                Jogo.falar(falaMedida);
              }
            } else {
              card.style.opacity = '1';
            }
          };

          document.addEventListener('pointermove', aoMover, { passive: false });
          document.addEventListener('pointerup', aoSoltar);
          document.addEventListener('pointercancel', aoSoltar);
        };
      });

      function prepararPerguntaObj() {
        const p = perguntasObj[idxPerguntaObj];
        tituloRegua.textContent = p.texto;
        Jogo.definirInstrucao(p.fala, true);
      }
    }

    mostrarExplicacao();
  }
};