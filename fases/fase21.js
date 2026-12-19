/* ============================================================================
   FASE 21: SEQUÊNCIAS NUMÉRICAS (2º ANO)
   Crescentes e decrescentes com intervalos variados (2, 3, 5, 10, 100),
   descoberta de regras, termos ausentes, correção de erros e construção.
   ============================================================================ */
window.Fases = window.Fases || {};

window.Fases[21] = (function () {
  const STORAGE_CHECKPOINT_KEY = 'amb_2ano_fase21_checkpoint_v1';

  let containerRaiz = null;
  let etapaAtual = 0; // 0 = Abertura, 1 = Detetive, 2 = Castelo, 3 = Robô, 4 = Mapa, 5 = Lab, 6 = Revisão, 7 = Conclusão
  let falaIdAtual = 0;
  let timerAvancoAtual = null;
  let timerDemoAtual = null;
  let timerGlobal = null;
  let textoFalaAtual = '';
  let ultimaFala = '';
  let audioAtivo = true;

  const revisadasFase21 = new Set();

  function limparTimerGlobal() {
    if (timerGlobal) {
      clearInterval(timerGlobal);
      timerGlobal = null;
    }
    if (timerAvancoAtual) {
      clearTimeout(timerAvancoAtual);
      timerAvancoAtual = null;
    }
    if (timerDemoAtual) {
      clearInterval(timerDemoAtual);
      timerDemoAtual = null;
    }
  }

  function pararFala() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) mascoteFase.classList.remove('falando');
  }

  // 1. Sempre usar o Jogo.definirInstrucao do main.js (atualiza o alto-falante do topo + pula a coruja)
  function falar(texto, aoTerminar = null) {
    if (!audioAtivo) return;
    textoFalaAtual = texto;
    ultimaFala = texto;
    if (typeof Jogo !== 'undefined' && typeof Jogo.definirInstrucao === 'function') {
      Jogo.definirInstrucao(texto, true, aoTerminar);
    } else if (typeof Jogo !== 'undefined' && typeof Jogo.falar === 'function') {
      Jogo.falar(texto, aoTerminar);
    }
  }

  function pararFala() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteFase) mascoteFase.classList.remove('falando');
  }

  function obterContainer() {
    return (
      containerRaiz ||
      document.getElementById('jogo-container') ||
      document.getElementById('app') ||
      document.body
    );
  }

  function criarLayoutBase(titulo, subtitulo) {
    limparTimerGlobal();
    const container = obterContainer();
    container.innerHTML = `
      <div class="f21-wrapper">
        <div class="f21-topo">
          <div class="f21-badge">Fase 21 • Sequências</div>
          <button type="button" class="f21-btn-audio" id="f21-btn-ouvir">
            🔊 Ouvir de novo
          </button>
        </div>
        <h2 class="f21-titulo">${titulo}</h2>
        <div class="f21-subtitulo">${subtitulo}</div>
        <div class="f21-palco" id="f21-palco"></div>
        <div class="f21-status" id="f21-status"></div>
      </div>
    `;
    const palco = container.querySelector('#f21-palco');
    const status = container.querySelector('#f21-status');
    const btnOuvir = container.querySelector('#f21-btn-ouvir');
    btnOuvir.addEventListener('click', () => {
      if (btnOuvir.dataset.fala) falar(btnOuvir.dataset.fala);
    });
    return { container, palco, status, btnOuvir };
  }

  function atualizarStatus(el, msg, tipo = '') {
    if (!el) return;
    el.textContent = msg;
    el.className = 'f21-status' + (tipo ? ` ${tipo}` : '');
  }

  function renderizarEtapa() {
    pararFala();
    switch (etapaAtual) {
      case 0:
        renderizarEtapa0Intro();
        break;
      case 1:
        renderizarEtapa1Detetive();
        break;
      case 2:
        renderizarEtapa2Castelo();
        break;
      case 3:
        renderizarEtapa3Robo();
        break;
      case 4:
        renderizarEtapa4Mapa();
        break;
      case 5:
        renderizarEtapa5Laboratorio();
        break;
      case 6:
        renderizarEtapa6Revisao();
        break;
      case 7:
        renderizarEtapa7Conclusao();
        break;
      default:
        etapaAtual = 0;
        renderizarEtapa0Intro();
    }
  }

  /* ========================================================================
     ETAPA 0: EXPLICAÇÃO INICIAL (REVISÃO RÁPIDA + INTERVALOS VARIADOS)
     ======================================================================== */
  function renderizarEtapa0Intro() {
    const exemplos = [
      { rotulo: '+2 em +2 (Crescente)', nums: [12, 14, 16, 18, 20], cor: '#16a34a' },
      { rotulo: '+3 em +3 (Crescente)', nums: [36, 39, 42, 45, 48], cor: '#2563eb' },
      { rotulo: '+5 em +5 (Crescente)', nums: [315, 320, 325, 330, 335], cor: '#9333ea' },
      { rotulo: '-10 em -10 (Decrescente)', nums: [250, 240, 230, 220, 210], cor: '#ea580c' },
      { rotulo: '-100 em -100 (Decrescente)', nums: [900, 800, 700, 600, 500], cor: '#dc2626' }
    ];

    const { palco, status, btnOuvir } = criarLayoutBase(
      '🔢 Sequências Numéricas: Descobrindo o Segredo!',
      '🦉 No 1º ano você já viu números subindo e descendo. Agora vamos descobrir padrões maiores!'
    );

    const textoFala =
      'Bem-vindo à Fase 21! Toda sequência numérica segue uma regra secreta: ela pode crescer somando, ou diminuir subtraindo sempre o mesmo número, como de 2 em 2, 3 em 3, 5 em 5, 10 em 10 ou até de 100 em 100! Toque nos botões para ver os exemplos e depois comece as missões!';
    btnOuvir.dataset.fala = textoFala;
    falar(textoFala);

    palco.innerHTML = `
      <div class="f21-intro-botoes">
        ${exemplos
          .map(
            (ex, i) => `
          <button type="button" class="f21-chip-btn" data-ex="${i}" style="border-color:${ex.cor}; color:${ex.cor}">
            ${ex.rotulo}
          </button>
        `
          )
          .join('')}
      </div>
      <div class="f21-intro-quadro" id="f21-intro-quadro">
        <p class="f21-intro-dica">👆 Toque em uma regra acima para ver a sequência aparecer!</p>
      </div>
      <div class="f21-acoes-rodada">
        <button type="button" class="f21-btn-primario" id="f21-btn-comecar">
          🕵️ Começar o Jogo 1!
        </button>
      </div>
    `;

    const quadro = palco.querySelector('#f21-intro-quadro');
    palco.querySelectorAll('.f21-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = exemplos[Number(btn.dataset.ex)];
        quadro.innerHTML = `
          <div class="f21-intro-rotulo" style="color:${ex.cor}">${ex.rotulo}</div>
          <div class="f21-seq-linha">
            ${ex.nums
              .map(
                (n, idx) => `
              <span class="f21-seq-num" style="border-color:${ex.cor}">${n}</span>
              ${idx < ex.nums.length - 1 ? '<span class="f21-seq-seta">→</span>' : ''}
            `
              )
              .join('')}
          </div>
        `;
        falar(`${ex.rotulo}: ${ex.nums.join(', ')}`);
      });
    });

    atualizarStatus(status, 'Explore os padrões ou clique em Começar!');
    palco.querySelector('#f21-btn-comecar').addEventListener('click', () => {
      etapaAtual = 1;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     JOGO 1: 🕵️ O DETETIVE DOS NÚMEROS (COM LUPA ARRASTÁVEL)
     ======================================================================== */
  function renderizarEtapa1Detetive() {
    const casos = [
      {
        titulo: 'Caso 1 (Aquecimento)',
        seq: [36, 39, 42, 45, 48],
        passo: '+3',
        pergunta: 'Qual é o segredo desta sequência?',
        opcoes: ['Aumenta de 2 em 2', 'Aumenta de 3 em 3', 'Aumenta de 5 em 5'],
        correta: 1,
        especial: false,
        fala: 'Caso 1: arraste a lupa sobre as setinhas para descobrir o segredo entre 36, 39, 42, 45 e 48!'
      },
      {
        titulo: 'Caso 2 (Centenas)',
        seq: [120, 130, 140, 150],
        passo: '+10',
        pergunta: 'Qual é a regra desta sequência?',
        opcoes: ['Aumenta de 5 em 5 (+5)', 'Aumenta de 10 em 10 (+10)', 'Aumenta de 100 em 100 (+100)'],
        correta: 1,
        especial: false,
        fala: 'Caso 2: use a lupa para espiar o segredo entre 120, 130, 140 e 150!'
      },
      {
        titulo: 'Caso 3 (Descida Grande)',
        seq: [900, 800, 700, 600],
        passo: '-100',
        pergunta: 'O que está acontecendo aqui?',
        opcoes: ['Diminui de 10 em 10 (-10)', 'Diminui de 50 em 50 (-50)', 'Diminui de 100 em 100 (-100)'],
        correta: 2,
        especial: false,
        fala: 'Caso 3: 900, 800, 700, 600. Arraste a lupa para descobrir quanto está diminuindo!'
      },
      {
        titulo: 'Caso 4 (Descendo de 5 em 5)',
        seq: [75, 70, 65, 60],
        passo: '-5',
        pergunta: 'Descubra a regra secreta:',
        opcoes: ['Diminui de 5 em 5 (-5)', 'Diminui de 3 em 3 (-3)', 'Aumenta de 5 em 5 (+5)'],
        correta: 0,
        especial: false,
        fala: 'Caso 4: 75, 70, 65, 60. Passe a lupa sobre as setinhas para ver a pista!'
      },
      {
        titulo: '⭐ Desafio Especial do Detetive',
        seq: [140, 145, 150, 155],
        passo: '+5',
        pergunta: 'Descubra a regra e digite os próximos DOIS números!',
        opcoes: ['Diminui de 5 em 5 (-5)', 'Aumenta de 5 em 5 (+5)', 'Aumenta de 10 em 10 (+10)'],
        correta: 1,
        especial: true,
        prox1: 160,
        prox2: 165,
        fala: 'Desafio especial! Use a lupa em 140, 145, 150, 155, escolha a regra e digite os dois próximos números!'
      }
    ];

    let idx = 0;

    const { palco, status, btnOuvir } = criarLayoutBase(
      '🕵️ O Detetive dos Números',
      '🦉 Arraste a lupa sobre as setinhas para enxergar a pista secreta!'
    );

    function ativarLupaArrastavel() {
      const area = palco.querySelector('#f21-lupa-palco');
      const lupa = palco.querySelector('#f21-lupa-btn');
      const pistas = [...palco.querySelectorAll('.f21-pista-oculta')];
      if (!area || !lupa) return;

      let arrastando = false;
      let offsetX = 0;
      let offsetY = 0;

      function checarPistas() {
        const lupaRect = lupa.getBoundingClientRect();
        const lx = lupaRect.left + lupaRect.width / 2;
        const ly = lupaRect.top + lupaRect.height / 2;

        pistas.forEach((pista) => {
          const wrapRect = pista.parentElement.getBoundingClientRect();
          const px = wrapRect.left + wrapRect.width / 2;
          const py = wrapRect.top + wrapRect.height / 2;
          const dist = Math.hypot(lx - px, ly - py);
          if (dist < 62) {
            pista.classList.add('revelada');
          } else {
            pista.classList.remove('revelada');
          }
        });
      }

      lupa.addEventListener('pointerdown', (e) => {
        arrastando = true;
        lupa.setPointerCapture(e.pointerId);
        const lupaRect = lupa.getBoundingClientRect();
        offsetX = e.clientX - lupaRect.left;
        offsetY = e.clientY - lupaRect.top;
      });

      lupa.addEventListener('pointermove', (e) => {
        if (!arrastando) return;
        const areaRect = area.getBoundingClientRect();
        let x = e.clientX - areaRect.left - offsetX;
        let y = e.clientY - areaRect.top - offsetY;

        x = Math.max(-10, Math.min(x, areaRect.width - lupa.offsetWidth + 10));
        y = Math.max(-24, Math.min(y, areaRect.height - lupa.offsetHeight + 16));

        lupa.style.left = `${x}px`;
        lupa.style.top = `${y}px`;
        lupa.style.right = 'auto';
        lupa.style.bottom = 'auto';
        checarPistas();
      });

      const soltar = () => {
        arrastando = false;
      };
      lupa.addEventListener('pointerup', soltar);
      lupa.addEventListener('pointercancel', soltar);
    }

    function renderCaso() {
      const c = casos[idx];
      btnOuvir.dataset.fala = c.fala;
      falar(c.fala);

      palco.innerHTML = `
        <div class="f21-detetive-quadro">
          <div class="f21-caso-badge">🔍 ${c.titulo} (${idx + 1}/${casos.length})</div>

          <div class="f21-lupa-palco" id="f21-lupa-palco">
            <div class="f21-seq-linha">
              ${c.seq
                .map(
                  (n, i) => `
                <span class="f21-seq-num">${n}</span>
                ${
                  i < c.seq.length - 1 || c.especial
                    ? `<span class="f21-seq-seta-wrap">
                         <span class="f21-pista-oculta">${c.passo}</span>
                         <span class="f21-seq-seta">→</span>
                       </span>`
                    : ''
                }
              `
                )
                .join('')}
              ${
                c.especial
                  ? `<input type="number" class="f21-seq-input" id="f21-det-p1" placeholder="?" inputmode="numeric">
                     <span class="f21-seq-seta-wrap">
                       <span class="f21-pista-oculta">${c.passo}</span>
                       <span class="f21-seq-seta">→</span>
                     </span>
                     <input type="number" class="f21-seq-input" id="f21-det-p2" placeholder="?" inputmode="numeric">`
                  : ''
              }
            </div>
            <div class="f21-lupa-btn" id="f21-lupa-btn" title="Arraste a lupa!">🔍</div>
            <div class="f21-lupa-dica">👆 Arraste a lupa para cima das setinhas!</div>
          </div>

          <p class="f21-pergunta">${c.pergunta}</p>
          <div class="f21-opcoes-grid">
            ${c.opcoes
              .map(
                (op, i) => `
              <button type="button" class="f21-opcao-btn" data-op="${i}">${op}</button>
            `
              )
              .join('')}
          </div>
          ${
            c.especial
              ? `<button type="button" class="f21-btn-primario" id="f21-det-conferir" style="margin-top:8px;">Conferir Desafio</button>`
              : ''
          }
        </div>
      `;

      ativarLupaArrastavel();

      let regraEscolhida = null;

      palco.querySelectorAll('.f21-opcao-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const op = Number(btn.dataset.op);
          if (c.especial) {
            regraEscolhida = op;
            palco.querySelectorAll('.f21-opcao-btn').forEach((b) => b.classList.remove('selecionado'));
            btn.classList.add('selecionado');
            return;
          }

          if (op === c.correta) {
            atualizarStatus(status, '✅ Isso mesmo, detetive! Você descobriu o segredo!', 'ok');
            falar('Isso mesmo, detetive!');
            timerAvancoAtual = setTimeout(() => {
              idx++;
              if (idx < casos.length) {
                atualizarStatus(status, '');
                renderCaso();
              } else {
                etapaAtual = 2;
                renderizarEtapa();
              }
            }, 900);
          } else {
            atualizarStatus(status, '🤔 Quase! Arraste a lupa sobre as setinhas para conferir a pista.', 'erro');
            falar('Quase! Arraste a lupa sobre as setinhas para conferir a pista.');
          }
        });
      });

      if (c.especial) {
        palco.querySelector('#f21-det-conferir').addEventListener('click', () => {
          const p1 = Number(palco.querySelector('#f21-det-p1').value);
          const p2 = Number(palco.querySelector('#f21-det-p2').value);
          if (regraEscolhida === c.correta && p1 === c.prox1 && p2 === c.prox2) {
            atualizarStatus(status, '🎉 Incrível! Regra +5 e próximos números: 160 e 165!', 'ok');
            falar('Incrível! Você resolveu o desafio especial! Vamos ao Castelo dos Números Secretos!');
            timerAvancoAtual = setTimeout(() => {
              etapaAtual = 2;
              renderizarEtapa();
            }, 1300);
          } else {
            atualizarStatus(status, 'Verifique a regra com a lupa e os dois próximos números (140, 145, 150, 155, ?, ?).', 'erro');
            falar('Verifique a regra com a lupa e os dois próximos números.');
          }
        });
      }
    }

    renderCaso();
  }

  /* ========================================================================
     JOGO 2: 🏰 O CASTELO DOS NÚMEROS SECRETOS
     ======================================================================== */
  function renderizarEtapa2Castelo() {
    const desafios = [
      {
        titulo: 'Porta do Pátio (Início e Fim)',
        itens: [null, 235, 245, 255, null],
        respostas: [225, 265],
        dica: 'A sequência cresce de 10 em 10.',
        fala: 'Castelo dos Números Secretos! Descubra os números das portas trancadas: vazio, 235, 245, 255, vazio.'
      },
      {
        titulo: 'Torre do Meio',
        itens: [310, null, 320, null, 330],
        respostas: [315, 325],
        dica: 'A sequência cresce de 5 em 5.',
        fala: 'Agora na Torre do Meio: 310, vazio, 320, vazio, 330. A sequência cresce de 5 em 5!'
      },
      {
        titulo: '⭐ Desafio Avançado do Castelo',
        itens: [null, null, 420, 520, 620],
        respostas: [220, 320],
        dica: 'Observe o final: 420 → 520 → 620 (+100). Volte de 100 em 100!',
        fala: 'Desafio avançado! Vazio, vazio, 420, 520, 620. Volte de 100 em 100 para abrir as portas!'
      }
    ];

    let idx = 0;

    const { palco, status, btnOuvir } = criarLayoutBase(
      '🏰 O Castelo dos Números Secretos',
      '🦉 Toque nas portas trancadas e digite os números que faltam!'
    );

    function renderDesafio() {
      const d = desafios[idx];
      let inputAtivo = null;
      btnOuvir.dataset.fala = d.fala;
      falar(d.fala);

      let respCounter = 0;
      const portasHTML = d.itens
        .map((val) => {
          if (val !== null) {
            return `<div class="f21-porta aberta"><span>${val}</span></div>`;
          }
          const rIdx = respCounter++;
          return `
            <div class="f21-porta trancada" data-ridx="${rIdx}">
              <span class="f21-cadeado">🔒</span>
              <input type="number" class="f21-porta-input" data-ridx="${rIdx}" placeholder="?" inputmode="numeric">
            </div>
          `;
        })
        .join('');

      palco.innerHTML = `
        <div class="f21-caso-badge">🏰 ${d.titulo} (${idx + 1}/${desafios.length})</div>
        <p class="f21-dica-texto">💡 Dica: ${d.dica}</p>
        <div class="f21-portas-grid">${portasHTML}</div>
        <div class="f21-teclado-num">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
            .map((n) => `<button type="button" class="f21-tecla" data-dig="${n}">${n}</button>`)
            .join('')}
          <button type="button" class="f21-tecla limpar" data-dig="limpar">⌫</button>
        </div>
        <button type="button" class="f21-btn-primario" id="f21-castelo-abrir">🔑 Abrir Portas</button>
      `;

      const inputs = [...palco.querySelectorAll('.f21-porta-input')];
      if (inputs.length) {
        inputAtivo = inputs[0];
        inputAtivo.focus();
      }
      inputs.forEach((inp) => {
        inp.addEventListener('focus', () => (inputAtivo = inp));
      });

      palco.querySelectorAll('.f21-tecla').forEach((tecla) => {
        tecla.addEventListener('click', () => {
          if (!inputAtivo) return;
          const dig = tecla.dataset.dig;
          if (dig === 'limpar') {
            inputAtivo.value = inputAtivo.value.slice(0, -1);
          } else if (inputAtivo.value.length < 4) {
            inputAtivo.value += dig;
          }
        });
      });

      palco.querySelector('#f21-castelo-abrir').addEventListener('click', () => {
        let todosCertos = true;
        inputs.forEach((inp, rIdx) => {
          const val = Number(inp.value);
          const porta = inp.closest('.f21-porta');
          if (val === d.respostas[rIdx]) {
            porta.classList.remove('trancada');
            porta.classList.add('aberta');
            porta.querySelector('.f21-cadeado').textContent = '⭐';
          } else {
            todosCertos = false;
            porta.classList.add('erro');
            setTimeout(() => porta.classList.remove('erro'), 500);
          }
        });

        if (todosCertos) {
          atualizarStatus(status, '⭐ Todas as portas se abriram!', 'ok');
          falar('Muito bem! Todas as portas se abriram!');
          timerAvancoAtual = setTimeout(() => {
            idx++;
            if (idx < desafios.length) {
              atualizarStatus(status, '');
              renderDesafio();
            } else {
              etapaAtual = 3;
              renderizarEtapa();
            }
          }, 1100);
        } else {
          atualizarStatus(status, '🔒 Alguma porta continua trancada. Confira a dica!', 'erro');
          falar('Alguma porta continua trancada. Tente de novo!');
        }
      });
    }

    renderDesafio();
  }

  /* ========================================================================
     JOGO 3: 🤖 O ROBÔ DESPROGRAMADO (2 AÇÕES: ACHAR O ERRO + CORRIGIR)
     ======================================================================== */
  function renderizarEtapa3Robo() {
    const rodadas = [
      { seq: [20, 25, 30, 36, 40, 45], erroIdx: 3, correto: 35, regra: '+5' },
      { seq: [100, 200, 300, 450, 500], erroIdx: 3, correto: 400, regra: '+100' },
      { seq: [90, 87, 84, 80, 78], erroIdx: 3, correto: 81, regra: '-3' },
      { seq: [250, 240, 230, 220, 215, 200], erroIdx: 4, correto: 210, regra: '-10' }
    ];

    let idx = 0;

    const { palco, status, btnOuvir } = criarLayoutBase(
      '🤖 O Robô Desprogramado',
      '🦉 Nosso robô cometeu um erro! Toque no número errado e depois digite o correto.'
    );

    function renderRodada() {
      const r = rodadas[idx];
      let achouErro = false;
      const fala = `Rodada ${idx + 1}: encontre o número errado na sequência do robô!`;
      btnOuvir.dataset.fala = fala;
      falar(fala);

      palco.innerHTML = `
        <div class="f21-caso-badge">🤖 Robô ${idx + 1}/${rodadas.length} • Passo 1: Toque no erro</div>
        <div class="f21-robo-seq">
          ${r.seq
            .map(
              (n, i) => `
            <button type="button" class="f21-robo-num" data-i="${i}">${n}</button>
          `
            )
            .join('')}
        </div>
        <div class="f21-robo-correcao" id="f21-robo-correcao" style="display:none;">
          <p class="f21-pergunta">Passo 2: Qual número deveria estar no lugar?</p>
          <input type="number" class="f21-seq-input" id="f21-robo-input" placeholder="?" inputmode="numeric">
          <button type="button" class="f21-btn-primario" id="f21-robo-consertar">🔧 Consertar Robô</button>
        </div>
      `;

      const areaCorrecao = palco.querySelector('#f21-robo-correcao');

      palco.querySelectorAll('.f21-robo-num').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (achouErro) return;
          const i = Number(btn.dataset.i);
          if (i === r.erroIdx) {
            achouErro = true;
            btn.classList.add('erro-encontrado');
            areaCorrecao.style.display = 'flex';
            atualizarStatus(status, '✅ Achou o erro! Agora digite o número correto!', 'ok');
            falar('Você achou o erro! Agora digite o número correto!');
            palco.querySelector('#f21-robo-input').focus();
          } else {
            btn.classList.add('tremor');
            setTimeout(() => btn.classList.remove('tremor'), 400);
            atualizarStatus(status, 'Esse número está certo! Procure o que quebra o padrão.', 'erro');
          }
        });
      });

      palco.querySelector('#f21-robo-consertar').addEventListener('click', () => {
        const val = Number(palco.querySelector('#f21-robo-input').value);
        if (val === r.correto) {
          const btnErrado = palco.querySelector(`.f21-robo-num[data-i="${r.erroIdx}"]`);
          btnErrado.textContent = r.correto;
          btnErrado.classList.remove('erro-encontrado');
          btnErrado.classList.add('corrigido');
          atualizarStatus(status, `🎉 Robô consertado! A regra era ${r.regra}!`, 'ok');
          falar(`Muito bem! Robô consertado! O número correto era ${r.correto}!`);
          timerAvancoAtual = setTimeout(() => {
            idx++;
            if (idx < rodadas.length) {
              atualizarStatus(status, '');
              renderRodada();
            } else {
              etapaAtual = 4;
              renderizarEtapa();
            }
          }, 1200);
        } else {
          atualizarStatus(status, `Quase! A regra da sequência é ${r.regra}. Tente de novo!`, 'erro');
        }
      });
    }

    renderRodada();
  }

  /* ========================================================================
     JOGO 4: 🏴‍☠️ O MAPA DO TESOURO NUMÉRICO
     ======================================================================== */
  function renderizarEtapa4Mapa() {
    const mapas = [
      {
        titulo: 'Ilha do +5',
        pista: 'Comece em 315 e avance de 5 em 5 até o baú!',
        caminho: [315, 320, 325, 330, 335],
        falsos: [322, 328, 340],
        tipo: 'caminho',
        fala: 'O pirata deixou uma pista: comece no número 315 e avance de 5 em 5 até encontrar o tesouro!'
      },
      {
        titulo: '⭐ Desafio Avançado: Ilha do -100',
        pista: '850 → 750 → 650 → ? → ? (encontre os dois próximos números!)',
        inicio: [850, 750, 650],
        prox1: 550,
        prox2: 450,
        tipo: 'avancado',
        fala: 'Desafio avançado! 850, 750, 650. Digite as duas próximas posições do mapa!'
      }
    ];

    let idx = 0;

    const { palco, status, btnOuvir } = criarLayoutBase(
      '🏴‍☠️ O Mapa do Tesouro Numérico',
      '🦉 Siga a sequência certa para não cair em armadilhas!'
    );

    function renderMapa() {
      const m = mapas[idx];
      btnOuvir.dataset.fala = m.fala;
      falar(m.fala);

      if (m.tipo === 'caminho') {
        let passoAtual = 1;
        const opcoesEmbaralhadas = [...m.caminho.slice(1), ...m.falsos].sort(() => Math.random() - 0.5);

        palco.innerHTML = `
          <div class="f21-caso-badge">🏴‍☠️ ${m.titulo}</div>
          <p class="f21-pergunta">${m.pista}</p>
          <div class="f21-trilha" id="f21-trilha">
            <span class="f21-trilha-no ativo">${m.caminho[0]}</span>
            ${m.caminho
              .slice(1)
              .map(() => `<span class="f21-seq-seta">→</span><span class="f21-trilha-no">?</span>`)
              .join('')}
            <span class="f21-bau">🧰</span>
          </div>
          <div class="f21-opcoes-mapa">
            ${opcoesEmbaralhadas
              .map((n) => `<button type="button" class="f21-pedra-btn" data-n="${n}">${n}</button>`)
              .join('')}
          </div>
        `;

        palco.querySelectorAll('.f21-pedra-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const n = Number(btn.dataset.n);
            const esperado = m.caminho[passoAtual];
            if (n === esperado) {
              btn.classList.add('certa');
              btn.disabled = true;
              const nos = palco.querySelectorAll('.f21-trilha-no');
              nos[passoAtual].textContent = n;
              nos[passoAtual].classList.add('ativo');
              passoAtual++;
              if (passoAtual === m.caminho.length) {
                atualizarStatus(status, '🎉 Você encontrou o caminho do tesouro!', 'ok');
                falar('Você encontrou o caminho do tesouro!');
                timerAvancoAtual = setTimeout(() => {
                  idx++;
                  atualizarStatus(status, '');
                  renderMapa();
                }, 1100);
              }
            } else {
              btn.classList.add('armadilha');
              setTimeout(() => btn.classList.remove('armadilha'), 500);
              atualizarStatus(status, `Armadilha! Depois de ${m.caminho[passoAtual - 1]}, some +5!`, 'erro');
            }
          });
        });
      } else {
        palco.innerHTML = `
          <div class="f21-caso-badge">🏴‍☠️ ${m.titulo}</div>
          <p class="f21-pergunta">${m.pista}</p>
          <div class="f21-seq-linha">
            ${m.inicio.map((n) => `<span class="f21-seq-num">${n}</span><span class="f21-seq-seta">→</span>`).join('')}
            <input type="number" class="f21-seq-input" id="f21-mapa-p1" placeholder="?" inputmode="numeric">
            <span class="f21-seq-seta">→</span>
            <input type="number" class="f21-seq-input" id="f21-mapa-p2" placeholder="?" inputmode="numeric">
          </div>
          <button type="button" class="f21-btn-primario" id="f21-mapa-abrir" style="margin-top:10px;">
            💎 Abrir o Baú!
          </button>
        `;

        palco.querySelector('#f21-mapa-abrir').addEventListener('click', () => {
          const p1 = Number(palco.querySelector('#f21-mapa-p1').value);
          const p2 = Number(palco.querySelector('#f21-mapa-p2').value);
          if (p1 === m.prox1 && p2 === m.prox2) {
            atualizarStatus(status, '💎 Tesouro encontrado! 550 e 450!', 'ok');
            falar('Tesouro encontrado! Agora vamos para o Laboratório das Sequências!');
            timerAvancoAtual = setTimeout(() => {
              etapaAtual = 5;
              renderizarEtapa();
            }, 1300);
          } else {
            atualizarStatus(status, 'Dica: diminua de 100 em 100 a partir do 650!', 'erro');
          }
        });
      }
    }

    renderMapa();
  }

  /* ========================================================================
     JOGO 5: 🧙 O LABORATÓRIO DAS SEQUÊNCIAS (LIVRE + DESAFIO ESPECIAL)
     ======================================================================== */
  function renderizarEtapa5Laboratorio() {
    const alvo = [615, 620, 625, 630];
    const { palco, status, btnOuvir } = criarLayoutBase(
      '🧙 O Laboratório das Sequências',
      '🦉 Programe a máquina mágica! No desafio final, reproduza a sequência: 615 → 620 → 625 → 630.'
    );

    const fala =
      'Laboratório das Sequências! Ajuste o número inicial, a direção e o intervalo para gerar sequências. Quando estiver pronto, tente reproduzir 615, 620, 625, 630!';
    btnOuvir.dataset.fala = fala;
    falar(fala);

    palco.innerHTML = `
      <div class="f21-lab-controles">
        <label class="f21-lab-campo">
          <span>1. Número inicial (0 a 900)</span>
          <input type="number" id="f21-lab-inicio" min="0" max="900" value="350" class="f21-seq-input">
        </label>
        <label class="f21-lab-campo">
          <span>2. Direção</span>
          <select id="f21-lab-direcao" class="f21-lab-select">
            <option value="1">⬆️ Crescente (+)</option>
            <option value="-1" selected>⬇️ Decrescente (-)</option>
          </select>
        </label>
        <label class="f21-lab-campo">
          <span>3. Intervalo</span>
          <select id="f21-lab-intervalo" class="f21-lab-select">
            <option value="2">de 2 em 2</option>
            <option value="3">de 3 em 3</option>
            <option value="5">de 5 em 5</option>
            <option value="10" selected>de 10 em 10</option>
            <option value="100">de 100 em 100</option>
          </select>
        </label>
      </div>

      <div class="f21-acoes-rodada">
        <button type="button" class="f21-btn-primario" id="f21-lab-gerar">⚙️ Gerar Sequência!</button>
      </div>

      <div class="f21-lab-visor" id="f21-lab-visor">
        <span class="f21-intro-dica">Ajuste os controles e clique em Gerar Sequência!</span>
      </div>

      <div class="f21-lab-desafio">
        🎯 <strong>Desafio Especial:</strong> Programe a máquina para gerar <strong>615 → 620 → 625 → 630</strong>
      </div>

      <div class="f21-acoes-rodada">
        <button type="button" class="f21-btn-secundario" id="f21-lab-revisao">📚 Ir para a Revisão ➜</button>
      </div>
    `;

    const visor = palco.querySelector('#f21-lab-visor');
    palco.querySelector('#f21-lab-gerar').addEventListener('click', () => {
      const inicio = Number(palco.querySelector('#f21-lab-inicio').value) || 0;
      const dir = Number(palco.querySelector('#f21-lab-direcao').value);
      const step = Number(palco.querySelector('#f21-lab-intervalo').value);
      const gerados = [0, 1, 2, 3, 4].map((k) => inicio + dir * step * k);

      visor.innerHTML = `
        <div class="f21-seq-linha">
          ${gerados
            .map(
              (n, i) => `
            <span class="f21-seq-num">${n}</span>
            ${i < gerados.length - 1 ? '<span class="f21-seq-seta">→</span>' : ''}
          `
            )
            .join('')}
        </div>
      `;

      const acertouDesafio =
        gerados[0] === alvo[0] &&
        gerados[1] === alvo[1] &&
        gerados[2] === alvo[2] &&
        gerados[3] === alvo[3];

      if (acertouDesafio) {
        atualizarStatus(status, '🎉 Você completou o Desafio Especial (615, +5, crescente)!', 'ok');
        falar('Fantástico! Você programou a máquina exatamente para o desafio especial!');
      } else {
        atualizarStatus(status, `Sequência gerada! Regra: ${dir > 0 ? '+' : '-'}${step}`);
      }
    });

    palco.querySelector('#f21-lab-revisao').addEventListener('click', () => {
      etapaAtual = 6;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     ETAPA 6: REVISÃO DA FASE 21 (MESMO PADRÃO DA FASE 20)
     ======================================================================== */
  function renderizarEtapa6Revisao() {
    const cartazes = [
      {
        numero: '1️⃣',
        titulo: 'Sequência Crescente',
        conta: '36 → 39 → 42 (+3)',
        desc: 'Os números aumentam sempre no mesmo intervalo.',
        fala: 'Sequência crescente: os números aumentam sempre no mesmo intervalo.'
      },
      {
        numero: '2️⃣',
        titulo: 'Sequência Decrescente',
        conta: '900 → 800 → 700 (-100)',
        desc: 'Os números diminuem sempre no mesmo intervalo.',
        fala: 'Sequência decrescente: os números diminuem sempre no mesmo intervalo.'
      },
      {
        numero: '3️⃣',
        titulo: 'Encontrar Erros e Ausentes',
        conta: '20 → 25 → 30 → 35',
        desc: 'Comparando os vizinhos, descobrimos a regra e corrigimos qualquer erro!',
        fala: 'Comparando os números vizinhos, descobrimos a regra e corrigimos qualquer erro!'
      }
    ];

    const { palco, status, btnOuvir } = criarLayoutBase(
      '📚 Revisão da Fase 21 – Você é um Mestre das Sequências!',
      '🦉 Toque nos cartazes para relembrar antes de receber sua medalha!'
    );
    btnOuvir.dataset.fala = 'Parabéns por chegar à revisão! Toque nos cartazes ou avance para receber sua medalha!';
    falar(btnOuvir.dataset.fala);

    palco.innerHTML = `
      <div class="f20-revisao-cards-grid">
        ${cartazes
          .map(
            (c, i) => `
          <button type="button" class="f20-revisao-card ${revisadasFase21.has(i) ? 'ativo' : ''}" data-i="${i}">
            <div class="f20-revisao-card-titulo">${c.numero} ${c.titulo}</div>
            <div class="f20-revisao-card-pill">${c.conta}</div>
            <div class="f20-revisao-card-desc">${c.desc}</div>
          </button>
        `
          )
          .join('')}
      </div>
      <div class="f21-acoes-rodada" style="margin-top:12px;">
        <button type="button" class="f21-btn-primario" id="f21-btn-medalha">🏆 Receber Medalha da Fase 21!</button>
      </div>
    `;

    palco.querySelectorAll('.f20-revisao-card').forEach((card) => {
      card.addEventListener('click', () => {
        const i = Number(card.dataset.i);
        revisadasFase21.add(i);
        card.classList.add('ativo');
        falar(cartazes[i].fala);
        atualizarStatus(status, cartazes[i].desc);
      });
    });

    palco.querySelector('#f21-btn-medalha').addEventListener('click', () => {
      etapaAtual = 7;
      renderizarEtapa();
    });
  }

  /* ========================================================================
     ETAPA 7: CONCLUSÃO E MEDALHA
     ======================================================================== */
  function renderizarEtapa7Conclusao() {
    const { palco, status, btnOuvir } = criarLayoutBase(
      '🏆 Parabéns! Fase 21 Concluída!',
      '🦉 Você descobriu regras, abriu o castelo, consertou o robô, achou o tesouro e programou o laboratório!'
    );
    const fala = 'Parabéns! Você concluiu a Fase 21 e conquistou a medalha de Mestre das Sequências!';
    btnOuvir.dataset.fala = fala;
    falar(fala);

    palco.innerHTML = `
      <div class="f21-medalha-box">
        <div class="f21-medalha-icone">🏅</div>
        <h3>Mestre das Sequências Numéricas</h3>
        <p>Você domina sequências crescentes e decrescentes de 2, 3, 5, 10 e 100!</p>
        <button type="button" class="f21-btn-primario" id="f21-jogar-novamente">🔁 Jogar Fase 21 de Novo</button>
      </div>
    `;
    atualizarStatus(status, 'Fase 21 concluída com sucesso!', 'ok');

    palco.querySelector('#f21-jogar-novamente').addEventListener('click', () => {
      if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
        Jogo.concluirFase();
      } else {
        etapaAtual = 0;
        renderizarEtapa();
      }
    });
  }

  return {
    iniciar(container) {
      containerRaiz = container || obterContainer();
      if (containerRaiz) {
        containerRaiz.classList.remove('bloqueado');
      }
      etapaAtual = 0;
      revisadasFase21.clear();
      renderizarEtapa();
    },
    destruir() {
      pararFala();
      limparTimerGlobal();
    }
  };
})();