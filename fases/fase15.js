// =========================================================================
// FASE 15 (1º ANO): TEMPERATURA E TABELAS SIMPLES — BRINCANDO DE ENFERMEIRA
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[15] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

    let tokenSessao = Date.now();

    function faseEstaAtiva() {
      const telaFase = document.getElementById('tela-fase');
      const estaNoMapa = telaFase && telaFase.classList.contains('oculto');
      const mudouDeFase = typeof Jogo !== 'undefined' && Jogo.faseAtual !== 15;
      return !estaNoMapa && !mudouDeFase;
    }

    function falar(texto, aoTerminar = null, atualizarBanner = true) {
      if (!faseEstaAtiva()) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        return;
      }

      const sessaoAtual = tokenSessao;

      if (atualizarBanner && typeof Jogo !== 'undefined' && typeof Jogo.definirInstrucao === 'function') {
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

        let timerFallback = setTimeout(finalizar, Math.max(2200, texto.length * 130 + 2000));

        fala.onstart = () => {
          if (!faseEstaAtiva()) {
            window.speechSynthesis.cancel();
            return;
          }
          clearTimeout(timerFallback);
          timerFallback = setTimeout(finalizar, Math.max(2200, texto.length * 130 + 1800));
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase15 = fala;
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
          osc.frequency.setValueAtTime(1100, ctx.currentTime);
          gain.gain.setValueAtTime(0.14, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
          osc.start();
          osc.stop(ctx.currentTime + 0.14);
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

    function formatarTemp(valor) {
      return `${valor.toFixed(1).replace('.', ',')}°C`;
    }

    function falarTemp(valor) {
      return `${valor.toFixed(1).replace('.', ' vírgula ')} graus`;
    }

    // Desenho SVG do termômetro digital infravermelho com visor dinâmico
    function svgTermometroDigital(textoVisor = '--.-°C', estado = 'neutro', medindo = false) {
      const corVisor = estado === 'febre' ? '#FF5252' : (estado === 'normal' ? '#69F0AE' : '#A5D6A7');
      const corTexto = estado === 'febre' ? '#FFFFFF' : '#1B5E20';
      return `
        <svg class="svg-termometro-f15 ${medindo ? 'medindo-ativo' : ''}" viewBox="0 0 160 185" aria-label="Termômetro digital">
          <!-- Ponta do sensor -->
          <rect x="14" y="18" width="16" height="44" rx="6" fill="#B39DDB" stroke="#1A1A2E" stroke-width="3.5"/>
          <!-- Cabeça do termômetro -->
          <path d="M28 14 L118 22 C132 24 138 38 134 62 L124 88 C118 98 106 96 92 86 L68 72 L28 66 Z" fill="#6C63FF" stroke="#1A1A2E" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- Faixa preta superior -->
          <path d="M36 22 L84 26 L78 58 L34 54 Z" fill="#1A1A2E"/>
          <!-- Gatilho -->
          <path d="M74 74 Q64 84 74 96 L84 92 Z" fill="#311B92" stroke="#1A1A2E" stroke-width="3"/>
          <!-- Cabo -->
          <path d="M76 74 L114 82 L126 164 C126 172 118 176 102 176 L88 174 C82 172 80 164 82 152 L76 74 Z" fill="#6C63FF" stroke="#1A1A2E" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- Detalhe claro no cabo -->
          <path d="M92 104 L112 107 L118 156 L96 154 Z" fill="#C5CAE9" stroke="#311B92" stroke-width="2"/>
          <!-- Base preta do cabo -->
          <path d="M82 162 L125 162 L124 173 L85 173 Z" fill="#1A1A2E"/>
          <!-- Painel traseiro escuro -->
          <rect x="92" y="24" width="44" height="68" rx="14" fill="#37474F" stroke="#1A1A2E" stroke-width="3.5"/>
          <!-- Visor Digital -->
          <rect x="99" y="32" width="30" height="26" rx="5" fill="${corVisor}" stroke="#1A1A2E" stroke-width="2"/>
          <text x="114" y="49" text-anchor="middle" fill="${corTexto}" font-size="8.2" font-weight="900" font-family="Courier New, monospace">${textoVisor}</text>
          <!-- Botões -->
          <circle cx="106" cy="67" r="3" fill="#7E57C2"/>
          <circle cx="114" cy="66" r="3" fill="#7E57C2"/>
          <circle cx="122" cy="67" r="3" fill="#7E57C2"/>
          <circle cx="108" cy="76" r="3" fill="#7E57C2"/>
          <circle cx="120" cy="76" r="3" fill="#7E57C2"/>
        </svg>
      `;
    }

    // ETAPA 1: EXPLICAÇÃO SOBRE TEMPERATURA
    function renderizarEtapa1() {
      let seqId = 0;

      area.innerHTML = `
        <div class="palco-enfermaria-f15">
          <div class="cartao-f15">
            <h2 class="titulo-f15">🌡️ O que é Temperatura?</h2>
            <p class="subtitulo-f15">
              A <strong>temperatura</strong> mostra se algo está frio, morno ou quente, e é medida em <strong>graus Celsius (°C)</strong> com um <strong>termômetro</strong>:
            </p>

            <div class="grade-explicacao-temp">
              <div class="card-clima-temp" id="card-temp-frio" style="background:#E1F5FE; border-color:#29B6F6;">
                <span style="font-size:1.8rem;">❄️</span>
                <strong style="color:#0277BD;">Frio</strong>
                <span style="font-size:0.82rem; font-weight:800; color:#37474F;">Gelo e dias frios têm temperatura baixa.</span>
              </div>

              <div class="card-clima-temp" id="card-temp-normal" style="background:#E8F5E9; border-color:#66BB6A;">
                <span style="font-size:1.8rem;">😊</span>
                <strong style="color:#2E7D32;">Corpo Normal (36,5°C)</strong>
                <span style="font-size:0.82rem; font-weight:800; color:#37474F;">Nosso corpo saudável fica perto de 36,5°C.</span>
              </div>

              <div class="card-clima-temp" id="card-temp-febre" style="background:#FFEBEE; border-color:#EF5350;">
                <span style="font-size:1.8rem;">🤒</span>
                <strong style="color:#C62828;">Febre (acima de 37,5°C)</strong>
                <span style="font-size:0.82rem; font-weight:800; color:#37474F;">Quando o corpo esquenta demais, temos febre!</span>
              </div>
            </div>

            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f15-ouvir1" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f15-avancar1" aria-label="Brincar de Enfermeira">👍</button>
            </div>
          </div>
        </div>
      `;

      const cFrio = document.getElementById('card-temp-frio');
      const cNormal = document.getElementById('card-temp-normal');
      const cFebre = document.getElementById('card-temp-febre');

      function limparDestaques() {
        [cFrio, cNormal, cFebre].forEach(el => el && el.classList.remove('destaque-temp'));
      }

      function narrarEtapa1() {
        seqId++;
        const atual = seqId;
        limparDestaques();

        falar('A temperatura mostra se algo está frio ou quente, e nós medimos com o termômetro!', () => {
          if (atual !== seqId) return;
          if (cNormal) cNormal.classList.add('destaque-temp');

          falar('A temperatura normal do nosso corpo fica perto de 36 vírgula 5 graus.', () => {
            if (atual !== seqId) return;
            limparDestaques();
            if (cFebre) cFebre.classList.add('destaque-temp');

            falar('Quando passa de 37 vírgula 5 graus, a pessoa está com febre! Aperte o joinha para brincar de enfermeira!', () => {
              if (atual === seqId) limparDestaques();
            });
          });
        });
      }

      document.getElementById('btn-f15-ouvir1').onclick = narrarEtapa1;
      document.getElementById('btn-f15-avancar1').onclick = () => {
        seqId++;
        tokenSessao++;
        tocarSom('acerto');
        renderizarEnfermaria();
      };

      narrarEtapa1();
    }

    // Dados compartilhados entre a Enfermaria e a Tabela Simples
    const pacientes = [
      { id: 1, nome: 'Leo',  avatarAntes: '🤒', avatarNormal: '😄', tempAntes: 38.5, tempDepois: 36.6, temFebre: true,  medido1: false, medicado: false, medido2: false },
      { id: 2, nome: 'Bia',  avatarAntes: '😊', avatarNormal: '😊', tempAntes: 36.5, tempDepois: 36.5, temFebre: false, medido1: false, medicado: false, medido2: false },
      { id: 3, nome: 'Theo', avatarAntes: '🥵', avatarNormal: '😁', tempAntes: 39.0, tempDepois: 36.7, temFebre: true,  medido1: false, medicado: false, medido2: false }
    ];

    // ETAPA 2: BRINCANDO DE ENFERMEIRA (MEDIR -> DAR REMÉDIO -> MEDIR NOVAMENTE)
    function renderizarEnfermaria() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      // fasesEnfermaria: 'medir1' -> 'remedio' -> 'medir2'
      let etapa = 'medir1';
      let visorTexto = '--.-°C';
      let visorEstado = 'neutro';
      let legendaTermometro = 'Aponte para o Paciente 1';
      let pacienteDestacadoId = null;
      let animandoTermometro = false;

      function obterInstrucaoAtual() {
        if (etapa === 'medir1') {
          const prox = pacientes.find(p => !p.medido1);
          return prox
            ? `Aponte o termômetro digital para o Paciente ${prox.id} (${prox.nome})!`
            : 'Todos os pacientes foram medidos!';
        }
        if (etapa === 'remedio') {
          return 'Quem está com febre e precisa de remédio para baixar a temperatura? Dê o remedinho para eles!';
        }
        const prox2 = pacientes.find(p => p.temFebre && !p.medido2);
        return prox2
          ? `Agora aponte o termômetro novamente no Paciente ${prox2.id} (${prox2.nome}) para ver se a febre baixou!`
          : 'Parabéns! Todos estão sem febre!';
      }

      function renderizarTelaEnfermaria(falarAgora = false) {
        const instrucao = obterInstrucaoAtual();

        area.innerHTML = `
          <div class="palco-enfermaria-f15">
            <div class="cartao-f15">
              <div class="barra-topo-f15">
                🩺 Enfermaria: ${instrucao}
              </div>

              <div class="layout-enfermaria-f15">
                <div class="painel-termometro-f15">
                  ${svgTermometroDigital(visorTexto, visorEstado, animandoTermometro)}
                  <div class="leitura-termometro-legenda">${legendaTermometro}</div>
                  <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f15-ouvir-enf" aria-label="Ouvir novamente" style="width:40px; height:36px; min-width:40px; font-size:1.1rem;">❓</button>
                </div>

                <div class="grade-camas-f15">
                  ${pacientes.map(p => {
                    let tempMostrada = '--.-°C';
                    let classeCard = '';
                    let classeVisor = '';
                    let avatarAtual = p.avatarAntes;

                    if (etapa === 'medir1') {
                      if (p.medido1) {
                        tempMostrada = formatarTemp(p.tempAntes);
                        classeCard = p.temFebre ? 'paciente-febre' : 'paciente-normal';
                        classeVisor = p.temFebre ? 'temp-alta' : 'temp-ok';
                      }
                    } else if (etapa === 'remedio') {
                      tempMostrada = p.medicado ? '💊 Medicado!' : formatarTemp(p.tempAntes);
                      classeCard = p.medicado ? 'paciente-normal' : (p.temFebre ? 'paciente-febre' : 'paciente-normal');
                      classeVisor = p.medicado ? 'temp-ok' : (p.temFebre ? 'temp-alta' : 'temp-ok');
                      if (p.medicado) avatarAtual = p.avatarNormal;
                    } else {
                      if (!p.temFebre || p.medido2) {
                        tempMostrada = formatarTemp(p.tempDepois);
                        classeCard = 'paciente-normal';
                        classeVisor = 'temp-ok';
                        avatarAtual = p.avatarNormal;
                      } else {
                        tempMostrada = '💊 Conferir...';
                        classeCard = 'paciente-febre';
                        avatarAtual = p.avatarNormal;
                      }
                    }

                    // Define o botão de ação de cada cama
                    let textoBotao = '';
                    let desabilitado = false;
                    let classeBotao = 'btn-acao-paciente-f15';

                    if (etapa === 'medir1') {
                      const proximo = pacientes.find(item => !item.medido1);
                      textoBotao = p.medido1 ? '✅ Medido' : '🌡️ Apontar';
                      desabilitado = p.medido1 || (proximo && proximo.id !== p.id);
                    } else if (etapa === 'remedio') {
                      textoBotao = p.medicado ? '✅ Tomou!' : '💊 Dar Remédio';
                      classeBotao += ' btn-remedio';
                      desabilitado = p.medicado;
                    } else {
                      if (!p.temFebre) {
                        textoBotao = '✅ Normal';
                        desabilitado = true;
                      } else {
                        const proximo2 = pacientes.find(item => item.temFebre && !item.medido2);
                        textoBotao = p.medido2 ? '✅ Curado!' : '🌡️ Medir de Novo';
                        desabilitado = p.medido2 || (proximo2 && proximo2.id !== p.id);
                      }
                    }

                    return `
                      <div class="cama-paciente-f15 ${classeCard} ${pacienteDestacadoId === p.id ? 'alvo-apontado' : ''}">
                        <span class="numero-cama-badge">Paciente ${p.id}</span>
                        <div class="avatar-paciente-f15">${avatarAtual}</div>
                        <div class="nome-paciente-f15">${p.nome}</div>
                        <div class="visor-temp-paciente ${classeVisor}">${tempMostrada}</div>
                        <button type="button" class="${classeBotao}" data-id="${p.id}" ${desabilitado ? 'disabled' : ''}>
                          ${textoBotao}
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        if (falarAgora) {
          falar(instrucao);
        }

        document.getElementById('btn-f15-ouvir-enf').onclick = () => falar(instrucao);

        area.querySelectorAll('.btn-acao-paciente-f15').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = Number(btn.dataset.id);
            const pac = pacientes.find(p => p.id === id);
            if (!pac) return;

            // ETAPA A: MEDINDO 1, 2 e 3
            if (etapa === 'medir1') {
              tocarSom('bip');
              pac.medido1 = true;
              pacienteDestacadoId = pac.id;
              animandoTermometro = true;
              visorTexto = formatarTemp(pac.tempAntes);
              visorEstado = pac.temFebre ? 'febre' : 'normal';
              legendaTermometro = `Paciente ${pac.id} (${pac.nome}): ${visorTexto}`;

              renderizarTelaEnfermaria(false);

              const avisoFebre = pac.temFebre ? 'Está com febre!' : 'Temperatura normal!';
              falar(`Paciente ${pac.id}, ${pac.nome}: ${falarTemp(pac.tempAntes)}. ${avisoFebre}`, () => {
                animandoTermometro = false;
                if (pacientes.every(p => p.medido1)) {
                  etapa = 'remedio';
                  pacienteDestacadoId = null;
                  legendaTermometro = 'Dê remédio a quem tem febre!';
                  renderizarTelaEnfermaria(true);
                } else {
                  const prox = pacientes.find(p => !p.medido1);
                  legendaTermometro = `Aponte para o Paciente ${prox.id}`;
                  renderizarTelaEnfermaria(true);
                }
              });
              return;
            }

            // ETAPA B: DANDO REMÉDIO PARA QUEM TEM FEBRE
            if (etapa === 'remedio') {
              if (!pac.temFebre) {
                tocarSom('erro');
                falar(`${pac.nome} está com ${falarTemp(pac.tempAntes)}, temperatura normal! Não precisa de remédio.`);
                return;
              }

              tocarSom('acerto');
              pac.medicado = true;
              pacienteDestacadoId = pac.id;
              renderizarTelaEnfermaria(false);

              const todosMedicados = pacientes.filter(p => p.temFebre).every(p => p.medicado);
              falar(`Muito bem! Você deu o remedinho para ${pac.nome}.`, () => {
                if (todosMedicados) {
                  etapa = 'medir2';
                  visorTexto = '--.-°C';
                  visorEstado = 'neutro';
                  const prox2 = pacientes.find(p => p.temFebre && !p.medido2);
                  legendaTermometro = `Medir Paciente ${prox2.id} de novo`;
                  renderizarTelaEnfermaria(true);
                }
              });
              return;
            }

            // ETAPA C: MEDINDO NOVAMENTE PARA CONFERIR A CURA
            if (etapa === 'medir2') {
              tocarSom('bip');
              pac.medido2 = true;
              pacienteDestacadoId = pac.id;
              animandoTermometro = true;
              visorTexto = formatarTemp(pac.tempDepois);
              visorEstado = 'normal';
              legendaTermometro = `Paciente ${pac.id} (${pac.nome}): ${visorTexto}`;

              renderizarTelaEnfermaria(false);

              falar(`Paciente ${pac.id}, ${pac.nome}: agora está com ${falarTemp(pac.tempDepois)}. A febre baixou!`, () => {
                animandoTermometro = false;
                const faltaMedir = pacientes.some(p => p.temFebre && !p.medido2);
                if (faltaMedir) {
                  const prox2 = pacientes.find(p => p.temFebre && !p.medido2);
                  legendaTermometro = `Medir Paciente ${prox2.id} de novo`;
                  renderizarTelaEnfermaria(true);
                } else {
                  tocarSom('acerto');
                  falar('Excelente trabalho! Agora vamos anotar os resultados em uma tabela simples!', () => {
                    renderizarTabelaSimples();
                  });
                }
              });
            }
          });
        });
      }

      renderizarTelaEnfermaria(true);
    }

    // ETAPA 3: TABELAS SIMPLES (PRONTUÁRIO DOS PACIENTES)
    function renderizarTabelaSimples() {
      const perguntasTabela = [
        {
          pergunta: 'Olhando a tabela, qual paciente teve a temperatura MAIS ALTA antes do remédio?',
          opcoes: ['Leo (38,5°C)', 'Bia (36,5°C)', 'Theo (39,0°C)'],
          correta: 'Theo (39,0°C)',
          explicacao: 'Isso mesmo! Na coluna Antes do Remédio, o maior número é 39,0 graus, do Theo!'
        },
        {
          pergunta: 'Qual paciente NÃO teve febre e continuou com 36,5°C?',
          opcoes: ['Leo', 'Bia', 'Theo'],
          correta: 'Bia',
          explicacao: 'Muito bem! A Bia ficou com 36,5 graus o tempo todo.'
        },
        {
          pergunta: 'Qual foi a temperatura do Leo DEPOIS do remédio?',
          opcoes: ['38,5°C', '36,6°C', '39,0°C'],
          correta: '36,6°C',
          explicacao: 'Perfeito! Na linha do Leo, na coluna Depois do Remédio, está 36,6 graus!'
        }
      ];

      let indicePergunta = 0;
      let bloqueado = false;

      function mostrarTabelaPergunta(falarIntro = false) {
        const atual = perguntasTabela[indicePergunta];

        area.innerHTML = `
          <div class="palco-enfermaria-f15">
            <div class="cartao-f15">
              <h2 class="titulo-f15">📊 Tabela Simples: Prontuário da Enfermaria</h2>
              <p class="subtitulo-f15">
                Uma <strong>tabela</strong> organiza informações em <strong>linhas</strong> e <strong>colunas</strong> para ficar fácil de ler:
              </p>

              <table class="tabela-prontuario-f15">
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Antes do Remédio</th>
                    <th>Depois do Remédio</th>
                  </tr>
                </thead>
                <tbody>
                  ${pacientes.map(p => `
                    <tr>
                      <td>${p.avatarNormal} ${p.nome}</td>
                      <td style="color:${p.temFebre ? '#C62828' : '#2E7D32'};">${formatarTemp(p.tempAntes)}</td>
                      <td style="color:#2E7D32;">${formatarTemp(p.tempDepois)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <div class="barra-topo-f15">
                ❓ Pergunta (${indicePergunta + 1}/${perguntasTabela.length}): ${atual.pergunta}
              </div>

              <div class="opcoes-tabela-f15">
                <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f15-ouvir-tab" aria-label="Ouvir pergunta" style="width:42px; height:40px; min-width:42px; font-size:1.1rem;">❓</button>
                ${atual.opcoes.map(op => `
                  <button type="button" class="btn-opcao-tabela-f15" data-valor="${op}">${op}</button>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        const textoFala = falarIntro
          ? `Uma tabela organiza os números em linhas e colunas! ${atual.pergunta}`
          : atual.pergunta;

        falar(textoFala);

        document.getElementById('btn-f15-ouvir-tab').onclick = () => falar(atual.pergunta);

        area.querySelectorAll('.btn-opcao-tabela-f15').forEach(btn => {
          btn.addEventListener('click', () => {
            if (bloqueado) return;
            const escolha = btn.dataset.valor;

            if (escolha === atual.correta) {
              bloqueado = true;
              tocarSom('acerto');
              btn.style.background = '#C8E6C9';
              btn.style.borderColor = '#2E7D32';

              falar(atual.explicacao, () => {
                indicePergunta++;
                if (indicePergunta < perguntasTabela.length) {
                  bloqueado = false;
                  mostrarTabelaPergunta(false);
                } else {
                  falar('Parabéns! Você cuidou dos pacientes, leu o termômetro e completou todas as fases do 1º Ano!', () => {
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
              btn.style.background = '#FFCDD2';
              btn.style.borderColor = '#C62828';
              falar('Olhe com atenção nas linhas e colunas da tabela e tente novamente!');
            }
          });
        });
      }

      mostrarTabelaPergunta(true);
    }

    renderizarEtapa1();
  }
};