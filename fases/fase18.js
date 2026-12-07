window.Fases = window.Fases || {};

window.Fases[18] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    const sessaoToken = `${Date.now()}_${Math.random()}`;
    area.dataset.fase18Token = sessaoToken;

    let etapaAtual = 0;
    const totalEtapas = 6;
    let bloqueado = false;
    let ultimaFala = '';
    let audioCtx = null;
    let idFalaAtual = 0;
    let limpezaEtapaAtual = null;

    const faseEstaAtiva = () => area && area.dataset.fase18Token === sessaoToken;

    function aplicarFundoFase18() {
      document.body.classList.add('fundo-2ano', 'f18-fundo-2ano');
    }

    function removerFundoFase18() {
      document.body.classList.remove('f18-fundo-2ano');
    }

    aplicarFundoFase18();

    const observadorSaida = new MutationObserver(() => {
      if (!faseEstaAtiva() || !area.querySelector('.f18-wrapper')) {
        if (typeof limpezaEtapaAtual === 'function') {
          limpezaEtapaAtual();
          limpezaEtapaAtual = null;
        }
        pararFala();
        removerFundoFase18();
        observadorSaida.disconnect();
      }
    });

    observadorSaida.observe(area, { childList: true });

    /* ========================================================================
       ÁUDIO SINTETIZADO E VOZ (REUTILIZA .falando GLOBAL DO base.css)
       ======================================================================== */
    function tocarSom(tipo) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const agora = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (tipo === 'acerto') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, agora);
          osc.frequency.setValueAtTime(659.25, agora + 0.09);
          osc.frequency.setValueAtTime(783.99, agora + 0.18);
          gain.gain.setValueAtTime(0.16, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.36);
          osc.start(agora);
          osc.stop(agora + 0.36);
        } else if (tipo === 'erro') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, agora);
          osc.frequency.linearRampToValueAtTime(160, agora + 0.25);
          gain.gain.setValueAtTime(0.12, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.28);
          osc.start(agora);
          osc.stop(agora + 0.28);
        } else if (tipo === 'alavanca') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(300, agora);
          osc.frequency.exponentialRampToValueAtTime(760, agora + 0.22);
          gain.gain.setValueAtTime(0.12, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.24);
          osc.start(agora);
          osc.stop(agora + 0.24);
        } else if (tipo === 'cofre') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(440, agora);
          osc.frequency.setValueAtTime(587.33, agora + 0.1);
          osc.frequency.setValueAtTime(880, agora + 0.2);
          gain.gain.setValueAtTime(0.18, agora);
          gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.42);
          osc.start(agora);
          osc.stop(agora + 0.42);
        }
      } catch (_) {}
    }

    function ajustarConcordanciaFala(texto) {
      return String(texto)
        .replace(/\b1\s+(centena|dezena|unidade|barra|placa)\b/gi, 'uma $1')
        .replace(/\b2\s+(centenas|dezenas|unidades|barras|placas)\b/gi, 'duas $1');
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

    function falar(texto, aoTerminar) {
      if (!faseEstaAtiva()) return;
      ultimaFala = texto;
      if (typeof Jogo !== 'undefined') Jogo.instrucaoAtual = texto;

      const meuId = ++idFalaAtual;
      const mascoteFase = document.getElementById('mascote-fase');
      const textoFalado = ajustarConcordanciaFala(texto);

      if (!('speechSynthesis' in window)) {
        if (mascoteFase) mascoteFase.classList.add('falando');
        if (typeof aoTerminar === 'function') {
          setTimeout(() => {
            if (meuId !== idFalaAtual) return;
            if (mascoteFase) mascoteFase.classList.remove('falando');
            if (faseEstaAtiva()) aoTerminar();
          }, 1800);
        }
        return;
      }

      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        if (mascoteFase) mascoteFase.classList.remove('falando');

        let finalizado = false;
        let timerSeguranca = null;

        const concluir = () => {
          if (finalizado || meuId !== idFalaAtual) return;
          finalizado = true;
          if (timerSeguranca) clearTimeout(timerSeguranca);
          const mascoteAtual = document.getElementById('mascote-fase');
          if (mascoteAtual) mascoteAtual.classList.remove('falando');
          if (typeof aoTerminar === 'function' && faseEstaAtiva()) {
            aoTerminar();
          }
        };

        const tempoSeguranca = Math.min(24000, Math.max(4500, textoFalado.length * 130));
        timerSeguranca = setTimeout(concluir, tempoSeguranca);

        setTimeout(() => {
          if (meuId !== idFalaAtual || !faseEstaAtiva()) return;
          const fala = new SpeechSynthesisUtterance(textoFalado);
          fala.lang = 'pt-BR';
          fala.rate = 0.96;
          fala.pitch = 1.08;
          window._utteranceAtiva = fala;

          fala.onstart = () => {
            if (meuId === idFalaAtual && faseEstaAtiva()) {
              const mascoteAtual = document.getElementById('mascote-fase');
              if (mascoteAtual) mascoteAtual.classList.add('falando');
            }
          };

          fala.onend = concluir;
          fala.onerror = concluir;

          window.speechSynthesis.speak(fala);
        }, 50);
      } catch (_) {
        const mascoteAtual = document.getElementById('mascote-fase');
        if (mascoteAtual) mascoteAtual.classList.remove('falando');
        if (typeof aoTerminar === 'function' && meuId === idFalaAtual) {
          setTimeout(() => {
            if (faseEstaAtiva()) aoTerminar();
          }, 1800);
        }
      }
    }

    function bloquearInteracao() {
      bloqueado = true;
    }

    function desbloquearInteracao() {
      bloqueado = false;
    }

    function prepararNovaEtapa() {
      if (typeof limpezaEtapaAtual === 'function') {
        limpezaEtapaAtual();
        limpezaEtapaAtual = null;
      }
      desbloquearInteracao();
    }

    function renderizarTopoInterno() {
      let bolinhas = '';
      for (let i = 0; i < totalEtapas; i++) {
        let classe = 'f16-bolinha';
        if (i < etapaAtual) classe += ' concluida';
        else if (i === etapaAtual) classe += ' atual';
        bolinhas += `<span class="${classe}"></span>`;
      }

      return `
        <div class="f16-topo-interno">
          <div class="f16-bolinhas">${bolinhas}</div>
          <button type="button" class="f16-btn-repetir" id="btn-ouvir-novamente">
            🔊 Ouvir de novo
          </button>
        </div>
      `;
    }

    function vincularBotaoOuvir() {
      const btn = document.getElementById('btn-ouvir-novamente');
      if (btn) {
        btn.onclick = () => {
          if (ultimaFala) falar(ultimaFala);
        };
      }
    }

    /* ========================================================================
       ETAPA 1: EXPLICAÇÃO ANIMADA DO "VAI UM" (RESERVA NA ADIÇÃO)
       ======================================================================== */
    function renderizarExplicacaoVaiUm() {
      prepararNovaEtapa();

      area.innerHTML = `
        <div class="fase-container f16-wrapper f18-wrapper">
          <div class="f16-cartao f18-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">⬆️ O Segredo do "Vai Um" na Adição</div>

            <div class="f18-palco-explicacao">
              <div class="f18-conta-armada-demo">
                <div class="f18-linha-cabecalho">
                  <span></span>
                  <span class="f18-tag-col d">D</span>
                  <span class="f18-tag-col u">U</span>
                </div>
                <div class="f18-linha-reserva">
                  <span></span>
                  <span class="f18-bolha-vai-um" id="f18-demo-vai-um">+1</span>
                  <span></span>
                </div>
                <div class="f18-linha-parcela">
                  <span></span>
                  <span>2</span>
                  <span class="destaque-u">7</span>
                </div>
                <div class="f18-linha-parcela">
                  <span class="sinal">+</span>
                  <span>1</span>
                  <span class="destaque-u">5</span>
                </div>
                <div class="f18-traco-conta"></div>
                <div class="f18-linha-resultado">
                  <span></span>
                  <span id="f18-demo-res-d">?</span>
                  <span id="f18-demo-res-u">?</span>
                </div>
              </div>

              <div class="f18-visual-material-demo">
                <div class="f18-demo-passo-texto" id="f18-demo-vaium-legenda">
                  1º) Juntamos as Unidades: <strong>7 + 5 = 12</strong>
                </div>
                <div class="f18-cubinhos-demo-grupo" id="f18-cubinhos-demo-grupo">
                  <div class="f18-grupo-dez" id="f18-grupo-dez">
                    <span>🟨</span><span>🟨</span><span>🟨</span><span>🟨</span><span>🟨</span>
                    <span>🟨</span><span>🟨</span><span>🟨</span><span>🟨</span><span>🟨</span>
                  </div>
                  <div class="f18-grupo-sobra" id="f18-grupo-sobra">
                    <span>🟨</span><span>🟨</span>
                  </div>
                </div>
                <button type="button" class="f18-btn-animar-demo" id="f18-btn-ver-vai-um">
                  ✨ Ver o "Vai Um" acontecer!
                </button>
              </div>
            </div>

            <div class="f16-acoes-explicacao">
              <button type="button" class="f16-btn-duvida" id="f18-btn-ouvir-vaium">
                🤔 Ouvir explicação
              </button>
              <button type="button" class="f16-btn-entendi" id="f18-btn-ir-fabrica">
                Entendi! Vamos jogar ▶
              </button>
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const bolhaVaiUm = document.getElementById('f18-demo-vai-um');
      const resU = document.getElementById('f18-demo-res-u');
      const resD = document.getElementById('f18-demo-res-d');
      const legenda = document.getElementById('f18-demo-vaium-legenda');
      const grupoDez = document.getElementById('f18-grupo-dez');

      function rodarAnimacaoVaiUm() {
        bolhaVaiUm.classList.remove('ativo');
        grupoDez.classList.remove('virou-barra');
        resU.textContent = '?';
        resD.textContent = '?';
        legenda.innerHTML = '1º) Juntamos as Unidades: <strong>7 + 5 = 12</strong>';

        setTimeout(() => {
          if (!faseEstaAtiva()) return;
          tocarSom('alavanca');
          grupoDez.classList.add('virou-barra');
          bolhaVaiUm.classList.add('ativo');
          resU.textContent = '2';
          legenda.innerHTML = '2º) <strong>10 unidades</strong> viram <strong>1 dezena (+1)</strong> lá em cima e ficam <strong>2</strong> na unidade!';
        }, 700);

        setTimeout(() => {
          if (!faseEstaAtiva()) return;
          tocarSom('acerto');
          resD.textContent = '4';
          legenda.innerHTML = '3º) Somamos as Dezenas: <strong>1 + 2 + 1 = 4</strong>. Resultado: <strong>42</strong>!';
        }, 2100);
      }

      document.getElementById('f18-btn-ver-vai-um').onclick = rodarAnimacaoVaiUm;

      const textoFala =
        'Na adição armada, começamos sempre pela Unidade! Em 27 mais 15, somamos 7 mais 5, que dá 12. Como só cabe um algarismo na Unidade, trocamos 10 unidades por 1 dezena que sobe lá para o alto da Dezena: é o famoso vai um! Depois somamos 1 mais 2 mais 1, que dá 42!';

      document.getElementById('f18-btn-ouvir-vaium').onclick = () => {
        rodarAnimacaoVaiUm();
        falar(textoFala);
      };

      document.getElementById('f18-btn-ir-fabrica').onclick = () => {
        if (bloqueado) return;
        bloquearInteracao();
        pararFala();
        etapaAtual++;
        renderizarEtapa();
      };

      rodarAnimacaoVaiUm();
      falar(textoFala);
    }

    /* ========================================================================
       ETAPA 2: JOGO 1 - FÁBRICA DE TROCAS ⚙️ (SIMPLES E AVANÇADA)
       ======================================================================== */
    function renderizarFabricaTrocas() {
      prepararNovaEtapa();

      const desafios = [
        {
          modo: 'simples',
          titulo: 'Nível 1: Unidades entrando na máquina',
          a: 6,
          b: 8,
          somaU: 14,
          sobraU: 4,
          dezenaFinal: 1,
          fala: 'Fábrica de Trocas! Entraram 6 unidades mais 8 unidades, dando 14. Puxe a alavanca para trocar 10 unidades por 1 dezena!'
        },
        {
          modo: 'avancada',
          titulo: 'Nível 2: Conta Armada (68 + 27)',
          a: 68,
          b: 27,
          somaU: 15,
          sobraU: 5,
          dezenaFinal: 9,
          fala: 'Agora na conta armada: 68 mais 27! Nas unidades, 8 mais 7 dá 15. Puxe a alavanca de troca e envie 1 dezena para a coluna D!'
        }
      ];

      let idxDesafio = 0;
      let alavancaPuxada = false;
      let dezenaEnviada = false;

      function montarTelaFabrica() {
        if (!faseEstaAtiva()) return;
        const d = desafios[idxDesafio];
        alavancaPuxada = false;
        dezenaEnviada = false;
        desbloquearInteracao();

        const aDezena = Math.floor(d.a / 10);
        const aUnidade = d.a % 10;
        const bDezena = Math.floor(d.b / 10);
        const bUnidade = d.b % 10;

        area.innerHTML = `
          <div class="fase-container f16-wrapper f18-wrapper">
            <div class="f16-cartao f18-cartao">
              ${renderizarTopoInterno()}
              <div class="f16-enunciado">⚙️ Fábrica de Trocas (${d.titulo})</div>

              <div class="f18-fabrica-arena">
                <!-- Esteira e Alavanca -->
                <div class="f18-esteira-box">
                  <div class="f18-visor-soma-u">
                    Unidades na esteira: <strong>${aUnidade} + ${bUnidade} = ${d.somaU}</strong>
                  </div>

                  <div class="f18-cubos-esteira" id="f18-cubos-esteira">
                    ${Array.from({ length: d.somaU })
                      .map((_, i) => `<span class="f18-cubo-item ${i < 10 ? 'agrupavel' : 'sobra'}">🟨</span>`)
                      .join('')}
                  </div>

                  <button type="button" class="f18-btn-alavanca" id="f18-btn-alavanca">
                    🕹️ Puxar Alavanca: Trocar 10 unidades por 1 dezena
                  </button>
                </div>

                <!-- Conta Armada de Destino -->
                <div class="f18-conta-armada-jogo">
                  <div class="f18-linha-cabecalho">
                    <span></span>
                    <span class="f18-tag-col d">D</span>
                    <span class="f18-tag-col u">U</span>
                  </div>

                  <div class="f18-linha-reserva">
                    <span></span>
                    <button type="button" class="f18-slot-vai-um" id="f18-slot-vai-um" disabled>
                      ?
                    </button>
                    <span></span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span></span>
                    <span>${d.modo === 'avancada' ? aDezena : ''}</span>
                    <span>${aUnidade}</span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span class="sinal">+</span>
                    <span>${d.modo === 'avancada' ? bDezena : ''}</span>
                    <span>${bUnidade}</span>
                  </div>

                  <div class="f18-traco-conta"></div>

                  <div class="f18-linha-resultado">
                    <span></span>
                    <span id="f18-fab-res-d">?</span>
                    <span id="f18-fab-res-u">?</span>
                  </div>
                </div>
              </div>

              <div class="corrida-barra-status" id="f18-fabrica-status">
                Passo 1: Puxe a alavanca para transformar 10 cubinhos em 1 barra de dezena!
              </div>
            </div>
          </div>
        `;

        vincularBotaoOuvir();

        const btnAlavanca = document.getElementById('f18-btn-alavanca');
        const slotVaiUm = document.getElementById('f18-slot-vai-um');
        const cubosEsteira = document.getElementById('f18-cubos-esteira');
        const resU = document.getElementById('f18-fab-res-u');
        const resD = document.getElementById('f18-fab-res-d');
        const statusEl = document.getElementById('f18-fabrica-status');

        btnAlavanca.onclick = () => {
          if (bloqueado || alavancaPuxada) return;
          alavancaPuxada = true;
          tocarSom('alavanca');

          btnAlavanca.classList.add('puxada');
          btnAlavanca.disabled = true;
          btnAlavanca.innerHTML = '✅ Troca feita: 1 barra + ' + d.sobraU + ' cubinhos!';

          cubosEsteira.innerHTML = `
            <span class="f18-barra-gerada">🟩 1 Dezena</span>
            ${Array.from({ length: d.sobraU }).map(() => `<span class="f18-cubo-item sobra">🟨</span>`).join('')}
          `;

          resU.textContent = d.sobraU;
          resU.classList.add('preenchido');

          slotVaiUm.disabled = false;
          slotVaiUm.classList.add('pronto');
          slotVaiUm.textContent = '+1 ⬆️';

          statusEl.innerHTML = `Passo 2: Agora toque na caixinha piscando no alto da coluna <strong>D</strong> para colocar o <strong>+1</strong>!`;
          falar('Isso! Sobraram ' + d.sobraU + ' unidades. Agora toque no alto da coluna da Dezena para colocar o vai um!');
        };

        slotVaiUm.onclick = () => {
          if (bloqueado || !alavancaPuxada || dezenaEnviada) return;
          dezenaEnviada = true;
          bloquearInteracao();
          tocarSom('acerto');

          slotVaiUm.classList.remove('pronto');
          slotVaiUm.classList.add('confirmado');
          slotVaiUm.textContent = '+1';

          setTimeout(() => {
            if (!faseEstaAtiva()) return;
            resD.textContent = d.dezenaFinal;
            resD.classList.add('preenchido');
            const total = d.a + d.b;
            statusEl.innerHTML = `🎉 Perfeito! <strong>${d.a} + ${d.b} = ${total}</strong>!`;

            falar(`Muito bem! ${d.a} mais ${d.b} é igual a ${total}!`, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                idxDesafio++;
                if (idxDesafio < desafios.length) {
                  montarTelaFabrica();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              }, 750);
            });
          }, 450);
        };

        falar(d.fala);
      }

      montarTelaFabrica();
    }

    /* ========================================================================
       ETAPA 3: JOGO 2 - CONSTRUTORES DE NÚMEROS 🧱 (MATERIAL DOURADO)
       ======================================================================== */
    function renderizarConstrutoresNumeros() {
      prepararNovaEtapa();

      // Missão 46 + 38 com material dourado (Barras e Cubinhos)
      let cubinhosAgrupados = 0;
      let trocaConcluida = false;

      area.innerHTML = `
        <div class="fase-container f16-wrapper f18-wrapper">
          <div class="f16-cartao f18-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🧱 Construtores de Números: Resolva <strong>46 + 38</strong></div>

            <div class="f18-legenda-pecas">
              <span>🟨 Cubinho = 1 Unidade</span>
              <span>🟩 Barra = 1 Dezena (10)</span>
              <span>🟦 Placa = 1 Centena (100)</span>
            </div>

            <div class="f18-mesa-construtor">
              <!-- Coluna Dezenas -->
              <div class="f18-zona-pecas dezenas" id="f18-zona-barras">
                <div class="f18-zona-titulo">Barras (Dezenas): <strong id="f18-qtd-barras">7</strong></div>
                <div class="f18-lista-barras" id="f18-lista-barras">
                  <span class="f18-peca-barra">🟩</span>
                  <span class="f18-peca-barra">🟩</span>
                  <span class="f18-peca-barra">🟩</span>
                  <span class="f18-peca-barra">🟩</span>
                  <span class="f18-peca-barra nova">🟩</span>
                  <span class="f18-peca-barra nova">🟩</span>
                  <span class="f18-peca-barra nova">🟩</span>
                </div>
              </div>

              <!-- Coluna Unidades -->
              <div class="f18-zona-pecas unidades">
                <div class="f18-zona-titulo">Cubinhos (6 + 8 = 14): <strong id="f18-qtd-cubinhos">14</strong></div>
                <div class="f18-grade-cubinhos" id="f18-grade-cubinhos">
                  ${Array.from({ length: 14 })
                    .map((_, idx) => `<button type="button" class="f18-cubinho-btn" data-idx="${idx}">🟨</button>`)
                    .join('')}
                </div>
                <div class="f18-contador-grupo">
                  Selecionados para trocar: <strong id="f18-sel-cubinhos">0 / 10</strong>
                </div>
              </div>
            </div>

            <div class="f18-opcoes-resultado oculto" id="f18-opcoes-construtor">
              <span>Agora temos <strong>8 barras</strong> e <strong>4 cubinhos</strong>. Qual é o resultado de 46 + 38?</span>
              <div class="f18-botoes-res">
                <button type="button" class="f18-btn-opcao" data-val="74">74</button>
                <button type="button" class="f18-btn-opcao" data-val="84">84</button>
                <button type="button" class="f18-btn-opcao" data-val="814">814</button>
              </div>
            </div>

            <div class="corrida-barra-status" id="f18-construtor-status">
              Toque em <strong>10 cubinhos</strong> para juntá-los e transformá-los em <strong>1 barra de dezena</strong>!
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const selEl = document.getElementById('f18-sel-cubinhos');
      const qtdBarrasEl = document.getElementById('f18-qtd-barras');
      const qtdCubinhosEl = document.getElementById('f18-qtd-cubinhos');
      const listaBarrasEl = document.getElementById('f18-lista-barras');
      const gradeCubinhosEl = document.getElementById('f18-grade-cubinhos');
      const opcoesBox = document.getElementById('f18-opcoes-construtor');
      const statusEl = document.getElementById('f18-construtor-status');

      area.querySelectorAll('.f18-cubinho-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (bloqueado || trocaConcluida || btn.classList.contains('selecionado')) return;

          btn.classList.add('selecionado');
          cubinhosAgrupados++;
          tocarSom('alavanca');
          selEl.textContent = `${cubinhosAgrupados} / 10`;

          if (cubinhosAgrupados === 10) {
            trocaConcluida = true;
            tocarSom('acerto');

            // Transforma os 10 cubinhos selecionados em 1 nova barra na coluna Dezenas
            gradeCubinhosEl.innerHTML = Array.from({ length: 4 })
              .map(() => `<span class="f18-cubinho-sobra">🟨</span>`)
              .join('');
            qtdCubinhosEl.textContent = '4';

            const novaBarra = document.createElement('span');
            novaBarra.className = 'f18-peca-barra vai-um-chegou';
            novaBarra.textContent = '🟩';
            listaBarrasEl.appendChild(novaBarra);
            qtdBarrasEl.textContent = '8';

            opcoesBox.classList.remove('oculto');
            statusEl.innerHTML = `✨ Boa! 10 cubinhos viraram <strong>1 barra</strong>! Agora escolha o total de 46 + 38.`;
            falar('Incrível! Você juntou 10 cubinhos e formou mais uma barra de dezena! Agora temos 8 barras e 4 cubinhos. Quanto dá 46 mais 38?');
          }
        });
      });

      opcoesBox.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (bloqueado) return;
          const val = Number(btn.dataset.val);

          if (val === 84) {
            bloquearInteracao();
            tocarSom('acerto');
            btn.classList.add('correto');
            statusEl.innerHTML = `🎉 Excelente! <strong>46 + 38 = 84</strong> (8 dezenas e 4 unidades)!`;
            falar('Parabéns! 46 mais 38 é igual a 84!', () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                etapaAtual++;
                renderizarEtapa();
              }, 850);
            });
          } else {
            tocarSom('erro');
            btn.classList.add('errado');
            setTimeout(() => btn.classList.remove('errado'), 450);
            falar('Conte as barras e os cubinhos que ficaram: são 8 dezenas e 4 unidades!');
          }
        });
      });

      falar('Construtores de Números! Vamos somar 46 mais 38. Juntamos 6 cubinhos com 8 cubinhos e deu 14! Toque em 10 cubinhos para trocar por uma barra de dezena.');
    }

    /* ========================================================================
       ETAPA 4: EXPLICAÇÃO ANIMADA DO "PEDIR EMPRESTADO" (RECURSO NA SUBTRAÇÃO)
       ======================================================================== */
    function renderizarExplicacaoEmprestimo() {
      prepararNovaEtapa();

      area.innerHTML = `
        <div class="fase-container f16-wrapper f18-wrapper">
          <div class="f16-cartao f18-cartao">
            ${renderizarTopoInterno()}
            <div class="f16-enunciado">🔄 O Segredo do "Pedir Emprestado" na Subtração</div>

            <div class="f18-palco-explicacao">
              <div class="f18-conta-armada-demo">
                <div class="f18-linha-cabecalho">
                  <span></span>
                  <span class="f18-tag-col d">D</span>
                  <span class="f18-tag-col u">U</span>
                </div>
                <div class="f18-linha-reserva">
                  <span></span>
                  <span class="f18-novo-topo-d" id="f18-emp-novo-d">3</span>
                  <span class="f18-novo-topo-u" id="f18-emp-novo-u">12</span>
                </div>
                <div class="f18-linha-parcela">
                  <span></span>
                  <span id="f18-emp-old-d">4</span>
                  <span id="f18-emp-old-u">2</span>
                </div>
                <div class="f18-linha-parcela">
                  <span class="sinal">-</span>
                  <span>1</span>
                  <span>7</span>
                </div>
                <div class="f18-traco-conta"></div>
                <div class="f18-linha-resultado">
                  <span></span>
                  <span id="f18-emp-res-d">?</span>
                  <span id="f18-emp-res-u">?</span>
                </div>
              </div>

              <div class="f18-visual-material-demo">
                <div class="f18-demo-passo-texto" id="f18-demo-emp-legenda">
                  De <strong>2</strong> unidades não dá para tirar <strong>7</strong>!
                </div>
                <div class="f18-troca-emprestimo-visual">
                  <span class="f18-barra-emprestada" id="f18-barra-emprestada">🟩 1 Dezena</span>
                  <span class="f18-seta-emprestimo">➡️</span>
                  <span class="f18-dez-cubos-ganhos" id="f18-dez-cubos-ganhos">+10 Unidades</span>
                </div>
                <button type="button" class="f18-btn-animar-demo" id="f18-btn-ver-emprestimo">
                  ✨ Ver o "Pedir Emprestado" acontecer!
                </button>
              </div>
            </div>

            <div class="f16-acoes-explicacao">
              <button type="button" class="f16-btn-duvida" id="f18-btn-ouvir-emp">
                🤔 Ouvir explicação
              </button>
              <button type="button" class="f16-btn-entendi" id="f18-btn-ir-detetive">
                Entendi! Vamos praticar ▶
              </button>
            </div>
          </div>
        </div>
      `;

      vincularBotaoOuvir();

      const oldD = document.getElementById('f18-emp-old-d');
      const oldU = document.getElementById('f18-emp-old-u');
      const novoD = document.getElementById('f18-emp-novo-d');
      const novoU = document.getElementById('f18-emp-novo-u');
      const resD = document.getElementById('f18-emp-res-d');
      const resU = document.getElementById('f18-emp-res-u');
      const barraEmp = document.getElementById('f18-barra-emprestada');
      const cubosGanhos = document.getElementById('f18-dez-cubos-ganhos');
      const legenda = document.getElementById('f18-demo-emp-legenda');

      function rodarAnimacaoEmprestimo() {
        oldD.classList.remove('riscado');
        oldU.classList.remove('riscado');
        novoD.classList.remove('visivel');
        novoU.classList.remove('visivel');
        barraEmp.classList.remove('enviada');
        cubosGanhos.classList.remove('recebida');
        resU.textContent = '?';
        resD.textContent = '?';
        legenda.innerHTML = '1º) De <strong>2</strong> unidades não dá para tirar <strong>7</strong>!';

        setTimeout(() => {
          if (!faseEstaAtiva()) return;
          tocarSom('alavanca');
          oldD.classList.add('riscado');
          oldU.classList.add('riscado');
          novoD.classList.add('visivel');
          novoU.classList.add('visivel');
          barraEmp.classList.add('enviada');
          cubosGanhos.classList.add('recebida');
          legenda.innerHTML = '2º) Pedimos <strong>1 dezena</strong> emprestada: o 4 vira <strong>3</strong> e o 2 vira <strong>12</strong>!';
        }, 800);

        setTimeout(() => {
          if (!faseEstaAtiva()) return;
          tocarSom('acerto');
          resU.textContent = '5';
          resD.textContent = '2';
          legenda.innerHTML = '3º) Agora sim: <strong>12 - 7 = 5</strong> e <strong>3 - 1 = 2</strong>. Resultado: <strong>25</strong>!';
        }, 2300);
      }

      document.getElementById('f18-btn-ver-emprestimo').onclick = rodarAnimacaoEmprestimo;

      const textoFala =
        'Na subtração, se o número de cima da Unidade for menor que o de baixo, precisamos pedir emprestado! Em 42 menos 17, não dá para tirar 7 de 2. Então pegamos 1 dezena emprestada do 4, que vira 3, e ganhamos 10 unidades, fazendo o 2 virar 12! Aí fazemos 12 menos 7 igual a 5, e 3 menos 1 igual a 2!';

      document.getElementById('f18-btn-ouvir-emp').onclick = () => {
        rodarAnimacaoEmprestimo();
        falar(textoFala);
      };

      document.getElementById('f18-btn-ir-detetive').onclick = () => {
        if (bloqueado) return;
        bloquearInteracao();
        pararFala();
        etapaAtual++;
        renderizarEtapa();
      };

      rodarAnimacaoEmprestimo();
      falar(textoFala);
    }

    /* ========================================================================
       ETAPA 5: JOGO 4 - DETETIVE DO EMPRÉSTIMO 🕵️
       ======================================================================== */
    function renderizarDetetiveEmprestimo() {
      prepararNovaEtapa();

      const casos = [
        {
          a: 54,
          b: 27,
          precisa: true,
          explicacao: 'Na unidade temos 4 - 7. Como 4 é menor que 7, precisamos pedir emprestado!'
        },
        {
          a: 87,
          b: 23,
          precisa: false,
          explicacao: 'Na unidade temos 7 - 3. Como 7 é maior que 3, dá para tirar direto sem emprestar!'
        },
        {
          a: 142,
          b: 38,
          precisa: true,
          explicacao: 'Na unidade temos 2 - 8. Como 2 é menor que 8, precisamos pedir emprestado da dezena!'
        },
        {
          a: 269,
          b: 145,
          precisa: false,
          explicacao: 'Na unidade temos 9 - 5. Como 9 é maior que 5, não precisa pedir emprestado!'
        }
      ];

      let idxCaso = 0;

      function mostrarCaso() {
        if (!faseEstaAtiva()) return;
        const c = casos[idxCaso];
        desbloquearInteracao();

        const uTop = c.a % 10;
        const uBot = c.b % 10;

        area.innerHTML = `
          <div class="fase-container f16-wrapper f18-wrapper">
            <div class="f16-cartao f18-cartao">
              ${renderizarTopoInterno()}
              <div class="f16-enunciado">🕵️ Detetive do Empréstimo (${idxCaso + 1} de ${casos.length})</div>

              <div class="f18-detetive-lupa-box">
                <div class="f18-detetive-conta">
                  <div class="f18-det-num">${c.a}</div>
                  <div class="f18-det-num">- ${c.b}</div>
                  <div class="f18-det-linha"></div>
                </div>
                <div class="f18-detetive-dica-u">
                  🔍 Olhe as Unidades: <strong>${uTop}</strong> menos <strong>${uBot}</strong>
                </div>
              </div>

              <div class="f18-detetive-pergunta">
                Precisamos pedir emprestado para resolver esta conta?
              </div>

              <div class="f18-detetive-botoes">
                <button type="button" class="f18-btn-det sim" id="f18-det-sim">
                  ✅ Sim, precisa!
                </button>
                <button type="button" class="f18-btn-det nao" id="f18-det-nao">
                  ❌ Não precisa!
                </button>
              </div>

              <div class="corrida-barra-status" id="f18-detetive-status">
                Compare o algarismo de cima com o de baixo na Unidade!
              </div>
            </div>
          </div>
        `;

        vincularBotaoOuvir();
        const statusEl = document.getElementById('f18-detetive-status');

        function responderDetetive(respostaSim) {
          if (bloqueado) return;
          const acertou = respostaSim === c.precisa;

          if (acertou) {
            bloquearInteracao();
            tocarSom('acerto');
            statusEl.innerHTML = `🎯 Isso mesmo! ${c.explicacao}`;
            falar(`Isso mesmo! ${c.explicacao}`, () => {
              setTimeout(() => {
                if (!faseEstaAtiva()) return;
                idxCaso++;
                if (idxCaso < casos.length) {
                  mostrarCaso();
                } else {
                  etapaAtual++;
                  renderizarEtapa();
                }
              }, 750);
            });
          } else {
            tocarSom('erro');
            statusEl.innerHTML = `🕵️ Atenção na lupa! Compare <strong>${uTop}</strong> com <strong>${uBot}</strong>: ${uTop < uBot ? `${uTop} é menor que ${uBot}` : `${uTop} é maior que ${uBot}`}.`;
            falar(`Olhe com a lupa para a unidade: ${uTop} e ${uBot}. ${uTop < uBot ? 'Como o de cima é menor, precisa pedir emprestado!' : 'Como o de cima é maior, não precisa pedir emprestado!'}`);
          }
        }

        document.getElementById('f18-det-sim').onclick = () => responderDetetive(true);
        document.getElementById('f18-det-nao').onclick = () => responderDetetive(false);

        falar(`Detetive do Empréstimo! Na conta ${c.a} menos ${c.b}, precisamos pedir emprestado?`);
      }

      mostrarCaso();
    }

    /* ========================================================================
       ETAPA 6: JOGO 3 - COFRE DOS NÚMEROS 🔓 (PEDIR EMPRESTADO E ABRIR BAÚS)
       ======================================================================== */
    function renderizarCofreNumeros() {
      prepararNovaEtapa();

      const cofres = [
        { a: 63, b: 27, opcoes: [36, 44, 46] },
        { a: 82, b: 45, opcoes: [43, 37, 47] },
        { a: 151, b: 28, opcoes: [123, 137, 133] }
      ];

      let idxCofre = 0;

      function montarCofre() {
        if (!faseEstaAtiva()) return;
        const cf = cofres[idxCofre];
        let emprestou = false;
        desbloquearInteracao();

        const centena = Math.floor(cf.a / 100);
        const dezenaOrig = Math.floor((cf.a % 100) / 10);
        const unidadeOrig = cf.a % 10;

        const centenaB = Math.floor(cf.b / 100);
        const dezenaB = Math.floor((cf.b % 100) / 10);
        const unidadeB = cf.b % 10;

        const resultadoCorreto = cf.a - cf.b;

        area.innerHTML = `
          <div class="fase-container f16-wrapper f18-wrapper">
            <div class="f16-cartao f18-cartao">
              ${renderizarTopoInterno()}
              <div class="f16-enunciado">🔓 Cofre dos Números (Baú ${idxCofre + 1} de ${cofres.length})</div>

              <div class="f18-baus-progresso">
                ${cofres
                  .map((_, i) => `<span class="f18-bau-icone ${i < idxCofre ? 'aberto' : ''}">${i < idxCofre ? '💎' : '🔒'}</span>`)
                  .join('')}
              </div>

              <div class="f18-cofre-painel">
                <div class="f18-conta-armada-jogo cofre">
                  <div class="f18-linha-cabecalho">
                    <span></span>
                    ${centena > 0 ? '<span class="f18-tag-col c">C</span>' : ''}
                    <span class="f18-tag-col d">D</span>
                    <span class="f18-tag-col u">U</span>
                  </div>

                  <div class="f18-linha-reserva">
                    <span></span>
                    ${centena > 0 ? '<span></span>' : ''}
                    <span class="f18-novo-topo-d" id="f18-cofre-topo-d">${dezenaOrig - 1}</span>
                    <span class="f18-novo-topo-u" id="f18-cofre-topo-u">${unidadeOrig + 10}</span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span></span>
                    ${centena > 0 ? `<span>${centena}</span>` : ''}
                    <span id="f18-cofre-d">${dezenaOrig}</span>
                    <span id="f18-cofre-u">${unidadeOrig}</span>
                  </div>

                  <div class="f18-linha-parcela">
                    <span class="sinal">-</span>
                    ${centena > 0 ? `<span>${centenaB > 0 ? centenaB : ''}</span>` : ''}
                    <span>${dezenaB}</span>
                    <span>${unidadeB}</span>
                  </div>

                  <div class="f18-traco-conta"></div>

                  <div class="f18-linha-resultado">
                    <span></span>
                    ${centena > 0 ? `<span id="f18-cofre-res-c">?</span>` : ''}
                    <span id="f18-cofre-res-d">?</span>
                    <span id="f18-cofre-res-u">?</span>
                  </div>
                </div>

                <div class="f18-cofre-controles">
                  <button type="button" class="f18-btn-emprestar-cofre" id="f18-btn-emprestar-cofre">
                    🟩➡️🟨 Pedir 1 Dezena Emprestada
                  </button>

                  <div class="f18-cofre-senha oculto" id="f18-cofre-senha">
                    <div class="f18-senha-titulo">Qual é a senha (resultado de ${cf.a} - ${cf.b})?</div>
                    <div class="f18-botoes-res">
                      ${cf.opcoes
                        .map((op) => `<button type="button" class="f18-btn-opcao" data-val="${op}">${op}</button>`)
                        .join('')}
                    </div>
                  </div>
                </div>
              </div>

              <div class="corrida-barra-status" id="f18-cofre-status">
                Não dá para tirar <strong>${unidadeB}</strong> de <strong>${unidadeOrig}</strong>! Toque no botão para pedir 1 dezena emprestada.
              </div>
            </div>
          </div>
        `;

        vincularBotaoOuvir();

        const btnEmprestar = document.getElementById('f18-btn-emprestar-cofre');
        const senhaBox = document.getElementById('f18-cofre-senha');
        const statusEl = document.getElementById('f18-cofre-status');

        btnEmprestar.onclick = () => {
          if (bloqueado || emprestou) return;
          emprestou = true;
          tocarSom('alavanca');

          document.getElementById('f18-cofre-d').classList.add('riscado');
          document.getElementById('f18-cofre-u').classList.add('riscado');
          document.getElementById('f18-cofre-topo-d').classList.add('visivel');
          document.getElementById('f18-cofre-topo-u').classList.add('visivel');

          btnEmprestar.disabled = true;
          btnEmprestar.innerHTML = `✅ Emprestado! Agora temos ${unidadeOrig + 10} unidades`;
          senhaBox.classList.remove('oculto');

          statusEl.innerHTML = `Agora calcule: <strong>${unidadeOrig + 10} - ${unidadeB}</strong> na unidade e toque na senha do cofre!`;
          falar(`Pronto! Agora temos ${unidadeOrig + 10} menos ${unidadeB} na unidade. Qual é o resultado da conta?`);
        };

        senhaBox.querySelectorAll('.f18-btn-opcao').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (bloqueado) return;
            const val = Number(btn.dataset.val);

            if (val === resultadoCorreto) {
              bloquearInteracao();
              tocarSom('cofre');
              btn.classList.add('correto');

              if (centena > 0) {
                document.getElementById('f18-cofre-res-c').textContent = Math.floor(resultadoCorreto / 100);
              }
              document.getElementById('f18-cofre-res-d').textContent = Math.floor((resultadoCorreto % 100) / 10);
              document.getElementById('f18-cofre-res-u').textContent = resultadoCorreto % 10;

              statusEl.innerHTML = `🔓 Baú destrancado! <strong>${cf.a} - ${cf.b} = ${resultadoCorreto}</strong>!`;

              const falaSucesso =
                idxCofre === cofres.length - 1
                  ? `Baú aberto! ${cf.a} menos ${cf.b} é igual a ${resultadoCorreto}! Você abriu todos os cofres e concluiu a Fase 18!`
                  : `Cofre aberto! ${cf.a} menos ${cf.b} é igual a ${resultadoCorreto}! Vamos para o próximo baú!`;

              falar(falaSucesso, () => {
                setTimeout(() => {
                  if (!faseEstaAtiva()) return;
                  idxCofre++;
                  if (idxCofre < cofres.length) {
                    montarCofre();
                  } else {
                    etapaAtual++;
                    renderizarEtapa();
                  }
                }, 850);
              });
            } else {
              tocarSom('erro');
              btn.classList.add('errado');
              setTimeout(() => btn.classList.remove('errado'), 450);
              falar(`Senha incorreta! Lembre-se de subtrair ${unidadeOrig + 10} menos ${unidadeB} na unidade e ${dezenaOrig - 1} menos ${dezenaB} na dezena!`);
            }
          });
        });

        falar(`Cofre dos Números! Temos ${cf.a} menos ${cf.b}. Como ${unidadeOrig} é menor que ${unidadeB}, peça uma dezena emprestada para abrir o cofre!`);
      }

      montarCofre();
    }

    /* ========================================================================
       CONTROLE DE FLUXO DAS 6 ETAPAS
       ======================================================================== */
    function renderizarEtapa() {
      if (!faseEstaAtiva()) return;

      if (etapaAtual === 0) {
        renderizarExplicacaoVaiUm();
      } else if (etapaAtual === 1) {
        renderizarFabricaTrocas();
      } else if (etapaAtual === 2) {
        renderizarConstrutoresNumeros();
      } else if (etapaAtual === 3) {
        renderizarExplicacaoEmprestimo();
      } else if (etapaAtual === 4) {
        renderizarDetetiveEmprestimo();
      } else if (etapaAtual === 5) {
        renderizarCofreNumeros();
      } else {
        prepararNovaEtapa();
        removerFundoFase18();
        if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
          Jogo.concluirFase();
        } else {
          const btnMapa = document.querySelector('#btn-mapa');
          if (btnMapa) btnMapa.click();
        }
      }
    }

    renderizarEtapa();
  }
};