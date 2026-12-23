// =========================================================================
// FASE 13 (1º ANO): RELÓGIO DE PONTEIROS, DIGITAL, 24 HORAS, MINUTOS E SEGUNDOS
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[13] = {
  ultimaFala: '',

  renderCard(conteudoHTML) {
    return `
      <div class="card-fase-padrao f13-card">
        <div class="card-fase-header">
          <span class="card-fase-titulo">Noção de tempo utilizando o Relógio</span>
          <button
            type="button"
            class="btn-ouvir-novamente"
            onclick="if (window.Fases[13] && window.Fases[13].reouvir) window.Fases[13].reouvir();"
            aria-label="Ouvir de novo"
          >
            🔊 Ouvir de novo
          </button>
        </div>
        <div class="card-fase-conteudo f13-conteudo">
          ${conteudoHTML}
        </div>
      </div>
    `;
  },

  iniciar(areaJogo) {
    const self = this;
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

    let tokenSessao = Date.now();
    self.ultimaFala = '';
    self.reouvir = () => {
      if (self.ultimaFala) falar(self.ultimaFala);
    };

    function faseEstaAtiva() {
      const telaFase = document.getElementById('tela-fase');
      const estaNoMapa = telaFase && telaFase.classList.contains('oculto');
      const mudouDeFase = typeof Jogo !== 'undefined' && Jogo.faseAtual !== 13;
      return !estaNoMapa && !mudouDeFase;
    }

    function cancelarFala() {
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
      }
    }

    function irParaEtapa(funcaoEtapa) {
      tokenSessao++;
      const sessaoDestino = tokenSessao;
      cancelarFala();
      setTimeout(() => {
        if (sessaoDestino === tokenSessao && faseEstaAtiva()) {
          funcaoEtapa();
        }
      }, 120);
    }

    function falar(texto, aoTerminar = null) {
      if (!faseEstaAtiva()) {
        cancelarFala();
        return;
      }

      const sessaoAtual = tokenSessao;

      if (typeof Jogo !== 'undefined' && typeof Jogo.definirInstrucao === 'function') {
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
        fala.rate = 0.96;
        fala.pitch = 1.12;

        const mascoteFase = document.getElementById('mascote-fase');
        let concluido = false;

        const finalizar = () => {
          if (concluido) return;
          concluido = true;
          clearTimeout(timerFallback);
          if (mascoteFase) mascoteFase.classList.remove('falando');
          if (sessaoAtual === tokenSessao && faseEstaAtiva() && typeof aoTerminar === 'function') {
            setTimeout(() => {
              if (sessaoAtual === tokenSessao && faseEstaAtiva()) aoTerminar();
            }, 100);
          }
        };

        let timerFallback = setTimeout(finalizar, Math.max(2500, texto.length * 130 + 2200));

        fala.onstart = () => {
          if (!faseEstaAtiva() || sessaoAtual !== tokenSessao) {
            cancelarFala();
            return;
          }
          clearTimeout(timerFallback);
          timerFallback = setTimeout(finalizar, Math.max(2500, texto.length * 130 + 2000));
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase13 = fala;
        setTimeout(() => {
          if (sessaoAtual === tokenSessao && faseEstaAtiva()) {
            window.speechSynthesis.speak(fala);
          }
        }, 80);
      } catch (e) {
        if (typeof aoTerminar === 'function') {
          setTimeout(() => {
            if (sessaoAtual === tokenSessao && faseEstaAtiva()) aoTerminar();
          }, 900);
        }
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

    function formatarHoraDigital(h, m = 0, s = null) {
      const base = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      return s !== null ? `${base}:${String(s).padStart(2, '0')}` : base;
    }

    function textoHoraPorExtenso(h, m = 0, s = null) {
      const h12 = h === 0 ? 12 : (h > 12 ? h - 12 : h);
      let parteHora = `${h12} horas`;
      if (h12 === 1) parteHora = 'uma hora';
      if (h12 === 2) parteHora = 'duas horas';
      if (h === 12) parteHora = '12 horas';
      if (h === 0) parteHora = 'meia-noite';

      let texto = parteHora;
      if (m > 0) texto += ` e ${m} minutos`;
      if (s !== null && s > 0) texto += ` e ${s} segundos`;
      return texto;
    }

    function montarSvgRelogio(horaAtual, minutoAtual = 0, segundoAtual = 0, opcoes = {}) {
      const { clicavel = false } = opcoes;
      const hora12 = horaAtual % 12 || 12;
      const anguloHora = ((horaAtual % 12) + minutoAtual / 60) * 30;
      const anguloMinuto = minutoAtual * 6;
      const anguloSegundo = segundoAtual * 6;

      let numerosHtml = '';
      for (let n = 1; n <= 12; n++) {
        const ang = (n * 30 - 90) * (Math.PI / 180);
        const x = 150 + 104 * Math.cos(ang);
        const y = 150 + 104 * Math.sin(ang);
        const destaque = n === hora12;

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
        <svg class="svg-relogio-f13" viewBox="0 0 300 300" aria-label="Relógio marcando ${formatarHoraDigital(hora12, minutoAtual, segundoAtual)}">
          <circle cx="150" cy="150" r="144" fill="#FFCA28" stroke="#E65100" stroke-width="5" />
          <circle cx="150" cy="150" r="137" fill="#FFFDF7" stroke="#FFE082" stroke-width="2" />
          ${tracinhosHtml}
          ${numerosHtml}

          <!-- Ponteiro GRANDE dos minutos (Azul) -->
          <g transform="rotate(${anguloMinuto} 150 150)">
            <line x1="150" y1="155" x2="150" y2="54" stroke="#1E88E5" stroke-width="7" stroke-linecap="round" />
            <polygon points="150,42 143,58 157,58" fill="#1E88E5" />
          </g>

          <!-- Ponteiro PEQUENO das horas (Vermelho) -->
          <g transform="rotate(${anguloHora} 150 150)">
            <line x1="150" y1="155" x2="150" y2="86" stroke="#E53935" stroke-width="10" stroke-linecap="round" />
            <polygon points="150,73 141,91 159,91" fill="#E53935" />
          </g>

          <!-- Ponteiro FINO dos segundos (Verde) -->
          <g transform="rotate(${anguloSegundo} 150 150)">
            <line x1="150" y1="168" x2="150" y2="44" stroke="#2E7D32" stroke-width="3" stroke-linecap="round" />
            <circle cx="150" cy="44" r="4.5" fill="#2E7D32" />
          </g>

          <circle cx="150" cy="150" r="10" fill="#37474F" stroke="#FFFFFF" stroke-width="2.5" />
        </svg>
      `;
    }

    // ETAPA 1: CONHECENDO OS TRÊS PONTEIROS (HORAS, MINUTOS E SEGUNDOS)
    function renderizarEtapa1() {
      let seqId = 0;

      area.innerHTML = self.renderCard(`
        <div class="f13-wrap-etapa">
          <div class="f13-topo-etapa">
            <h2 class="titulo-f13 f13-subtitulo">🕒 Os Três Ponteiros do Relógio</h2>
            <p class="subtitulo-f13 f13-texto">
              O relógio tem números de <strong>1 a 12</strong> e <strong>três ponteiros</strong> diferentes:
            </p>
          </div>

          <div class="f13-grid-duas-colunas">
            <div class="f13-col-relogio">${montarSvgRelogio(3, 15, 30)}</div>
            <div class="f13-col-info">
              <div class="lista-ponteiros-f13 f13-lista-ponteiros">
                <div class="card-ponteiro-info" id="card-info-hora">
                  🔴 <strong>Ponteiro PEQUENO (vermelho):</strong> marca as <strong>HORAS</strong>.
                </div>
                <div class="card-ponteiro-info" id="card-info-minuto">
                  🔵 <strong>Ponteiro GRANDE (azul):</strong> marca os <strong>MINUTOS</strong> (cada número vale 5 minutos!).
                </div>
                <div class="card-ponteiro-info" id="card-info-segundo">
                  🟢 <strong>Ponteiro FINO (verde):</strong> marca os <strong>SEGUNDOS</strong> e anda bem rapidinho!
                </div>
              </div>
              <div class="botoes-explicacao-ordem f13-botoes-acao">
                <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f13-ouvir1" aria-label="Ouvir novamente">❓</button>
                <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f13-avancar1" aria-label="Continuar">👍</button>
              </div>
            </div>
          </div>
        </div>
      `);

      const cardHora = document.getElementById('card-info-hora');
      const cardMin = document.getElementById('card-info-minuto');
      const cardSeg = document.getElementById('card-info-segundo');

      function limparDestaques() {
        if (cardHora) cardHora.classList.remove('destaque-hora');
        if (cardMin) cardMin.classList.remove('destaque-minuto');
        if (cardSeg) cardSeg.classList.remove('destaque-segundo');
      }

      function narrarEtapa1() {
        seqId++;
        const atual = seqId;
        limparDestaques();

        falar('O relógio de ponteiros tem números de 1 a 12 e três ponteiros.', () => {
          if (atual !== seqId) return;
          if (cardHora) cardHora.classList.add('destaque-hora');

          falar('O ponteiro pequeno e vermelho mostra as horas.', () => {
            if (atual !== seqId) return;
            limparDestaques();
            if (cardMin) cardMin.classList.add('destaque-minuto');

            falar('O ponteiro grande e azul mostra os minutos. Cada número vale 5 minutos!', () => {
              if (atual !== seqId) return;
              limparDestaques();
              if (cardSeg) cardSeg.classList.add('destaque-segundo');

              falar('E o ponteiro fino e verde mostra os segundos! Aperte o joinha para continuar!', () => {
                if (atual === seqId) limparDestaques();
              });
            });
          });
        });
      }

      self.ultimaFala = 'O relógio tem números de 1 a 12 e três ponteiros: o pequeno vermelho mostra as horas, o grande azul mostra os minutos e o fino verde mostra os segundos.';
      self.reouvir = narrarEtapa1;

      document.getElementById('btn-f13-ouvir1').onclick = narrarEtapa1;
      document.getElementById('btn-f13-avancar1').onclick = () => {
        seqId++;
        tocarSom('acerto');
        irParaEtapa(() => renderizarEtapa2());
      };

      narrarEtapa1();
    }

    // ETAPA 2: RELÓGIO DIGITAL COM E SEM SEGUNDOS
    function renderizarEtapa2() {
      const textoFala =
        'No relógio digital, podemos ver apenas horas e minutos, como 03:15, ou também com os segundos no final, como 03:15:30! Aperte o joinha para continuar!';

      self.ultimaFala = textoFala;
      self.reouvir = () => falar(textoFala);

      area.innerHTML = self.renderCard(`
        <div class="f13-wrap-etapa">
          <div class="f13-topo-etapa">
            <h2 class="titulo-f13 f13-subtitulo">⌚ Relógio Digital: Com e Sem Segundos</h2>
            <p class="subtitulo-f13 f13-texto">
              Veja as duas formas de mostrar <strong>3 horas, 15 minutos e 30 segundos</strong> no digital:
            </p>
          </div>

          <div class="f13-grid-duas-colunas">
            <div class="f13-col-relogio">${montarSvgRelogio(3, 15, 30)}</div>
            <div class="f13-col-info">
              <div class="duplo-digital-f13 f13-duplo-digital">
                <div class="visor-digital-box">
                  <div class="visor-digital-numeros">
                    <span class="dig-hora">03</span>
                    <span class="dig-sep">:</span>
                    <span class="dig-min">15</span>
                  </div>
                  <div class="visor-digital-legenda">
                    <span style="color: #FF8A80;">HORAS</span>
                    <span style="color: #80D8FF;">MINUTOS</span>
                  </div>
                </div>

                <div class="visor-digital-box">
                  <div class="visor-digital-numeros">
                    <span class="dig-hora">03</span>
                    <span class="dig-sep">:</span>
                    <span class="dig-min">15</span>
                    <span class="dig-sep">:</span>
                    <span class="dig-seg">30</span>
                  </div>
                  <div class="visor-digital-legenda">
                    <span style="color: #FF8A80;">HORAS</span>
                    <span style="color: #80D8FF;">MINUTOS</span>
                    <span style="color: #69F0AE;">SEGUNDOS</span>
                  </div>
                </div>
              </div>

              <div class="botoes-explicacao-ordem f13-botoes-acao">
                <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f13-ouvir2" aria-label="Ouvir novamente">❓</button>
                <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f13-avancar2" aria-label="Continuar">👍</button>
              </div>
            </div>
          </div>
        </div>
      `);

      document.getElementById('btn-f13-ouvir2').onclick = () => falar(textoFala);
      document.getElementById('btn-f13-avancar2').onclick = () => {
        tocarSom('acerto');
        irParaEtapa(() => renderizarEtapa24Horas());
      };

      falar(textoFala);
    }

    // ETAPA 2B: O DIA TEM 24 HORAS (100% SINCRONIZADO COM A FALA)
    function renderizarEtapa24Horas() {
      let animId = 0;

      area.innerHTML = self.renderCard(`
        <div class="f13-wrap-etapa">
          <div class="f13-topo-etapa">
            <h2 class="titulo-f13 f13-subtitulo">🌞🌛 O Dia Tem 24 Horas!</h2>
            <p class="subtitulo-f13 f13-texto">
              O ponteiro pequeno dá <strong>2 voltas de 12 horas</strong> enquanto o digital conta de <strong>00:00 até 23:59</strong>:
            </p>
          </div>

          <div class="f13-grid-duas-colunas">
            <div class="f13-col-relogio" id="box-relogio-24h">${montarSvgRelogio(0, 0, 0)}</div>
            <div class="f13-col-info">
              <div class="duplo-digital-f13 f13-duplo-digital">
                <div class="badge-turno-24h" id="badge-turno-24h">☀️ 1ª Volta: Manhã (00:00 às 12:00)</div>
                <div class="visor-digital-box">
                  <div class="visor-digital-numeros">
                    <span class="dig-hora" id="dig-hora-24h">00</span>
                    <span class="dig-sep">:</span>
                    <span class="dig-min" id="dig-min-24h">00</span>
                  </div>
                  <div class="visor-digital-legenda">
                    <span style="color: #FF8A80;">HORAS (24H)</span>
                    <span style="color: #80D8FF;">MINUTOS</span>
                  </div>
                </div>
                <div class="tabela-horas-24h f13-tabela-24h">
                  <span class="chip-24h">1h tarde = 13:00</span>
                  <span class="chip-24h">3h tarde = 15:00</span>
                  <span class="chip-24h">11h59 noite = 23:59</span>
                </div>
              </div>

              <div class="botoes-explicacao-ordem f13-botoes-acao">
                <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f13-ouvir24" aria-label="Ouvir novamente">❓</button>
                <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f13-avancar24" aria-label="Jogar">👍</button>
              </div>
            </div>
          </div>
        </div>
      `);

      function atualizarVisor24h(h, m, textoBadge) {
        const boxRel = document.getElementById('box-relogio-24h');
        const digHora = document.getElementById('dig-hora-24h');
        const digMin = document.getElementById('dig-min-24h');
        const badgeTurno = document.getElementById('badge-turno-24h');
        if (!boxRel || !digHora || !digMin || !badgeTurno) return;

        boxRel.innerHTML = montarSvgRelogio(h, m, 0);
        digHora.textContent = String(h).padStart(2, '0');
        digMin.textContent = String(m).padStart(2, '0');
        badgeTurno.textContent = textoBadge;
      }

      function animarAteHora(hInicio, hFim, passoMs, atualAnim, aoConcluir) {
        let h = hInicio;
        const iv = setInterval(() => {
          if (atualAnim !== animId || !faseEstaAtiva()) {
            clearInterval(iv);
            return;
          }
          h++;
          const turno = h < 12
            ? `☀️ 1ª Volta (Manhã): ${String(h).padStart(2, '0')}:00`
            : (h === 12
              ? '🌞 Meio-dia (12:00) — Começa a 2ª Volta!'
              : `🌙 2ª Volta (Tarde/Noite): ${h - 12}h = ${h}:00`);
          atualizarVisor24h(h, 0, turno);

          if (h >= hFim) {
            clearInterval(iv);
            if (typeof aoConcluir === 'function') aoConcluir();
          }
        }, passoMs);
      }

      function iniciarDemonstracao24h() {
        animId++;
        const atualAnim = animId;

        atualizarVisor24h(0, 0, '🌑 Meia-noite (00:00) — Começa o dia!');

        falar('Um dia inteiro tem 24 horas! Na primeira volta, o ponteiro vai da meia-noite até o meio-dia.', () => {
          if (atualAnim !== animId) return;
          animarAteHora(0, 12, 180, atualAnim, () => {
            if (atualAnim !== animId) return;

            atualizarVisor24h(13, 0, '🌤️ 2ª Volta (Tarde): 1h da tarde = 13:00');
            falar('Na segunda volta, à tarde, o digital continua contando: 13 horas, que é uma da tarde.', () => {
              if (atualAnim !== animId) return;

              atualizarVisor24h(14, 0, '🌤️ 2ª Volta (Tarde): 2h da tarde = 14:00');
              falar('14 horas, que são duas da tarde.', () => {
                if (atualAnim !== animId) return;

                atualizarVisor24h(15, 0, '🌤️ 2ª Volta (Tarde): 3h da tarde = 15:00');
                falar('15 horas, que são 3 da tarde.', () => {
                  if (atualAnim !== animId) return;

                  animarAteHora(15, 23, 160, atualAnim, () => {
                    if (atualAnim !== animId) return;
                    atualizarVisor24h(23, 59, '✅ Parou em 23:59 (fim das 24 horas do dia)!');
                    falar('E segue até 23 horas e 59 minutos, completando as 24 horas do dia! Aperte o joinha para jogar!');
                  });
                });
              });
            });
          });
        });
      }

      self.ultimaFala = 'Um dia inteiro tem 24 horas! Da meia-noite até 23 horas e 59 minutos.';
      self.reouvir = iniciarDemonstracao24h;

      document.getElementById('btn-f13-ouvir24').onclick = iniciarDemonstracao24h;
      document.getElementById('btn-f13-avancar24').onclick = () => {
        animId++;
        tocarSom('acerto');
        irParaEtapa(() => renderizarEtapa3());
      };

      iniciarDemonstracao24h();
    }

    // ETAPA 3: JOGO 1 — COMO FICA NO RELÓGIO DIGITAL?
    function renderizarEtapa3() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      const desafios = [
        {
          h: 4, m: 30, s: 0,
          comSegundos: false,
          pergunta: 'O ponteiro pequeno está no 4 e o grande no 6 (meia hora). Como fica no relógio digital?',
          opcoes: [
            { h: 4, m: 0,  s: null },
            { h: 4, m: 30, s: null },
            { h: 6, m: 20, s: null }
          ]
        },
        {
          h: 7, m: 15, s: 45,
          comSegundos: true,
          pergunta: 'Olhe os 3 ponteiros: hora no 7, minuto no 3 (15 min) e segundo no 9 (45 seg). Como fica no relógio digital?',
          opcoes: [
            { h: 7, m: 15, s: 45 },
            { h: 7, m: 3,  s: 9 },
            { h: 3, m: 35, s: 45 }
          ]
        },
        {
          h: 15, m: 0, s: 0,
          comSegundos: false,
          pergunta: 'São 3 horas da tarde! Como fica no relógio digital de 24 horas?',
          opcoes: [
            { h: 13, m: 0, s: null },
            { h: 15, m: 0, s: null },
            { h: 23, m: 0, s: null }
          ]
        }
      ];
      let indice = 0;

      function mostrarQuestao() {
        const atual = desafios[indice];
        let bloqueado = false;

        self.ultimaFala = atual.pergunta;
        self.reouvir = () => falar(atual.pergunta);

        area.innerHTML = self.renderCard(`
          <div class="f13-wrap-etapa">
            <div class="barra-pergunta-f13 f13-pergunta">
              🕒 Desafio ${indice + 1}/${desafios.length}: ${atual.pergunta}
            </div>

            <div class="f13-grid-duas-colunas">
              <div class="f13-col-relogio">${montarSvgRelogio(atual.h, atual.m, atual.s)}</div>
              <div class="f13-col-info">
                <div class="opcoes-digitais-grid f13-opcoes-grid">
                  ${atual.opcoes.map((op, i) => `
                    <button type="button" class="btn-opcao-digital" data-idx="${i}">
                      ${formatarHoraDigital(op.h, op.m, op.s)}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        `);

        falar(atual.pergunta);

        area.querySelectorAll('.btn-opcao-digital').forEach(btn => {
          btn.addEventListener('click', () => {
            if (bloqueado) return;
            const escolhida = atual.opcoes[Number(btn.dataset.idx)];
            const acertou =
              escolhida.h === atual.h &&
              escolhida.m === atual.m &&
              (atual.comSegundos ? escolhida.s === atual.s : true);

            if (acertou) {
              bloqueado = true;
              tocarSom('acerto');
              btn.classList.add('correto');

              falar(`Muito bem! São ${textoHoraPorExtenso(atual.h, atual.m, atual.comSegundos ? atual.s : null)}!`, () => {
                indice++;
                if (indice < desafios.length) {
                  mostrarQuestao();
                } else {
                  irParaEtapa(() => renderizarEtapa4());
                }
              });
            } else {
              tocarSom('erro');
              btn.classList.add('errado');
              setTimeout(() => btn.classList.remove('errado'), 400);
              falar('Ainda não! Lembre-se que cada número vale 5 minutos e depois do meio-dia somamos 12 horas!');
            }
          });
        });
      }

      mostrarQuestao();
    }

    // ETAPA 4: JOGO 2 — ACERTE OS PONTEIROS CONFORME O RELÓGIO DIGITAL
    function renderizarEtapa4() {
      const metas = [
        {
          hAlvo: 2,
          mAlvo: 30,
          sAlvo: 0,
          ajustarSegundos: false,
          textoDigital: '02:30',
          enunciado: 'Acerte o relógio conforme o horário mostrado no relógio digital:',
          fala: 'Acerte o relógio conforme o horário mostrado no relógio digital: duas horas e trinta minutos!'
        },
        {
          hAlvo: 6,
          mAlvo: 15,
          sAlvo: 30,
          ajustarSegundos: true,
          textoDigital: '06:15:30',
          enunciado: 'Acerte os 3 ponteiros (horas, minutos e segundos) conforme o relógio digital:',
          fala: 'Agora acerte os três ponteiros conforme o relógio digital: seis horas, quinze minutos e trinta segundos!'
        },
        {
          hAlvo: 9,
          mAlvo: 45,
          sAlvo: 0,
          ajustarSegundos: false,
          textoDigital: '21:45',
          enunciado: '21:45 são 9 horas e 45 minutos da noite! Acerte o relógio conforme o relógio digital:',
          fala: 'O relógio digital mostra 21 horas e 45 minutos, que são 9 horas e 45 minutos da noite! Acerte os ponteiros do relógio!'
        }
      ];
      let indice = 0;
      let horaSel = 12;
      let minSel = 0;
      let segSel = 0;

      function atualizarTelaAjuste(falarPergunta = true) {
        const alvo = metas[indice];
        let bloqueado = false;

        self.ultimaFala = alvo.fala;
        self.reouvir = () => falar(alvo.fala);

        area.innerHTML = self.renderCard(`
          <div class="f13-wrap-etapa">
            <div class="barra-pergunta-f13 f13-pergunta">
              ⏰ Acerte o relógio (${indice + 1}/${metas.length}): ${alvo.enunciado}
            </div>

            <div class="f13-grid-duas-colunas f13-grid-ajuste">
              <div class="f13-col-relogio">
                ${montarSvgRelogio(horaSel, minSel, segSel, { clicavel: true })}
              </div>
              <div class="f13-col-info">
                <div class="visor-alvo-ajuste f13-visor-alvo">${alvo.textoDigital}</div>
                <div class="controles-ajuste-hora f13-controles-ajuste">
                  <button type="button" class="btn-acao-explicacao btn-duvida-ordem btn-duvida-ajuste-f13" id="btn-f13-ouvir-ajuste" aria-label="Ouvir novamente">❓</button>
                  <button type="button" class="btn-girar-ponteiro" id="btn-hora-mais">🔴 Hora (+1h)</button>
                  <button type="button" class="btn-girar-ponteiro" id="btn-min-mais">🔵 Minutos (+15m)</button>
                  ${alvo.ajustarSegundos ? `<button type="button" class="btn-girar-ponteiro" id="btn-seg-mais" style="background:#2E7D32; border-bottom-color:#1B5E20;">🟢 Segundos (+15s)</button>` : ''}
                  <button type="button" class="btn-confirmar-hora" id="btn-confirmar-f13">✅ Confirmar</button>
                </div>
              </div>
            </div>
          </div>
        `);

        if (falarPergunta) {
          falar(alvo.fala);
        }

        document.getElementById('btn-f13-ouvir-ajuste').onclick = () => {
          falar(alvo.fala);
        };

        area.querySelectorAll('.num-clicavel-relogio').forEach(grupo => {
          grupo.addEventListener('click', () => {
            if (bloqueado) return;
            horaSel = Number(grupo.dataset.num);
            atualizarTelaAjuste(false);
          });
        });

        document.getElementById('btn-hora-mais').onclick = () => {
          if (bloqueado) return;
          horaSel = horaSel === 12 ? 1 : horaSel + 1;
          atualizarTelaAjuste(false);
        };

        document.getElementById('btn-min-mais').onclick = () => {
          if (bloqueado) return;
          minSel = (minSel + 15) % 60;
          atualizarTelaAjuste(false);
        };

        const btnSeg = document.getElementById('btn-seg-mais');
        if (btnSeg) {
          btnSeg.onclick = () => {
            if (bloqueado) return;
            segSel = (segSel + 15) % 60;
            atualizarTelaAjuste(false);
          };
        }

        document.getElementById('btn-confirmar-f13').onclick = () => {
          if (bloqueado) return;

          const segundosOk = alvo.ajustarSegundos ? segSel === alvo.sAlvo : true;

          if (horaSel === alvo.hAlvo && minSel === alvo.mAlvo && segundosOk) {
            bloqueado = true;
            tocarSom('acerto');

            falar(`Perfeito! Você acertou o relógio para ${textoHoraPorExtenso(alvo.hAlvo, alvo.mAlvo, alvo.ajustarSegundos ? alvo.sAlvo : null)}!`, () => {
              indice++;
              if (indice < metas.length) {
                horaSel = 12;
                minSel = 0;
                segSel = 0;
                atualizarTelaAjuste(true);
              } else {
                falar('Parabéns! Você dominou as horas, minutos, segundos e o dia de 24 horas!', () => {
                  tokenSessao++;
                  cancelarFala();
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
            falar(`Agora está marcando ${textoHoraPorExtenso(horaSel, minSel, alvo.ajustarSegundos ? segSel : null)}. Ajuste conforme o relógio digital!`);
          }
        };
      }

      atualizarTelaAjuste(true);
    }

    renderizarEtapa1();
  }
};