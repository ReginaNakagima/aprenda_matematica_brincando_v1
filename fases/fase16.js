// =========================================================================
// FASE 16 (2º ANO): SISTEMA DE NUMERAÇÃO DECIMAL ATÉ 1.000
// Composição, Decomposição, Leitura/Escrita por Extenso e Comparação (<, =, >)
// =========================================================================

window.Fases[16] = {
  etapaAtual: 0,
  container: null,
  bloqueado: true,

  // Estado da etapa de decomposição interativa
  decompAtual: { c: 0, d: 0, u: 0 },

  etapas: [
    // ETAPA 1: COMPOSIÇÃO COM MATERIAL DOURADO
    {
      tipo: 'composicao',
      centenas: 2,
      dezenas: 3,
      unidades: 4,
      resposta: 234,
      opcoes: [234, 243, 324, 2034],
      falaIntro: 'Bem-vindo ao 2º ano! Vamos conhecer os números até mil! Veja o material dourado: temos 2 placas de cem, 3 barras de dez e 4 cubinhos. Que número formamos?',
      falaAcerto: 'Isso mesmo! Duas centenas, três dezenas e quatro unidades formam o duzentos e trinta e quatro!'
    },

    // ETAPA 2: DECOMPOSIÇÃO INTERATIVA (C, D, U)
    {
      tipo: 'decomposicao',
      alvo: 352,
      centenas: 3,
      dezenas: 5,
      unidades: 2,
      falaIntro: 'Agora é a sua vez de montar o número trezentos e cinquenta e dois! Toque nos botões para colocar as centenas, dezenas e unidades no quadro.',
      falaAcerto: 'Perfeito! Trezentos e cinquenta e dois tem 3 centenas, 5 dezenas e 2 unidades!'
    },

    // ETAPA 3: LEITURA E ESCRITA POR EXTENSO
    {
      tipo: 'extenso',
      extenso: 'Quatrocentos e setenta e cinco',
      resposta: 475,
      opcoes: [475, 457, 745, 4075],
      falaIntro: 'Leia com atenção a placa: Quatrocentos e setenta e cinco. Qual destes é o número correto?',
      falaAcerto: 'Muito bem! Quatrocentos e setenta e cinco se escreve quatro, sete e cinco: 475!'
    },

    // ETAPA 4: COMPARAÇÃO (<, =, >)
    {
      tipo: 'comparacao',
      esquerda: 684,
      direita: 846,
      sinalCorreto: '<',
      falaIntro: 'Compare os dois números: seiscentos e oitenta e quatro é menor, igual ou maior que oitocentos e quarenta e seis? Toque no sinal certo!',
      falaAcerto: 'Excelente! 684 tem 6 centenas e 846 tem 8 centenas, então 684 é menor que 846!'
    },

    // ETAPA 5: DESAFIO FINAL MISTO (EXTENSO + COMPARAÇÃO PRÓXIMO DE 1.000)
    {
      tipo: 'comparacao',
      esquerda: 950,
      direita: 905,
      sinalCorreto: '>',
      falaIntro: 'Último desafio! Compare novecentos e cinquenta com novecentos e cinco. Qual sinal devemos usar?',
      falaAcerto: 'Sensacional! 950 é maior que 905! Você dominou os números até mil!'
    }
  ],

  iniciar(areaJogo) {
    this.container = areaJogo;
    this.etapaAtual = 0;
    this.renderizarEtapa();
  },

  desbloquearInteracao() {
    this.bloqueado = false;
    if (this.container) this.container.classList.remove('bloqueado');
  },

  bloquearInteracao() {
    this.bloqueado = true;
    if (this.container) this.container.classList.add('bloqueado');
  },

  gerarMaterialDouradoHtml(c, d, u) {
    let htmlPlacas = '';
    for (let i = 0; i < c; i++) {
      htmlPlacas += `<div class="md-placa" title="100 (1 Centena)"><span>100</span></div>`;
    }

    let htmlBarras = '';
    for (let i = 0; i < d; i++) {
      htmlBarras += `<div class="md-barra" title="10 (1 Dezena)"><span>10</span></div>`;
    }

    let htmlCubos = '';
    for (let i = 0; i < u; i++) {
      htmlCubos += `<div class="md-cubo" title="1 (1 Unidade)">1</div>`;
    }

    return `
      <div class="md-vitrine">
        <div class="md-coluna">
          <div class="md-titulo-col col-c">Centenas (${c * 100})</div>
          <div class="md-itens">${htmlPlacas || '<span class="md-vazio">0</span>'}</div>
        </div>
        <div class="md-coluna">
          <div class="md-titulo-col col-d">Dezenas (${d * 10})</div>
          <div class="md-itens">${htmlBarras || '<span class="md-vazio">0</span>'}</div>
        </div>
        <div class="md-coluna">
          <div class="md-titulo-col col-u">Unidades (${u})</div>
          <div class="md-itens md-grid-cubos">${htmlCubos || '<span class="md-vazio">0</span>'}</div>
        </div>
      </div>
    `;
  },

  renderizarEtapa() {
    const etapa = this.etapas[this.etapaAtual];
    if (!etapa) {
      Jogo.concluirFase();
      return;
    }

    this.bloquearInteracao();

    const progressoHtml = `
      <div class="f16-barra-progresso">
        ${this.etapas.map((_, idx) => `
          <span class="f16-ponto ${idx < this.etapaAtual ? 'feito' : idx === this.etapaAtual ? 'atual' : ''}"></span>
        `).join('')}
      </div>
    `;

    let conteudoHtml = '';

    if (etapa.tipo === 'composicao') {
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Quanto vale este Material Dourado?</div>
          ${this.gerarMaterialDouradoHtml(etapa.centenas, etapa.dezenas, etapa.unidades)}
          <div class="f16-opcoes">
            ${etapa.opcoes.map(op => `
              <button type="button" class="f16-btn-opcao" data-valor="${op}">${op}</button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (etapa.tipo === 'decomposicao') {
      this.decompAtual = { c: 0, d: 0, u: 0 };
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Decomponha o número: <strong class="f16-destaque-num">${etapa.alvo}</strong></div>
          <div class="f16-qvl" id="f16-qvl">
            <div class="f16-qvl-col">
              <span class="f16-qvl-sigla col-c">C (100)</span>
              <div class="f16-qvl-visor" id="visor-c">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-ordem="c" data-delta="-1">−</button>
                <button type="button" class="f16-btn-ajuste" data-ordem="c" data-delta="1">+</button>
              </div>
              <span class="f16-qvl-valor" id="valor-c">0</span>
            </div>

            <div class="f16-qvl-mais">+</div>

            <div class="f16-qvl-col">
              <span class="f16-qvl-sigla col-d">D (10)</span>
              <div class="f16-qvl-visor" id="visor-d">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-ordem="d" data-delta="-1">−</button>
                <button type="button" class="f16-btn-ajuste" data-ordem="d" data-delta="1">+</button>
              </div>
              <span class="f16-qvl-valor" id="valor-d">0</span>
            </div>

            <div class="f16-qvl-mais">+</div>

            <div class="f16-qvl-col">
              <span class="f16-qvl-sigla col-u">U (1)</span>
              <div class="f16-qvl-visor" id="visor-u">0</div>
              <div class="f16-qvl-controles">
                <button type="button" class="f16-btn-ajuste" data-ordem="u" data-delta="-1">−</button>
                <button type="button" class="f16-btn-ajuste" data-ordem="u" data-delta="1">+</button>
              </div>
              <span class="f16-qvl-valor" id="valor-u">0</span>
            </div>
          </div>

          <button type="button" id="f16-btn-conferir" class="f16-btn-confirmar">Conferir Montagem ✔</button>
        </div>
      `;
    } else if (etapa.tipo === 'extenso') {
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Qual número está escrito na placa?</div>
          <div class="f16-placa-extenso">
            <span>📜 ${etapa.extenso}</span>
          </div>
          <div class="f16-opcoes">
            ${etapa.opcoes.map(op => `
              <button type="button" class="f16-btn-opcao" data-valor="${op}">${op}</button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (etapa.tipo === 'comparacao') {
      conteudoHtml = `
        <div class="f16-cartao">
          <div class="f16-enunciado">Compare os dois números:</div>
          <div class="f16-duelo">
            <div class="f16-card-num">
              <span class="f16-num-grande">${etapa.esquerda}</span>
              <small class="f16-cdu-dica">${this.formatarCduCurto(etapa.esquerda)}</small>
            </div>

            <div class="f16-slot-sinal" id="f16-slot-sinal">?</div>

            <div class="f16-card-num">
              <span class="f16-num-grande">${etapa.direita}</span>
              <small class="f16-cdu-dica">${this.formatarCduCurto(etapa.direita)}</small>
            </div>
          </div>

          <div class="f16-opcoes-sinais">
            <button type="button" class="f16-btn-sinal" data-sinal="<">
              <span class="simbolo">&lt;</span>
              <span class="legenda">Menor que</span>
            </button>
            <button type="button" class="f16-btn-sinal" data-sinal="=">
              <span class="simbolo">=</span>
              <span class="legenda">Igual a</span>
            </button>
            <button type="button" class="f16-btn-sinal" data-sinal=">">
              <span class="simbolo">&gt;</span>
              <span class="legenda">Maior que</span>
            </button>
          </div>
        </div>
      `;
    }

    this.container.innerHTML = `
      <div class="fase-container f16-wrapper">
        ${progressoHtml}
        ${conteudoHtml}
      </div>
    `;

    this.vincularEventosEtapa(etapa);

    Jogo.definirInstrucao(etapa.falaIntro, true, () => {
      this.desbloquearInteracao();
    });
  },

  formatarCduCurto(num) {
    const c = Math.floor(num / 100);
    const d = Math.floor((num % 100) / 10);
    const u = num % 10;
    return `${c}C · ${d}D · ${u}U`;
  },

  vincularEventosEtapa(etapa) {
    if (etapa.tipo === 'composicao' || etapa.tipo === 'extenso') {
      this.container.querySelectorAll('.f16-btn-opcao').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.bloqueado) return;
          const escolhido = Number(btn.dataset.valor);

          if (escolhido === etapa.resposta) {
            this.bloquearInteracao();
            btn.classList.add('correto');
            Jogo.falar(etapa.falaAcerto, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            btn.classList.add('errado');
            setTimeout(() => btn.classList.remove('errado'), 600);
            const dica = etapa.tipo === 'composicao'
              ? `Conte com calma: ${etapa.centenas} centenas valem ${etapa.centenas * 100}, ${etapa.dezenas} dezenas valem ${etapa.dezenas * 10} e ${etapa.unidades} unidades!`
              : `Observe cada palavra: ${etapa.extenso}. Tente outro número!`;
            Jogo.falar(dica);
          }
        });
      });
    } else if (etapa.tipo === 'decomposicao') {
      const atualizarVisores = () => {
        const { c, d, u } = this.decompAtual;
        document.getElementById('visor-c').textContent = c;
        document.getElementById('visor-d').textContent = d;
        document.getElementById('visor-u').textContent = u;

        document.getElementById('valor-c').textContent = c * 100;
        document.getElementById('valor-d').textContent = d * 10;
        document.getElementById('valor-u').textContent = u;
      };

      this.container.querySelectorAll('.f16-btn-ajuste').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.bloqueado) return;
          const ordem = btn.dataset.ordem;
          const delta = Number(btn.dataset.delta);
          const novoValor = Math.max(0, Math.min(9, this.decompAtual[ordem] + delta));
          this.decompAtual[ordem] = novoValor;
          atualizarVisores();
        });
      });

      const btnConferir = document.getElementById('f16-btn-conferir');
      if (btnConferir) {
        btnConferir.addEventListener('click', () => {
          if (this.bloqueado) return;
          const totalMontado = (this.decompAtual.c * 100) + (this.decompAtual.d * 10) + this.decompAtual.u;

          if (totalMontado === etapa.alvo) {
            this.bloquearInteracao();
            btnConferir.classList.add('correto');
            Jogo.falar(etapa.falaAcerto, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            btnConferir.classList.add('errado');
            setTimeout(() => btnConferir.classList.remove('errado'), 600);
            Jogo.falar(`Você montou ${totalMontado}, mas queremos o número ${etapa.alvo}. Ajuste as centenas, dezenas e unidades!`);
          }
        });
      }
    } else if (etapa.tipo === 'comparacao') {
      const slotSinal = document.getElementById('f16-slot-sinal');

      this.container.querySelectorAll('.f16-btn-sinal').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.bloqueado) return;
          const sinal = btn.dataset.sinal;

          if (sinal === etapa.sinalCorreto) {
            this.bloquearInteracao();
            btn.classList.add('correto');
            if (slotSinal) {
              slotSinal.textContent = sinal;
              slotSinal.classList.add('preenchido');
            }
            Jogo.falar(etapa.falaAcerto, () => {
              this.etapaAtual++;
              this.renderizarEtapa();
            });
          } else {
            btn.classList.add('errado');
            setTimeout(() => btn.classList.remove('errado'), 600);
            Jogo.falar(`Olhe primeiro para a centena e depois para a dezena de ${etapa.esquerda} e ${etapa.direita}. Tente outro sinal!`);
          }
        });
      });
    }
  }
};