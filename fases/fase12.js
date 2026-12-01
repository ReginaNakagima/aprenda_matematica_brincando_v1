// =========================================================================
// FASE 12 (1º ANO): CALENDÁRIO, DIAS DA SEMANA, ONTEM/HOJE/AMANHÃ E ANIVERSÁRIO
// =========================================================================

window.Fases = window.Fases || {};

window.Fases[12] = {
  iniciar(areaJogo) {
    const area = areaJogo || document.getElementById('area-jogo');
    if (!area) return;

    area.classList.remove('bloqueado');
    area.style.background = 'transparent';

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

    function atualizarInstrucaoGlobal(texto) {
      if (typeof Jogo !== 'undefined') {
        Jogo.instrucaoAtual = texto;
      } else if (window.Jogo) {
        window.Jogo.instrucaoAtual = texto;
      }
    }

    function falar(texto, aoTerminar = null) {
      atualizarInstrucaoGlobal(texto);

      if (!('speechSynthesis' in window)) {
        if (typeof aoTerminar === 'function') setTimeout(aoTerminar, 1200);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();

        const fala = new SpeechSynthesisUtterance(texto);
        fala.lang = 'pt-BR';
        fala.rate = 0.95;
        fala.pitch = 1.15;

        const mascoteFase = document.getElementById('mascote-fase');
        let concluido = false;

        const finalizar = () => {
          if (concluido) return;
          concluido = true;
          clearTimeout(timerFallback);
          if (mascoteFase) mascoteFase.classList.remove('falando');
          if (typeof aoTerminar === 'function') aoTerminar();
        };

        const timerFallback = setTimeout(finalizar, Math.max(950, texto.length * 95 + 650));

        fala.onstart = () => {
          if (mascoteFase) mascoteFase.classList.add('falando');
        };
        fala.onend = finalizar;
        fala.onerror = finalizar;

        window._falaFase12 = fala;
        window.speechSynthesis.speak(fala);
      } catch (e) {
        if (typeof aoTerminar === 'function') setTimeout(aoTerminar, 1200);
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

    if (!document.getElementById('estilos-fase12')) {
      const style = document.createElement('style');
      style.id = 'estilos-fase12';
      style.textContent = `
        .palco-calendario {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 720px;
          margin: 0 auto;
          padding: 6px;
          gap: 8px;
          box-sizing: border-box;
        }
        .barra-titulo-f12 {
          width: 100%;
          background: rgba(255, 255, 255, 0.96);
          border: 3px solid #FFB300;
          border-radius: 16px;
          padding: 7px 12px;
          text-align: center;
          font-size: clamp(0.85rem, 2.8vw, 1.15rem);
          font-weight: 800;
          color: #E65100;
          box-shadow: 0 4px 0 rgba(255, 179, 0, 0.28);
          box-sizing: border-box;
        }
        .grade-meses-mini {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 6px;
          width: 100%;
        }
        .pill-mes {
          background: #E3F2FD;
          border: 2px solid #64B5F6;
          color: #1565C0;
          border-radius: 10px;
          padding: 5px 4px;
          font-size: clamp(0.72rem, 2.4vw, 0.9rem);
          font-weight: 800;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          line-height: 1.15;
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
          position: relative;
        }
        .pill-mes .num-mes {
          font-size: 0.85em;
          opacity: 0.9;
        }
        .grade-semana-mini {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 4px;
          width: 100%;
        }
        .pill-dia-sem {
          background: #FFF3E0;
          border: 2px solid #FFB74D;
          color: #E65100;
          border-radius: 10px;
          padding: 5px 2px;
          font-size: clamp(0.68rem, 2.2vw, 0.85rem);
          font-weight: 800;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
          position: relative;
        }
        .pill-dia-sem.fim-semana {
          background: #FFEBEE;
          border-color: #EF9A9A;
          color: #C62828;
        }

        /* Estilos do Truque dos Ossinhos (Calombos) da Mão */
        .maos-calombo-wrapper {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: flex-end;
          gap: 14px;
          width: 100%;
          padding: 6px 0;
        }
        .mao-bloco {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: #FFF8E1;
          border: 2px solid #FFCA28;
          border-radius: 16px;
          padding: 8px 10px 6px;
        }
        .mao-titulo {
          font-size: 0.72rem;
          font-weight: 800;
          color: #E65100;
          margin-bottom: 6px;
          text-transform: uppercase;
        }
        .linha-ossos-mao {
          display: flex;
          align-items: flex-end;
          gap: 4px;
          height: 68px;
        }
        .ponto-mao {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          width: 34px;
          border-radius: 10px 10px 6px 6px;
          font-weight: 900;
          transition: transform 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
          padding: 4px 2px;
          box-sizing: border-box;
        }
        .ponto-mao.calombo {
          height: 64px;
          background: #FFE0B2;
          border: 2px solid #FB8C00;
          color: #E65100;
        }
        .ponto-mao.vale {
          height: 44px;
          background: #E1F5FE;
          border: 2px solid #29B6F6;
          color: #0277BD;
        }
        .ponto-mao.fevereiro {
          background: #FCE4EC;
          border-color: #EC407A;
          color: #AD1457;
        }
        .ponto-mao .mes-abrev {
          font-size: 0.72rem;
          line-height: 1.1;
        }
        .ponto-mao .dias-num {
          font-size: 0.65rem;
          opacity: 0.9;
        }
        .ponto-mao.ativo-mao {
          transform: scale(1.25) translateY(-4px);
          z-index: 10;
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.25);
          background: #FFF176 !important;
          border-color: #F57F17 !important;
          color: #BF360C !important;
        }
        .legenda-bissexto {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          font-size: 0.78rem;
          font-weight: 800;
        }
        .tag-duracao {
          padding: 3px 8px;
          border-radius: 8px;
        }
        .tag-31 { background: #FFE0B2; color: #E65100; border: 1.5px solid #FB8C00; }
        .tag-30 { background: #E1F5FE; color: #0277BD; border: 1.5px solid #29B6F6; }
        .tag-fev { background: #FCE4EC; color: #AD1457; border: 1.5px solid #EC407A; }

        .folha-calendario {
          width: 100%;
          max-width: 460px;
          background: #FFFDF7;
          border: 4px solid #26A69A;
          border-radius: 20px;
          padding: 8px 10px;
          box-shadow: 0 6px 0 rgba(0, 137, 123, 0.25);
          box-sizing: border-box;
          overflow: hidden;
        }
        .cabecalho-calendario {
          background: linear-gradient(180deg, #26A69A 0%, #00897B 100%);
          color: #FFF;
          font-size: clamp(1rem, 3.5vw, 1.35rem);
          font-weight: 900;
          text-transform: uppercase;
          padding: 6px 10px;
          border-radius: 12px;
          text-align: center;
          margin-bottom: 6px;
          letter-spacing: 0.5px;
        }
        .grade-dias-calendario {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 4px;
          width: 100%;
        }
        .cab-dia-cal {
          text-align: center;
          font-size: clamp(0.68rem, 2.3vw, 0.8rem);
          font-weight: 800;
          color: #00695C;
          padding-bottom: 2px;
        }
        .cab-dia-cal.dom { color: #D32F2F; }
        .celula-dia-cal {
          aspect-ratio: 1 / 1;
          min-width: 0;
          min-height: 0;
          max-height: 46px;
          border-radius: 10px;
          border: 2px solid #CFD8DC;
          background: #FFFFFF;
          color: #263238;
          font-size: clamp(0.85rem, 3.1vw, 1.15rem);
          font-weight: 800;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          user-select: none;
          transition: transform 0.15s ease, background-color 0.15s ease;
          overflow: hidden;
        }
        .celula-dia-cal.vazia {
          border: none;
          background: transparent;
          cursor: default;
        }
        .celula-dia-cal.outro-mes {
          background: #F5F7F8;
          border: 2px dashed #B0BEC5;
          color: #546E7A;
        }
        .celula-dia-cal.clicavel:hover {
          transform: scale(1.06);
          border-color: #26A69A;
        }
        .celula-dia-cal.hoje {
          background: #FFF9C4;
          border: 3px solid #FBC02D;
          color: #E65100;
          box-shadow: 0 2px 0 rgba(251, 192, 45, 0.45);
        }
        .celula-dia-cal.ontem-ok {
          background: #BBDEFB;
          border: 3px solid #1E88E5;
          color: #0D47A1;
        }
        .celula-dia-cal.amanha-ok {
          background: #C8E6C9;
          border: 3px solid #43A047;
          color: #1B5E20;
        }
        .celula-dia-cal.aniversario-ok {
          background: #FCE4EC;
          border: 3px solid #EC407A;
          color: #880E4F;
        }
        .celula-dia-cal.erro-dia {
          background: #FFCDD2 !important;
          border-color: #E53935 !important;
        }
        .mini-tag-cal {
          font-size: clamp(0.42rem, 1.4vw, 0.54rem);
          font-weight: 900;
          line-height: 1;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .trio-tempo-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
          width: 100%;
        }
        .card-tempo {
          border-radius: 14px;
          padding: 8px 4px;
          text-align: center;
          font-weight: 800;
          font-size: 0.82rem;
        }
        .card-tempo.ontem { background: #E3F2FD; color: #1565C0; border: 2px solid #90CAF9; }
        .card-tempo.hoje { background: #FFF9C4; color: #E65100; border: 2px solid #FFD54F; }
        .card-tempo.amanha { background: #E8F5E9; color: #2E7D32; border: 2px solid #A5D6A7; }

        /* Layout da Etapa 4 (Aniversário) */
        .layout-aniversario-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          width: 100%;
        }
        .form-aniversario-box {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          background: #FFFDF7;
          border: 3px solid #EC407A;
          border-radius: 18px;
          padding: 8px 10px;
          box-sizing: border-box;
        }
        .campo-niver {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
        }
        .campo-niver label {
          font-size: 0.75rem;
          font-weight: 800;
          color: #AD1457;
          text-transform: uppercase;
        }
        .campo-niver select {
          font-family: inherit;
          font-size: 0.98rem;
          font-weight: 800;
          color: #263238;
          background: #FFF;
          border: 2px solid #F48FB1;
          border-radius: 10px;
          padding: 5px 8px;
          text-align: center;
          outline: none;
        }
        .btn-ver-calendario {
          background: linear-gradient(180deg, #EC407A 0%, #D81B60 100%);
          color: #FFF;
          border: none;
          border-radius: 14px;
          padding: 9px 15px;
          font-size: 0.98rem;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 4px 0 #880E4F;
        }
        .btn-concluir-niver {
          background: linear-gradient(180deg, #43A047 0%, #2E7D32 100%);
          box-shadow: 0 5px 0 #1B5E20;
        }
        .resultado-aniversario-banner {
          background: #FCE4EC;
          border: 2px solid #EC407A;
          color: #880E4F;
          border-radius: 14px;
          padding: 6px 10px;
          font-size: clamp(0.84rem, 2.8vw, 1.05rem);
          font-weight: 800;
          text-align: center;
          width: 100%;
          box-sizing: border-box;
        }

        /* Destaque animado das pílulas (abraça o texto sem vazar da borda) */
        .pill-destaque-fala {
          transform: scale(1.45);
          z-index: 20;
          border-width: 3px !important;
          box-shadow: 0 8px 18px rgba(0, 0, 0, 0.25);
          width: max-content !important;
          min-width: 100%;
          justify-self: center;
          white-space: nowrap;
          padding: 6px 12px !important;
          box-sizing: border-box;
        }
        .pill-mes.pill-destaque-fala {
          background: #E3F2FD !important;
          border-color: #1E88E5 !important;
          color: #0D47A1 !important;
        }
        .pill-dia-sem.pill-destaque-fala {
          background: #FFF3E0 !important;
          border-color: #FB8C00 !important;
          color: #E65100 !important;
          font-size: 0.78rem !important;
        }
        .pill-dia-sem.fim-semana.pill-destaque-fala {
          background: #FFEBEE !important;
          border-color: #E53935 !important;
          color: #B71C1C !important;
        }

        /* Ancoragem das pontas para dentro do cartão (4 colunas em pé / 7 dias) */
        .grade-meses-mini .pill-mes:nth-child(4n+1).pill-destaque-fala,
        .grade-semana-mini .pill-dia-sem:first-child.pill-destaque-fala {
          justify-self: start;
          transform-origin: left center;
        }
        .grade-meses-mini .pill-mes:nth-child(4n).pill-destaque-fala,
        .grade-semana-mini .pill-dia-sem:last-child.pill-destaque-fala {
          justify-self: end;
          transform-origin: right center;
        }

        /* Ajustes específicos para TELEMÓVEL EM PÉ (Portrait estreito) */
        @media (max-width: 480px) {
          .palco-calendario { padding: 4px; gap: 6px; }
          .folha-calendario { padding: 6px; border-width: 3px; border-radius: 16px; }
          .grade-dias-calendario { gap: 2px; }
          .celula-dia-cal {
            border-radius: 8px;
            border-width: 1.5px;
            font-size: 0.84rem;
          }
          .celula-dia-cal.aniversario-ok { font-size: 0.78rem; }
          .mini-tag-cal { font-size: 0.38rem; }
          .pill-dia-sem.pill-destaque-fala {
            transform: scale(1.22);
            padding: 5px 7px !important;
            font-size: 0.72rem !important;
          }
          .pill-mes.pill-destaque-fala {
            transform: scale(1.32);
            padding: 5px 10px !important;
          }
          .maos-calombo-wrapper { gap: 8px; }
          .mao-bloco { padding: 6px 6px 4px; }
          .ponto-mao { width: 31px; }
        }

        /* Ajustes específicos para TELEMÓVEL DEITADO (Landscape) */
        @media (orientation: landscape) and (max-height: 540px) {
          .palco-calendario {
            max-width: 96vw;
            gap: 5px;
            padding: 2px 6px;
          }
          .barra-titulo-f12 {
            padding: 4px 10px;
            font-size: 0.86rem;
          }
          .cartao-explicacao-ordem {
            padding: 8px 12px !important;
            gap: 5px !important;
          }
          .cartao-explicacao-ordem .titulo-explicacao {
            font-size: 1rem !important;
            margin: 0 !important;
          }
          .cartao-explicacao-ordem .texto-explicacao {
            font-size: 0.85rem !important;
            margin: 0 !important;
          }
          .grade-meses-mini {
            grid-template-columns: repeat(6, minmax(0, 1fr));
            gap: 4px;
          }
          .pill-mes {
            flex-direction: row;
            gap: 3px;
            padding: 3px 2px;
            font-size: 0.72rem;
          }
          .pill-mes .num-mes {
            font-size: 1em;
          }
          .pill-dia-sem {
            padding: 3px 2px;
            font-size: 0.72rem;
          }
          .pill-destaque-fala {
            transform: scale(1.3);
            padding: 4px 10px !important;
          }
          .grade-meses-mini .pill-mes:nth-child(4n+1).pill-destaque-fala,
          .grade-meses-mini .pill-mes:nth-child(4n).pill-destaque-fala {
            justify-self: center;
            transform-origin: center center;
          }
          .grade-meses-mini .pill-mes:nth-child(6n+1).pill-destaque-fala {
            justify-self: start;
            transform-origin: left center;
          }
          .grade-meses-mini .pill-mes:nth-child(6n).pill-destaque-fala {
            justify-self: end;
            transform-origin: right center;
          }
          .maos-calombo-wrapper {
            gap: 8px;
            padding: 2px 0;
          }
          .mao-bloco {
            padding: 4px 6px;
          }
          .mao-titulo {
            margin-bottom: 3px;
            font-size: 0.68rem;
          }
          .linha-ossos-mao {
            height: 48px;
            gap: 3px;
          }
          .ponto-mao {
            width: 29px;
            padding: 2px 1px;
          }
          .ponto-mao.calombo {
            height: 46px;
          }
          .ponto-mao.vale {
            height: 33px;
          }
          .legenda-bissexto {
            font-size: 0.7rem;
          }
          .botoes-explicacao-ordem {
            margin-top: 2px !important;
          }
          .btn-acao-explicacao {
            padding: 6px 16px !important;
            font-size: 1.1rem !important;
          }
          .duplo-calendario-box {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            width: 100%;
          }
          .duplo-calendario-box .celula-dia-cal {
            height: 21px;
            font-size: 0.74rem;
          }
          .layout-aniversario-grid {
            display: grid;
            grid-template-columns: 235px 1fr;
            align-items: start;
            gap: 8px;
          }
          .form-aniversario-box {
            padding: 6px 8px;
            gap: 6px;
          }
          .campo-niver select {
            font-size: 0.88rem;
            padding: 4px 6px;
          }
          .btn-ver-calendario {
            padding: 7px 12px;
            font-size: 0.88rem;
            width: 100%;
          }
          #area-resultado-niver {
            gap: 4px !important;
          }
          .resultado-aniversario-banner {
            padding: 4px 8px;
            font-size: 0.8rem;
          }
          .folha-calendario {
            max-width: 100%;
            padding: 5px 8px;
            border-width: 3px;
          }
          .cabecalho-calendario {
            padding: 3px 8px;
            margin-bottom: 3px;
            font-size: 0.92rem;
          }
          .grade-dias-calendario {
            gap: 2px;
          }
          .celula-dia-cal {
            aspect-ratio: auto;
            height: 24px;
            font-size: 0.8rem;
            border-radius: 6px;
          }
          .mini-tag-cal {
            display: none;
          }
          .layout-aniversario-grid .celula-dia-cal {
            height: 19px;
            font-size: 0.72rem;
            border-radius: 5px;
          }
          .layout-aniversario-grid .cab-dia-cal {
            font-size: 0.65rem;
            padding-bottom: 1px;
          }
          .layout-aniversario-grid .cabecalho-calendario {
            font-size: 0.84rem;
            padding: 2px 6px;
            margin-bottom: 2px;
          }
          .btn-concluir-niver {
            padding: 5px 14px !important;
            font-size: 0.84rem !important;
            width: auto !important;
          }
        }
      `;
      document.head.appendChild(style);
    }

    // ETAPA 1: EXPLICAÇÃO DO CALENDÁRIO E DIAS DA SEMANA
    function renderizarEtapa1() {
      const DIAS_SEMANA_EXTENSO = [
        'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
      ];
      let sequenciaId = 0;

      area.innerHTML = `
        <div class="palco-calendario">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">📅 O Calendário e os Dias da Semana</h2>
            <p class="texto-explicacao">
              Um ano tem <strong>12 meses</strong> e cada semana tem <strong>7 dias</strong>!
            </p>
            <div class="grade-meses-mini">
              ${MESES.map((m, idx) => `
                <div class="pill-mes" id="pill-mes-${idx}">
                  <span class="num-mes">${idx + 1}.</span>
                  <span class="nome-mes">${m}</span>
                </div>
              `).join('')}
            </div>
            <div class="grade-semana-mini">
              ${DIAS_SEMANA_CURTO.map((d, i) => `
                <div class="pill-dia-sem ${i === 0 || i === 6 ? 'fim-semana' : ''}" id="pill-dia-${i}">${d}</div>
              `).join('')}
            </div>
            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f12-ouvir1" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f12-avancar1" aria-label="Continuar">👍</button>
            </div>
          </div>
        </div>
      `;
      
      // ETAPA 1B: QUANTOS DIAS TEM CADA MÊS (CALOMBO DA MÃO E ANO BISSEXTO)
    function renderizarEtapaCalomboMao() {
      const PONTOS_MAO_ESQ = [
        { idx: 0, abrev: 'Jan', dias: '31', tipo: 'calombo', fala: 'Janeiro, ossinho alto: 31 dias.' },
        { idx: 1, abrev: 'Fev', dias: '28/29', tipo: 'vale fevereiro', fala: 'Fevereiro, no vão: 28 ou 29 dias.' },
        { idx: 2, abrev: 'Mar', dias: '31', tipo: 'calombo', fala: 'Março, ossinho: 31 dias.' },
        { idx: 3, abrev: 'Abr', dias: '30', tipo: 'vale', fala: 'Abril, vão: 30 dias.' },
        { idx: 4, abrev: 'Mai', dias: '31', tipo: 'calombo', fala: 'Maio, ossinho: 31 dias.' },
        { idx: 5, abrev: 'Jun', dias: '30', tipo: 'vale', fala: 'Junho, vão: 30 dias.' },
        { idx: 6, abrev: 'Jul', dias: '31', tipo: 'calombo', fala: 'Julho, ossinho: 31 dias.' }
      ];

      const PONTOS_MAO_DIR = [
        { idx: 7, abrev: 'Ago', dias: '31', tipo: 'calombo', fala: 'Agosto, ossinho da outra mão: 31 dias.' },
        { idx: 8, abrev: 'Set', dias: '30', tipo: 'vale', fala: 'Setembro, vão: 30 dias.' },
        { idx: 9, abrev: 'Out', dias: '31', tipo: 'calombo', fala: 'Outubro, ossinho: 31 dias.' },
        { idx: 10, abrev: 'Nov', dias: '30', tipo: 'vale', fala: 'Novembro, vão: 30 dias.' },
        { idx: 11, abrev: 'Dez', dias: '31', tipo: 'calombo', fala: 'Dezembro, ossinho: 31 dias.' }
      ];

      const TODOS_PONTOS = [...PONTOS_MAO_ESQ, ...PONTOS_MAO_DIR];
      let seqMaoId = 0;

      area.innerHTML = `
        <div class="palco-calendario">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">✊ Truque dos Ossinhos da Mão</h2>
            <div class="legenda-bissexto">
              <span class="tag-duracao tag-31">⛰️ Ossinho = 31 dias</span>
              <span class="tag-duracao tag-30">🕳️ Vão = 30 dias</span>
              <span class="tag-duracao tag-fev">⭐ Fev = 28 dias (29 no ano bissexto!)</span>
            </div>
            <div class="maos-calombo-wrapper">
              <div class="mao-bloco">
                <div class="mao-titulo">✊ Mão Esquerda</div>
                <div class="linha-ossos-mao">
                  ${PONTOS_MAO_ESQ.map(p => `
                    <div class="ponto-mao ${p.tipo}" id="ponto-mao-${p.idx}">
                      <span class="mes-abrev">${p.abrev}</span>
                      <span class="dias-num">${p.dias}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="mao-bloco">
                <div class="mao-titulo">✊ Mão Direita</div>
                <div class="linha-ossos-mao">
                  ${PONTOS_MAO_DIR.map(p => `
                    <div class="ponto-mao ${p.tipo}" id="ponto-mao-${p.idx}">
                      <span class="mes-abrev">${p.abrev}</span>
                      <span class="dias-num">${p.dias}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f12-ouvir-mao" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f12-avancar-mao" aria-label="Continuar">👍</button>
            </div>
          </div>
        </div>
      `;

      function limparMao() {
        area.querySelectorAll('.ativo-mao').forEach(el => el.classList.remove('ativo-mao'));
      }

      function narrarCalomboMao() {
        seqMaoId++;
        const idAtual = seqMaoId;
        limparMao();

        const percorrerMes = (i) => {
          if (idAtual !== seqMaoId) return;
          limparMao();
          if (i >= TODOS_PONTOS.length) {
            const fevEl = document.getElementById('ponto-mao-1');
            if (fevEl) fevEl.classList.add('ativo-mao');
            falar(
              'Fevereiro normalmente tem 28 dias. Mas a cada 4 anos acontece o ano bissexto, e fevereiro ganha 1 dia a mais, ficando com 29 dias! Aperte o joinha para continuar!',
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
          'Nem todos os meses têm a mesma quantidade de dias! Feche as duas mãos: cada ossinho alto tem 31 dias, e cada vão entre os ossinhos tem 30 dias, menos fevereiro. Vamos contar juntos:',
          () => percorrerMes(0)
        );
      }

      document.getElementById('btn-f12-ouvir-mao').onclick = narrarCalomboMao;
      document.getElementById('btn-f12-avancar-mao').onclick = () => {
        seqMaoId++;
        tocarSom('acerto');
        renderizarEtapa2();
      };

      narrarCalomboMao();
    }

      function limparDestaques() {
        area.querySelectorAll('.pill-destaque-fala').forEach(el => el.classList.remove('pill-destaque-fala'));
        DIAS_SEMANA_CURTO.forEach((curto, i) => {
          const el = document.getElementById(`pill-dia-${i}`);
          if (el) el.textContent = curto;
        });
      }

      function iniciarNarraçãoSincronizada() {
        sequenciaId++;
        const idAtual = sequenciaId;
        limparDestaques();

        const falarMes = (idx) => {
          if (idAtual !== sequenciaId) return;
          limparDestaques();
          if (idx >= MESES.length) {
            falar('E cada semana tem 7 dias:', () => falarDia(0));
            return;
          }
          const elMes = document.getElementById(`pill-mes-${idx}`);
          if (elMes) elMes.classList.add('pill-destaque-fala');
          falar(MESES[idx], () => falarMes(idx + 1));
        };

        const falarDia = (idx) => {
          if (idAtual !== sequenciaId) return;
          limparDestaques();
          if (idx >= DIAS_SEMANA_EXTENSO.length) {
            const domEl = document.getElementById('pill-dia-0');
            const sabEl = document.getElementById('pill-dia-6');
            if (domEl) { domEl.textContent = 'Domingo'; domEl.classList.add('pill-destaque-fala'); }
            if (sabEl) { sabEl.textContent = 'Sábado'; sabEl.classList.add('pill-destaque-fala'); }

            falar(
              'Sábado e domingo são o fim de semana, os dias de descanso da escola! Aperte o joinha para continuar!',
              () => { if (idAtual === sequenciaId) limparDestaques(); }
            );
            return;
          }
          const elDia = document.getElementById(`pill-dia-${idx}`);
          if (elDia) {
            elDia.textContent = DIAS_SEMANA_EXTENSO[idx];
            elDia.classList.add('pill-destaque-fala');
          }
          falar(DIAS_SEMANA_EXTENSO[idx], () => falarDia(idx + 1));
        };

        falar('O calendário organiza o ano em 12 meses:', () => falarMes(0));
      }

      document.getElementById('btn-f12-ouvir1').onclick = iniciarNarraçãoSincronizada;
      document.getElementById('btn-f12-avancar1').onclick = () => {
        sequenciaId++;
        tocarSom('acerto');
        renderizarEtapaCalomboMao();
      };

      iniciarNarraçãoSincronizada();
    }

    // ETAPA 2: EXPLICAÇÃO DE ONTEM, HOJE E AMANHÃ
    function renderizarEtapa2() {
      const textoFala =
        'Hoje é o dia atual. Ontem foi o dia que passou, e amanhã será o próximo dia. Aperte o joinha para jogar!';

      area.innerHTML = `
        <div class="palco-calendario">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">⏳ Ontem, Hoje e Amanhã</h2>
            <p class="texto-explicacao">Observe como os dias andam no calendário:</p>
            <div class="trio-tempo-cards">
              <div class="card-tempo ontem">⬅️ ONTEM<br><small>Dia que já passou</small></div>
              <div class="card-tempo hoje">⭐ HOJE<br><small>Dia atual</small></div>
              <div class="card-tempo amanha">AMANHÃ ➡️<br><small>Próximo dia</small></div>
            </div>
            <div class="botoes-explicacao-ordem">
              <button type="button" class="btn-acao-explicacao btn-duvida-ordem" id="btn-f12-ouvir2" aria-label="Ouvir novamente">❓</button>
              <button type="button" class="btn-acao-explicacao btn-joinha-ordem" id="btn-f12-avancar2" aria-label="Jogar">👍</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('btn-f12-ouvir2').onclick = () => falar(textoFala);
      document.getElementById('btn-f12-avancar2').onclick = () => {
        tocarSom('acerto');
        desafioAtual = 'ontem';
        renderizarEtapa3();
      };

      falar(textoFala);
    }

// ETAPA 3: CALENDÁRIO DO MÊS ATUAL (E PRÓXIMO/ANTERIOR QUANDO VIRAR O MÊS)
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
        <div class="folha-calendario">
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
      const temDoisMeses = mudaMesOntem || mudaMesAmanha;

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

      area.innerHTML = `
        <div class="palco-calendario" style="${temDoisMeses ? 'max-width: 96vw;' : ''}">
          <div class="barra-titulo-f12" id="pergunta-f12-cal">
            🟡 Hoje é dia <strong>${diaHoje} de ${MESES[mes]}</strong>. Toque no dia que foi <strong>ONTEM</strong>!
          </div>
          ${calendariosHTML}
        </div>
      `;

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
                setTimeout(() => renderizarEtapa4(), 350);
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

      area.innerHTML = `
        <div class="palco-calendario">
          <div class="barra-titulo-f12">
            🎂 Descubra em qual dia da semana cairá o seu aniversário!
          </div>
          <div class="layout-aniversario-grid">
            <div class="form-aniversario-box">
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
            <div id="area-resultado-niver" style="width:100%; display:flex; flex-direction:column; align-items:center; gap:6px;"></div>
          </div>
        </div>
      `;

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

        const containerRes = document.getElementById('area-resultado-niver');
        containerRes.innerHTML = `
          <div class="resultado-aniversario-banner">🎉 ${fraseResultado}</div>
          <div class="folha-calendario">
            <div class="cabecalho-calendario">${MESES[mesEscolhido]} • ${anoEscolhido}</div>
            <div class="grade-dias-calendario">
              ${DIAS_SEMANA_CURTO.map((ds, idx) => `
                <div class="cab-dia-cal ${idx === 0 ? 'dom' : ''}">${ds}</div>
              `).join('')}
              ${celulasHTML}
            </div>
          </div>
          <button type="button" class="btn-ver-calendario btn-concluir-niver" id="btn-concluir-f12">
            🏆 Concluir Fase 12
          </button>
        `;

        falar(fraseResultado);

        document.getElementById('btn-concluir-f12').addEventListener('click', () => {
          tocarSom('acerto');
          if (typeof Jogo !== 'undefined' && typeof Jogo.concluirFase === 'function') {
            Jogo.concluirFase();
          } else if (window.Jogo && typeof window.Jogo.concluirFase === 'function') {
            window.Jogo.concluirFase();
          }
        });
      });

      falar(falaInicial);
    }

    renderizarEtapa1();
  }
};