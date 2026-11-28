// =========================================================
// FASE 9 (1º ANO): ORDEM E COMPARAÇÃO
// 1. Explicação narrada: Antecessor/Sucessor e Crescente/Decrescente
// 2. Cubos numerados não sequenciais espalhados na tela
// 3. Desafios em Ordem Crescente e Ordem Decrescente
// =========================================================

window.Fases[9] = {
  iniciar(areaJogo) {
    const coresCubos = ['#FF7043', '#29B6F6', '#66BB6A', '#AB47BC', '#FFA726'];

    // Posições espalhadas em porcentagem (x, y) sem sobreposição
    const layoutsEspalhados = [
      [
        { left: '10%', top: '12%', rot: '-6deg' },
        { left: '68%', top: '10%', rot: '7deg' },
        { left: '40%', top: '36%', rot: '-4deg' },
        { left: '14%', top: '62%', rot: '5deg' },
        { left: '70%', top: '60%', rot: '-7deg' }
      ],
      [
        { left: '16%', top: '14%', rot: '6deg' },
        { left: '46%', top: '10%', rot: '-5deg' },
        { left: '74%', top: '34%', rot: '4deg' },
        { left: '10%', top: '56%', rot: '-6deg' },
        { left: '52%', top: '62%', rot: '5deg' }
      ]
    ];

    // Rodadas com números não sequenciais (2 crescentes + 2 decrescentes)
    const rodadas = [
      { tipo: 'crescente', numeros: [2, 5, 8, 11, 14] },
      { tipo: 'crescente', numeros: [1, 4, 7, 10, 15] },
      { tipo: 'decrescente', numeros: [3, 6, 9, 12, 16] },
      { tipo: 'decrescente', numeros: [2, 5, 9, 13, 18] }
    ];

    let etapa = 'explicacao1'; // 'explicacao1' -> 'explicacao2' -> 'jogo'
    let indiceRodada = 0;
    let bloqueado = false;

    function embaralhar(lista) {
      const copia = [...lista];
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    }

    // ---------------------------------------------------------
    // TELA 1: EXPLICAÇÃO DE ANTECESSOR E SUCESSOR
    // ---------------------------------------------------------
    function mostrarExplicacao1() {
      areaJogo.innerHTML = `
        <div class="palco-ordem">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">Quem vem antes e quem vem depois?</h2>
            <p class="texto-explicacao">
              O <strong>Antecessor</strong> é o vizinho que vem <strong>antes</strong>.<br>
              O <strong>Sucessor</strong> é o vizinho que vem <strong>depois</strong>!
            </p>

            <div class="trio-vizinhos">
              <div class="bloco-vizinho">
                <span class="tag-antecessor">Antecessor</span>
                <div class="cubo-mini-demo" style="background:#29B6F6; width:54px; height:54px; font-size:1.5rem;">4</div>
              </div>
              <div class="bloco-vizinho">
                <span class="tag-centro">Número</span>
                <div class="cubo-mini-demo" style="background:#FF7043; width:62px; height:62px; font-size:1.75rem;">5</div>
              </div>
              <div class="bloco-vizinho">
                <span class="tag-sucessor">Sucessor</span>
                <div class="cubo-mini-demo" style="background:#66BB6A; width:54px; height:54px; font-size:1.5rem;">6</div>
              </div>
            </div>

            <button class="btn-lousa btn-confirmar-lousa" id="btn-prox-explicacao">Entendi! 👉</button>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(
        'Antes do 5 vem o 4, que é o antecessor. Depois do 5 vem o 6, que é o sucessor!',
        true
      );

      document.getElementById('btn-prox-explicacao').onclick = () => {
        etapa = 'explicacao2';
        mostrarExplicacao2();
      };
    }

    // ---------------------------------------------------------
    // TELA 2: EXPLICAÇÃO DE ORDEM CRESCENTE E DECRESCENTE
    // ---------------------------------------------------------
    function mostrarExplicacao2() {
      areaJogo.innerHTML = `
        <div class="palco-ordem">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">Ordem Crescente e Decrescente</h2>
            <p class="texto-explicacao">
              Podemos organizar os números subindo ou descendo!
            </p>

            <div class="escadinhas-comparacao">
              <div class="linha-escada">
                <span class="badge-escada badge-crescente">Crescente 📈 (Menor → Maior)</span>
                <div class="cubo-mini-demo" style="background:#26A69A;">1</div>
                <span>➔</span>
                <div class="cubo-mini-demo" style="background:#26A69A;">4</div>
                <span>➔</span>
                <div class="cubo-mini-demo" style="background:#26A69A;">7</div>
                <span>➔</span>
                <div class="cubo-mini-demo" style="background:#26A69A;">9</div>
              </div>

              <div class="linha-escada">
                <span class="badge-escada badge-decrescente">Decrescente 📉 (Maior → Menor)</span>
                <div class="cubo-mini-demo" style="background:#7E57C2;">9</div>
                <span>➔</span>
                <div class="cubo-mini-demo" style="background:#7E57C2;">7</div>
                <span>➔</span>
                <div class="cubo-mini-demo" style="background:#7E57C2;">4</div>
                <span>➔</span>
                <div class="cubo-mini-demo" style="background:#7E57C2;">1</div>
              </div>
            </div>

            <button class="btn-lousa btn-confirmar-lousa" id="btn-iniciar-cubos">Vamos Jogar! 🎮</button>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(
        'Na ordem crescente vamos do menor para o maior. Na ordem decrescente vamos do maior para o menor!',
        true
      );

      document.getElementById('btn-iniciar-cubos').onclick = () => {
        etapa = 'jogo';
        indiceRodada = 0;
        montarRodadaCubos();
      };
    }

    // ---------------------------------------------------------
    // TELA 3: JOGO DOS CUBOS ESPALHADOS
    // ---------------------------------------------------------
    function montarRodadaCubos() {
      bloqueado = false;
      areaJogo.classList.remove('bloqueado');

      const rodada = rodadas[indiceRodada];
      const ehCrescente = rodada.tipo === 'crescente';

      const sequenciaEsperada = [...rodada.numeros].sort((a, b) =>
        ehCrescente ? a - b : b - a
      );

      const numerosEspalhados = embaralhar(rodada.numeros);
      const layout = layoutsEspalhados[indiceRodada % layoutsEspalhados.length];
      let passoAtual = 0;

      const tituloDirecao = ehCrescente
        ? '📈 Ordem CRESCENTE: toque do MENOR para o MAIOR'
        : '📉 Ordem DECRESCENTE: toque do MAIOR para o MENOR';

      const instrucaoFala = ehCrescente
        ? `Rodada ${indiceRodada + 1}: toque nos cubos na ordem crescente, do menor para o maior!`
        : `Rodada ${indiceRodada + 1}: agora na ordem decrescente, toque do maior para o menor!`;

      const slotsHTML = sequenciaEsperada
        .map((_, idx) => `<div class="slot-cubo" id="slot-ordem-${idx}">${idx + 1}º</div>`)
        .join('');

      const cubosHTML = numerosEspalhados
        .map((num, idx) => {
          const pos = layout[idx];
          const cor = coresCubos[idx % coresCubos.length];
          return `
            <button
              class="cubo-numerado"
              data-valor="${num}"
              style="left:${pos.left}; top:${pos.top}; background:${cor}; transform: rotate(${pos.rot});"
            >
              ${num}
            </button>
          `;
        })
        .join('');

      areaJogo.innerHTML = `
        <div class="palco-ordem">
          <div class="barra-alvo-ordem">
            <div class="rotulo-direcao-ordem">${tituloDirecao}</div>
            <div class="slots-cubos-ordenados">
              ${slotsHTML}
            </div>
          </div>

          <div class="arena-cubos-espalhados" id="arena-cubos">
            ${cubosHTML}
          </div>
        </div>
      `;

      Jogo.definirInstrucao(instrucaoFala, true);

      const botoesCubos = areaJogo.querySelectorAll('.cubo-numerado');
      botoesCubos.forEach(btn => {
        btn.onclick = () => {
          if (bloqueado || btn.classList.contains('usado')) return;

          const valorClicado = Number(btn.dataset.valor);
          const valorEsperado = sequenciaEsperada[passoAtual];

          if (valorClicado === valorEsperado) {
            const corCubo = btn.style.backgroundColor;
            btn.classList.add('usado');

            const slot = document.getElementById(`slot-ordem-${passoAtual}`);
            slot.textContent = valorClicado;
            slot.style.backgroundColor = corCubo;
            slot.classList.add('preenchido');

            passoAtual++;

            if (passoAtual >= sequenciaEsperada.length) {
              bloqueado = true;
              areaJogo.classList.add('bloqueado');
              const msgParabens = ehCrescente
                ? 'Muito bem! Você organizou todos os cubos em ordem crescente!'
                : 'Excelente! Você organizou todos os cubos em ordem decrescente!';

              Jogo.falar(msgParabens, () => {
                indiceRodada++;
                if (indiceRodada < rodadas.length) {
                  montarRodadaCubos();
                } else {
                  Jogo.concluirFase();
                }
              });
            }
          } else {
            btn.classList.add('erro-cubo');
            setTimeout(() => btn.classList.remove('erro-cubo'), 380);

            const dica = ehCrescente
              ? `Ops! Procure o menor número que ainda está espalhado na tela.`
              : `Ops! Procure o maior número que ainda está espalhado na tela.`;
            Jogo.falar(dica);
          }
        };
      });
    }

    mostrarExplicacao1();
  }
};