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
    function svgMedidorGirafa(alturaCss = 245) {
      // Escala de 10 a 150 cm (cada 10 cm = 11px no SVG)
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
        <svg viewBox="0 0 120 260" style="height:${alturaCss}px; width:auto; display:block; overflow:visible;">
          <!-- Chifres e Orelhas da Girafa -->
          <rect x="46" y="6" width="5" height="16" rx="2" fill="#FBC02D"/>
          <circle cx="48.5" cy="6" r="4.5" fill="#E65100"/>
          <rect x="69" y="6" width="5" height="16" rx="2" fill="#FBC02D"/>
          <circle cx="71.5" cy="6" r="4.5" fill="#E65100"/>
          <ellipse cx="32" cy="28" rx="11" ry="6" transform="rotate(-25 32 28)" fill="#FDD835"/>
          <ellipse cx="88" cy="28" rx="11" ry="6" transform="rotate(25 88 28)" fill="#FDD835"/>

          <!-- Cabeça da Girafa -->
          <ellipse cx="60" cy="40" rx="26" ry="24" fill="#FDD835" stroke="#F9A825" stroke-width="2"/>
          <circle cx="43" cy="26" r="4" fill="#F57F17" opacity="0.5"/>
          <circle cx="78" cy="30" r="3.5" fill="#F57F17" opacity="0.5"/>

          <!-- Olhos -->
          <circle cx="51" cy="34" r="5.5" fill="#FFF"/>
          <circle cx="52" cy="34" r="2.8" fill="#212121"/>
          <circle cx="69" cy="34" r="5.5" fill="#FFF"/>
          <circle cx="68" cy="34" r="2.8" fill="#212121"/>

          <!-- Focinho -->
          <ellipse cx="60" cy="51" rx="17" ry="12" fill="#FFF9C4"/>
          <circle cx="54" cy="48" r="2" fill="#6D4C41"/>
          <circle cx="66" cy="48" r="2" fill="#6D4C41"/>
          <path d="M 52 54 Q 60 61 68 54" fill="none" stroke="#6D4C41" stroke-width="2.2" stroke-linecap="round"/>

          <!-- Pescoço / Régua Graduada -->
          <rect x="42" y="62" width="56" height="192" rx="6" fill="#FFEE58" stroke="#FBC02D" stroke-width="2"/>
          ${marcas}
        </svg>
      `;
    }

    function svgCrianca(tipo, alturaPx) {
      if (tipo === 'ana') {
        // Menina (90 cm)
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
        // Menino (120 cm)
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
      // Lucas (135 cm)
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
      // Boneca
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

    function pontoDentro(x, y, el, margem = 20) {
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
          <div class="cartao-explicacao-ordem" style="padding: 12px 12px; gap: 8px;">
            <h2 class="titulo-explicacao">Metro e Centímetro 📏</h2>
            <p class="texto-explicacao">
              Usamos a <strong>régua</strong> para coisas pequenas (<strong>cm</strong>) e o <strong>medidor</strong> para alturas maiores! <strong>100 cm = 1 metro</strong>.
            </p>

            <div style="display:flex; align-items:center; justify-content:center; gap:16px; width:100%; flex-wrap:wrap;">
              <div style="background:#E3F2FD; border:2px solid #90CAF9; border-radius:16px; padding:8px 10px; max-width:220px;">
                <div style="font-weight:800; color:#1565C0; font-size:0.85rem; margin-bottom:6px;">Régua Escolar (cm)</div>
                ${svgReguaHorizontal(15)}
                <div style="font-size:0.78rem; color:#37474F; margin-top:4px; font-weight:700;">Coisas pequenas</div>
              </div>

              <div style="background:#FFF8E1; border:2px solid #FFE082; border-radius:16px; padding:8px 12px; display:flex; flex-direction:column; align-items:center;">
                <div style="font-weight:800; color:#E65100; font-size:0.85rem; margin-bottom:4px;">Medidor (cm / m)</div>
                ${svgMedidorGirafa(135)}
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
    // 2. JOGO 1: MEDIDOR DE GIRAFA COM CRIANÇAS DE VÁRIOS TAMANHOS
    // ---------------------------------------------------------
    function iniciarJogoGirafa() {
      areaJogo.classList.remove('bloqueado');
      areaJogo.style.overflow = 'visible';

      // Proporção visual fiel à escala do medidor (10..150 cm -> 155px de escala)
      const criancas = [
        { id: 'ana', nome: 'Ana', alturaCm: 90, alturaPx: 102 },
        { id: 'pedro', nome: 'Pedro', alturaCm: 120, alturaPx: 136 },
        { id: 'lucas', nome: 'Lucas', alturaCm: 135, alturaPx: 152 }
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
      let fasePerguntas = false;
      let indicePergunta = 0;
      let bloqueado = false;

      const cardsHTML = criancas
        .map(c => `
          <div class="card-personagem-medida" id="card-${c.id}" data-id="${c.id}">
            ${svgCrianca(c.id, c.alturaPx)}
            <span class="nome-personagem-tag">${c.nome}</span>
            <span class="selo-medido-tag" id="selo-${c.id}" style="visibility:hidden;">${c.alturaCm} cm</span>
          </div>
        `)
        .join('');

      areaJogo.innerHTML = `
        <div class="palco-medidas" id="palco-girafa">
          <div class="barra-pergunta-medidas" id="titulo-jogo-girafa">
            🦒 Arraste cada criança até o medidor para descobrir sua altura!
          </div>

          <div class="arena-girafa-medidas">
            <div class="coluna-medidor-girafa">
              ${svgMedidorGirafa(235)}
              <div class="zona-encaixe-girafa" id="zona-girafa">
                <span id="placeholder-girafa" style="font-size:0.78rem; font-weight:800; color:#EF6C00; text-align:center;">
                  Solte aqui<br>para medir
                </span>
              </div>
            </div>

            <div class="lista-personagens-medir" id="lista-criancas">
              ${cardsHTML}
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao('Arraste cada criança até o medidor da girafa para ver quantos centímetros ela mede!', true);

      const palco = document.getElementById('palco-girafa');
      const zonaGirafa = document.getElementById('zona-girafa');
      const placeholder = document.getElementById('placeholder-girafa');
      const tituloBarra = document.getElementById('titulo-jogo-girafa');

      function exibirCriancaNoMedidor(crianca) {
        placeholder.style.display = 'none';
        zonaGirafa.innerHTML = `
          <div style="position:relative; display:flex; flex-direction:column; align-items:center;">
            <div class="linha-cota-altura" style="top: 0;">
              <span class="etiqueta-cota-altura">${crianca.nome}: ${crianca.alturaCm} cm</span>
            </div>
            ${svgCrianca(crianca.id, crianca.alturaPx)}
          </div>
        `;
      }

      criancas.forEach(c => {
        const card = document.getElementById(`card-${c.id}`);
        const selo = document.getElementById(`selo-${c.id}`);

        card.onpointerdown = (e) => {
          if (bloqueado) return;

          // Se já está na etapa de perguntas, funciona por toque simples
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
          clone.style.opacity = '0.92';
          clone.style.pointerEvents = 'none';
          document.body.appendChild(clone);

          card.style.opacity = '0.35';

          const aoMover = (ev) => {
            ev.preventDefault();
            clone.style.left = `${ev.clientX - offsetX}px`;
            clone.style.top = `${ev.clientY - offsetY}px`;

            const rClone = clone.getBoundingClientRect();
            const cx = rClone.left + rClone.width / 2;
            const cy = rClone.top + rClone.height / 2;
            zonaGirafa.classList.toggle('hover-alvo', pontoDentro(cx, cy, zonaGirafa, 28));
          };

          const aoSoltar = (ev) => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            zonaGirafa.classList.remove('hover-alvo');
            const rClone = clone.getBoundingClientRect();
            const cx = rClone.left + rClone.width / 2;
            const cy = rClone.top + rClone.height / 2;
            clone.remove();
            card.style.opacity = '1';

            if (pontoDentro(cx, cy, zonaGirafa, 32)) {
              exibirCriancaNoMedidor(c);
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
                  prepararPerguntaGirafa();
                });
              } else {
                Jogo.falar(textoAltura);
              }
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

        criancas.forEach(c => {
          const card = document.getElementById(`card-${c.id}`);
          card.classList.add('modo-pergunta');
        });
      }

      function verificarRespostaPergunta(criancaClicada, cardEl) {
        const p = perguntas[indicePergunta];
        exibirCriancaNoMedidor(criancaClicada);

        if (criancaClicada.id === p.correta) {
          bloqueado = true;
          Jogo.falar(`Isso mesmo! ${criancaClicada.nome} mede ${criancaClicada.alturaCm} centímetros!`, () => {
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

      const objetos = [
        { id: 'celular', nome: 'Celular', cm: 15, larguraPx: 115 },
        { id: 'bola', nome: 'Bola', cm: 20, larguraPx: 88 },
        { id: 'boneca', nome: 'Boneca', cm: 28, larguraPx: 175 }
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
      let fasePerguntasObj = false;
      let idxPerguntaObj = 0;
      let bloqueado = false;

      const objHTML = objetos
        .map(o => `
          <div class="card-personagem-medida" id="obj-${o.id}">
            ${svgObjetoPequeno(o.id, o.larguraPx)}
            <span class="nome-personagem-tag">${o.nome}</span>
            <span class="selo-medido-tag" id="selo-obj-${o.id}" style="visibility:hidden;">${o.cm} cm</span>
          </div>
        `)
        .join('');

      areaJogo.innerHTML = `
        <div class="palco-medidas">
          <div class="barra-pergunta-medidas" id="titulo-jogo-regua">
            📏 Arraste o Celular, a Bola e a Boneca até a régua para medir!
          </div>

          <div class="arena-regua-objetos">
            <div class="zona-encaixe-regua" id="zona-regua">
              <div id="slot-objeto-regua" style="min-height:68px; width:100%; display:flex; align-items:flex-end; justify-content:flex-start; padding-left:10px;">
                <span style="font-size:0.85rem; font-weight:800; color:#1565C0;">Solte o objeto aqui em cima da régua</span>
              </div>
              ${svgReguaHorizontal(30)}
            </div>

            <div class="bandeja-objetos-regua">
              ${objHTML}
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao('Arraste o celular, a bola e a boneca para cima da régua para ver quantos centímetros cada um tem!', true);

      const zonaRegua = document.getElementById('zona-regua');
      const slotObjeto = document.getElementById('slot-objeto-regua');
      const tituloRegua = document.getElementById('titulo-jogo-regua');

      function mostrarObjetoNaRegua(obj) {
        // Proporção visual alinhada do 0 até o valor em cm na régua de 30 cm
        const percLargura = (obj.cm / 30) * 94;
        slotObjeto.innerHTML = `
          <div style="width:${percLargura}%; border-right:3px dashed #E53935; display:flex; align-items:center; justify-content:space-between; padding-right:4px;">
            ${svgObjetoPequeno(obj.id, Math.min(obj.larguraPx, 150))}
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
            mostrarObjetoNaRegua(obj);
            const p = perguntasObj[idxPerguntaObj];
            if (obj.id === p.correta) {
              bloqueado = true;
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

          card.style.opacity = '0.35';

          const aoMover = (ev) => {
            ev.preventDefault();
            clone.style.left = `${ev.clientX - offsetX}px`;
            clone.style.top = `${ev.clientY - offsetY}px`;

            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            zonaRegua.classList.toggle('hover-alvo', pontoDentro(cx, cy, zonaRegua, 24));
          };

          const aoSoltar = () => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            zonaRegua.classList.remove('hover-alvo');
            const r = clone.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            clone.remove();
            card.style.opacity = '1';

            if (pontoDentro(cx, cy, zonaRegua, 28)) {
              mostrarObjetoNaRegua(obj);
              selo.style.visibility = 'visible';
              medidosObj.add(obj.id);

              const falaMedida = `${obj.nome} mede ${obj.cm} centímetros na régua!`;
              if (medidosObj.size === objetos.length) {
                bloqueado = true;
                Jogo.falar(falaMedida, () => {
                  bloqueado = false;
                  fasePerguntasObj = true;
                  idxPerguntaObj = 0;
                  prepararPerguntaObj();
                });
              } else {
                Jogo.falar(falaMedida);
              }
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

        objetos.forEach(o => {
          document.getElementById(`obj-${o.id}`).classList.add('modo-pergunta');
        });
      }
    }

    mostrarExplicacao();
  }
};