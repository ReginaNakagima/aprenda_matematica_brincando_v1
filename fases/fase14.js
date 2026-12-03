// =========================================================================
// FASE 14 (1º ANO): SISTEMA MONETÁRIO BRASILEIRO — MERCADINHO DO REAL
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[14] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

    let tokenSessao = Date.now();

    function faseEstaAtiva() {
      const telaFase = document.getElementById('tela-fase');
      const estaNoMapa = telaFase && telaFase.classList.contains('oculto');
      const mudouDeFase = typeof Jogo !== 'undefined' && Jogo.faseAtual !== 14;
      return !estaNoMapa && !mudouDeFase;
    }

    function falar(texto, aoTerminar = null) {
      if (!faseEstaAtiva()) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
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
        fala.rate = 0.98;
        fala.pitch = 1.15;

        const mascoteFase = document.getElementById('mascote-fase');
        let concluido = false;

        const finalizar = () => {
          if (concluido) return;
          concluido = true;
          clearTimeout(timerFallback);
          if (mascoteFase) mascoteFase.classList.remove('falando');
          if (sessaoAtual === tokenSessao && faseEstaAtiva() && typeof aoTerminar === 'function') {
            aoTerminar();
          }
        };

        let timerFallback = setTimeout(finalizar, Math.max(2500, texto.length * 130 + 2200));

        fala.onstart = () => {
          if (!faseEstaAtiva()) {
            window.speechSynthesis.cancel();
            return;
          }
          clearTimeout(timerFallback);
          timerFallback = setTimeout(finalizar, Math.max(2500, texto.length * 130 + 2000));
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase14 = fala;
        window.speechSynthesis.speak(fala);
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

        if (tipo === 'bip') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(980, ctx.currentTime);
          gain.gain.setValueAtTime(0.14, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
          osc.start();
          osc.stop(ctx.currentTime + 0.12);
          return;
        }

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

    function formatarReal(valor) {
      return `R$ ${valor},00`;
    }

    function textoReaisPorExtenso(valor) {
      if (valor === 1) return 'um real';
      if (valor === 2) return 'dois reais';
      return `${valor} reais`;
    }

    // Ilustrações SVG das moedas brasileiras
    function svgMoeda(valorTexto, unidade, corBorda, corMiolo) {
      return `
        <svg class="svg-moeda-f14" viewBox="0 0 80 80" aria-label="${valorTexto} ${unidade}">
          <circle cx="40" cy="40" r="36" fill="${corBorda}" stroke="#5D4037" stroke-width="3" />
          <circle cx="40" cy="40" r="26" fill="${corMiolo}" stroke="#8D6E63" stroke-width="1.5" />
          <text x="40" y="39" text-anchor="middle" fill="#263238" font-size="21" font-weight="900" font-family="inherit">${valorTexto}</text>
          <text x="40" y="54" text-anchor="middle" fill="#37474F" font-size="9.5" font-weight="800" font-family="inherit">${unidade}</text>
        </svg>
      `;
    }

    // Ilustrações SVG das cédulas brasileiras (cores oficiais do Real)
    function svgCedula(valor, corFundo, corFaixa, animal) {
      return `
        <svg class="svg-nota-f14" viewBox="0 0 150 74" aria-label="Nota de ${valor} reais">
          <rect x="2" y="2" width="146" height="70" rx="8" fill="${corFundo}" stroke="#263238" stroke-width="2.5" />
          <rect x="10" y="10" width="130" height="54" rx="5" fill="none" stroke="${corFaixa}" stroke-width="2" stroke-dasharray="4 2" />
          <rect x="16" y="15" width="44" height="24" rx="5" fill="${corFaixa}" />
          <text x="38" y="32" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="900" font-family="inherit">R$${valor}</text>
          <text x="104" y="42" text-anchor="middle" font-size="25">${animal}</text>
          <text x="38" y="55" text-anchor="middle" fill="#1B2631" font-size="10" font-weight="900" font-family="inherit">${valor} REAIS</text>
        </svg>
      `;
    }

    const MOEDAS_BRASIL = [
      { label: '1 centavo', svg: svgMoeda('1', 'CENTAVO', '#D87A4A', '#E59866') },
      { label: '5 centavos', svg: svgMoeda('5', 'CENTAVOS', '#D87A4A', '#E59866') },
      { label: '10 centavos', svg: svgMoeda('10', 'CENTAVOS', '#F4C430', '#F9E79F') },
      { label: '25 centavos', svg: svgMoeda('25', 'CENTAVOS', '#F4C430', '#F9E79F') },
      { label: '50 centavos', svg: svgMoeda('50', 'CENTAVOS', '#BDC3C7', '#ECF0F1') },
      { label: '1 real', svg: svgMoeda('1', 'REAL', '#F4C430', '#ECF0F1') }
    ];

    const NOTAS_BRASIL = [
      { valor: 2, label: '2 reais', svg: svgCedula(2, '#AED6F1', '#1B4F72', '🐢') },
      { valor: 5, label: '5 reais', svg: svgCedula(5, '#E8DAEF', '#6C3483', '🦩') },
      { valor: 10, label: '10 reais', svg: svgCedula(10, '#FADBD8', '#922B21', '🦜') },
      { valor: 20, label: '20 reais', svg: svgCedula(20, '#FCF3CF', '#B7950B', '🐒') },
      { valor: 50, label: '50 reais', svg: svgCedula(50, '#FDEBD0', '#A04000', '🐆') },
      { valor: 100, label: '100 reais', svg: svgCedula(100, '#D1F2EB', '#117864', '🐟') },
      { valor: 200, label: '200 reais', svg: svgCedula(200, '#E5E8E8', '#424949', '🐺') }
    ];

    // ETAPA 1: CONHECENDO AS MOEDAS E NOTAS DO BRASIL
    function renderizarEtapa1() {
      let seqId = 0;

      area.innerHTML = `
        <div class="palco-mercadinho-f14">
          <div class="cartao-f14">
            <h2 class="titulo-f14">💰 O Dinheiro do Brasil: O Real (R$)</h2>
            <p class="subtitulo-f14">
              No Brasil usamos o <strong>Real (R$)</strong>. Temos <strong>moedas</strong> (centavos e 1 real) e <strong>cédulas</strong> (notas de papel):
            </p>

            <div class="vitrine-dinheiro-f14">
              <div class="bloco-moedas-notas" id="bloco-moedas-f14">
                <div class="label-bloco-dinheiro">🪙 Moedas Brasileiras:</div>
                <div class="grade-itens-dinheiro">
                  ${MOEDAS_BRASIL.map(m => `
                    <div class="item-moeda-card">
                      ${m.svg}
                      <span>${m.label}</span>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="bloco-moedas-notas" id="bloco-notas-f14">
                <div class="label-bloco-dinheiro">💵 Notas (Cédulas) Brasileiras:</div>
                <div class="grade-itens-dinheiro">
                  ${NOTAS_BRASIL.map(n => `
                    <div class="item-moeda-card">
                      ${n.svg}
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f14-ouvir1" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f14-avancar1" aria-label="Ir ao Mercadinho">👍</button>
            </div>
          </div>
        </div>
      `;

      const blocoMoedas = document.getElementById('bloco-moedas-f14');
      const blocoNotas = document.getElementById('bloco-notas-f14');

      function limparDestaques() {
        if (blocoMoedas) blocoMoedas.classList.remove('destaque-dinheiro');
        if (blocoNotas) blocoNotas.classList.remove('destaque-dinheiro');
      }

      function narrarEtapa1() {
        seqId++;
        const atual = seqId;
        limparDestaques();

        falar('O dinheiro do Brasil se chama Real! Ele existe em moedas e em notas de papel.', () => {
          if (atual !== seqId) return;
          if (blocoMoedas) blocoMoedas.classList.add('destaque-dinheiro');

          falar('As moedas são de 1, 5, 10, 25 e 50 centavos, e a moeda de um real.', () => {
            if (atual !== seqId) return;
            limparDestaques();
            if (blocoNotas) blocoNotas.classList.add('destaque-dinheiro');

            falar('E as notas são de 2, 5, 10, 20, 50, 100 e 200 reais! Aperte o joinha para ir ao mercadinho!', () => {
              if (atual === seqId) limparDestaques();
            });
          });
        });
      }

      document.getElementById('btn-f14-ouvir1').onclick = narrarEtapa1;
      document.getElementById('btn-f14-avancar1').onclick = () => {
        seqId++;
        tokenSessao++;
        tocarSom('acerto');
        renderizarMercadinho();
      };

      narrarEtapa1();
    }

    // ETAPA 2 e 3: MERCADINHO (PRATELEIRAS -> CESTA -> CAIXA -> PAGAMENTO E TROCO)
    function renderizarMercadinho() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      const produtosPrateleira = [
        { id: 'maca', emoji: '🍎', nome: 'Maçã', preco: 2 },
        { id: 'leite', emoji: '🥛', nome: 'Leite', preco: 4 },
        { id: 'pao', emoji: '🍞', nome: 'Pão', preco: 3 },
        { id: 'suco', emoji: '🧃', nome: 'Suco', preco: 5 },
        { id: 'queijo', emoji: '🧀', nome: 'Queijo', preco: 7 },
        { id: 'bolo', emoji: '🎂', nome: 'Bolo', preco: 10 }
      ];

      const metasCompras = [
        { qtdItens: 2, texto: 'Escolha 2 produtos na prateleira para colocar na cesta e depois vá ao caixa!' },
        { qtdItens: 2, texto: 'Muito bem! Agora escolha mais 2 produtos diferentes ou iguais para comprar!' },
        { qtdItens: 3, texto: 'Última compra! Escolha 3 produtos da prateleira e passe no caixa!' }
      ];

      let rodada = 0;
      let cesta = [];

      function mostrarPrateleiras(falarInstrucao = true) {
        const meta = metasCompras[rodada];

        area.innerHTML = `
          <div class="palco-mercadinho-f14">
            <div class="cartao-f14">
              <div class="barra-topo-f14">
                🏪 Mercadinho (${rodada + 1}/${metasCompras.length}): ${meta.texto}
              </div>

              <div class="layout-mercadinho-f14">
                <div class="gondola-mercadinho">
                  ${produtosPrateleira.map(p => `
                    <button type="button" class="produto-prateleira" data-id="${p.id}">
                      <span class="emoji-produto-f14">${p.emoji}</span>
                      <span class="nome-produto-f14">${p.nome}</span>
                      <span class="etiqueta-preco-f14">${formatarReal(p.preco)}</span>
                    </button>
                  `).join('')}
                </div>

                <div class="painel-cesta-f14">
                  <div class="titulo-cesta-f14">🧺 Cesta de Compras (${cesta.length}/${meta.qtdItens})</div>

                  <div class="lista-itens-cesta">
                    ${cesta.length === 0
                      ? '<span style="color:#607D8B; font-size:0.82rem; text-align:center; margin:auto;">Toque nos produtos ao lado para colocar na cesta!</span>'
                      : cesta.map((item, idx) => `
                          <div class="linha-item-cesta">
                            <span>${item.emoji} ${item.nome} (${formatarReal(item.preco)})</span>
                            <button type="button" class="btn-remover-item-cesta" data-idx="${idx}" aria-label="Remover">✕</button>
                          </div>
                        `).join('')}
                  </div>

                  <div class="botoes-cesta-f14">
                    <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f14-ouvir-loja" aria-label="Ouvir novamente" style="width:42px; height:40px; min-width:42px; font-size:1.15rem;">❓</button>
                    <button type="button" class="btn-ir-caixa-f14" id="btn-ir-caixa" ${cesta.length < meta.qtdItens ? 'disabled' : ''}>
                      🛒 Ir para o Caixa
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        if (falarInstrucao) {
          falar(meta.texto);
        }

        document.getElementById('btn-f14-ouvir-loja').onclick = () => falar(meta.texto);

        area.querySelectorAll('.produto-prateleira').forEach(btn => {
          btn.addEventListener('click', () => {
            if (cesta.length >= meta.qtdItens) {
              falar(`Sua cesta já tem ${meta.qtdItens} produtos! Aperte em Ir para o Caixa!`);
              return;
            }
            const prod = produtosPrateleira.find(p => p.id === btn.dataset.id);
            if (prod) {
              tocarSom('bip');
              cesta.push(prod);
              mostrarPrateleiras(false);
            }
          });
        });

        area.querySelectorAll('.btn-remover-item-cesta').forEach(btn => {
          btn.addEventListener('click', () => {
            cesta.splice(Number(btn.dataset.idx), 1);
            mostrarPrateleiras(false);
          });
        });

        const btnCaixa = document.getElementById('btn-ir-caixa');
        if (btnCaixa) {
          btnCaixa.onclick = () => {
            if (cesta.length < meta.qtdItens) return;
            tocarSom('acerto');
            abrirCaixaRegistradora();
          };
        }
      }

      // ETAPA 3: CAIXA REGISTRADORA (COMPUTANDO ITENS + ESCOLHA DE NOTAS + TROCO)
      function abrirCaixaRegistradora() {
        const totalCompra = cesta.reduce((acc, item) => acc + item.preco, 0);
        const notasCarteira = NOTAS_BRASIL.filter(n => n.valor <= 50);
        let valorPago = 0;
        let notasUsadas = [];
        let itensComputados = 0;
        let finalizado = false;

        area.innerHTML = `
          <div class="palco-mercadinho-f14">
            <div class="cartao-f14">
              <div class="barra-topo-f14" id="titulo-caixa-f14">
                🧾 Caixa Registradora — Passando suas compras...
              </div>

              <div class="layout-caixa-f14">
                <div class="visor-caixa-registradora">
                  <div class="cabecalho-visor-caixa">DISPLAY DIGITAL DO CAIXA</div>
                  <div class="cupom-itens-caixa" id="cupom-itens-caixa"></div>
                  <div class="total-visor-caixa">
                    <span>TOTAL:</span>
                    <span id="valor-total-caixa">R$ 0,00</span>
                  </div>
                </div>

                <div class="painel-pagamento-f14">
                  <div class="resumo-pago-troco">
                    <div>💵 Você entregou: <span id="valor-pago-f14" style="color:#1565C0;">R$ 0,00</span></div>
                    <div id="notas-selecionadas-texto" style="font-size:0.78rem; color:#546E7A;">Nenhuma nota selecionada</div>
                  </div>

                  <div class="destaque-troco-box" id="box-troco-f14">
                    Aguardando passar os produtos no caixa...
                  </div>

                  <div class="acoes-pagamento-f14">
                    <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f14-ouvir-caixa" aria-label="Ouvir novamente" style="width:40px; height:38px; min-width:40px; font-size:1.1rem;">❓</button>
                    <button type="button" class="btn-limpar-pagamento" id="btn-limpar-notas" disabled>🔄 Limpar</button>
                    <button type="button" class="btn-confirmar-pagamento" id="btn-pagar-caixa" disabled>💰 Pagar</button>
                  </div>
                </div>
              </div>

              <div class="carteira-notas-f14">
                <div style="font-size:0.82rem; font-weight:900; color:#37474F;">👇 Toque nas notas abaixo para pagar a compra:</div>
                <div class="botoes-notas-pagamento">
                  ${notasCarteira.map(n => `
                    <button type="button" class="btn-nota-pagar" data-valor="${n.valor}" disabled>
                      ${n.svg}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        const cupomEl = document.getElementById('cupom-itens-caixa');
        const totalEl = document.getElementById('valor-total-caixa');
        const tituloCaixaEl = document.getElementById('titulo-caixa-f14');
        const boxTrocoEl = document.getElementById('box-troco-f14');
        const pagoEl = document.getElementById('valor-pago-f14');
        const notasTextoEl = document.getElementById('notas-selecionadas-texto');
        const btnLimpar = document.getElementById('btn-limpar-notas');
        const btnPagar = document.getElementById('btn-pagar-caixa');
        const btnsNotas = area.querySelectorAll('.btn-nota-pagar');

        function atualizarDisplayPagamento() {
          pagoEl.textContent = formatarReal(valorPago);
          notasTextoEl.textContent = notasUsadas.length > 0
            ? `Notas: ${notasUsadas.map(v => formatarReal(v)).join(' + ')}`
            : 'Nenhuma nota selecionada';
        }

        // Anima cada item passando no leitor do caixa com bip!
        let somaParcial = 0;
        const timerBip = setInterval(() => {
          if (!faseEstaAtiva()) {
            clearInterval(timerBip);
            return;
          }

          if (itensComputados < cesta.length) {
            const item = cesta[itensComputados];
            somaParcial += item.preco;
            tocarSom('bip');

            const linha = document.createElement('div');
            linha.className = 'linha-cupom-caixa';
            linha.innerHTML = `<span>${item.emoji} ${item.nome}</span><span>${formatarReal(item.preco)}</span>`;
            cupomEl.appendChild(linha);

            totalEl.textContent = formatarReal(somaParcial);
            itensComputados++;
          } else {
            clearInterval(timerBip);
            tituloCaixaEl.textContent = `🧾 Total da Compra: ${formatarReal(totalCompra)} — Escolha as notas para pagar!`;
            boxTrocoEl.textContent = `Total a pagar: ${formatarReal(totalCompra)}. Toque nas notas abaixo!`;

            btnsNotas.forEach(b => (b.disabled = false));
            btnLimpar.disabled = false;
            btnPagar.disabled = false;

            falar(`O total da sua compra deu ${textoReaisPorExtenso(totalCompra)}! Escolha as notas abaixo para pagar!`);
          }
        }, 550);

        document.getElementById('btn-f14-ouvir-caixa').onclick = () => {
          falar(`O total da sua compra deu ${textoReaisPorExtenso(totalCompra)}! Escolha as notas abaixo para pagar!`);
        };

        btnsNotas.forEach(btn => {
          btn.addEventListener('click', () => {
            if (finalizado) return;
            const v = Number(btn.dataset.valor);
            tocarSom('bip');
            valorPago += v;
            notasUsadas.push(v);
            atualizarDisplayPagamento();
          });
        });

        btnLimpar.onclick = () => {
          if (finalizado) return;
          valorPago = 0;
          notasUsadas = [];
          atualizarDisplayPagamento();
          boxTrocoEl.textContent = `Total a pagar: ${formatarReal(totalCompra)}. Escolha suas notas!`;
        };

        btnPagar.onclick = () => {
          if (finalizado) return;

          if (valorPago < totalCompra) {
            const falta = totalCompra - valorPago;
            tocarSom('erro');
            boxTrocoEl.textContent = `⚠️ Falta ${formatarReal(falta)}! Adicione mais notas.`;
            falar(`Ainda falta ${textoReaisPorExtenso(falta)} para pagar a compra!`);
            return;
          }

          finalizado = true;
          tocarSom('acerto');
          const troco = valorPago - totalCompra;

          let mensagemTrocoTela = '';
          let mensagemTrocoFala = '';

          if (troco === 0) {
            mensagemTrocoTela = `✅ Pagamento exato de ${formatarReal(totalCompra)}! Sem troco.`;
            mensagemTrocoFala = `Pagamento exato de ${textoReaisPorExtenso(totalCompra)}! Não sobrou troco. Parabéns!`;
          } else {
            mensagemTrocoTela = `✅ Pago: ${formatarReal(valorPago)} | Troco: ${formatarReal(troco)}!`;
            mensagemTrocoFala = `Muito bem! A compra custou ${textoReaisPorExtenso(totalCompra)}, você pagou com ${textoReaisPorExtenso(valorPago)} e recebeu ${textoReaisPorExtenso(troco)} de troco!`;
          }

          boxTrocoEl.textContent = mensagemTrocoTela;

          falar(mensagemTrocoFala, () => {
            rodada++;
            if (rodada < metasCompras.length) {
              cesta = [];
              mostrarPrateleiras(true);
            } else {
              falar('Parabéns! Você aprendeu a usar as notas e moedas do Real no mercadinho!', () => {
                if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
                  Jogo.concluirFase();
                } else if (window.Jogo && typeof window.Jogo.concluirFase === 'function') {
                  window.Jogo.concluirFase();
                }
              });
            }
          });
        };
      }

      mostrarPrateleiras(true);
    }

    renderizarEtapa1();
  }
};