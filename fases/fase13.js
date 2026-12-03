// =========================================================================
// FASE 13 (1º ANO): RELÓGIO DE PONTEIROS E RELÓGIO DIGITAL (HORAS EXATAS)
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[13] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

    function atualizarInstrucaoGlobal(texto) {
      if (typeof Jogo !== 'undefined') {
        Jogo.instrucaoAtual = texto;
      } else if (window.Jogo) {
        window.Jogo.instrucaoAtual = texto;
      }
    }

    function falar(texto, aoTerminar = null) {
      atualizarInstrucaoGlobal(texto);

      if (!('speechSynthesis' in window)) {
        if (typeof aoTerminar === 'function') setTimeout(aoTerminar, 1200);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();

        const fala = new SpeechSynthesisUtterance(texto);
        fala.lang = 'pt-BR';
        fala.rate = 0.95;
        fala.pitch = 1.15;

        const mascoteFase = document.getElementById('mascote-fase');
        let concluido = false;

        const finalizar = () => {
          if (concluido) return;
          concluido = true;
          clearTimeout(timerFallback);
          if (mascoteFase) mascoteFase.classList.remove('falando');
          if (typeof aoTerminar === 'function') aoTerminar();
        };

        const timerFallback = setTimeout(finalizar, Math.max(950, texto.length * 95 + 650));

        fala.onstart = () => {
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase13 = fala;
        window.speechSynthesis.speak(fala);
      } catch (e) {
        if (typeof aoTerminar === 'function') setTimeout(aoTerminar, 1200);
      }
    }

    function tocarSom(tipo) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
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

    function formatarHoraDigital(h) {
      return `${String(h).padStart(2, '0')}:00`;
    }

    function textoHoraPorExtenso(h) {
      if (h === 1) return '1 hora';
      if (h === 12) return '12 horas, ou meio-dia';
      return `${h} horas`;
    }

    function montarSvgRelogio(horaAtual, opcoes = {}) {
      const { clicavel = false } = opcoes;
      const anguloHora = (horaAtual % 12) * 30;
      const anguloMinuto = 0;

      let numerosHtml = '';
      for (let n = 1; n <= 12; n++) {
        const ang = (n * 30 - 90) * (Math.PI / 180);
        const x = 150 + 104 * Math.cos(ang);
        const y = 150 + 104 * Math.sin(ang);
        const destaque = n === horaAtual;

        numerosHtml += `
          <g class="${clicavel ? 'num-clicavel-relogio' : ''}" data-num="${n}">
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18"
                    fill="${destaque ? '#FFE082' : 'transparent'}"
                    stroke="${destaque ? '#FF8F00' : 'none'}" stroke-width="2.5" />
            <text x="${x.toFixed(1)}" y="${(y + 6.5).toFixed(1)}" text-anchor="middle"
                  fill="${destaque ? '#BF360C' : '#263238'}"
                  font-size="20" font-weight="900" font-family="inherit">${n}</text>
          </g>
        `;
      }

      let tracinhosHtml = '';
      for (let i = 0; i < 60; i++) {
        const ang = (i * 6 - 90) * (Math.PI / 180);
        const ehHora = i % 5 === 0;
        const r1 = ehHora ? 127 : 131;
        const r2 = 136;
        const x1 = 150 + r1 * Math.cos(ang);
        const y1 = 150 + r1 * Math.sin(ang);
        const x2 = 150 + r2 * Math.cos(ang);
        const y2 = 150 + r2 * Math.sin(ang);

        tracinhosHtml += `
          <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
                stroke="${ehHora ? '#37474F' : '#B0BEC5'}" stroke-width="${ehHora ? 3 : 1.5}" stroke-linecap="round" />
        `;
      }

      return `
        <svg class="svg-relogio-f13" viewBox="0 0 300 300" aria-label="Relógio marcando ${horaAtual} horas">
          <circle cx="150" cy="150" r="144" fill="#FFCA28" stroke="#E65100" stroke-width="5" />
          <circle cx="150" cy="150" r="137" fill="#FFFDF7" stroke="#FFE082" stroke-width="2" />
          ${tracinhosHtml}
          ${numerosHtml}

          <!-- Ponteiro GRANDE dos minutos (Azul - apontando para o 12) -->
          <g transform="rotate(${anguloMinuto} 150 150)">
            <line x1="150" y1="155" x2="150" y2="54" stroke="#1E88E5" stroke-width="7" stroke-linecap="round" />
            <polygon points="150,42 143,58 157,58" fill="#1E88E5" />
          </g>

          <!-- Ponteiro PEQUENO das horas (Vermelho) -->
          <g transform="rotate(${anguloHora} 150 150)">
            <line x1="150" y1="155" x2="150" y2="86" stroke="#E53935" stroke-width="10" stroke-linecap="round" />
            <polygon points="150,73 141,91 159,91" fill="#E53935" />
          </g>

          <circle cx="150" cy="150" r="11" fill="#37474F" stroke="#FFFFFF" stroke-width="3" />
        </svg>
      `;
    }

    // ETAPA 1: CONHECENDO O RELÓGIO DE PONTEIROS
    function renderizarEtapa1() {
      let seqId = 0;

      area.innerHTML = `
        <div class="palco-relogio-f13">
          <div class="cartao-f13">
            <h2 class="titulo-f13">🕒 Conhecendo o Relógio de Ponteiros</h2>
            <p class="subtitulo-f13">
              O relógio tem os números de <strong>1 a 12</strong> e <strong>dois ponteiros</strong> diferentes:
            </p>

            <div class="grade-explicacao-relogio">
              <div>${montarSvgRelogio(3)}</div>
              <div class="lista-ponteiros-f13">
                <div class="card-ponteiro-info" id="card-info-hora">
                  🔴 <strong>Ponteiro PEQUENO (vermelho):</strong> marca as <strong>HORAS</strong>.
                </div>
                <div class="card-ponteiro-info" id="card-info-minuto">
                  🔵 <strong>Ponteiro GRANDE (azul):</strong> marca os <strong>MINUTOS</strong>. Quando está no <strong>12</strong>, é hora exata!
                </div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f13-ouvir1" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f13-avancar1" aria-label="Continuar">👍</button>
            </div>
          </div>
        </div>
      `;

      const cardHora = document.getElementById('card-info-hora');
      const cardMin = document.getElementById('card-info-minuto');

      function limparDestaques() {
        if (cardHora) cardHora.classList.remove('destaque-hora');
        if (cardMin) cardMin.classList.remove('destaque-minuto');
      }

      function narrarEtapa1() {
        seqId++;
        const atual = seqId;
        limparDestaques();

        falar('Este é o relógio de ponteiros! Ele tem números de 1 até 12.', () => {
          if (atual !== seqId) return;
          if (cardHora) cardHora.classList.add('destaque-hora');

          falar('O ponteiro pequeno e vermelho mostra as horas. Aqui ele aponta para o 3!', () => {
            if (atual !== seqId) return;
            limparDestaques();
            if (cardMin) cardMin.classList.add('destaque-minuto');

            falar('O ponteiro grande e azul mostra os minutos. Quando o ponteiro grande está no 12, temos uma hora exata: 3 horas! Aperte o joinha para continuar!', () => {
              if (atual === seqId) limparDestaques();
            });
          });
        });
      }

      document.getElementById('btn-f13-ouvir1').onclick = narrarEtapa1;
      document.getElementById('btn-f13-avancar1').onclick = () => {
        seqId++;
        tocarSom('acerto');
        renderizarEtapa2();
      };

      narrarEtapa1();
    }

    // ETAPA 2: RELÓGIO DE PONTEIROS x RELÓGIO DIGITAL
    function renderizarEtapa2() {
      const textoFala =
        'No relógio digital, as horas aparecem antes dos dois pontos, e os minutos depois. Quando mostra zero zero, é hora exata! Aqui os dois relógios marcam 3 horas. Aperte o joinha para jogar!';

      area.innerHTML = `
        <div class="palco-relogio-f13">
          <div class="cartao-f13">
            <h2 class="titulo-f13">⌚ Relógio de Ponteiros e Relógio Digital</h2>
            <p class="subtitulo-f13">
              Os dois relógios abaixo mostram exatamente a mesma hora: <strong>3 horas</strong>!
            </p>

            <div class="grade-explicacao-relogio" style="justify-items: center;">
              ${montarSvgRelogio(3)}

              <div class="visor-digital-box">
                <div class="visor-digital-numeros">
                  <span class="dig-hora">03</span>
                  <span class="dig-sep">:</span>
                  <span class="dig-min">00</span>
                </div>
                <div class="visor-digital-legenda">
                  <span style="color: #FF8A80;">⬅️ HORAS</span>
                  <span style="color: #80D8FF;">MINUTOS ➡️</span>
                </div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f13-ouvir2" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f13-avancar2" aria-label="Jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('btn-f13-ouvir2').onclick = () => falar(textoFala);
      document.getElementById('btn-f13-avancar2').onclick = () => {
        tocarSom('acerto');
        renderizarEtapa3();
      };

      falar(textoFala);
    }

    // ETAPA 3: JOGO 1 — QUE HORAS SÃO NO RELÓGIO?
    function renderizarEtapa3() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      const desafios = [
        { alvo: 4,  opcoes: [2, 4, 12] },
        { alvo: 7,  opcoes: [7, 1, 9] },
        { alvo: 10, opcoes: [5, 12, 10] }
      ];
      let indice = 0;

      function mostrarQuestao() {
        const atual = desafios[indice];
        let bloqueado = false;

        area.innerHTML = `
          <div class="palco-relogio-f13">
            <div class="cartao-f13">
              <div class="barra-pergunta-f13">
                🕒 Desafio ${indice + 1} de ${desafios.length}: Olhe para o ponteiro pequeno e toque na hora certa!
              </div>

              ${montarSvgRelogio(atual.alvo)}

              <div class="opcoes-digitais-grid">
                ${atual.opcoes.map(op => `
                  <button type="button" class="btn-opcao-digital" data-hora="${op}">
                    ${formatarHoraDigital(op)}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        falar(`Que horas o relógio está marcando? Olhe onde o ponteiro pequeno está apontando!`);

        area.querySelectorAll('.btn-opcao-digital').forEach(btn => {
          btn.addEventListener('click', () => {
            if (bloqueado) return;
            const escolhida = Number(btn.dataset.hora);

            if (escolhida === atual.alvo) {
              bloqueado = true;
              tocarSom('acerto');
              btn.classList.add('correto');

              falar(`Muito bem! São ${textoHoraPorExtenso(atual.alvo)}!`, () => {
                indice++;
                if (indice < desafios.length) {
                  mostrarQuestao();
                } else {
                  renderizarEtapa4();
                }
              });
            } else {
              tocarSom('erro');
              btn.classList.add('errado');
              setTimeout(() => btn.classList.remove('errado'), 400);
              falar(`Ops! Você escolheu ${textoHoraPorExtenso(escolhida)}. Olhe com atenção para o número onde o ponteiro vermelho está apontando!`);
            }
          });
        });
      }

      mostrarQuestao();
    }

    // ETAPA 4: JOGO 2 — ACERTE OS PONTEIROS DO RELÓGIO
    function renderizarEtapa4() {
      const metas = [2, 6, 9];
      let indice = 0;
      let horaSelecionada = 12;

      function atualizarTelaAjuste(falarPergunta = true) {
        const horaAlvo = metas[indice];
        let bloqueado = false;

        area.innerHTML = `
          <div class="palco-relogio-f13">
            <div class="cartao-f13">
              <div class="barra-pergunta-f13">
                ⏰ Acerte o relógio (${indice + 1}/${metas.length}): Coloque em <strong>${formatarHoraDigital(horaAlvo)}</strong> (${textoHoraPorExtenso(horaAlvo)})!
              </div>

              ${montarSvgRelogio(horaSelecionada, { clicavel: true })}

              <div class="controles-ajuste-hora">
                <button type="button" class="btn-girar-ponteiro" id="btn-hora-menos">⬅️ Voltar 1h</button>
                <button type="button" class="btn-girar-ponteiro" id="btn-hora-mais">Avançar 1h ➡️</button>
                <button type="button" class="btn-confirmar-hora" id="btn-confirmar-f13">✅ Confirmar Hora</button>
              </div>
            </div>
          </div>
        `;

        if (falarPergunta) {
          falar(`Agora é a sua vez! Toque no número ${horaAlvo} ou use os botões para colocar o relógio em ${textoHoraPorExtenso(horaAlvo)}!`);
        }

        area.querySelectorAll('.num-clicavel-relogio').forEach(grupo => {
          grupo.addEventListener('click', () => {
            if (bloqueado) return;
            horaSelecionada = Number(grupo.dataset.num);
            atualizarTelaAjuste(false);
          });
        });

        document.getElementById('btn-hora-menos').onclick = () => {
          if (bloqueado) return;
          horaSelecionada = horaSelecionada === 1 ? 12 : horaSelecionada - 1;
          atualizarTelaAjuste(false);
        };

        document.getElementById('btn-hora-mais').onclick = () => {
          if (bloqueado) return;
          horaSelecionada = horaSelecionada === 12 ? 1 : horaSelecionada + 1;
          atualizarTelaAjuste(false);
        };

        document.getElementById('btn-confirmar-f13').onclick = () => {
          if (bloqueado) return;

          if (horaSelecionada === horaAlvo) {
            bloqueado = true;
            tocarSom('acerto');

            falar(`Perfeito! Você acertou o relógio para ${textoHoraPorExtenso(horaAlvo)}!`, () => {
              indice++;
              if (indice < metas.length) {
                horaSelecionada = 12;
                atualizarTelaAjuste(true);
              } else {
                falar('Parabéns! Você aprendeu a ler as horas no relógio de ponteiros e no relógio digital!', () => {
                  if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
                    Jogo.concluirFase();
                  } else if (window.Jogo && typeof window.Jogo.concluirFase === 'function') {
                    window.Jogo.concluirFase();
                  }
                });
              }
            });
          } else {
            tocarSom('erro');
            falar(`O relógio agora está marcando ${textoHoraPorExtenso(horaSelecionada)}. Leve o ponteiro vermelho até o número ${horaAlvo}!`);
          }
        };
      }

      atualizarTelaAjuste(true);
    }

    renderizarEtapa1();
  }
};