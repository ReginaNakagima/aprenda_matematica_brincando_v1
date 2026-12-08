window.Fases = window.Fases || {};

window.Fases[19] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase19Token = sessaoToken;

    const CHAVE_CHECKPOINT = 'progresso_fase_19';
    const TOTAL_ETAPAS = 12;

    let etapaAtual = carregarCheckpoint();
    let bloqueado = false;
    let idFalaAtual = 0;
    let ultimaFala = '';
    let timersAtivos = [];
    let audioCtx = null;
    let limpezaEtapaAtual = null;

    const faseEstaAtiva = () => area && area.dataset.fase19Token === sessaoToken;

    function aplicarFundoFase19() {
      document.body.classList.add('fundo-2ano', 'f19-fundo-2ano');
    }

    function removerFundoFase19() {
      document.body.classList.remove('f19-fundo-2ano');
    }

    aplicarFundoFase19();

    /* ========================================================================
       HELPERS DE CHECKPOINT E CICLO DE VIDA
       ======================================================================== */
    function carregarCheckpoint() {
      try {
        const salvo = parseInt(localStorage.getItem(CHAVE_CHECKPOINT), 10);
        if (!isNaN(salvo) && salvo >= 6 && salvo < TOTAL_ETAPAS) {
          return salvo;
        }
      } catch (_) {}
      return 0;
    }

    function salvarCheckpoint(etapa) {
      try {
        localStorage.setItem(CHAVE_CHECKPOINT, String(etapa));
      } catch (_) {}
    }

    function limparCheckpoint() {
      try {
        localStorage.removeItem(CHAVE_CHECKPOINT);
      } catch (_) {}
    }

    function limparTimers() {
      while (timersAtivos.length > 0) {
        clearTimeout(timersAtivos.pop());
      }
    }

    function agendarTimer(fn, ms) {
      const id = setTimeout(() => {
        if (faseEstaAtiva()) fn();
      }, ms);
      timersAtivos.push(id);
      return id;
    }

    function bloquearInteracao() {
      bloqueado = true;
    }

    function desbloquearInteracao() {
      bloqueado = false;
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

    function prepararNovaEtapa() {
      limparTimers();
      pararFala();
      desbloquearInteracao();
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
    }

    function encerrarTudoAoSair() {
      if (area) delete area.dataset.fase19Token;
      limparTimers();
      pararFala();
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
      removerFundoFase19();
      document.removeEventListener('click', aoClicarSairMapa, true);
      document.removeEventListener('visibilitychange', aoOcultarPagina);
    }

    function aoClicarSairMapa(e) {
      const alvo = e.target && e.target.closest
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

    /* ========================================================================
       EFEITOS SONOROS SINTÉTICOS
       ======================================================================== */
    function tocarSom(tipo) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const agora = audioCtx.currentTime;
        if (tipo === 'acerto') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, agora);
          osc.frequency.setValueAtTime(659.25, agora + 0.09);
          osc.frequency.setValueAtTime(783.99, agora + 0.18);
          gain.gain.setValueAtTime(0.14, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.35);
          osc.start(agora);
          osc.stop(agora + 0.36);
        } else if (tipo === 'erro') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, agora);
          osc.frequency.linearRampToValueAtTime(165, agora + 0.22);
          gain.gain.setValueAtTime(0.11, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.25);
          osc.start(agora);
          osc.stop(agora + 0.26);
        } else if (tipo === 'clique') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, agora);
          gain.gain.setValueAtTime(0.08, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.09);
          osc.start(agora);
          osc.stop(agora + 0.1);
        } else if (tipo === 'checkpoint') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(440, agora);
          osc.frequency.setValueAtTime(554.37, agora + 0.1);
          osc.frequency.setValueAtTime(659.25, agora + 0.2);
          osc.frequency.setValueAtTime(880, agora + 0.3);
          gain.gain.setValueAtTime(0.16, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.55);
          osc.start(agora);
          osc.stop(agora + 0.56);
        }
      } catch (_) {}
    }

    /* ========================================================================
       NARRAÇÃO SINCRONIZADA (SEM CORTES NO CHROME ANDROID)
       ======================================================================== */
    function ajustarTextoFala(texto) {
      return String(texto || '')
        .replace(/×/g, ' vezes ')
        .replace(/→/g, ' vira ')
        .replace(/=/g, ' é igual a ')
        .replace(/\+/g, ' mais ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function falar(texto, aoTerminar = null, textoCompletoOuvirDeNovo = null) {
      if (!faseEstaAtiva()) return;
      ultimaFala = textoCompletoOuvirDeNovo || texto;
      if (typeof Jogo !== 'undefined') Jogo.instrucaoAtual = ultimaFala;

      const meuId = ++idFalaAtual;
      const mascoteFase = document.getElementById('mascote-fase');
      const textoFalado = ajustarTextoFala(texto);

      if (!('speechSynthesis' in window)) {
        if (mascoteFase) mascoteFase.classList.add('falando');
        if (typeof aoTerminar === 'function') {
          agendarTimer(() => {
            if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
            if (mascoteFase) mascoteFase.classList.remove('falando');
            aoTerminar();
          }, 1800);
        }
        return;
      }

      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        if (mascoteFase) mascoteFase.classList.remove('falando');

        let finalizado = false;
        let timerSeguranca = null;
        let iniciouFala = false;
        const inicioChamada = Date.now();
        const duracaoMinimaMs = Math.min(12500, Math.max(1150, textoFalado.length * 60));

        const concluir = (ignorarTempoMinimo = false) => {
          if (finalizado || meuId !== idFalaAtual) return;
          finalizado = true;
          if (timerSeguranca) clearTimeout(timerSeguranca);

          const mascoteAtual = document.getElementById('mascote-fase');
          if (mascoteAtual) mascoteAtual.classList.remove('falando');

          if (typeof aoTerminar === 'function' && faseEstaAtiva()) {
            const decorrido = Date.now() - inicioChamada;
            const atraso = ignorarTempoMinimo
              ? 420
              : Math.max(420, duracaoMinimaMs - decorrido + 420);

            agendarTimer(() => {
              if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
              aoTerminar();
            }, atraso);
          }
        };

        const tempoSeguranca = Math.min(28000, Math.max(4500, textoFalado.length * 145));
        timerSeguranca = setTimeout(() => concluir(true), tempoSeguranca);

        agendarTimer(() => {
          if (meuId !== idFalaAtual || !faseEstaAtiva()) return;

          const fala = new SpeechSynthesisUtterance(textoFalado);
          fala.lang = 'pt-BR';
          fala.rate = 0.96;
          fala.pitch = 1.08;
          window._utteranceAtiva = fala;

          fala.onstart = () => {
            iniciouFala = true;
            if (meuId === idFalaAtual && faseEstaAtiva()) {
              const mascoteAtual = document.getElementById('mascote-fase');
              if (mascoteAtual) mascoteAtual.classList.add('falando');
            }
          };

          fala.onend = () => concluir(false);

          fala.onerror = (evento) => {
            if (evento && (evento.error === 'interrupted' || evento.error === 'canceled')) {
              return;
            }
            concluir(!iniciouFala);
          };

          window.speechSynthesis.speak(fala);
        }, 90);
      } catch (_) {
        const mascoteAtual = document.getElementById('mascote-fase');
        if (mascoteAtual) mascoteAtual.classList.remove('falando');
        if (typeof aoTerminar === 'function' && meuId === idFalaAtual) {
          agendarTimer(() => {
            if (faseEstaAtiva()) aoTerminar();
          }, 1800);
        }
      }
    }

    /* ========================================================================
       TOPO PADRÃO COM INDICADOR DE PARTE 1/2 E PARTE 2/2
       ======================================================================== */
    function renderizarTopo() {
      const naParte2 = etapaAtual >= 6;
      const offsetParte = naParte2 ? 6 : 0;
      const bolinhas = Array.from({ length: 6 }, (_, i) => {
        const idxReal = offsetParte + i;
        const classe =
          idxReal < etapaAtual
            ? 'concluida'
            : idxReal === etapaAtual
            ? 'ativa'
            : '';
        return `<span class="f19-bolinha ${classe}"></span>`;
      }).join('');

      const btnReiniciar =
        carregarCheckpoint() >= 6
          ? `<button type="button" class="f19-btn-reiniciar-cp" id="f19-btn-reiniciar" title="Voltar para a Etapa 1">↺ Início</button>`
          : '';

      return `
        <div class="f19-topo">
          <div class="f19-progresso-grupo">
            <span class="f19-badge-parte ${naParte2 ? 'cp' : ''}">
              ${naParte2 ? '🏅 Parte 2/2' : '🏙️ Parte 1/2'}
            </span>
            <div class="f19-bolinhas">${bolinhas}</div>
          </div>
          <div class="f19-acoes-topo">
            ${btnReiniciar}
            <button type="button" class="f19-btn-ouvir" id="f19-btn-ouvir">
              🔊 Ouvir de novo
            </button>
          </div>
        </div>
      `;
    }

    function vincularBotoesTopo() {
      const btnOuvir = document.getElementById('f19-btn-ouvir');
      if (btnOuvir) {
        btnOuvir.onclick = () => {
          tocarSom('clique');
          if (ultimaFala) falar(ultimaFala);
        };
      }
      const btnReiniciar = document.getElementById('f19-btn-reiniciar');
      if (btnReiniciar) {
        btnReiniciar.onclick = () => {
          tocarSom('clique');
          limparCheckpoint();
          etapaAtual = 0;
          renderizarEtapa();
        };
      }
    }

    /* ========================================================================
       HELPER GENÉRICO PARA RODADAS DE MULTIPLICAÇÃO / GRUPOS
       ======================================================================== */
    function renderizarRodadasQuiz({
      tituloEtapa,
      historia,
      dicaCoruja,
      questoes,
      renderVisual,
      aoConcluirEtapa
    }) {
      prepararNovaEtapa();
      let idx = 0;

      function mostrarQuestao() {
        if (!faseEstaAtiva()) return;
        desbloquearInteracao();
        const q = questoes[idx];

        area.innerHTML = `
          <div class="fase-container f19-wrapper">
            <div class="f19-cartao">
              ${renderizarTopo()}
              <div class="f19-enunciado">${tituloEtapa} (${idx + 1} de ${questoes.length})</div>
              ${historia && idx === 0 ? `<div class="f19-subhistoria">${historia}</div>` : ''}
              ${dicaCoruja ? `<div class="f19-dica-coruja">🦉 ${dicaCoruja}</div>` : ''}

              <div class="f19-palco">
                ${renderVisual(q)}
                <div style="font-weight:800; font-size:0.98rem; text-align:center; color:#0f172a;">
                  ${q.pergunta}
                </div>
                <div class="f19-opcoes-grid">
                  ${q.opcoes
                    .map(
                      (op) =>
                        `<button type="button" class="f19-btn-opcao" data-val="${op}">${op}</button>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="f19-status" id="f19-status">${q.pergunta}</div>
            </div>
          </div>
        `;

        vincularBotoesTopo();
        const status = document.getElementById('f19-status');

        falar(q.falaInicial, null, q.falaInicial);

        document.querySelectorAll('.f19-btn-opcao').forEach((btn) => {
          btn.onclick = () => {
            if (bloqueado) return;
            const escolha = String(btn.dataset.val);
            const correto = String(q.correto);

            if (escolha !== correto) {
              tocarSom('erro');
              btn.classList.add('errada');
              status.textContent = q.falaErro;
              falar(q.falaErro);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btn.classList.add('correta');
            status.textContent = `🎉 ${q.falaAcerto}`;

            falar(
              q.falaAcerto,
              () => {
                if (!faseEstaAtiva()) return;
                idx++;
                if (idx < questoes.length) {
                  mostrarQuestao();
                } else {
                  aoConcluirEtapa();
                }
              },
              q.falaAcerto
            );
          };
        });
      }

      mostrarQuestao();
    }

    /* ========================================================================
       ETAPA 1: GRUPOS IGUAIS - ALIMENTANDO OS COELHOS 🥕
       ======================================================================== */
    function renderizarEtapa1GruposIguais() {
      const questoes = [
        {
          grupos: 3,
          porGrupo: 2,
          emoji: '🥕',
          soma: '2 + 2 + 2 = 6',
          mult: '3 × 2 = 6',
          pergunta: '3 grupos de 2 cenouras (2 + 2 + 2). Quantas cenouras ao todo?',
          correto: 6,
          opcoes: [5, 6, 8],
          falaInicial:
            'Bem-vindo à Cidade dos Agrupamentos! Olhe os coelhos: temos 3 grupos com 2 cenouras em cada grupo. 2 mais 2 mais 2. Quantas cenouras existem ao todo?',
          falaAcerto:
            'Isso mesmo! 2 mais 2 mais 2 é igual a 6! Quando os grupos são iguais, podemos multiplicar: 3 vezes 2 é igual a 6!',
          falaErro: 'Conte de 2 em 2 nos três grupos: 2, 4, 6!'
        },
        {
          grupos: 2,
          porGrupo: 3,
          emoji: '🥕',
          soma: '3 + 3 = 6',
          mult: '2 × 3 = 6',
          pergunta: '2 grupos de 3 cenouras (3 + 3). Qual é o total?',
          correto: 6,
          opcoes: [5, 6, 9],
          falaInicial: 'Agora temos 2 grupos de 3 cenouras: 3 mais 3. Quantas cenouras ao todo?',
          falaAcerto: 'Muito bem! 3 mais 3 dá 6, que é 2 vezes 3!',
          falaErro: 'Some os dois grupos: 3 cenouras mais 3 cenouras.'
        },
        {
          grupos: 3,
          porGrupo: 4,
          emoji: '🥕',
          soma: '4 + 4 + 4 = 12',
          mult: '3 × 4 = 12',
          pergunta: '3 grupos de 4 cenouras (4 + 4 + 4). Quantas cenouras são?',
          correto: 12,
          opcoes: [10, 12, 16],
          falaInicial: 'Temos 3 grupos com 4 cenouras em cada: 4 mais 4 mais 4. Qual é o total?',
          falaAcerto: 'Excelente! 4 mais 4 mais 4 é igual a 12, ou 3 vezes 4!',
          falaErro: 'Conte todas as cenouras dos 3 grupos de 4.'
        },
        {
          grupos: 4,
          porGrupo: 2,
          emoji: '🥕',
          soma: '2 + 2 + 2 + 2 = 8',
          mult: '4 × 2 = 8',
          pergunta: '4 grupos de 2 cenouras (4 × 2). Quantas cenouras ao todo?',
          correto: 8,
          opcoes: [6, 8, 10],
          falaInicial: '4 grupos de 2 cenouras! Quanto é 4 vezes 2?',
          falaAcerto: 'Perfeito! 4 vezes 2 é igual a 8!',
          falaErro: 'Conte de 2 em 2 quatro vezes: 2, 4, 6, 8.'
        },
        {
          grupos: 5,
          porGrupo: 2,
          emoji: '🥕',
          soma: '2 + 2 + 2 + 2 + 2 = 10',
          mult: '5 × 2 = 10',
          pergunta: '5 grupos de 2 cenouras (5 × 2). Quantas cenouras ao todo?',
          correto: 10,
          opcoes: [8, 10, 12],
          falaInicial: 'Último desafio dos coelhos! 5 grupos de 2 cenouras. Quanto é 5 vezes 2?',
          falaAcerto: 'Sensacional! 5 grupos de 2 é igual a 10!',
          falaErro: 'Conte de 2 em 2 cinco vezes!'
        }
      ];

      renderizarRodadasQuiz({
        tituloEtapa: '🐇 Etapa 1: Alimentando os Coelhos',
        historia:
          '🦉 A Coruja encontrou a <strong>Cidade dos Agrupamentos</strong>! Quando os grupos são iguais, multiplicar é bem mais rápido do que somar!',
        dicaCoruja: 'Dica da Coruja: Grupos iguais = Multiplicação (×)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.grupos }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">${q.emoji.repeat(q.porGrupo)}</div>
                <div class="f19-grupo-label">Grupo ${i + 1}</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Soma: ${q.soma.split('=')[0]} = ?</span>
            <span class="f19-tag-mult">${q.grupos} × ${q.porGrupo}</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 2: LINHAS E COLUNAS - ORGANIZANDO AS CADEIRAS DO TEATRO 🪑
       ======================================================================== */
    function renderizarEtapa2LinhasColunas() {
      prepararNovaEtapa();

      const missoes = [
        { filas: 4, cols: 3, opcoes: [7, 12, 15] },
        { filas: 3, cols: 2, opcoes: [5, 6, 8] },
        { filas: 4, cols: 2, opcoes: [6, 8, 10] },
        { filas: 5, cols: 3, opcoes: [8, 15, 18] }
      ];

      let idx = 0;

      function mostrarMissao() {
        if (!faseEstaAtiva()) return;
        desbloquearInteracao();
        const m = missoes[idx];
        const total = m.filas * m.cols;
        let colocadas = 0;
        const estadoCadeiras = Array.from({ length: m.filas }, () =>
          Array(m.cols).fill(false)
        );

        area.innerHTML = `
          <div class="fase-container f19-wrapper">
            <div class="f19-cartao">
              ${renderizarTopo()}
              <div class="f19-enunciado">🎭 Etapa 2: Teatro das Cadeiras (${idx + 1} de ${missoes.length})</div>
              <div class="f19-dica-coruja">
                🦉 Organização retangular: <strong>${m.filas} filas</strong> × <strong>${m.cols} cadeiras</strong> em cada fila!
              </div>

              <div class="f19-palco">
                <div style="font-size:0.86rem; font-weight:700; color:#475569; text-align:center;" id="f19-teatro-instrucao">
                  Toque nos espaços vazios (ou no botão) para colocar as cadeiras nas ${m.filas} filas:
                </div>

                <div class="f19-teatro-grade" id="f19-teatro-grade">
                  ${estadoCadeiras
                    .map(
                      (linha, r) => `
                    <div class="f19-teatro-fila">
                      <span class="f19-fila-tag">Fila ${r + 1}:</span>
                      ${linha
                        .map(
                          (_, c) =>
                            `<button type="button" class="f19-cadeira-btn" data-r="${r}" data-c="${c}">➕</button>`
                        )
                        .join('')}
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <button type="button" class="f19-btn-acao-primaria" id="f19-btn-completar-teatro">
                  🪑 Completar todas as cadeiras
                </button>

                <div id="f19-teatro-pergunta-box" style="display:none; flex-direction:column; align-items:center; gap:8px; width:100%;">
                  <div class="f19-equacao-box">
                    <span>${m.filas} filas × ${m.cols} cadeiras = ?</span>
                  </div>
                  <div class="f19-opcoes-grid">
                    ${m.opcoes
                      .map(
                        (op) =>
                          `<button type="button" class="f19-btn-opcao" data-val="${op}">${op}</button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>

              <div class="f19-status" id="f19-status">
                Monte ${m.filas} filas com ${m.cols} cadeiras em cada fila!
              </div>
            </div>
          </div>
        `;

        vincularBotoesTopo();
        const status = document.getElementById('f19-status');
        const boxPergunta = document.getElementById('f19-teatro-pergunta-box');
        const btnCompletar = document.getElementById('f19-btn-completar-teatro');

        const falaInicio = `Vamos organizar o teatro! Monte ${m.filas} filas com ${m.cols} cadeiras em cada fila. Toque nos espaços ou no botão para colocar as cadeiras!`;
        falar(falaInicio, null, falaInicio);

        function liberarPerguntaTeatro() {
          btnCompletar.style.display = 'none';
          boxPergunta.style.display = 'flex';
          const falaQ = `Muito bem! Temos ${m.filas} filas com ${m.cols} cadeiras. Quanto é ${m.filas} vezes ${m.cols}?`;
          status.textContent = `Quantas cadeiras existem no teatro? (${m.filas} × ${m.cols})`;
          falar(falaQ, null, falaQ);
        }

        document.querySelectorAll('.f19-cadeira-btn').forEach((btn) => {
          btn.onclick = () => {
            if (bloqueado || btn.classList.contains('preenchida')) return;
            tocarSom('clique');
            btn.classList.add('preenchida');
            btn.textContent = '🪑';
            colocadas++;
            status.textContent = `Cadeiras colocadas: ${colocadas} de ${total}`;
            if (colocadas >= total) {
              liberarPerguntaTeatro();
            }
          };
        });

        btnCompletar.onclick = () => {
          if (bloqueado) return;
          tocarSom('clique');
          document.querySelectorAll('.f19-cadeira-btn').forEach((btn) => {
            btn.classList.add('preenchida');
            btn.textContent = '🪑';
          });
          colocadas = total;
          liberarPerguntaTeatro();
        };

        boxPergunta.querySelectorAll('.f19-btn-opcao').forEach((btn) => {
          btn.onclick = () => {
            if (bloqueado) return;
            const val = Number(btn.dataset.val);
            if (val !== total) {
              tocarSom('erro');
              btn.classList.add('errada');
              const dica = `Conte as cadeiras nas ${m.filas} filas de ${m.cols}!`;
              status.textContent = dica;
              falar(dica);
              return;
            }

            bloquearInteracao();
            tocarSom('acerto');
            btn.classList.add('correta');
            const falaFim = `Isso mesmo! ${m.filas} vezes ${m.cols} é igual a ${total} cadeiras!`;
            status.textContent = `🎉 ${falaFim}`;

            falar(
              falaFim,
              () => {
                if (!faseEstaAtiva()) return;
                idx++;
                if (idx < missoes.length) {
                  mostrarMissao();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              },
              falaFim
            );
          };
        });
      }

      mostrarMissao();
    }

    /* ========================================================================
       ETAPA 3: O DOBRO - MÁQUINA DO DOBRO ⚙️ (INCLUI MINI-CHEFE 11, 12, 15, 20)
       ======================================================================== */
    function renderizarEtapa3Dobro() {
      const questoes = [
        { entrada: 4, correto: 8, opcoes: [6, 8, 10], chefe: false },
        { entrada: 3, correto: 6, opcoes: [5, 6, 9], chefe: false },
        { entrada: 5, correto: 10, opcoes: [7, 10, 15], chefe: false },
        { entrada: 7, correto: 14, opcoes: [12, 14, 16], chefe: false },
        { entrada: 9, correto: 18, opcoes: [16, 18, 20], chefe: false },
        { entrada: 11, correto: 22, opcoes: [20, 22, 24], chefe: true },
        { entrada: 12, correto: 24, opcoes: [22, 24, 26], chefe: true },
        { entrada: 15, correto: 30, opcoes: [25, 30, 35], chefe: true },
        { entrada: 20, correto: 40, opcoes: [30, 40, 50], chefe: true }
      ].map((item) => ({
        ...item,
        pergunta: item.chefe
          ? `⚡ Mini-Chefe! Qual é o dobro de ${item.entrada}?`
          : `Entrou o número ${item.entrada} na Máquina do Dobro. Qual número sai?`,
        falaInicial: item.chefe
          ? `Desafio Mini-Chefe! Qual é o dobro de ${item.entrada}?`
          : `Máquina do Dobro! Dobro é multiplicar por 2. Entrou ${item.entrada}. Qual é o dobro de ${item.entrada}?`,
        falaAcerto: `Perfeito! O dobro de ${item.entrada} é ${item.correto}, porque 2 vezes ${item.entrada} é igual a ${item.correto}!`,
        falaErro: `Lembre-se: dobro é somar o número com ele mesmo, ou multiplicar por 2! Quanto é ${item.entrada} mais ${item.entrada}?`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '⚙️ Etapa 3: Máquina do Dobro',
        dicaCoruja: 'Dobro = multiplicar por 2 (somar o número duas vezes)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-maquina-box">
            <div class="f19-visor-maq">
              <small>Entra</small>
              <strong>${q.entrada}</strong>
            </div>
            <div class="f19-engrenagem-maq">
              ⚙️ DOBRO<br>(× 2)
            </div>
            <div class="f19-visor-maq">
              <small>Sai</small>
              <strong>?</strong>
            </div>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 4: TABUADA DO 2 - CORRIDA DOS COELHOS 🐇
       ======================================================================== */
    function renderizarEtapa4Tabuada2() {
      const seq2 = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
      const questoes = [
        { mult: 4, correto: 8, opcoes: [6, 8, 10] },
        { mult: 6, correto: 12, opcoes: [10, 12, 14] },
        { mult: 7, correto: 14, opcoes: [12, 14, 16] },
        { mult: 8, correto: 16, opcoes: [14, 16, 18] },
        { mult: 10, correto: 20, opcoes: [18, 20, 22] }
      ].map((item) => ({
        ...item,
        pergunta: `O coelho deu ${item.mult} pulos de 2 em 2. Quanto é ${item.mult} × 2?`,
        falaInicial: `Corrida dos Coelhos! O coelho pula de 2 em 2. Se ele der ${item.mult} pulos, onde ele chega? Quanto é ${item.mult} vezes 2?`,
        falaAcerto: `Isso! ${item.mult} pulos de 2 chegam no ${item.correto}! E veja: ${item.correto} é um número par!`,
        falaErro: `Conte ${item.mult} casinhas pulando de 2 em 2 na trilha!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🐇 Etapa 4: Tabuada do 2 (Pulos de 2 em 2)',
        dicaCoruja: 'Dica da Coruja: Todo resultado da tabuada do 2 é PAR!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-trilha-pulos">
            ${seq2
              .map((num, idx) => {
                const nPulo = idx + 1;
                const cls =
                  nPulo === q.mult ? 'alvo' : nPulo < q.mult ? 'ativo' : '';
                return `<div class="f19-pulo-item ${cls}">${nPulo === q.mult ? '🐇 ?' : num}</div>`;
              })
              .join('')}
          </div>
          <div class="f19-equacao-box">
            <span>${q.mult} pulos de 2</span>
            <span class="f19-tag-mult">${q.mult} × 2 = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 5: O TRIPLO - FOGUETES ESPACIAIS 🚀👽
       ======================================================================== */
    function renderizarEtapa5Triplo() {
      const questoes = [4, 2, 3, 5, 6, 7].map((n) => ({
        foguetes: n,
        correto: n * 3,
        opcoes: [n * 3 - 2, n * 3, n * 3 + 3].sort((a, b) => a - b),
        pergunta: `${n} foguetes com 3 alienígenas cada (Triplo de ${n}). Quantos alienígenas ao todo?`,
        falaInicial: `Foguetes Espaciais! Cada foguete leva 3 alienígenas. Temos ${n} foguetes. Qual é o triplo de ${n}?`,
        falaAcerto: `Decolagem perfeita! O triplo de ${n} é ${n * 3}, porque ${n} vezes 3 é igual a ${n * 3}!`,
        falaErro: `Cada foguete tem 3 alienígenas. Conte de 3 em 3 nos ${n} foguetes!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🚀 Etapa 5: Foguetes Espaciais (O Triplo)',
        dicaCoruja: 'Triplo = multiplicar por 3 (3 grupos iguais)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.foguetes }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">👽👽👽</div>
                <div class="f19-grupo-label">🚀 Foguete ${i + 1}</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Triplo de ${q.foguetes}</span>
            <span class="f19-tag-mult">${q.foguetes} × 3 = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 6: TABUADA DO 3 - ESTAÇÃO ESPACIAL 🛸 (SALVA CHECKPOINT NO FINAL!)
       ======================================================================== */
    function renderizarEtapa6Tabuada3() {
      const questoes = [
        { mult: 2, correto: 6, opcoes: [5, 6, 9] },
        { mult: 3, correto: 9, opcoes: [6, 9, 12] },
        { mult: 4, correto: 12, opcoes: [9, 12, 15] },
        { mult: 5, correto: 15, opcoes: [12, 15, 18] },
        { mult: 6, correto: 18, opcoes: [15, 18, 21] }
      ].map((item) => ({
        ...item,
        pergunta: `Estação Espacial: ${item.mult} esquadrões com 3 foguetes cada (${item.mult} × 3). Total de foguetes?`,
        falaInicial: `Estação Espacial! Temos ${item.mult} grupos de 3 foguetes. Quanto é ${item.mult} vezes 3?`,
        falaAcerto: `Excelente! ${item.mult} vezes 3 é igual a ${item.correto}!`,
        falaErro: `Conte os foguetes de 3 em 3 nos ${item.mult} grupos!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🛸 Etapa 6: Estação Espacial (Tabuada do 3)',
        dicaCoruja: 'Na tabuada do 3, somamos de 3 em 3: 3, 6, 9, 12, 15, 18...',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.mult }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">🚀🚀🚀</div>
                <div class="f19-grupo-label">Grupo ${i + 1}</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.mult} × 3 = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          salvarCheckpoint(6);
          mostrarTelaCheckpoint();
        }
      });
    }

    /* ========================================================================
       TELA DE CHECKPOINT (METADE DA FASE CONCLUÍDA E SALVA!)
       ======================================================================== */
    function mostrarTelaCheckpoint() {
      prepararNovaEtapa();
      tocarSom('checkpoint');

      area.innerHTML = `
        <div class="fase-container f19-wrapper">
          <div class="f19-cartao">
            ${renderizarTopo()}
            <div class="f19-enunciado">🏅 Checkpoint Alcançado! (Metade da Missão Salva)</div>

            <div class="f19-checkpoint-box">
              <div style="font-size:2.4rem;">🦉🏅🏙️</div>
              <div style="font-size:1.05rem; font-weight:800; color:#854d0e;">
                Parabéns! Você completou as 6 primeiras etapas!
              </div>
              <div style="font-size:0.9rem; color:#713f12; max-width:520px;">
                Seu progresso foi <strong>salvo automaticamente</strong>! Você já domina grupos iguais, linhas e colunas, dobro, triplo e as tabuadas do 2 e do 3.<br>
                Agora vamos para a <strong>Parte 2</strong>: Quádruplo, Quíntuplo e Tabuadas do 4 e do 5!
              </div>
              <button type="button" class="f19-btn-acao-primaria" id="f19-btn-continuar-cp">
                Continuar para a Parte 2 ▶
              </button>
            </div>
          </div>
        </div>
      `;

      vincularBotoesTopo();
      const falaCp =
        'Parabéns! Checkpoint alcançado e salvo! Você já completou metade da Cidade dos Agrupamentos. Toque em Continuar para descobrir o quádruplo, o quíntuplo e as tabuadas do 4 e do 5!';
      falar(falaCp, null, falaCp);

      document.getElementById('f19-btn-continuar-cp').onclick = () => {
        tocarSom('clique');
        etapaAtual = 6;
        renderizarEtapa();
      };
    }

    /* ========================================================================
       ETAPA 7: O QUÁDRUPLO - OFICINA DOS ROBÔS 🤖
       ======================================================================== */
    function renderizarEtapa7Quadruplo() {
      const questoes = [3, 2, 4, 5, 6].map((n) => ({
        robos: n,
        correto: n * 4,
        opcoes: [n * 4 - 4, n * 4, n * 4 + 4].sort((a, b) => a - b),
        pergunta: `Cada robô tem 4 rodas. Em ${n} robôs (Quádruplo de ${n}), quantas rodas existem?`,
        falaInicial: `Oficina dos Robôs! Cada robô precisa de 4 rodas. Temos ${n} robôs. Qual é o quádruplo de ${n}?`,
        falaAcerto: `Isso mesmo! O quádruplo de ${n} é ${n * 4}, porque ${n} vezes 4 é igual a ${n * 4}!`,
        falaErro: `Cada robô tem 4 rodas. Conte de 4 em 4 nos ${n} robôs!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🤖 Etapa 7: Oficina dos Robôs (O Quádruplo)',
        dicaCoruja: 'Quádruplo = multiplicar por 4 (4 grupos iguais)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.robos }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">🤖<br>⚙️⚙️⚙️⚙️</div>
                <div class="f19-grupo-label">Robô ${i + 1}</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Quádruplo de ${q.robos}</span>
            <span class="f19-tag-mult">${q.robos} × 4 = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 8: TABUADA DO 4 - GARAGEM DOS ROBÔS 🚗 (DICA: DOBRO DO DOBRO)
       ======================================================================== */
    function renderizarEtapa8Tabuada4() {
      const questoes = [
        { b: 2, dobro: 4, correto: 8, opcoes: [6, 8, 12] },
        { b: 4, dobro: 8, correto: 16, opcoes: [12, 16, 20] },
        { b: 5, dobro: 10, correto: 20, opcoes: [15, 20, 25] },
        { b: 6, dobro: 12, correto: 24, opcoes: [20, 24, 28] }
      ].map((item) => ({
        ...item,
        pergunta: `Garagem dos Robôs: Quanto é 4 × ${item.b}? (Dica: o dobro de ${item.b} é ${item.dobro}!)`,
        falaInicial: `Garagem dos Robôs! Use o truque do dobro do dobro: 2 vezes ${item.b} é ${item.dobro}. Então quanto é 4 vezes ${item.b}?`,
        falaAcerto: `Genial! O dobro de ${item.dobro} é ${item.correto}! Por isso 4 vezes ${item.b} é igual a ${item.correto}!`,
        falaErro: `Calcule o dobro de ${item.dobro}: quanto é ${item.dobro} mais ${item.dobro}?`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🚗 Etapa 8: Garagem dos Robôs (Tabuada do 4)',
        dicaCoruja: 'Truque da Coruja: Tabuada do 4 é o DOBRO DO DOBRO!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-maquina-box">
            <div class="f19-visor-maq">
              <small>1º Dobro (2×${q.b})</small>
              <strong>${q.dobro}</strong>
            </div>
            <div class="f19-engrenagem-maq">
              ⚙️ DOBRO DE NOVO<br>(× 2)
            </div>
            <div class="f19-visor-maq">
              <small>4 × ${q.b}</small>
              <strong>?</strong>
            </div>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 9: O QUÍNTUPLO - MÃOZINHA MÁGICA ✋
       ======================================================================== */
    function renderizarEtapa9Quintuplo() {
      const questoes = [4, 2, 3, 5, 6].map((n) => ({
        maos: n,
        correto: n * 5,
        opcoes: [n * 5 - 5, n * 5, n * 5 + 5].sort((a, b) => a - b),
        pergunta: `Cada mão tem 5 dedos. Em ${n} mãos (Quíntuplo de ${n}), quantos dedos temos?`,
        falaInicial: `Mãozinha Mágica! Cada mão tem 5 dedos. Temos ${n} mãos. Qual é o quíntuplo de ${n}?`,
        falaAcerto: `Muito bem! O quíntuplo de ${n} é ${n * 5}, porque ${n} vezes 5 é igual a ${n * 5}!`,
        falaErro: `Conte os dedos de 5 em 5 nas ${n} mãos!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '✋ Etapa 9: Mãozinha Mágica (O Quíntuplo)',
        dicaCoruja: 'Quíntuplo = multiplicar por 5 (5 grupos iguais)',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.maos }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">✋</div>
                <div class="f19-grupo-label">Mão ${i + 1} (5 dedos)</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span>Quíntuplo de ${q.maos}</span>
            <span class="f19-tag-mult">${q.maos} × 5 = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 10: TABUADA DO 5 - COLETANDO MOEDAS 🪙 (DICA: TERMINA EM 0 OU 5)
       ======================================================================== */
    function renderizarEtapa10Tabuada5() {
      const seq5 = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
      const questoes = [
        { mult: 3, correto: 15, opcoes: [12, 15, 20] },
        { mult: 6, correto: 30, opcoes: [25, 30, 35] },
        { mult: 7, correto: 35, opcoes: [30, 35, 40] },
        { mult: 9, correto: 45, opcoes: [40, 45, 50] },
        { mult: 10, correto: 50, opcoes: [45, 50, 55] }
      ].map((item) => ({
        ...item,
        pergunta: `Cada moeda vale 5 pontos. Coletando ${item.mult} moedas (${item.mult} × 5), quantos pontos você faz?`,
        falaInicial: `Coletando Moedas! Cada moeda vale 5 pontos. Se você pegar ${item.mult} moedas, quanto é ${item.mult} vezes 5?`,
        falaAcerto: `Perfeito! ${item.mult} vezes 5 é igual a ${item.correto}! Veja que termina em ${item.correto % 10}!`,
        falaErro: `Conte de 5 em 5 na trilha das moedas até a ${item.mult}ª moeda!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🪙 Etapa 10: Coletando Moedas (Tabuada do 5)',
        dicaCoruja: 'Dica da Coruja: Todo resultado da tabuada do 5 termina em 0 ou 5!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-trilha-pulos">
            ${seq5
              .map((num, idx) => {
                const nMoeda = idx + 1;
                const cls =
                  nMoeda === q.mult ? 'alvo' : nMoeda < q.mult ? 'ativo' : '';
                return `<div class="f19-pulo-item ${cls}">${nMoeda === q.mult ? '🪙 ?' : num}</div>`;
              })
              .join('')}
          </div>
          <div class="f19-equacao-box">
            <span>${q.mult} moedas de 5 pontos</span>
            <span class="f19-tag-mult">${q.mult} × 5 = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 11: DESAFIO DOS AGRUPAMENTOS (MISTURA TABUADAS 2, 3, 4 E 5)
       ======================================================================== */
    function renderizarEtapa11DesafioAgrupamentos() {
      const questoes = [
        { a: 2, b: 8, emoji: '🐇', correto: 16, opcoes: [14, 16, 18] },
        { a: 3, b: 4, emoji: '🚀', correto: 12, opcoes: [9, 12, 15] },
        { a: 4, b: 6, emoji: '🤖', correto: 24, opcoes: [20, 24, 28] },
        { a: 5, b: 7, emoji: '🪙', correto: 35, opcoes: [30, 35, 40] },
        { a: 4, b: 3, emoji: '🚗', correto: 12, opcoes: [8, 12, 16] },
        { a: 5, b: 4, emoji: '✋', correto: 20, opcoes: [15, 20, 25] }
      ].map((item) => ({
        ...item,
        pergunta: `Desafio dos Agrupamentos: Quanto é ${item.a} × ${item.b}?`,
        falaInicial: `Desafio dos Agrupamentos! Quanto é ${item.a} vezes ${item.b}?`,
        falaAcerto: `Mandou muito bem! ${item.a} vezes ${item.b} é igual a ${item.correto}!`,
        falaErro: `Pense em ${item.a} grupos de ${item.b} e tente novamente!`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🧩 Etapa 11: Desafio dos Agrupamentos',
        dicaCoruja: 'Misturando as tabuadas do 2, 3, 4 e 5!',
        questoes,
        renderVisual: (q) => `
          <div class="f19-grupos-grid">
            ${Array.from({ length: q.a }, (_, i) => `
              <div class="f19-grupo-card">
                <div class="f19-grupo-itens">${q.emoji.repeat(Math.min(q.b, 5))}${q.b > 5 ? ` +${q.b - 5}` : ''}</div>
                <div class="f19-grupo-label">${q.b} itens</div>
              </div>
            `).join('')}
          </div>
          <div class="f19-equacao-box">
            <span class="f19-tag-mult">${q.a} × ${q.b} = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       ETAPA 12: CHEFE FINAL - SALVE A CIDADE DOS AGRUPAMENTOS 🏆 (15 DESAFIOS)
       ======================================================================== */
    function renderizarEtapa12ChefeFinal() {
      const desafios = [
        { enun: 'Qual é o DOBRO de 9?', conta: '2 × 9', correto: 18, opcoes: [16, 18, 20] },
        { enun: 'Qual é o TRIPLO de 4?', conta: '3 × 4', correto: 12, opcoes: [8, 12, 16] },
        { enun: 'Qual é o QUÁDRUPLO de 5?', conta: '4 × 5', correto: 20, opcoes: [15, 20, 25] },
        { enun: 'Qual é o QUÍNTUPLO de 3?', conta: '5 × 3', correto: 15, opcoes: [12, 15, 18] },
        { enun: 'Resolva: 2 × 7', conta: '2 × 7', correto: 14, opcoes: [12, 14, 16] },
        { enun: 'Resolva: 3 × 5', conta: '3 × 5', correto: 15, opcoes: [10, 15, 20] },
        { enun: 'Resolva: 4 × 4', conta: '4 × 4', correto: 16, opcoes: [12, 16, 20] },
        { enun: 'Resolva: 5 × 6', conta: '5 × 6', correto: 30, opcoes: [25, 30, 35] },
        { enun: 'Qual é o DOBRO de 12?', conta: '2 × 12', correto: 24, opcoes: [22, 24, 26] },
        { enun: 'Qual é o TRIPLO de 6?', conta: '3 × 6', correto: 18, opcoes: [15, 18, 21] },
        { enun: 'Qual é o QUÁDRUPLO de 3?', conta: '4 × 3', correto: 12, opcoes: [9, 12, 15] },
        { enun: 'Qual é o QUÍNTUPLO de 4?', conta: '5 × 4', correto: 20, opcoes: [16, 20, 24] },
        { enun: 'Resolva: 2 × 9', conta: '2 × 9', correto: 18, opcoes: [16, 18, 20] },
        { enun: 'Resolva: 4 × 7', conta: '4 × 7', correto: 28, opcoes: [24, 28, 32] },
        { enun: 'Desafio Final: 5 × 8', conta: '5 × 8', correto: 40, opcoes: [35, 40, 45] }
      ].map((d, idx) => ({
        ...d,
        pergunta: d.enun,
        falaInicial:
          idx === 0
            ? `Chefe Final! Salve a Cidade dos Agrupamentos resolvendo 15 desafios rápidos! Primeiro desafio: ${d.enun}`
            : d.enun,
        falaAcerto:
          idx === 14
            ? `Incrível! ${d.conta} é igual a ${d.correto}! Você salvou a Cidade dos Agrupamentos e dominou a introdução à multiplicação!`
            : `Isso! ${d.conta} é igual a ${d.correto}!`,
        falaErro: `Use as dicas da Coruja e tente novamente: ${d.enun}`
      }));

      renderizarRodadasQuiz({
        tituloEtapa: '🏆 Chefe Final: Salve a Cidade dos Agrupamentos',
        dicaCoruja: 'Dobro (×2) • Triplo (×3) • Quádruplo (×4) • Quíntuplo (×5)',
        questoes: desafios,
        renderVisual: (q) => `
          <div class="f19-equacao-box" style="font-size:1.25rem; padding:10px 20px;">
            <span>🏙️</span>
            <span class="f19-tag-mult">${q.conta} = ?</span>
          </div>
        `,
        aoConcluirEtapa: () => {
          limparCheckpoint();
          etapaAtual++;
          renderizarEtapa();
        }
      });
    }

    /* ========================================================================
       CONTROLE DE FLUXO DAS 12 ETAPAS
       ======================================================================== */
    function renderizarEtapa() {
      if (!faseEstaAtiva()) return;

      if (etapaAtual === 0) {
        renderizarEtapa1GruposIguais();
      } else if (etapaAtual === 1) {
        renderizarEtapa2LinhasColunas();
      } else if (etapaAtual === 2) {
        renderizarEtapa3Dobro();
      } else if (etapaAtual === 3) {
        renderizarEtapa4Tabuada2();
      } else if (etapaAtual === 4) {
        renderizarEtapa5Triplo();
      } else if (etapaAtual === 5) {
        renderizarEtapa6Tabuada3();
      } else if (etapaAtual === 6) {
        renderizarEtapa7Quadruplo();
      } else if (etapaAtual === 7) {
        renderizarEtapa8Tabuada4();
      } else if (etapaAtual === 8) {
        renderizarEtapa9Quintuplo();
      } else if (etapaAtual === 9) {
        renderizarEtapa10Tabuada5();
      } else if (etapaAtual === 10) {
        renderizarEtapa11DesafioAgrupamentos();
      } else if (etapaAtual === 11) {
        renderizarEtapa12ChefeFinal();
      } else {
        encerrarTudoAoSair();
        if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
          Jogo.concluirFase();
        } else {
          const btnMapa = document.querySelector('#btn-mapa');
          if (btnMapa) btnMapa.click();
        }
      }
    }

    renderizarEtapa();
    observadorSaida.observe(area, { childList: true });
  }
};