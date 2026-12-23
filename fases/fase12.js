// =========================================================================
// FASE 12 (1º ANO): CALENDÁRIO, DIAS DA SEMANA, ONTEM/HOJE/AMANHÃ E ANIVERSÁRIO
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[12] = {
  ultimaFala: '',

  renderCard(conteudoHTML) {
    return `
      <div class="card-fase-padrao f12-card">
        <div class="card-fase-header">
          <span class="card-fase-titulo">Noção de tempo utilizando o Calendário</span>
          <button
            type="button"
            class="btn-ouvir-novamente"
            onclick="if (window.Fases[12] && window.Fases[12].reouvir) window.Fases[12].reouvir();"
            aria-label="Ouvir de novo"
          >
            🔊 Ouvir de novo
          </button>
        </div>
        <div class="card-fase-conteudo f12-conteudo">
          ${conteudoHTML}
        </div>
      </div>
    `;
  },

  iniciar(areaJogo) {
    const self = this;
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

    // Pré-carrega as imagens das mãos imediatamente ao entrar na Fase 12
    ['img/mao_esquerda.png', 'img/mao_direita.png'].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const MESES = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const DIAS_SEMANA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const DIAS_SEMANA_COMPLETO = [
      'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
      'quinta-feira', 'sexta-feira', 'sábado'
    ];

    let desafioAtual = 'ontem';
    let tokenSessao = Date.now();
    self.ultimaFala = '';
    self.reouvir = () => {
      if (self.ultimaFala) falar(self.ultimaFala);
    };

    function faseEstaAtiva() {
      const telaFase = document.getElementById('tela-fase');
      const estaNoMapa = telaFase && telaFase.classList.contains('oculto');
      const mudouDeFase = typeof Jogo !== 'undefined' && Jogo.faseAtual !== 12;
      return !estaNoMapa && !mudouDeFase;
    }

    function cancelarFala() {
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
      }
    }

    function irParaEtapa(funcaoEtapa) {
      tokenSessao++;
      const sessaoDestino = tokenSessao;
      cancelarFala();
      setTimeout(() => {
        if (sessaoDestino === tokenSessao && faseEstaAtiva()) {
          funcaoEtapa();
        }
      }, 120);
    }

    function falar(texto, aoTerminar = null) {
      if (!faseEstaAtiva()) {
        cancelarFala();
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
        fala.rate = 0.96;
        fala.pitch = 1.12;

        const mascoteFase = document.getElementById('mascote-fase');
        let concluido = false;

        const finalizar = () => {
          if (concluido) return;
          concluido = true;
          clearTimeout(timerFallback);
          if (mascoteFase) mascoteFase.classList.remove('falando');
          if (sessaoAtual === tokenSessao && faseEstaAtiva() && typeof aoTerminar === 'function') {
            setTimeout(() => {
              if (sessaoAtual === tokenSessao && faseEstaAtiva()) aoTerminar();
            }, 100);
          }
        };

        const timerFallback = setTimeout(finalizar, Math.max(950, texto.length * 90 + 600));

        fala.onstart = () => {
          if (!faseEstaAtiva() || sessaoAtual !== tokenSessao) {
            cancelarFala();
            return;
          }
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase12 = fala;
        setTimeout(() => {
          if (sessaoAtual === tokenSessao && faseEstaAtiva()) {
            window.speechSynthesis.speak(fala);
          }
        }, 80);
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

    // ETAPA 1: EXPLICAÇÃO DO CALENDÁRIO E DIAS DA SEMANA
    function renderizarEtapa1() {
      const DIAS_SEMANA_EXTENSO = [
        'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
      ];
      let sequenciaId = 0;

      area.innerHTML = self.renderCard(`
        <div class="f12-grid-etapa1">
          <div class="f12-col-esq-etapa1">
            <h2 class="titulo-explicacao f12-subtitulo">📅 O Calendário e os Dias da Semana</h2>
            <p class="texto-explicacao f12-texto">
              Um ano tem <strong>12 meses</strong> e cada semana tem <strong>7 dias</strong>!
            </p>
            <div class="botoes-explicacao-ordem f12-botoes-acao">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f12-ouvir1" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f12-avancar1" aria-label="Continuar">👍</button>
            </div>
          </div>

          <div class="f12-col-dir-etapa1">
            <div class="grade-meses-mini f12-grade-meses">
              ${MESES.map((m, idx) => `
                <div class="pill-mes" id="pill-mes-${idx}">
                  <span class="num-mes">${idx + 1}.</span>
                  <span class="nome-mes">${m}</span>
                </div>
              `).join('')}
            </div>
            <div class="grade-semana-mini f12-grade-semana">
              ${DIAS_SEMANA_CURTO.map((d, i) => `
                <div class="pill-dia-sem ${i === 0 || i === 6 ? 'fim-semana' : ''}" id="pill-dia-${i}">${d}</div>
              `).join('')}
            </div>
          </div>
        </div>
      `);

      function limparDestaques() {
        area.querySelectorAll('.pill-destaque-fala').forEach(el => el.classList.remove('pill-destaque-fala'));
        DIAS_SEMANA_CURTO.forEach((curto, i) => {
          const el = document.getElementById(`pill-dia-${i}`);
          if (el) el.textContent = curto;
        });
      }

      function mostrarDestaqueEtapa1(titulo, subtitulo = '', ehFimSemana = false) {
        let modal = document.getElementById('f12-modal-destaque');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'f12-modal-destaque';
          modal.className = 'f12-modal-destaque';
          document.body.appendChild(modal);
        }
        modal.classList.toggle('fim-semana', ehFimSemana);
        modal.innerHTML = `
          <div class="f12-modal-box">
            <div class="f12-modal-titulo">${titulo}</div>
            ${subtitulo ? `<div class="f12-modal-sub">${subtitulo}</div>` : ''}
          </div>
        `;
      }

      function fecharDestaqueEtapa1() {
        const modal = document.getElementById('f12-modal-destaque');
        if (modal) modal.remove();
      }

      function ehCelularDeitado() {
        return window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches;
      }

      function iniciarNarraçãoSincronizada() {
        sequenciaId++;
        const idAtual = sequenciaId;
        limparDestaques();
        fecharDestaqueEtapa1();

        const usarModal = ehCelularDeitado();

        const falarMes = (idx) => {
          if (idAtual !== sequenciaId || !faseEstaAtiva()) {
            fecharDestaqueEtapa1();
            return;
          }
          limparDestaques();
          if (idx >= MESES.length) {
            if (usarModal) mostrarDestaqueEtapa1('7 dias da semana', 'Vamos conhecer!');
            falar('E cada semana tem 7 dias:', () => falarDia(0));
            return;
          }
          if (usarModal) {
            mostrarDestaqueEtapa1(`${idx + 1}. ${MESES[idx]}`, 'Mês do ano');
          } else {
            const elMes = document.getElementById(`pill-mes-${idx}`);
            if (elMes) elMes.classList.add('pill-destaque-fala');
          }
          falar(MESES[idx], () => falarMes(idx + 1));
        };

        const falarDia = (idx) => {
          if (idAtual !== sequenciaId || !faseEstaAtiva()) {
            fecharDestaqueEtapa1();
            return;
          }
          limparDestaques();
          if (idx >= DIAS_SEMANA_EXTENSO.length) {
            if (usarModal) {
              mostrarDestaqueEtapa1('Sábado e Domingo', 'Fim de semana! Dias de descanso', true);
            } else {
              const domEl = document.getElementById('pill-dia-0');
              const sabEl = document.getElementById('pill-dia-6');
              if (domEl) { domEl.textContent = 'Domingo'; domEl.classList.add('pill-destaque-fala'); }
              if (sabEl) { sabEl.textContent = 'Sábado'; sabEl.classList.add('pill-destaque-fala'); }
            }

            falar(
              'Sábado e domingo são o fim de semana, os dias de descanso da escola! Se entendeu, aperte o joinha para continuar!',
              () => {
                if (idAtual === sequenciaId) {
                  limparDestaques();
                  fecharDestaqueEtapa1();
                }
              }
            );
            return;
          }
          if (usarModal) {
            mostrarDestaqueEtapa1(DIAS_SEMANA_EXTENSO[idx], 'Dia da semana', idx === 0 || idx === 6);
          } else {
            const elDia = document.getElementById(`pill-dia-${idx}`);
            if (elDia) {
              elDia.textContent = DIAS_SEMANA_EXTENSO[idx];
              elDia.classList.add('pill-destaque-fala');
            }
          }
          falar(DIAS_SEMANA_EXTENSO[idx], () => falarDia(idx + 1));
        };

        if (usarModal) mostrarDestaqueEtapa1('12 meses do ano', 'Vamos contar!');
        falar('O calendário organiza o ano em 12 meses:', () => falarMes(0));
      }

      self.ultimaFala = 'O calendário organiza o ano em 12 meses e cada semana tem 7 dias. Sábado e domingo são o fim de semana!';
      self.reouvir = iniciarNarraçãoSincronizada;

      document.getElementById('btn-f12-ouvir1').onclick = iniciarNarraçãoSincronizada;
      document.getElementById('btn-f12-avancar1').onclick = () => {
        sequenciaId++;
        fecharDestaqueEtapa1();
        tocarSom('acerto');
        irParaEtapa(() => renderizarEtapaCalomboMao());
      };

      iniciarNarraçãoSincronizada();
    }

    // ETAPA 1B: QUANTOS DIAS TEM CADA MÊS (FOTOS REAIS INDIVIDUAIS DAS MÃOS)
    function renderizarEtapaCalomboMao() {
      const mao1 = [
        { idx: 0, abrev: 'Jan', dias: '31',    fala: 'Ossinho: Janeiro, 31 dias.',        x: 68,  yLabel: 44, yNum: 138 },
        { idx: 1, abrev: 'Fev', dias: '28/29', fala: 'No vão: Fevereiro, 28 ou 29 dias.', x: 130, yLabel: 60, yNum: 158 },
        { idx: 2, abrev: 'Mar', dias: '31',    fala: 'Ossinho: Março, 31 dias.',          x: 192, yLabel: 38, yNum: 132 },
        { idx: 3, abrev: 'Abr', dias: '30',    fala: 'No vão: Abril, 30 dias.',           x: 254, yLabel: 60, yNum: 158 },
        { idx: 4, abrev: 'Mai', dias: '31',    fala: 'Ossinho: Maio, 31 dias.',           x: 316, yLabel: 38, yNum: 132 },
        { idx: 5, abrev: 'Jun', dias: '30',    fala: 'No vão: Junho, 30 dias.',           x: 376, yLabel: 60, yNum: 158 },
        { idx: 6, abrev: 'Jul', dias: '31',    fala: 'Ossinho: Julho, 31 dias.',          x: 434, yLabel: 44, yNum: 138 }
      ];

      const mao2 = [
        { idx: 7,  abrev: 'Ago', dias: '31', fala: 'Ossinho: Agosto, 31 dias.',   x: 78,  yLabel: 44, yNum: 138 },
        { idx: 8,  abrev: 'Set', dias: '30', fala: 'No vão: Setembro, 30 dias.',  x: 142, yLabel: 60, yNum: 158 },
        { idx: 9,  abrev: 'Out', dias: '31', fala: 'Ossinho: Outubro, 31 dias.',  x: 204, yLabel: 38, yNum: 132 },
        { idx: 10, abrev: 'Nov', dias: '30', fala: 'No vão: Novembro, 30 dias.',  x: 268, yLabel: 60, yNum: 158 },
        { idx: 11, abrev: 'Dez', dias: '31', fala: 'Ossinho: Dezembro, 31 dias.', x: 332, yLabel: 38, yNum: 132 }
      ];

      function montarQuadroMao(pontos, caminhoImagem) {
        const marcacoes = pontos.map(p => `
          <g class="grupo-mes-mao" id="ponto-mao-${p.idx}">
            <circle class="bolha-destaque-svg" cx="${p.x}" cy="${p.yNum - 7}" r="24"
                    fill="#FFF176" stroke="#F57F17" stroke-width="3.5" opacity="0" />
            <text x="${p.x}" y="${p.yLabel}" text-anchor="middle"
                  fill="#D50000" font-size="24" font-weight="900" font-family="inherit">${p.abrev}</text>
            <line x1="${p.x}" y1="${p.yLabel + 6}" x2="${p.x}" y2="${p.yLabel + 29}"
                  stroke="#D50000" stroke-width="3.8" stroke-linecap="round" />
            <polyline points="${p.x - 6},${p.yLabel + 21} ${p.x},${p.yLabel + 30} ${p.x + 6},${p.yLabel + 21}"
                      fill="none" stroke="#D50000" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
            <text x="${p.x}" y="${p.yNum}" text-anchor="middle"
                  fill="#0D47A1" stroke="#ffffff" stroke-width="4" paint-order="stroke"
                  font-size="${p.dias.length > 2 ? '18' : '24'}" font-weight="900" font-family="inherit">${p.dias}</text>
          </g>
        `).join('');

        return `
          <svg class="svg-mao-foto-real" viewBox="0 10 500 410" aria-hidden="true">
            <image href="${caminhoImagem}" x="5" y="15" width="490" height="470" preserveAspectRatio="xMidYMid meet" />
            ${marcacoes}
          </svg>
        `;
      }

      const TODOS_PONTOS = [...mao1, ...mao2];
      let seqMaoId = 0;

      area.innerHTML = self.renderCard(`
        <div class="f12-wrap-maos">
          <div class="f12-topo-maos">
            <h2 class="titulo-explicacao f12-subtitulo">✊ Truque dos Ossinhos da Mão</h2>
            <div class="legenda-bissexto f12-legenda-maos">
              <span class="tag-duracao tag-31">⛰️ Ossinho = 31 dias</span>
              <span class="tag-duracao tag-30">🕳️ Vão = 30 dias</span>
              <span class="tag-duracao tag-fev">⭐ Fev = 28 (ou 29 no ano bissexto)</span>
            </div>
          </div>

          <div class="f12-maos-e-botoes">
            <div class="grade-maos-f12">
              <div class="quadro-mao-item">
                <div class="titulo-mao-item">1ª MÃO (JAN A JUL)</div>
                ${montarQuadroMao(mao1, 'img/mao_esquerda.png')}
              </div>

              <div class="quadro-mao-item">
                <div class="titulo-mao-item">2ª MÃO (AGO A DEZ)</div>
                ${montarQuadroMao(mao2, 'img/mao_direita.png')}
              </div>
            </div>

            <div class="botoes-explicacao-ordem f12-botoes-acao f12-botoes-maos">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f12-ouvir-mao" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f12-avancar-mao" aria-label="Continuar">👍</button>
            </div>
          </div>
        </div>
      `);

      function limparMao() {
        area.querySelectorAll('.ativo-mao').forEach(el => el.classList.remove('ativo-mao'));
      }

      function narrarCalomboMao() {
        seqMaoId++;
        const idAtual = seqMaoId;
        limparMao();

        const percorrerMes = (i) => {
          if (idAtual !== seqMaoId || !faseEstaAtiva()) return;
          limparMao();
          if (i >= TODOS_PONTOS.length) {
            const fevEl = document.getElementById('ponto-mao-1');
            if (fevEl) fevEl.classList.add('ativo-mao');
            falar(
              'Fevereiro tem 28 dias, ou 29 no ano bissexto. Aperte o joinha para continuar!',
              () => { if (idAtual === seqMaoId) limparMao(); }
            );
            return;
          }
          const item = TODOS_PONTOS[i];
          const el = document.getElementById(`ponto-mao-${item.idx}`);
          if (el) el.classList.add('ativo-mao');
          falar(item.fala, () => percorrerMes(i + 1));
        };

        falar(
          'Truque dos ossinhos! Ossinho alto tem 31 dias, e o vão tem 30 dias. Vamos contar:',
          () => percorrerMes(0)
        );
      }

      self.ultimaFala = 'Truque dos ossinhos! Ossinho alto tem 31 dias, e o vão tem 30 dias. Fevereiro tem 28 dias, ou 29 no ano bissexto.';
      self.reouvir = narrarCalomboMao;

      document.getElementById('btn-f12-ouvir-mao').onclick = narrarCalomboMao;
      document.getElementById('btn-f12-avancar-mao').onclick = () => {
        seqMaoId++;
        tocarSom('acerto');
        irParaEtapa(() => renderizarEtapa2());
      };

      requestAnimationFrame(() => narrarCalomboMao());
    }

    // ETAPA 2: EXPLICAÇÃO DE ONTEM, HOJE E AMANHÃ
    function renderizarEtapa2() {
      const textoFala =
        'Hoje é o dia atual. Ontem foi o dia que passou, e amanhã será o próximo dia. Aperte o joinha para jogar!';

      self.ultimaFala = textoFala;
      self.reouvir = () => falar(textoFala);

      area.innerHTML = self.renderCard(`
        <div class="f12-grid-etapa2">
          <div class="f12-col-esq-etapa2">
            <h2 class="titulo-explicacao f12-subtitulo">⏳ Ontem, Hoje e Amanhã</h2>
            <p class="texto-explicacao f12-texto">Observe como os dias andam no calendário:</p>
            <div class="botoes-explicacao-ordem f12-botoes-acao">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f12-ouvir2" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f12-avancar2" aria-label="Jogar">👍</button>
            </div>
          </div>

          <div class="trio-tempo-cards f12-trio-tempo">
            <div class="card-tempo ontem">⬅️ ONTEM<br><small>Dia que já passou</small></div>
            <div class="card-tempo hoje">⭐ HOJE<br><small>Dia atual</small></div>
            <div class="card-tempo amanha">AMANHÃ ➡️<br><small>Próximo dia</small></div>
          </div>
        </div>
      `);

      document.getElementById('btn-f12-ouvir2').onclick = () => falar(textoFala);
      document.getElementById('btn-f12-avancar2').onclick = () => {
        tocarSom('acerto');
        desafioAtual = 'ontem';
        irParaEtapa(() => renderizarEtapa3());
      };

      falar(textoFala);
    }

    // ETAPA 3: CALENDÁRIO DO MÊS ATUAL
    function montarFolhaMes(anoAlvo, mesAlvo, hojeReal) {
      const totalDias = new Date(anoAlvo, mesAlvo + 1, 0).getDate();
      const primeiroDiaSem = new Date(anoAlvo, mesAlvo, 1).getDay();
      let celulas = '';

      for (let i = 0; i < primeiroDiaSem; i++) {
        celulas += `<div class="celula-dia-cal vazia"></div>`;
      }

      for (let d = 1; d <= totalDias; d++) {
        const ehHoje =
          anoAlvo === hojeReal.getFullYear() &&
          mesAlvo === hojeReal.getMonth() &&
          d === hojeReal.getDate();

        celulas += `
          <div class="celula-dia-cal clicavel ${ehHoje ? 'hoje' : ''}" data-dia="${d}" data-mes="${mesAlvo}" data-ano="${anoAlvo}">
            <span>${d}</span>
            ${ehHoje ? '<span class="mini-tag-cal">HOJE</span>' : ''}
          </div>
        `;
      }

      return `
        <div class="folha-calendario f12-folha-cal">
          <div class="cabecalho-calendario">${MESES[mesAlvo]} • ${anoAlvo}</div>
          <div class="grade-dias-calendario">
            ${DIAS_SEMANA_CURTO.map((ds, idx) => `
              <div class="cab-dia-cal ${idx === 0 ? 'dom' : ''}">${ds}</div>
            `).join('')}
            ${celulas}
          </div>
        </div>
      `;
    }

    function renderizarEtapa3() {
      if (typeof Jogo !== 'undefined') Jogo.estado = 'jogando';

      const hojeReal = new Date();
      const ano = hojeReal.getFullYear();
      const mes = hojeReal.getMonth();
      const diaHoje = hojeReal.getDate();

      const ontemReal = new Date(ano, mes, diaHoje - 1);
      const amanhaReal = new Date(ano, mes, diaHoje + 1);

      const mudaMesOntem = ontemReal.getMonth() !== mes;
      const mudaMesAmanha = amanhaReal.getMonth() !== mes;

      let calendariosHTML = '';
      if (mudaMesOntem) {
        calendariosHTML = `
          <div class="duplo-calendario-box">
            ${montarFolhaMes(ontemReal.getFullYear(), ontemReal.getMonth(), hojeReal)}
            ${montarFolhaMes(ano, mes, hojeReal)}
          </div>
        `;
      } else if (mudaMesAmanha) {
        calendariosHTML = `
          <div class="duplo-calendario-box">
            ${montarFolhaMes(ano, mes, hojeReal)}
            ${montarFolhaMes(amanhaReal.getFullYear(), amanhaReal.getMonth(), hojeReal)}
          </div>
        `;
      } else {
        calendariosHTML = montarFolhaMes(ano, mes, hojeReal);
      }

      const textoInicial =
        `Hoje é dia ${diaHoje} de ${MESES[mes]}. Toque no calendário: que dia foi ONTEM?`;

      self.ultimaFala = textoInicial;
      self.reouvir = () => falar(self.ultimaFala);

      area.innerHTML = self.renderCard(`
        <div class="f12-grid-etapa3">
          <div class="f12-col-esq-etapa3">
            <div class="barra-titulo-f12 f12-pergunta-cal" id="pergunta-f12-cal">
              🟡 Hoje é dia <strong>${diaHoje} de ${MESES[mes]}</strong>. Toque no dia que foi <strong>ONTEM</strong>!
            </div>
          </div>
          <div class="f12-col-dir-etapa3">
            ${calendariosHTML}
          </div>
        </div>
      `);

      const perguntaEl = document.getElementById('pergunta-f12-cal');
      const celulas = area.querySelectorAll('.celula-dia-cal.clicavel');
      let avancoAgendado = false;

      celulas.forEach((cel) => {
        cel.addEventListener('click', () => {
          if (avancoAgendado) return;
          const diaClicado = Number(cel.dataset.dia);
          const mesClicado = Number(cel.dataset.mes);
          const anoClicado = Number(cel.dataset.ano);

          if (desafioAtual === 'ontem') {
            if (
              diaClicado === ontemReal.getDate() &&
              mesClicado === ontemReal.getMonth() &&
              anoClicado === ontemReal.getFullYear()
            ) {
              tocarSom('acerto');
              cel.classList.add('ontem-ok');
              cel.innerHTML = `<span>${diaClicado}</span><span class="mini-tag-cal">ONTEM</span>`;
              desafioAtual = 'amanha';

              const textoAmanha = mudaMesAmanha
                ? `Muito bem! Ontem foi ${ontemReal.getDate()}. Hoje é o último dia de ${MESES[mes]}! Toque no calendário de ${MESES[amanhaReal.getMonth()]}: qual dia será AMANHÃ?`
                : `Muito bem! Ontem foi dia ${ontemReal.getDate()}. Agora toque no dia que será AMANHÃ!`;

              self.ultimaFala = textoAmanha;
              perguntaEl.innerHTML = mudaMesAmanha
                ? `🔵 Ontem foi <strong>${ontemReal.getDate()}</strong>! Agora toque no calendário de <strong>${MESES[amanhaReal.getMonth()]}</strong> no dia que será <strong>AMANHÃ</strong>!`
                : `🔵 Ontem foi <strong>${ontemReal.getDate()}</strong>! Agora toque no dia que será <strong>AMANHÃ</strong>!`;
              falar(textoAmanha);
            } else {
              tocarSom('erro');
              cel.classList.add('erro-dia');
              setTimeout(() => cel.classList.remove('erro-dia'), 380);
              falar(`Hoje é dia ${diaHoje} de ${MESES[mes]}. Ontem é o dia que vem logo antes do ${diaHoje}!`);
            }
          } else if (desafioAtual === 'amanha') {
            if (
              diaClicado === amanhaReal.getDate() &&
              mesClicado === amanhaReal.getMonth() &&
              anoClicado === amanhaReal.getFullYear()
            ) {
              tocarSom('acerto');
              avancoAgendado = true;
              cel.classList.add('amanha-ok');
              cel.innerHTML = `<span>${diaClicado}</span><span class="mini-tag-cal">AMANHÃ</span>`;
              desafioAtual = 'concluido';

              const descAmanha = mudaMesAmanha
                ? `${amanhaReal.getDate()} de ${MESES[amanhaReal.getMonth()]}`
                : `${amanhaReal.getDate()}`;

              perguntaEl.innerHTML = `🟢 Perfeito! Ontem foi <strong>${ontemReal.getDate()}</strong>, hoje é <strong>${diaHoje}</strong> e amanhã será <strong>${descAmanha}</strong>!`;

              let jaAvancou = false;
              const irParaAniversario = () => {
                if (jaAvancou) return;
                jaAvancou = true;
                irParaEtapa(() => renderizarEtapa4());
              };

              falar(`Excelente! Amanhã será dia ${descAmanha}!`, irParaAniversario);
            } else {
              tocarSom('erro');
              cel.classList.add('erro-dia');
              setTimeout(() => cel.classList.remove('erro-dia'), 380);
              const dicaAmanha = mudaMesAmanha
                ? `Hoje é o último dia de ${MESES[mes]}. Olhe para o calendário de ${MESES[amanhaReal.getMonth()]}: amanhã começa no dia 1!`
                : `Hoje é dia ${diaHoje}. Amanhã é o dia que vem logo depois do ${diaHoje}!`;
              falar(dicaAmanha);
            }
          }
        });
      });

      falar(textoInicial);
    }

    // ETAPA 4: DESCOBRINDO O ANIVERSÁRIO NO CALENDÁRIO
    function renderizarEtapa4() {
      const anoAtual = new Date().getFullYear();

      let opcoesDias = '';
      for (let d = 1; d <= 31; d++) {
        opcoesDias += `<option value="${d}">${d}</option>`;
      }

      const opcoesMeses = MESES.map((m, idx) => `<option value="${idx}">${m}</option>`).join('');

      let opcoesAnos = '';
      for (let a = anoAtual; a <= anoAtual + 10; a++) {
        opcoesAnos += `<option value="${a}">${a}</option>`;
      }

      const falaInicial =
        'Vamos descobrir em qual dia da semana cairá o seu aniversário. Insira o dia, mês e de qual ano quer verificar?';

      self.ultimaFala = falaInicial;
      self.reouvir = () => falar(self.ultimaFala);

      area.innerHTML = self.renderCard(`
        <div class="f12-grid-etapa4">
          <div class="f12-col-esq-etapa4">
            <div class="barra-titulo-f12 f12-pergunta-niver">
              🎂 Descubra em qual dia da semana cairá o seu aniversário!
            </div>
            <div class="form-aniversario-box f12-form-niver">
              <div class="campo-niver">
                <label for="niver-dia">Dia</label>
                <select id="niver-dia">${opcoesDias}</select>
              </div>
              <div class="campo-niver">
                <label for="niver-mes">Mês</label>
                <select id="niver-mes">${opcoesMeses}</select>
              </div>
              <div class="campo-niver">
                <label for="niver-ano">Ano</label>
                <select id="niver-ano">${opcoesAnos}</select>
              </div>
              <button type="button" class="btn-ver-calendario" id="btn-ver-niver">📅 Ver no Calendário</button>
            </div>
            <div id="f12-banner-e-concluir"></div>
          </div>

          <div id="area-resultado-niver" class="f12-col-dir-etapa4"></div>
        </div>
      `);

      document.getElementById('btn-ver-niver').addEventListener('click', () => {
        const diaEscolhido = Number(document.getElementById('niver-dia').value);
        const mesEscolhido = Number(document.getElementById('niver-mes').value);
        const anoEscolhido = Number(document.getElementById('niver-ano').value);

        const totalDiasMes = new Date(anoEscolhido, mesEscolhido + 1, 0).getDate();
        if (diaEscolhido > totalDiasMes) {
          tocarSom('erro');
          falar(`${MESES[mesEscolhido]} tem apenas ${totalDiasMes} dias. Escolha outro dia!`);
          return;
        }

        tocarSom('acerto');

        const dataNiver = new Date(anoEscolhido, mesEscolhido, diaEscolhido);
        const diaSemanaIdx = dataNiver.getDay();
        const nomeDiaSemana = DIAS_SEMANA_COMPLETO[diaSemanaIdx];
        const primeiroDiaSemana = new Date(anoEscolhido, mesEscolhido, 1).getDay();

        let celulasHTML = '';
        for (let i = 0; i < primeiroDiaSemana; i++) {
          celulasHTML += `<div class="celula-dia-cal vazia"></div>`;
        }
        for (let d = 1; d <= totalDiasMes; d++) {
          const ehNiver = d === diaEscolhido;
          celulasHTML += `
            <div class="celula-dia-cal ${ehNiver ? 'aniversario-ok' : ''}">
              <span>${ehNiver ? '🎂 ' + d : d}</span>
              ${ehNiver ? '<span class="mini-tag-cal">PARABÉNS</span>' : ''}
            </div>
          `;
        }

        const artigo = (diaSemanaIdx === 0 || diaSemanaIdx === 6) ? 'um' : 'uma';
        const fraseResultado = `Seu aniversário de ${diaEscolhido} de ${MESES[mesEscolhido]} em ${anoEscolhido} vai cair em ${artigo} ${nomeDiaSemana}!`;

        self.ultimaFala = fraseResultado;

        const bannerConcluir = document.getElementById('f12-banner-e-concluir');
        if (bannerConcluir) {
          bannerConcluir.innerHTML = `
            <div class="resultado-aniversario-banner f12-banner-niver">🎉 ${fraseResultado}</div>
            <button type="button" class="btn-ver-calendario btn-concluir-niver f12-btn-concluir" id="btn-concluir-f12">
              🏆 Concluir Fase 12
            </button>
          `;
        }

        const containerRes = document.getElementById('area-resultado-niver');
        containerRes.innerHTML = `
          <div class="folha-calendario f12-folha-cal">
            <div class="cabecalho-calendario">${MESES[mesEscolhido]} • ${anoEscolhido}</div>
            <div class="grade-dias-calendario">
              ${DIAS_SEMANA_CURTO.map((ds, idx) => `
                <div class="cab-dia-cal ${idx === 0 ? 'dom' : ''}">${ds}</div>
              `).join('')}
              ${celulasHTML}
            </div>
          </div>
        `;

        falar(fraseResultado);

        const btnConcluir = document.getElementById('btn-concluir-f12');
        if (btnConcluir) {
          btnConcluir.addEventListener('click', () => {
            tokenSessao++;
            cancelarFala();
            tocarSom('acerto');
            if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
              Jogo.concluirFase();
            } else if (window.Jogo && typeof window.Jogo.concluirFase === 'function') {
              window.Jogo.concluirFase();
            }
          });
        }
      });

      falar(falaInicial);
    }

    renderizarEtapa1();
  }
};