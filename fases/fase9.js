// =========================================================
// FASE 9 (1º ANO): ORDEM E COMPARAÇÃO
// 1. Explicação narrada com botões ❓ (repetir) e 👍 (avançar)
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
      areaJogo.classList.remove('bloqueado');

      const fraseFala1 = 'O vizinho que fica antes do cinco é chamado antecessor, que é o quatro, e o vizinho que vem depois é o sucessor, que é o seis.';

      areaJogo.innerHTML = `
        <div class="palco-ordem">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">Antecessor e Sucessor</h2>
            <p class="texto-explicacao">
              O vizinho que fica <strong>antes</strong> do <strong>5</strong> é chamado <strong>antecessor</strong>, que é o <strong>4</strong>, e o vizinho que vem <strong>depois</strong> é o <strong>sucessor</strong>, que é o <strong>6</strong>!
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

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-1" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-1" aria-label="Entendi">👍</button>
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(fraseFala1, true);

      document.getElementById('btn-duvida-1').onclick = () => {
        Jogo.falar(fraseFala1);
      };

      document.getElementById('btn-joinha-1').onclick = () => {
        mostrarExplicacao2();
      };
    }

    // ---------------------------------------------------------
    // TELA 2: EXPLICAÇÃO DE ORDEM CRESCENTE E DECRESCENTE
    // ---------------------------------------------------------
    function mostrarExplicacao2() {
      areaJogo.classList.remove('bloqueado');

      const fraseFala2 = 'Na ordem crescente organizamos do menor número para o maior, subindo a escadinha. Na ordem decrescente organizamos do maior número para o menor, descendo a escadinha!';

      areaJogo.innerHTML = `
        <div class="palco-ordem">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">Ordem Crescente e Decrescente</h2>
            <p class="texto-explicacao">
              Veja como os números sobem e descem na escadinha!
            </p>

            <div class="grade-escadinhas">
              <div class="bloco-escada-visual">
                <span class="badge-escada badge-crescente">Crescente 📈 (Sobe)</span>
                <div class="degraus-container">
                  <div class="degrau-numero degrau-crescente" style="height: 30%;">1</div>
                  <div class="degrau-numero degrau-crescente" style="height: 52%;">4</div>
                  <div class="degrau-numero degrau-crescente" style="height: 75%;">7</div>
                  <div class="degrau-numero degrau-crescente" style="height: 98%;">9</div>
                </div>
              </div>

              <div class="bloco-escada-visual">
                <span class="badge-escada badge-decrescente">Decrescente 📉 (Desce)</span>
                <div class="degraus-container">
                  <div class="degrau-numero degrau-decrescente" style="height: 98%;">9</div>
                  <div class="degrau-numero degrau-decrescente" style="height: 75%;">7</div>
                  <div class="degrau-numero degrau-decrescente" style="height: 52%;">4</div>
                  <div class="degrau-numero degrau-decrescente" style="height: 30%;">1</div>
                </div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-2" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-2" aria-label="Vamos jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      Jogo.definirInstrucao(fraseFala2, true);

      document.getElementById('btn-duvida-2').onclick = () => {
        Jogo.falar(fraseFala2);
      };

      document.getElementById('btn-joinha-2').onclick = () => {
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
              type="button"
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