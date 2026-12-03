// =========================================================================
// FASE 15 (1º ANO): TEMPERATURA E TABELAS SIMPLES — ENFERMARIA (PEDRO, ANA E LUCAS)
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
          osc.frequency.setValueAtTime(1120, ctx.currentTime);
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

    // Desenho SVG da Pistola Termômetro Digital Azul/Branca que gira para apontar para cada cama
    function svgPistolaTermometro(textoVisor = '--.-°C', estado = 'neutro', anguloGraus = 0, disparando = false) {
      const corVisor = estado === 'febre' ? '#FF5252' : (estado === 'normal' ? '#69F0AE' : '#C8F7DC');
      const corTexto = estado === 'febre' ? '#FFFFFF' : '#004D40';
      return `
        <div class="suporte-pistola-giratoria">
          <div class="feixe-infravermelho-f15 ${disparando ? 'ativo' : ''}"></div>
          <svg class="svg-pistola-frontal-f15" style="transform: rotate(${anguloGraus}deg);" viewBox="0 0 160 245" aria-label="Termômetro digital">
            <!-- Ponta do sensor infravermelho (topo) -->
            <path d="M52 24 C56 10 104 10 108 24 L112 34 L48 34 Z" fill="#64B5F6" stroke="#2196F3" stroke-width="2.5"/>
            <path d="M46 34 C50 20 110 20 114 34 L122 60 L38 60 Z" fill="#F5FAFF" stroke="#90CAF9" stroke-width="2.5"/>

            <!-- Cabeça principal azul -->
            <rect x="34" y="52" width="92" height="82" rx="28" fill="#64B5F6" stroke="#2196F3" stroke-width="3"/>
            <path d="M44 62 Q80 54 116 62" fill="none" stroke="#BBDEFB" stroke-width="5" stroke-linecap="round"/>

            <!-- Moldura verde-água do visor -->
            <rect x="46" y="66" width="68" height="54" rx="16" fill="#4DB6AC" stroke="#00897B" stroke-width="2.5"/>
            <!-- Tela digital -->
            <rect x="53" y="73" width="54" height="40" rx="11" fill="${corVisor}" stroke="#00695C" stroke-width="2"/>
            <path d="M58 82 Q64 76 76 77" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
            <!-- Leitura da temperatura no visor -->
            <text x="80" y="98" text-anchor="middle" fill="${corTexto}" font-size="13.5" font-weight="900" font-family="Courier New, monospace">${textoVisor}</text>

            <!-- Cabo anatômico branco e azul -->
            <path d="M52 130 L108 130 C114 156 122 184 116 218 C113 232 98 238 80 238 C62 238 47 232 44 218 C38 184 46 156 52 130 Z" fill="#FFFFFF" stroke="#64B5F6" stroke-width="3"/>
            <!-- Faixas azuis laterais do cabo -->
            <path d="M48 156 C58 172 58 202 46 218 C41 198 43 174 48 156 Z" fill="#64B5F6"/>
            <path d="M112 156 C102 172 102 202 114 218 C119 198 117 174 112 156 Z" fill="#64B5F6"/>
            <!-- Base azul do cabo -->
            <path d="M45 218 C62 228 98 228 115 218 C112 232 98 238 80 238 C62 238 48 232 45 218 Z" fill="#64B5F6"/>

            <!-- Botão central verde-água -->
            <rect x="66" y="148" width="28" height="38" rx="14" fill="#80CBC4" stroke="#00897B" stroke-width="2.5"/>
            <ellipse cx="75" cy="158" rx="4" ry="7" fill="#E0F2F1" opacity="0.75"/>
          </svg>
        </div>
      `;
    }

    // Desenho SVG das camas com Pedro, Ana e Lucas (idênticos aos personagens da Fase 10)
    function svgCamaCrianca(id, comFebre) {
      if (id === 'pedro') {
        // Pedro: cama madeira, travesseiro azul claro, cobertor azul, cabelo castanho liso
        return `
          <svg class="svg-cama-paciente-f15" viewBox="0 0 140 165" aria-hidden="true">
            <!-- Cabeceira -->
            <rect x="18" y="14" width="12" height="140" rx="5" fill="#C68B45"/>
            <rect x="110" y="14" width="12" height="140" rx="5" fill="#C68B45"/>
            <rect x="26" y="24" width="88" height="30" rx="4" fill="#D49B54"/>
            <!-- Travesseiro azul -->
            <rect x="30" y="28" width="80" height="36" rx="12" fill="#CFE8FC"/>
            <!-- Cabeça do Pedro -->
            <circle cx="70" cy="48" r="22" fill="#4E342E"/>
            <circle cx="70" cy="50" r="18" fill="${comFebre ? '#FFCCBC' : '#FAD2B8'}"/>
            <!-- Cabelo / franja Pedro -->
            <path d="M52 46 C54 30 86 30 88 46 C82 38 58 38 52 46 Z" fill="#4E342E"/>
            <!-- Olhos -->
            <circle cx="63" cy="50" r="2.3" fill="#263238"/>
            <circle cx="77" cy="50" r="2.3" fill="#263238"/>
            ${comFebre
              ? `<path d="M59 46 L66 48" stroke="#4E342E" stroke-width="2" stroke-linecap="round"/>
                 <path d="M81 46 L74 48" stroke="#4E342E" stroke-width="2" stroke-linecap="round"/>
                 <path d="M65 59 Q70 54 75 59" fill="none" stroke="#D32F2F" stroke-width="2.2" stroke-linecap="round"/>`
              : `<path d="M64 56 Q70 62 76 56" fill="none" stroke="#D32F2F" stroke-width="2.2" stroke-linecap="round"/>`
            }
            <!-- Cobertor azul -->
            <path d="M26 66 Q70 60 114 66 L116 132 L24 132 Z" fill="#90CAF9"/>
            <path d="M26 66 Q70 60 114 66 L114 78 Q70 72 26 78 Z" fill="#64B5F6"/>
            <!-- Peseira da cama -->
            <rect x="14" y="128" width="112" height="16" rx="5" fill="#C68B45"/>
            <rect x="14" y="124" width="12" height="34" rx="5" fill="#B57936"/>
            <rect x="114" y="124" width="12" height="34" rx="5" fill="#B57936"/>
          </svg>
        `;
      }

      if (id === 'ana') {
        // Ana: cama madeira, travesseiro rosa claro, cobertor rosa, tiarinha rosa e sorrindo
        return `
          <svg class="svg-cama-paciente-f15" viewBox="0 0 140 165" aria-hidden="true">
            <rect x="18" y="14" width="12" height="140" rx="5" fill="#C68B45"/>
            <rect x="110" y="14" width="12" height="140" rx="5" fill="#C68B45"/>
            <rect x="26" y="24" width="88" height="30" rx="4" fill="#D49B54"/>
            <!-- Travesseiro rosa -->
            <rect x="30" y="28" width="80" height="36" rx="12" fill="#FCE4EC"/>
            <!-- Cabeça da Ana -->
            <circle cx="70" cy="48" r="22" fill="#4E342E"/>
            <circle cx="70" cy="50" r="18" fill="#FAD2B8"/>
            <!-- Cabelo e tiarinha rosa da Ana -->
            <path d="M52 45 C54 30 86 30 88 45 C80 39 60 39 52 45 Z" fill="#4E342E"/>
            <path d="M53 41 Q70 35 87 41 L85 46 Q70 40 55 46 Z" fill="#F48FB1"/>
            <!-- Olhos e sorriso -->
            <circle cx="63" cy="50" r="2.3" fill="#263238"/>
            <circle cx="77" cy="50" r="2.3" fill="#263238"/>
            <path d="M64 56 Q70 62 76 56" fill="none" stroke="#D32F2F" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Cobertor rosa -->
            <path d="M26 66 Q70 60 114 66 L116 132 L24 132 Z" fill="#F8BBD0"/>
            <path d="M26 66 Q70 60 114 66 L114 78 Q70 72 26 78 Z" fill="#F48FB1"/>
            <!-- Peseira da cama -->
            <rect x="14" y="128" width="112" height="16" rx="5" fill="#C68B45"/>
            <rect x="14" y="124" width="12" height="34" rx="5" fill="#B57936"/>
            <rect x="114" y="124" width="12" height="34" rx="5" fill="#B57936"/>
          </svg>
        `;
      }

      // Lucas: cama madeira, travesseiro verde claro, cobertor verde água, cabelo preto, corado e suando quando com febre
      return `
        <svg class="svg-cama-paciente-f15" viewBox="0 0 140 165" aria-hidden="true">
          <rect x="18" y="14" width="12" height="140" rx="5" fill="#C68B45"/>
          <rect x="110" y="14" width="12" height="140" rx="5" fill="#C68B45"/>
          <rect x="26" y="24" width="88" height="30" rx="4" fill="#D49B54"/>
          <!-- Travesseiro verde -->
          <rect x="30" y="28" width="80" height="36" rx="12" fill="#D5F5E3"/>
          <!-- Cabeça do Lucas -->
          <circle cx="70" cy="48" r="22" fill="#212121"/>
          <circle cx="70" cy="50" r="18" fill="${comFebre ? '#FFAB91' : '#FAD2B8'}"/>
          <!-- Cabelo preto Lucas -->
          <path d="M52 46 C54 30 86 30 88 46 C82 38 58 38 52 46 Z" fill="#212121"/>
          <!-- Olhos -->
          <circle cx="63" cy="50" r="2.3" fill="#263238"/>
          <circle cx="77" cy="50" r="2.3" fill="#263238"/>
          ${comFebre
            ? `<path d="M59 46 L66 48" stroke="#212121" stroke-width="2" stroke-linecap="round"/>
               <path d="M81 46 L74 48" stroke="#212121" stroke-width="2" stroke-linecap="round"/>
               <path d="M65 59 Q70 54 75 59" fill="none" stroke="#C62828" stroke-width="2.2" stroke-linecap="round"/>
               <!-- Gotinhas de suor -->
               <path d="M88 38 Q91 43 88 45 Q85 43 88 38 Z" fill="#4FC3F7"/>
               <path d="M91 47 Q94 52 91 54 Q88 52 91 47 Z" fill="#4FC3F7"/>`
            : `<path d="M64 56 Q70 62 76 56" fill="none" stroke="#D32F2F" stroke-width="2.2" stroke-linecap="round"/>`
          }
          <!-- Cobertor verde -->
          <path d="M26 66 Q70 60 114 66 L116 132 L24 132 Z" fill="#A3E4D7"/>
          <path d="M26 66 Q70 60 114 66 L114 78 Q70 72 26 78 Z" fill="#76D7C4"/>
          <!-- Peseira da cama -->
          <rect x="14" y="128" width="112" height="16" rx="5" fill="#C68B45"/>
          <rect x="14" y="124" width="12" height="34" rx="5" fill="#B57936"/>
          <rect x="114" y="124" width="12" height="34" rx="5" fill="#B57936"/>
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
                <span style="font-size:1.7rem;">❄️</span>
                <strong style="color:#0277BD;">Frio</strong>
                <span style="font-size:0.8rem; font-weight:800; color:#37474F;">Gelo e dias frios têm temperatura baixa.</span>
              </div>

              <div class="card-clima-temp" id="card-temp-normal" style="background:#E8F5E9; border-color:#66BB6A;">
                <span style="font-size:1.7rem;">😊</span>
                <strong style="color:#2E7D32;">Corpo Normal (36,5°C)</strong>
                <span style="font-size:0.8rem; font-weight:800; color:#37474F;">Nosso corpo saudável fica perto de 36,5°C.</span>
              </div>

              <div class="card-clima-temp" id="card-temp-febre" style="background:#FFEBEE; border-color:#EF5350;">
                <span style="font-size:1.7rem;">🤒</span>
                <strong style="color:#C62828;">Febre (acima de 37,5°C)</strong>
                <span style="font-size:0.8rem; font-weight:800; color:#37474F;">Quando o corpo esquenta demais, temos febre!</span>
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

            falar('Quando passa de 37 vírgula 5 graus, a pessoa está com febre! Aperte o joinha. Vamos brincar de enfermagem!', () => {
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

    // Mesmos personagens da Fase 10: Pedro, Ana e Lucas
    const pacientes = [
      { id: 'pedro', numero: 1, nome: 'Pedro', angulo: -32, tempAntes: 38.5, tempDepois: 36.6, temFebre: true,  medido1: false, medicado: false, medido2: false },
      { id: 'ana',   numero: 2, nome: 'Ana',   angulo: 0,   tempAntes: 36.5, tempDepois: 36.5, temFebre: false, medido1: false, medicado: false, medido2: false },
      { id: 'lucas', numero: 3, nome: 'Lucas', angulo: 32,  tempAntes: 39.0, tempDepois: 36.7, temFebre: true,  medido1: false, medicado: false, medido2: false }
    ];

    // ETAPA 2: BRINCANDO DE ENFERMEIRA COM PISTOLA GIRATÓRIA NA FRENTE DAS CAMAS
    function renderizarEnfermaria() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      // etapa: 'medir1' -> 'remedio' -> 'medir2'
      let etapa = 'medir1';
      let visorTexto = '--.-°C';
      let visorEstado = 'neutro';
      let anguloPistola = 0;
      let disparandoLaser = false;
      let legendaTermometro = 'Toque no Pedro para apontar o termômetro!';
      let pacienteDestacadoId = null;

      function obterInstrucaoAtual() {
        if (etapa === 'medir1') {
          const prox = pacientes.find(p => !p.medido1);
          return prox
            ? `Aponte o termômetro digital para ${prox.nome} (Paciente ${prox.numero})!`
            : 'Todos os pacientes foram medidos!';
        }
        if (etapa === 'remedio') {
          return 'Quem está com febre e precisa de remédio para baixar a temperatura? Dê o remedinho para eles!';
        }
        const prox2 = pacientes.find(p => p.temFebre && !p.medido2);
        return prox2
          ? `Agora aponte o termômetro novamente para ${prox2.nome} para conferir se a febre baixou!`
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

              <div class="cena-enfermaria-f15">
                <!-- 3 Camas: Pedro, Ana e Lucas -->
                <div class="grade-camas-f15">
                  ${pacientes.map(p => {
                    let tempMostrada = '--.-°C';
                    let classeCard = '';
                    let classeVisor = '';
                    let rostoFebre = p.temFebre;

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
                      if (p.medicado) rostoFebre = false;
                    } else {
                      rostoFebre = false;
                      if (!p.temFebre || p.medido2) {
                        tempMostrada = formatarTemp(p.tempDepois);
                        classeCard = 'paciente-normal';
                        classeVisor = 'temp-ok';
                      } else {
                        tempMostrada = '💊 Conferir...';
                        classeCard = 'paciente-febre';
                      }
                    }

                    let textoBotao = '';
                    let desabilitado = false;
                    let classeBotao = 'btn-acao-paciente-f15';

                    if (etapa === 'medir1') {
                      const proximo = pacientes.find(item => !item.medido1);
                      textoBotao = p.medido1 ? '✅ Medido' : '🌡️ Medir';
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
                      <div class="cama-paciente-f15 ${classeCard} ${pacienteDestacadoId === p.id ? 'alvo-apontado' : ''}" data-id="${p.id}">
                        ${svgCamaCrianca(p.id, rostoFebre)}
                        <div class="nome-paciente-f15">${p.nome}</div>
                        <div class="visor-temp-paciente ${classeVisor}">${tempMostrada}</div>
                        <button type="button" class="${classeBotao}" data-id="${p.id}" ${desabilitado ? 'disabled' : ''}>
                          ${textoBotao}
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>

                <!-- Pistola Termômetro Giratória na frente das camas -->
                <div class="estacao-termometro-f15">
                  ${svgPistolaTermometro(visorTexto, visorEstado, anguloPistola, disparandoLaser)}
                  <div class="info-pistola-f15">
                    <div class="leitura-termometro-legenda">${legendaTermometro}</div>
                    <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f15-ouvir-enf" aria-label="Ouvir novamente" style="width:40px; height:34px; min-width:40px; font-size:1.05rem;">❓</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        if (falarAgora) {
          const textoFalaInicial = primeiraVez
            ? `Vamos brincar de enfermagem! ${instrucao}`
            : instrucao;
          falar(textoFalaInicial);
        }

        document.getElementById('btn-f15-ouvir-enf').onclick = () => falar(instrucao);

        function acionarPaciente(id) {
          const pac = pacientes.find(p => p.id === id);
          if (!pac) return;

          // ETAPA A: MEDINDO PEDRO, ANA E LUCAS
          if (etapa === 'medir1') {
            const proximo = pacientes.find(item => !item.medido1);
            if (!proximo || proximo.id !== pac.id) return;

            tocarSom('bip');
            pac.medido1 = true;
            pacienteDestacadoId = pac.id;
            anguloPistola = pac.angulo;
            disparandoLaser = true;
            visorTexto = formatarTemp(pac.tempAntes);
            visorEstado = pac.temFebre ? 'febre' : 'normal';
            legendaTermometro = `${pac.nome}: ${visorTexto} (${pac.temFebre ? 'Febre!' : 'Normal'})`;

            renderizarTelaEnfermaria(false);

            const avisoFebre = pac.temFebre ? 'Está com febre!' : 'Temperatura normal!';
            falar(`${pac.nome}: ${falarTemp(pac.tempAntes)}. ${avisoFebre}`, () => {
              disparandoLaser = false;
              if (pacientes.every(p => p.medido1)) {
                etapa = 'remedio';
                pacienteDestacadoId = null;
                anguloPistola = 0;
                legendaTermometro = 'Dê remédio para quem tem febre!';
                renderizarTelaEnfermaria(true);
              } else {
                const prox = pacientes.find(p => !p.medido1);
                legendaTermometro = `Agora aponte para ${prox.nome}`;
                renderizarTelaEnfermaria(true);
              }
            });
            return;
          }

          // ETAPA B: DANDO REMÉDIO PARA QUEM TEM FEBRE
          if (etapa === 'remedio') {
            if (pac.medicado) return;

            if (!pac.temFebre) {
              tocarSom('erro');
              anguloPistola = pac.angulo;
              renderizarTelaEnfermaria(false);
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
                anguloPistola = 0;
                const prox2 = pacientes.find(p => p.temFebre && !p.medido2);
                legendaTermometro = `Meça ${prox2.nome} novamente!`;
                renderizarTelaEnfermaria(true);
              }
            });
            return;
          }

          // ETAPA C: MEDINDO NOVAMENTE PARA CONFERIR A CURA
          if (etapa === 'medir2') {
            const proximo2 = pacientes.find(item => item.temFebre && !item.medido2);
            if (!proximo2 || proximo2.id !== pac.id) return;

            tocarSom('bip');
            pac.medido2 = true;
            pacienteDestacadoId = pac.id;
            anguloPistola = pac.angulo;
            disparandoLaser = true;
            visorTexto = formatarTemp(pac.tempDepois);
            visorEstado = 'normal';
            legendaTermometro = `${pac.nome}: ${visorTexto} (Sem febre!)`;

            renderizarTelaEnfermaria(false);

            falar(`${pac.nome}: agora está com ${falarTemp(pac.tempDepois)}. A febre baixou!`, () => {
              disparandoLaser = false;
              const faltaMedir = pacientes.some(p => p.temFebre && !p.medido2);
              if (faltaMedir) {
                const prox2 = pacientes.find(p => p.temFebre && !p.medido2);
                legendaTermometro = `Agora meça ${prox2.nome} novamente!`;
                renderizarTelaEnfermaria(true);
              } else {
                tocarSom('acerto');
                falar('Excelente trabalho! Agora vamos anotar os resultados do Pedro, da Ana e do Lucas em uma tabela simples!', () => {
                  renderizarTabelaSimples();
                });
              }
            });
          }
        }

        // Permite clicar tanto na cama quanto no botão
        area.querySelectorAll('.cama-paciente-f15').forEach(card => {
          card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;
            acionarPaciente(card.dataset.id);
          });
        });

        area.querySelectorAll('.btn-acao-paciente-f15').forEach(btn => {
          btn.addEventListener('click', () => {
            acionarPaciente(btn.dataset.id);
          });
        });
      }

      renderizarTelaEnfermaria(true, true);
    }

    // ETAPA 3: TABELAS SIMPLES (PRONTUÁRIO DE PEDRO, ANA E LUCAS)
    function renderizarTabelaSimples() {
      const perguntasTabela = [
        {
          pergunta: 'Olhando a tabela, qual criança teve a temperatura MAIS ALTA antes do remédio?',
          opcoes: ['Pedro (38,5°C)', 'Ana (36,5°C)', 'Lucas (39,0°C)'],
          correta: 'Lucas (39,0°C)',
          explicacao: 'Isso mesmo! Na coluna Antes do Remédio, o maior número é 39,0 graus, do Lucas!'
        },
        {
          pergunta: 'Qual criança NÃO teve febre e continuou com 36,5°C?',
          opcoes: ['Pedro', 'Ana', 'Lucas'],
          correta: 'Ana',
          explicacao: 'Muito bem! A Ana ficou com 36,5 graus o tempo todo.'
        },
        {
          pergunta: 'Qual foi a temperatura do Pedro DEPOIS do remédio?',
          opcoes: ['38,5°C', '36,6°C', '39,0°C'],
          correta: '36,6°C',
          explicacao: 'Perfeito! Na linha do Pedro, na coluna Depois do Remédio, está 36,6 graus!'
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
                      <td>${p.nome}</td>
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
                  falar('Parabéns! Você cuidou do Pedro, da Ana e do Lucas, leu o termômetro e completou todas as fases do 1º Ano!', () => {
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