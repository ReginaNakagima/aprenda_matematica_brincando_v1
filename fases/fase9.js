// =========================================================
// FASE 9 (1º ANO): ORDEM E COMPARAÇÃO
// 1. Explicação Antecessor/Sucessor -> Jogo Cubos Arrastáveis
// 2. Explicação Ponte Crescente/Decrescente -> Jogo Cubos Espalhados
// =========================================================

window.Fases[9] = {
  ultimaFala: '',

  renderCard(conteudoHTML) {
    return `
      <div class="palco-padrao-wrapper">
        <div class="card-fase-padrao f9-card">
          <div class="card-fase-header">
            <h2 class="card-fase-titulo">Ordem e comparação: Antecessor e sucessor, ordem crescente e decrescente</h2>
            <button type="button" class="btn-ouvir-card" onclick="window.Fases[9].ouvirNovamente()">
              🔊 Ouvir de novo
            </button>
          </div>
          <div class="card-fase-conteudo">
            <div class="f9-ordem-conteudo">
              ${conteudoHTML}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  ouvirNovamente() {
    if (this.ultimaFala) {
      Jogo.falar(this.ultimaFala);
    }
  },

  iniciar(areaJogo) {
    const self = this;
    const coresCubos = ['#FF7043', '#29B6F6', '#66BB6A', '#AB47BC', '#FFA726'];

    // Desafios de Antecessor e Sucessor
    const desafiosVizinhos = [
      { meio: 7, opcoes: [5, 6, 8, 9, 10] },
      { meio: 12, opcoes: [10, 11, 13, 14, 15] },
      { meio: 9, opcoes: [6, 8, 10, 11, 12] }
    ];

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
    const rodadasOrdem = [
      { tipo: 'crescente', numeros: [2, 5, 8, 11, 14] },
      { tipo: 'crescente', numeros: [1, 4, 7, 10, 15] },
      { tipo: 'decrescente', numeros: [3, 6, 9, 12, 16] },
      { tipo: 'decrescente', numeros: [2, 5, 9, 13, 18] }
    ];

    let indiceVizinho = 0;
    let indiceRodadaOrdem = 0;
    let bloqueado = false;

    function embaralhar(lista) {
      const copia = [...lista];
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    }

    function pontoDentroElemento(x, y, elemento, margem = 22) {
      const r = elemento.getBoundingClientRect();
      return (
        x >= r.left - margem &&
        x <= r.right + margem &&
        y >= r.top - margem &&
        y <= r.bottom + margem
      );
    }

    // ---------------------------------------------------------
    // 1. EXPLICAÇÃO DE ANTECESSOR E SUCESSOR
    // ---------------------------------------------------------
    function mostrarExplicacao1() {
      areaJogo.classList.remove('bloqueado');

      const fraseFala1 = 'O vizinho que fica antes do cinco é chamado antecessor, que é o quatro, e o vizinho que vem depois é o sucessor, que é o seis. Se entendeu, aperte o joinha; se não, aperte a interrogação!';
      self.ultimaFala = fraseFala1;

      areaJogo.innerHTML = self.renderCard(`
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
      `);

      Jogo.definirInstrucao(fraseFala1, true);

      document.getElementById('btn-duvida-1').onclick = () => {
        Jogo.falar(fraseFala1);
      };

      document.getElementById('btn-joinha-1').onclick = () => {
        indiceVizinho = 0;
        montarJogoVizinhos();
      };
    }

    // ---------------------------------------------------------
    // 2. JOGO ANTECESSOR E SUCESSOR (ARRASTE LIVRE SEM CORTE)
    // ---------------------------------------------------------
    function montarJogoVizinhos() {
      bloqueado = false;
      areaJogo.classList.remove('bloqueado');
      areaJogo.style.overflow = 'visible';

      const desafio = desafiosVizinhos[indiceVizinho];
      const antecessorEsperado = desafio.meio - 1;
      const sucessorEsperado = desafio.meio + 1;
      const opcoesEmbaralhadas = embaralhar(desafio.opcoes);
      const layout = layoutsEspalhados[indiceVizinho % layoutsEspalhados.length];

      let antecessorPreenchido = false;
      let sucessorPreenchido = false;

      const cubosHTML = opcoesEmbaralhadas
        .map((num, idx) => {
          const pos = layout[idx];
          const cor = coresCubos[idx % coresCubos.length];
          return `
            <div
              class="cubo-numerado"
              data-valor="${num}"
              data-left="${pos.left}"
              data-top="${pos.top}"
              data-rot="${pos.rot}"
              style="position:absolute; left:${pos.left}; top:${pos.top}; width:68px; height:68px; font-size:1.85rem; background:${cor}; transform: rotate(${pos.rot}); touch-action: none; user-select: none; cursor: grab; z-index: 30;"
            >
              ${num}
            </div>
          `;
        })
        .join('');

      areaJogo.innerHTML = self.renderCard(`
        <div class="palco-ordem" id="palco-vizinhos" style="position: relative; overflow: visible !important;">
          <div class="barra-alvo-ordem" style="position: relative; z-index: 10;">
            <div class="rotulo-direcao-ordem">
              🧩 Arraste o ANTECESSOR e o SUCESSOR do número ${desafio.meio}
            </div>

            <div class="slots-cubos-ordenados" style="gap: clamp(14px, 4vw, 28px);">
              <div class="grupo-slot-vizinho">
                <span class="etiqueta-slot-vizinho">Antecessor</span>
                <div class="slot-cubo" id="slot-antecessor">?</div>
              </div>

              <div class="grupo-slot-vizinho">
                <span class="etiqueta-slot-vizinho">Número</span>
                <div class="slot-cubo fixo-meio">${desafio.meio}</div>
              </div>

              <div class="grupo-slot-vizinho">
                <span class="etiqueta-slot-vizinho">Sucessor</span>
                <div class="slot-cubo" id="slot-sucessor">?</div>
              </div>
            </div>
          </div>

          <div class="arena-cubos-espalhados" id="arena-vizinhos" style="position: relative; overflow: visible !important; z-index: 20;">
            ${cubosHTML}
          </div>
        </div>
      `);

      self.ultimaFala = `Arraste o antecessor e o sucessor do número ${desafio.meio} para os espaços lá em cima!`;
      Jogo.definirInstrucao(self.ultimaFala, true);

      const palco = document.getElementById('palco-vizinhos');
      const arena = document.getElementById('arena-vizinhos');
      const slotAnt = document.getElementById('slot-antecessor');
      const slotSuc = document.getElementById('slot-sucessor');
      const cubos = arena.querySelectorAll('.cubo-numerado');

      cubos.forEach(cubo => {
        const leftOriginal = cubo.dataset.left;
        const topOriginal = cubo.dataset.top;
        const rotOriginal = cubo.dataset.rot;

        cubo.onpointerdown = (e) => {
          if (bloqueado || cubo.classList.contains('usado')) return;
          e.preventDefault();

          const rectCubo = cubo.getBoundingClientRect();
          const rectPalco = palco.getBoundingClientRect();

          const offsetX = e.clientX - rectCubo.left;
          const offsetY = e.clientY - rectCubo.top;

          palco.appendChild(cubo);
          cubo.style.position = 'absolute';
          cubo.style.left = `${rectCubo.left - rectPalco.left}px`;
          cubo.style.top = `${rectCubo.top - rectPalco.top}px`;
          cubo.style.width = '68px';
          cubo.style.height = '68px';
          cubo.style.zIndex = '9999';
          cubo.style.cursor = 'grabbing';
          cubo.style.transition = 'none';
          cubo.style.transform = 'scale(1.1)';

          const aoMover = (ev) => {
            ev.preventDefault();
            const rPalco = palco.getBoundingClientRect();
            const novoLeft = ev.clientX - rPalco.left - offsetX;
            const novoTop = ev.clientY - rPalco.top - offsetY;

            cubo.style.left = `${novoLeft}px`;
            cubo.style.top = `${novoTop}px`;

            const rAtual = cubo.getBoundingClientRect();
            const cx = rAtual.left + rAtual.width / 2;
            const cy = rAtual.top + rAtual.height / 2;

            slotAnt.classList.toggle('hover-alvo', !antecessorPreenchido && pontoDentroElemento(cx, cy, slotAnt, 28));
            slotSuc.classList.toggle('hover-alvo', !sucessorPreenchido && pontoDentroElemento(cx, cy, slotSuc, 28));
          };

          const devolverParaArena = (comErro) => {
            arena.appendChild(cubo);
            cubo.style.position = 'absolute';
            cubo.style.left = leftOriginal;
            cubo.style.top = topOriginal;
            cubo.style.zIndex = '30';
            cubo.style.cursor = 'grab';
            cubo.style.transition = 'transform 0.2s ease';
            cubo.style.transform = `rotate(${rotOriginal})`;

            if (comErro) {
              cubo.classList.add('erro-cubo');
              setTimeout(() => cubo.classList.remove('erro-cubo'), 380);
            }
          };

          const aoSoltar = () => {
            document.removeEventListener('pointermove', aoMover);
            document.removeEventListener('pointerup', aoSoltar);
            document.removeEventListener('pointercancel', aoSoltar);

            slotAnt.classList.remove('hover-alvo');
            slotSuc.classList.remove('hover-alvo');

            const rAtual = cubo.getBoundingClientRect();
            const cx = rAtual.left + rAtual.width / 2;
            const cy = rAtual.top + rAtual.height / 2;
            const valorCubo = Number(cubo.dataset.valor);
            const corCubo = cubo.style.backgroundColor;

            if (!antecessorPreenchido && pontoDentroElemento(cx, cy, slotAnt, 30)) {
              if (valorCubo === antecessorEsperado) {
                antecessorPreenchido = true;
                slotAnt.textContent = valorCubo;
                slotAnt.style.backgroundColor = corCubo;
                slotAnt.classList.add('preenchido');
                cubo.classList.add('usado');
                cubo.style.display = 'none';
                checarConclusaoVizinhos();
                return;
              } else {
                devolverParaArena(true);
                Jogo.falar(`Ops! O antecessor é o número que vem logo antes do ${desafio.meio}.`);
                return;
              }
            }

            if (!sucessorPreenchido && pontoDentroElemento(cx, cy, slotSuc, 30)) {
              if (valorCubo === sucessorEsperado) {
                sucessorPreenchido = true;
                slotSuc.textContent = valorCubo;
                slotSuc.style.backgroundColor = corCubo;
                slotSuc.classList.add('preenchido');
                cubo.classList.add('usado');
                cubo.style.display = 'none';
                checarConclusaoVizinhos();
                return;
              } else {
                devolverParaArena(true);
                Jogo.falar(`Ops! O sucessor é o número que vem logo depois do ${desafio.meio}.`);
                return;
              }
            }

            devolverParaArena(false);
          };

          document.addEventListener('pointermove', aoMover, { passive: false });
          document.addEventListener('pointerup', aoSoltar);
          document.addEventListener('pointercancel', aoSoltar);
        };
      });

      function checarConclusaoVizinhos() {
        if (antecessorPreenchido && sucessorPreenchido) {
          bloqueado = true;
          areaJogo.classList.add('bloqueado');
          Jogo.falar(
            `Isso mesmo! Antes do ${desafio.meio} vem o ${antecessorEsperado}, e depois vem o ${sucessorEsperado}!`,
            () => {
              indiceVizinho++;
              if (indiceVizinho < desafiosVizinhos.length) {
                montarJogoVizinhos();
              } else {
                mostrarExplicacao2();
              }
            }
          );
        }
      }
    }

    // ---------------------------------------------------------
    // 3. EXPLICAÇÃO DE ORDEM CRESCENTE E DECRESCENTE (PONTE 3D)
    // ---------------------------------------------------------
    function mostrarExplicacao2() {
      areaJogo.classList.remove('bloqueado');

      const fraseFala2 = 'Na ordem crescente subimos a escadinha do menor para o maior: um, quatro, sete e nove lá no topo. Na ordem decrescente descemos do maior para o menor: nove, sete, quatro e um! Se entendeu, aperte o joinha; se não, aperte a interrogação!';
      self.ultimaFala = fraseFala2;

      areaJogo.innerHTML = self.renderCard(`
        <div class="palco-ordem">
          <div class="cartao-explicacao-ordem" style="padding: 12px 10px; gap: 6px;">
            <h2 class="titulo-explicacao">Ordem Crescente e Decrescente</h2>
            <p class="texto-explicacao">
              Veja como os números sobem e descem na escadinha!
            </p>

            <div style="width: 100%; max-width: 470px; margin: 0 auto;">
              <svg viewBox="0 0 460 235" style="width: 100%; height: auto; display: block; overflow: visible;">
                <!-- Pílula Crescente (Esquerda) -->
                <rect x="8" y="18" width="152" height="28" rx="14" fill="#26A69A"/>
                <text x="84" y="37" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800" font-family="sans-serif">
                  Crescente 📈 (Sobe)
                </text>

                <!-- Seta curva verde subindo -->
                <path d="M 48 122 Q 44 74 88 60" fill="none" stroke="#2E7D6B" stroke-width="8" stroke-linecap="round"/>
                <polygon points="84,49 104,57 89,71" fill="#2E7D6B"/>

                <!-- Pílula Decrescente (Direita) -->
                <rect x="296" y="18" width="156" height="28" rx="14" fill="#7E57C2"/>
                <text x="374" y="37" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800" font-family="sans-serif">
                  Decrescente 📉 (Desce)
                </text>

                <!-- Seta curva roxa descendo -->
                <path d="M 366 58 Q 410 74 406 122" fill="none" stroke="#7E57C2" stroke-width="8" stroke-linecap="round"/>
                <polygon points="395,118 405,137 417,119" fill="#7E57C2"/>

                <!-- Suporte interno escuro da ponte -->
                <polygon points="95,215 190,65 270,65 365,215 340,215 258,85 202,85 120,215" fill="#8D491C"/>

                <!-- DEGRAU 1 (Esquerda Base: 1) -->
                <polygon points="16,182 32,170 116,170 106,182" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="16" y="182" width="90" height="32" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <rect x="12" y="214" width="98" height="7" rx="2" fill="#D97B24" stroke="#8D491C" stroke-width="1.5"/>
                <text x="61" y="206" text-anchor="middle" fill="#1A1A1A" font-size="23" font-weight="900" font-family="sans-serif">1</text>

                <!-- DEGRAU 2 (Esquerda Meio-Baixo: 4) -->
                <polygon points="62,140 78,128 156,128 146,140" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="62" y="140" width="84" height="30" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <text x="104" y="163" text-anchor="middle" fill="#1A1A1A" font-size="23" font-weight="900" font-family="sans-serif">4</text>

                <!-- DEGRAU 3 (Esquerda Meio-Alto: 7) -->
                <polygon points="108,98 124,86 194,86 184,98" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="108" y="98" width="76" height="30" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <text x="146" y="121" text-anchor="middle" fill="#1A1A1A" font-size="23" font-weight="900" font-family="sans-serif">7</text>

                <!-- DEGRAU 4 (TOPO CENTRAL: 9) -->
                <polygon points="184,38 194,28 266,28 276,38" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="184" y="38" width="92" height="36" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <text x="230" y="65" text-anchor="middle" fill="#1A1A1A" font-size="26" font-weight="900" font-family="sans-serif">9</text>

                <!-- DEGRAU 5 (Direita Meio-Alto: 7) -->
                <polygon points="266,86 336,86 352,98 276,98" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="276" y="98" width="76" height="30" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <text x="314" y="121" text-anchor="middle" fill="#1A1A1A" font-size="23" font-weight="900" font-family="sans-serif">7</text>

                <!-- DEGRAU 6 (Direita Meio-Baixo: 4) -->
                <polygon points="304,128 382,128 398,140 314,140" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="314" y="140" width="84" height="30" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <text x="356" y="163" text-anchor="middle" fill="#1A1A1A" font-size="23" font-weight="900" font-family="sans-serif">4</text>

                <!-- DEGRAU 7 (Direita Base: 1) -->
                <polygon points="344,170 428,170 444,182 354,182" fill="#F29F3D" stroke="#8D491C" stroke-width="2"/>
                <rect x="354" y="182" width="90" height="32" rx="2" fill="#FFF8E7" stroke="#8D491C" stroke-width="2"/>
                <rect x="350" y="214" width="98" height="7" rx="2" fill="#D97B24" stroke="#8D491C" stroke-width="1.5"/>
                <text x="399" y="206" text-anchor="middle" fill="#1A1A1A" font-size="23" font-weight="900" font-family="sans-serif">1</text>
              </svg>
            </div>

            <div class="botoes-explicacao-ordem" style="margin-top: 2px;">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-duvida-2" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-joinha-2" aria-label="Vamos jogar">👍</button>
            </div>
          </div>
        </div>
      `);

      Jogo.definirInstrucao(fraseFala2, true);

      document.getElementById('btn-duvida-2').onclick = () => {
        Jogo.falar(fraseFala2);
      };

      document.getElementById('btn-joinha-2').onclick = () => {
        indiceRodadaOrdem = 0;
        montarRodadaCubos();
      };
    }

    // ---------------------------------------------------------
    // 4. JOGO DOS CUBOS ESPALHADOS (CRESCENTE E DECRESCENTE)
    // ---------------------------------------------------------
    function montarRodadaCubos() {
      bloqueado = false;
      areaJogo.classList.remove('bloqueado');

      const rodada = rodadasOrdem[indiceRodadaOrdem];
      const ehCrescente = rodada.tipo === 'crescente';

      const sequenciaEsperada = [...rodada.numeros].sort((a, b) =>
        ehCrescente ? a - b : b - a
      );

      const numerosEspalhados = embaralhar(rodada.numeros);
      const layout = layoutsEspalhados[indiceRodadaOrdem % layoutsEspalhados.length];
      let passoAtual = 0;

      const tituloDirecao = ehCrescente
        ? '📈 Ordem CRESCENTE: toque do MENOR para o MAIOR'
        : '📉 Ordem DECRESCENTE: toque do MAIOR para o MENOR';

      const instrucaoFala = ehCrescente
        ? `Rodada ${indiceRodadaOrdem + 1}: toque nos cubos na ordem crescente, do menor para o maior!`
        : `Rodada ${indiceRodadaOrdem + 1}: agora na ordem decrescente, toque do maior para o menor!`;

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
              style="left:${pos.left}; top:${pos.top}; width:68px; height:68px; font-size:1.85rem; background:${cor}; transform: rotate(${pos.rot});"
            >
              ${num}
            </button>
          `;
        })
        .join('');

      areaJogo.innerHTML = self.renderCard(`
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
      `);

      self.ultimaFala = instrucaoFala;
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
                indiceRodadaOrdem++;
                if (indiceRodadaOrdem < rodadasOrdem.length) {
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