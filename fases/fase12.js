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

    const estiloAntigo = document.getElementById('estilo-fase-12');
      if (estiloAntigo) estiloAntigo.remove();

      const style = document.createElement('style');
      style.id = 'estilo-fase-12';
      style.textContent = `
        .palco-calendario {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 780px;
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

        /* Estilos do Truque dos Ossinhos (Calombos) das Duas Mãos em SVG */
        .maos-calombo-wrapper {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          width: 100%;
          align-items: center;
          padding: 2px 0;
        }
        .mao-svg-card {
          background: #FFFDF7;
          border: 2px solid #FFCA28;
          border-radius: 16px;
          padding: 4px 6px 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-sizing: border-box;
        }
        .mao-svg-titulo {
          font-size: 0.72rem;
          font-weight: 900;
          color: #E65100;
          text-transform: uppercase;
          margin-bottom: 2px;
        }
        .svg-mao-ilustrada {
          width: 100%;
          max-width: 310px;
          height: auto;
          overflow: visible;
        }
        .grupo-mes-mao {
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-box: fill-box;
          transform-origin: center center;
        }
        .grupo-mes-mao.ativo-mao {
          transform: scale(1.14);
        }
        .grupo-mes-mao.ativo-mao .bolha-destaque-svg {
          opacity: 1 !important;
        }
        .legenda-bissexto {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          font-size: 0.76rem;
          font-weight: 800;
        }
        .tag-duracao {
          padding: 3px 8px;
          border-radius: 8px;
        }
        .tag-31 { background: #FFE0B2; color: #E65100; border: 1.5px solid #FB8C00; }
        .tag-30 { background: #E1F5FE; color: #0277BD; border: 1.5px solid #29B6F6; }
        .tag-fev { background: #FCE4EC; color: #AD1457; border: 1.5px solid #EC407A; }

        /* Calendário duplo lado a lado por padrão (Notebook e Celular deitado) */
        .duplo-calendario-box {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          width: 100%;
          align-items: start;
        }
        .duplo-calendario-box .folha-calendario {
          max-width: 100%;
        }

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
          max-height: 44px;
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
        /* Caixinhas lado a lado de Ontem, Hoje e Amanhã (Etapa 2) */
        .trio-tempo-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          width: 100%;
          margin: 4px 0;
        }
        .card-tempo {
          border-radius: 14px;
          padding: 10px 6px;
          text-align: center;
          font-weight: 800;
          font-size: clamp(0.78rem, 2.5vw, 0.92rem);
          line-height: 1.25;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          box-sizing: border-box;
        }
        .card-tempo.ontem {
          background: #E3F2FD;
          color: #1565C0;
          border: 2.5px solid #64B5F6;
        }
        .card-tempo.hoje {
          background: #FFF9C4;
          color: #E65100;
          border: 2.5px solid #FFD54F;
        }
        .card-tempo.amanha {
          background: #E8F5E9;
          color: #2E7D32;
          border: 2.5px solid #81C784;
        }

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

        /* Destaque animado das pílulas */
        .pill-destaque-fala {
          transform: scale(1.42);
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

        /* Ajustes específicos para TELEMÓVEL EM PÉ (Portrait) */
        @media (orientation: portrait) {
          .palco-calendario { padding: 4px; gap: 5px; }
          .barra-titulo-f12 { padding: 5px 8px; font-size: 0.88rem; }
          .folha-calendario { padding: 5px 6px; border-width: 3px; border-radius: 14px; }
          .duplo-calendario-box { grid-template-columns: 1fr; gap: 6px; }
          .duplo-calendario-box .cabecalho-calendario {
            padding: 3px 8px;
            margin-bottom: 3px;
            font-size: 0.92rem;
            border-radius: 8px;
          }
          .duplo-calendario-box .cab-dia-cal {
            font-size: 0.68rem;
            padding-bottom: 1px;
          }
          .duplo-calendario-box .celula-dia-cal {
            aspect-ratio: auto;
            height: 25px;
            font-size: 0.8rem;
            border-radius: 6px;
          }
          .duplo-calendario-box .mini-tag-cal {
            font-size: 0.36rem;
          }
          .grade-dias-calendario { gap: 2px; }
          .celula-dia-cal {
            border-radius: 8px;
            border-width: 1.5px;
            font-size: 0.84rem;
          }
          .celula-dia-cal.aniversario-ok { font-size: 0.78rem; }
          .mini-tag-cal { font-size: 0.38rem; }
          .trio-tempo-cards { gap: 5px; }
          .card-tempo { padding: 8px 3px; font-size: 0.74rem; border-radius: 11px; }
          .pill-dia-sem.pill-destaque-fala {
            transform: scale(1.22);
            padding: 5px 7px !important;
            font-size: 0.72rem !important;
          }
          .pill-mes.pill-destaque-fala {
            transform: scale(1.32);
            padding: 5px 10px !important;
          }
          .maos-calombo-wrapper {
            grid-template-columns: 1fr;
            gap: 6px;
          }
          .svg-mao-ilustrada {
            max-width: 270px;
          }
        }

        /* Ajustes específicos para TELEMÓVEL DEITADO (Landscape em ecrã tátil ou janela baixa) */
        @media (orientation: landscape) and (max-height: 680px), (orientation: landscape) and (pointer: coarse) {
          .palco-calendario {
            max-width: 96vw !important;
            gap: 4px !important;
            padding: 2px 6px !important;
          }
          .barra-titulo-f12 {
            padding: 3px 10px !important;
            font-size: 0.84rem !important;
            border-width: 2px !important;
            border-radius: 12px !important;
          }
          .cartao-explicacao-ordem {
            padding: 6px 12px !important;
            gap: 4px !important;
          }
          .cartao-explicacao-ordem .titulo-explicacao {
            font-size: 0.96rem !important;
            margin: 0 !important;
          }
          .cartao-explicacao-ordem .texto-explicacao {
            font-size: 0.82rem !important;
            margin: 0 !important;
          }
          .grade-meses-mini {
            grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
            gap: 4px !important;
          }
          .pill-mes {
            flex-direction: row !important;
            gap: 3px !important;
            padding: 3px 2px !important;
            font-size: 0.72rem !important;
          }
          .pill-mes .num-mes {
            font-size: 1em !important;
          }
          .pill-dia-sem {
            padding: 3px 2px !important;
            font-size: 0.72rem !important;
          }
          .pill-destaque-fala {
            transform: scale(1.24) !important;
            padding: 4px 10px !important;
          }
          .grade-meses-mini .pill-mes:nth-child(4n+1).pill-destaque-fala,
          .grade-meses-mini .pill-mes:nth-child(4n).pill-destaque-fala {
            justify-self: center !important;
            transform-origin: center center !important;
          }
          .grade-meses-mini .pill-mes:nth-child(6n+1).pill-destaque-fala {
            justify-self: start !important;
            transform-origin: left center !important;
          }
          .grade-meses-mini .pill-mes:nth-child(6n).pill-destaque-fala {
            justify-self: end !important;
            transform-origin: right center !important;
          }
          .maos-calombo-wrapper {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 8px !important;
            padding: 0 !important;
          }
          .mao-svg-card {
            padding: 2px 4px 0 !important;
          }
          .mao-svg-titulo {
            font-size: 0.64rem !important;
            margin-bottom: 0 !important;
          }
          .svg-mao-ilustrada {
            max-width: 215px !important;
          }
          .legenda-bissexto {
            font-size: 0.66rem !important;
            gap: 4px !important;
          }
          .tag-duracao {
            padding: 2px 6px !important;
          }
          .botoes-explicacao-ordem {
            position: relative;
            z-index: 50 !important;
            pointer-events: auto !important;
          }
          .btn-acao-explicacao {
            cursor: pointer;
            pointer-events: auto !important;
          }
          .duplo-calendario-box {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 8px !important;
          }
          .folha-calendario {
            max-width: 380px !important;
            padding: 4px 8px !important;
            border-width: 3px !important;
            border-radius: 14px !important;
          }
          .duplo-calendario-box .folha-calendario {
            max-width: 100% !important;
          }
          .cabecalho-calendario {
            padding: 2px 8px !important;
            margin-bottom: 2px !important;
            font-size: 0.86rem !important;
            border-radius: 8px !important;
          }
          .cab-dia-cal {
            font-size: 0.65rem !important;
            padding-bottom: 1px !important;
          }
          .grade-dias-calendario {
            gap: 2px !important;
          }
          .celula-dia-cal {
            aspect-ratio: auto !important;
            height: 20px !important;
            font-size: 0.76rem !important;
            border-radius: 5px !important;
            border-width: 1.5px !important;
          }
          .mini-tag-cal {
            display: none !important;
          }
          .layout-aniversario-grid {
            display: grid !important;
            grid-template-columns: 230px 1fr !important;
            align-items: start !important;
            gap: 8px !important;
          }
          .form-aniversario-box {
            padding: 5px 8px !important;
            gap: 5px !important;
            border-radius: 14px !important;
          }
          .campo-niver label {
            font-size: 0.65rem !important;
          }
          .campo-niver select {
            font-size: 0.84rem !important;
            padding: 3px 5px !important;
          }
          .btn-ver-calendario {
            padding: 6px 10px !important;
            font-size: 0.84rem !important;
            width: 100% !important;
          }
          #area-resultado-niver {
            gap: 3px !important;
          }
          .resultado-aniversario-banner {
            padding: 3px 8px !important;
            font-size: 0.76rem !important;
            border-radius: 10px !important;
          }
          .layout-aniversario-grid .folha-calendario {
            max-width: 100% !important;
          }
          .layout-aniversario-grid .celula-dia-cal {
            height: 18px !important;
            font-size: 0.7rem !important;
            border-radius: 4px !important;
          }
          .layout-aniversario-grid .cab-dia-cal {
            font-size: 0.62rem !important;
            padding-bottom: 0 !important;
          }
          .layout-aniversario-grid .cabecalho-calendario {
            font-size: 0.8rem !important;
            padding: 2px 6px !important;
            margin-bottom: 2px !important;
          }
          .btn-concluir-niver {
            padding: 4px 12px !important;
            font-size: 0.8rem !important;
            width: auto !important;
          }
        }
      `;
      document.head.appendChild(style);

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

    // ETAPA 1B: QUANTOS DIAS TEM CADA MÊS (DESENHO DAS DUAS MÃOS E ANO BISSEXTO)
    function renderizarEtapaCalomboMao() {
      const mao1 = [
        { idx: 0, abrev: 'Jan', dias: '31',    fala: 'Janeiro, 31 dias.',               x: 220, yLabel: 135, yNum: 325 },
        { idx: 1, abrev: 'Fev', dias: '28/29', fala: 'Fevereiro, 28 ou 29 dias.',     x: 375, yLabel: 175, yNum: 380 },
        { idx: 2, abrev: 'Mar', dias: '31',    fala: 'Março, 31 dias.',                 x: 520, yLabel: 120, yNum: 320 },
        { idx: 3, abrev: 'Abr', dias: '30',    fala: 'Abril, 30 dias.',                 x: 675, yLabel: 175, yNum: 380 },
        { idx: 4, abrev: 'Mai', dias: '31',    fala: 'Maio, 31 dias.',                  x: 820, yLabel: 115, yNum: 315 },
        { idx: 5, abrev: 'Jun', dias: '30',    fala: 'Junho, 30 dias.',                 x: 975, yLabel: 175, yNum: 380 },
        { idx: 6, abrev: 'Jul', dias: '31',    fala: 'Julho, 31 dias.',                 x: 1120, yLabel: 135, yNum: 325 }
      ];

      const mao2 = [
        { idx: 7,  abrev: 'Ago', dias: '31', fala: 'Agosto, 31 dias.',    x: 230, yLabel: 135, yNum: 325 },
        { idx: 8,  abrev: 'Set', dias: '30', fala: 'Setembro, 30 dias.',  x: 375, yLabel: 175, yNum: 380 },
        { idx: 9,  abrev: 'Out', dias: '31', fala: 'Outubro, 31 dias.',   x: 530, yLabel: 115, yNum: 315 },
        { idx: 10, abrev: 'Nov', dias: '30', fala: 'Novembro, 30 dias.',  x: 675, yLabel: 175, yNum: 380 },
        { idx: 11, abrev: 'Dez', dias: '31', fala: 'Dezembro, 31 dias.',  x: 830, yLabel: 120, yNum: 320 }
      ];

      function desenharPunhoSVG(pontos, ehMaoEsquerda) {
        const uid = ehMaoEsquerda ? 'esq' : 'dir';

        const defs = `
          <defs>
            <linearGradient id="skin-${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#f3d0b2"/>
              <stop offset="100%" stop-color="#dca277"/>
            </linearGradient>
            <radialGradient id="highlight-${uid}">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </radialGradient>
            <filter id="shadow-${uid}" x="-5%" y="-5%" width="110%" height="115%">
              <feDropShadow dx="0" dy="8" stdDeviation="8"
                            flood-color="#8a4e25"
                            flood-opacity="0.35"/>
            </filter>
          </defs>
        `;

        // Espelha apenas o desenho da mão direita para o polegar ficar voltado para dentro
        const transformMao = ehMaoEsquerda ? '' : 'transform="translate(1350, 0) scale(-1, 1)"';

        const desenhoMao = `
          <g ${transformMao}>
            <g filter="url(#shadow-${uid})">
              <!-- Base da mão -->
              <path
                d="
                M120 420
                C120 260,180 220,240 250
                C290 275,340 275,390 240
                C450 200,520 200,580 245
                C630 280,690 280,740 240
                C800 200,870 200,930 245
                C980 280,1040 280,1090 240
                C1140 210,1220 240,1230 340
                L1230 470
                C1230 560,1160 610,1060 610
                L260 610
                C170 610,120 560,120 470
                Z"
                fill="url(#skin-${uid})"
                stroke="#8f5132"
                stroke-width="6"/>

              <!-- Polegar -->
              <ellipse cx="980"
                       cy="500"
                       rx="180"
                       ry="95"
                       fill="url(#skin-${uid})"
                       stroke="#8f5132"
                       stroke-width="6"/>

              <!-- Unha -->
              <rect x="930"
                    y="460"
                    width="70"
                    height="52"
                    rx="18"
                    fill="#f7dfcf"
                    stroke="#c18f6e"
                    stroke-width="3"/>

              <!-- Relevos dos nós -->
              <ellipse cx="220" cy="260" rx="82" ry="58" fill="url(#highlight-${uid})"/>
              <ellipse cx="520" cy="245" rx="92" ry="65" fill="url(#highlight-${uid})"/>
              <ellipse cx="820" cy="245" rx="92" ry="65" fill="url(#highlight-${uid})"/>
              <ellipse cx="1120" cy="260" rx="82" ry="58" fill="url(#highlight-${uid})"/>
            </g>

            <!-- Linhas entre dedos -->
            <line x1="380" y1="260" x2="380" y2="510"
                  stroke="#c68a68" stroke-width="4" opacity="0.5"/>
            <line x1="680" y1="240" x2="680" y2="520"
                  stroke="#c68a68" stroke-width="4" opacity="0.5"/>
            <line x1="980" y1="240" x2="980" y2="500"
                  stroke="#c68a68" stroke-width="4" opacity="0.5"/>
          </g>
        `;

        const marcacoesMeses = pontos.map(p => `
          <g class="grupo-mes-mao" id="ponto-mao-${p.idx}">
            <!-- Círculo amarelo que acende na vez de cada mês -->
            <circle class="bolha-destaque-svg" cx="${p.x}" cy="${p.yNum - 16}" r="54"
                    fill="#ffe45c" opacity="0" stroke="#ffbe00" stroke-width="6"/>

            <!-- Nome do mês -->
            <text x="${p.x}" y="${p.yLabel}" text-anchor="middle"
                  font-family="inherit" font-size="40" font-weight="900" fill="#d80000">${p.abrev}</text>

            <!-- Seta vermelha -->
            <line x1="${p.x}" y1="${p.yLabel + 12}" x2="${p.x}" y2="${p.yLabel + 48}"
                  stroke="#d80000" stroke-width="6" stroke-linecap="round"/>
            <polyline points="${p.x - 12},${p.yLabel + 36} ${p.x},${p.yLabel + 52} ${p.x + 12},${p.yLabel + 36}"
                      fill="none" stroke="#d80000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Número de dias -->
            <text x="${p.x}" y="${p.yNum}" text-anchor="middle"
                  font-family="inherit" font-size="${p.dias.length > 2 ? '36' : '48'}" font-weight="900" fill="#1150c5">${p.dias}</text>
          </g>
        `).join('');

        return `
          <svg class="svg-mao-ilustrada" viewBox="60 40 1230 600" aria-hidden="true">
            ${defs}
            ${desenhoMao}
            ${marcacoesMeses}
          </svg>
        `;
      }

      const TODOS_PONTOS = [...mao1, ...mao2];
      let seqMaoId = 0;

      area.innerHTML = `
        <div class="palco-calendario">
          <div class="cartao-explicacao-ordem">
            <h2 class="titulo-explicacao">✊ Truque dos Ossinhos da Mão</h2>
            <div class="legenda-bissexto">
              <span class="tag-duracao tag-31">⛰️ Ossinho = 31 dias</span>
              <span class="tag-duracao tag-30">🕳️ Vão = 30 dias</span>
              <span class="tag-duracao tag-fev">⭐ Fev = 28 (ou 29 no ano bissexto)</span>
            </div>
            <div class="maos-calombo-wrapper">
              <div class="mao-svg-card">
                <div class="mao-svg-titulo">1ª Mão (Jan a Jul)</div>
                ${desenharPunhoSVG(mao1, true)}
              </div>
              <div class="mao-svg-card">
                <div class="mao-svg-titulo">2ª Mão (Ago a Dez)</div>
                ${desenharPunhoSVG(mao2, false)}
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
          'Agora eu vou te ensinar o truque dos ossinhos das mãos! Feche as duas mãos: cada ossinho alto tem 31 dias, e cada vão entre os ossinhos tem 30 dias, menos fevereiro. Vamos contar juntos:',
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