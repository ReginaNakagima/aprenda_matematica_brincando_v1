(function abrirNoChromeAndroid() {
  const ua = navigator.userAgent;
  const isAndroid = /Android/i.test(ua);
  const isSamsungOuWebView = /SamsungBrowser|wv|FBAN|FBAV|Instagram/i.test(ua);

  if (isAndroid && isSamsungOuWebView) {
    const urlSemProtocolo = window.location.href.replace(/^https?:\/\//, '');
    window.location.href = `intent://${urlSemProtocolo}#Intent;scheme=https;package=com.android.chrome;end`;
  }
})();

window.Fases = {};

const CHAVE_STORAGE = 'aprenda_matematica_progresso_v1';

const Jogo = {
  faseMaximaDesbloqueada: 1,
  fasesConcluidas: [],
  faseAtual: null,
  paginaMapa: 0, // 0 = 1..5 | 1 = 6..10 | 2 = 11..15 (1º Ano) | 3 = 16..20 (2º Ano)...
  fasesPorPagina: 5,
  totalFasesPrevistas: 30, // 1 a 15 (1º Ano) + 16 a 30 (2º Ano)
  estado: 'mapa',
  instrucaoAtual: 'Olá! Bem-vindo ao Aprenda Matemática Brincando! Toque na pedra número 1 para começar!',
  _cenarioOriginalAno1: null,
  _falaIdAtual: 0,
  _utteranceAtiva: null,

  // 5 posições calculadas exatamente ao longo da curva da trilha de terra
  slotsTrilha: [
    { left: '15%', top: '76%' },
    { left: '33%', top: '77%' },
    { left: '51%', top: '73%' },
    { left: '69%', top: '75%' },
    { left: '86%', top: '74%' }
  ],

  obterCenarioSvgAno2() {
    return `
      <defs>
        <linearGradient id="ceuAno2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#81D4FA"/>
          <stop offset="100%" stop-color="#E1F5FE"/>
        </linearGradient>
        <linearGradient id="montanhaArredondada1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7986CB"/>
          <stop offset="100%" stop-color="#5C6BC0"/>
        </linearGradient>
        <linearGradient id="montanhaArredondada2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#66BB6A"/>
          <stop offset="100%" stop-color="#43A047"/>
        </linearGradient>
      </defs>

      <!-- Céu -->
      <rect width="1200" height="700" fill="url(#ceuAno2)"/>

      <!-- Nuvens fofas arredondadas -->
      <g fill="#FFFFFF" opacity="0.88">
        <path d="M130 130 Q150 100 185 110 Q210 88 245 110 Q275 106 285 130 Q296 148 270 155 L142 155 Q118 148 130 130 Z"/>
        <path d="M900 115 Q922 85 958 95 Q985 74 1020 96 Q1050 92 1060 118 Q1072 136 1045 144 L912 144 Q888 136 900 115 Z"/>
      </g>

      <!-- Montanhas bem arredondadas -->
      <path d="M80 420 C220 170, 560 170, 720 420 Z" fill="url(#montanhaArredondada1)"/>
      <path d="M270 255 C345 210, 455 210, 530 255 C460 240, 340 240, 270 255 Z" fill="#9FA8DA" opacity="0.6"/>

      <path d="M460 420 C620 185, 960 185, 1140 420 Z" fill="url(#montanhaArredondada2)"/>
      <path d="M675 262 C750 218, 860 218, 935 262 C865 246, 745 246, 675 262 Z" fill="#A5D6A7" opacity="0.65"/>

      <!-- Colinas arredondadas -->
      <path d="M0,365 C300,305 900,305 1200,365 L1200,700 L0,700 Z" fill="#8BC34A"/>
      <path d="M0,445 C320,390 880,395 1200,455 L1200,700 L0,700 Z" fill="#7CB342"/>

      <!-- Árvore esquerda melhorada (copa em camadas, galhos e sombra) -->
      <ellipse cx="92" cy="442" rx="58" ry="14" fill="#33691E" opacity="0.35"/>
      <path d="M74 190 L110 190 L116 440 L68 440 Z" fill="#5D4037"/>
      <path d="M92 250 L48 215" stroke="#4E342E" stroke-width="10" stroke-linecap="round"/>
      <path d="M92 240 L138 205" stroke="#4E342E" stroke-width="10" stroke-linecap="round"/>
      <circle cx="92" cy="165" r="96" fill="#2E7D32"/>
      <circle cx="38" cy="208" r="64" fill="#388E3C"/>
      <circle cx="146" cy="208" r="64" fill="#2E7D32"/>
      <circle cx="92" cy="145" r="72" fill="#43A047"/>
      <circle cx="68" cy="128" r="28" fill="#81C784" opacity="0.55"/>

      <!-- Árvore direita melhorada -->
      <ellipse cx="1102" cy="462" rx="58" ry="14" fill="#33691E" opacity="0.35"/>
      <path d="M1084 200 L1120 200 L1126 460 L1078 460 Z" fill="#5D4037"/>
      <path d="M1102 260 L1058 225" stroke="#4E342E" stroke-width="10" stroke-linecap="round"/>
      <path d="M1102 250 L1148 215" stroke="#4E342E" stroke-width="10" stroke-linecap="round"/>
      <circle cx="1102" cy="175" r="96" fill="#2E7D32"/>
      <circle cx="1048" cy="218" r="64" fill="#388E3C"/>
      <circle cx="1156" cy="218" r="64" fill="#2E7D32"/>
      <circle cx="1102" cy="155" r="72" fill="#43A047"/>
      <circle cx="1078" cy="138" r="28" fill="#81C784" opacity="0.55"/>

      <!-- Arbustos floridos ao lado da trilha -->
      <g transform="translate(225, 622)">
        <circle cx="20" cy="20" r="18" fill="#2E7D32"/>
        <circle cx="44" cy="15" r="22" fill="#43A047"/>
        <circle cx="68" cy="20" r="17" fill="#2E7D32"/>
        <circle cx="24" cy="15" r="4.5" fill="#FF80AB"/>
        <circle cx="45" cy="11" r="4.5" fill="#FFD54F"/>
        <circle cx="63" cy="17" r="4.5" fill="#FF80AB"/>
      </g>
      <g transform="translate(885, 610)">
        <circle cx="20" cy="20" r="18" fill="#2E7D32"/>
        <circle cx="44" cy="15" r="22" fill="#43A047"/>
        <circle cx="68" cy="20" r="17" fill="#2E7D32"/>
        <circle cx="25" cy="14" r="4.5" fill="#CE93D8"/>
        <circle cx="46" cy="11" r="4.5" fill="#FFF176"/>
        <circle cx="63" cy="17" r="4.5" fill="#CE93D8"/>
      </g>

      <!-- Trilha de terra aprimorada (mesma curva exata para encaixar as 5 pedras) -->
      <path d="M -20,620 C 220,520 350,640 560,550 C 760,460 880,620 1220,520"
            fill="none" stroke="#B6844C" stroke-width="98" stroke-linecap="round"/>
      <path d="M -20,620 C 220,520 350,640 560,550 C 760,460 880,620 1220,520"
            fill="none" stroke="#FFE082" stroke-width="76" stroke-linecap="round"/>
      <path d="M -20,620 C 220,520 350,640 560,550 C 760,460 880,620 1220,520"
            fill="none" stroke="#FFF8E1" stroke-width="7" stroke-dasharray="16 20" stroke-linecap="round" opacity="0.85"/>
    `;
  },

  carregarProgresso() {
    try {
      const salvo = localStorage.getItem(CHAVE_STORAGE);
      if (salvo) {
        const dados = JSON.parse(salvo);
        this.faseMaximaDesbloqueada = dados.faseMaximaDesbloqueada || 1;
        this.fasesConcluidas = dados.fasesConcluidas || [];
      }
    } catch (e) {
      console.warn('Não foi possível ler o progresso salvo:', e);
    }

    // Abre o mapa diretamente na página da fase atual da criança
    this.paginaMapa = Math.floor((this.faseMaximaDesbloqueada - 1) / this.fasesPorPagina);
    const maxPaginas = Math.ceil(this.totalFasesPrevistas / this.fasesPorPagina) - 1;
    if (this.paginaMapa > maxPaginas) this.paginaMapa = maxPaginas;
  },

  salvarProgresso() {
    try {
      const dados = {
        faseMaximaDesbloqueada: this.faseMaximaDesbloqueada,
        fasesConcluidas: this.fasesConcluidas
      };
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(dados));
    } catch (e) {
      console.warn('Não foi possível salvar o progresso:', e);
    }
  },

  renderizarMapa() {
    const telaMapa = document.getElementById('tela-mapa');
    const cenarioSvg = telaMapa ? telaMapa.querySelector('.cenario-svg') : null;
    const container = document.getElementById('container-pedras');
    const mascoteMapa = document.getElementById('mascote-mapa');
    const btnAnt = document.getElementById('btn-pag-anterior');
    const btnProx = document.getElementById('btn-pag-proxima');

    if (!container) return;

    // Salva o SVG original do 1º Ano na primeira execução
    if (cenarioSvg && this._cenarioOriginalAno1 === null) {
      this._cenarioOriginalAno1 = cenarioSvg.innerHTML;
    }

    container.innerHTML = '';

    const faseInicial = this.paginaMapa * this.fasesPorPagina + 1;
    const ehUltimaTelaAno1 = (faseInicial === 11);  // Tela com as pedras 11..15
    const ehPrimeiraTelaAno2 = (faseInicial === 16); // Tela com as pedras 16..20
    const ehMapaAno2 = (faseInicial >= 16);          // A partir da pedra 16 -> 2º Ano

    // Atualiza cenário (montanhas arredondadas, árvores, caminho) e cores das pedras no 2º Ano
    if (telaMapa && cenarioSvg) {
      if (ehMapaAno2) {
        telaMapa.classList.add('mapa-ano-2');
        cenarioSvg.innerHTML = this.obterCenarioSvgAno2();
      } else {
        telaMapa.classList.remove('mapa-ano-2');
        if (this._cenarioOriginalAno1 !== null) {
          cenarioSvg.innerHTML = this._cenarioOriginalAno1;
        }
      }
    }

    let mascoteVisivelNaPagina = false;

    for (let i = 0; i < this.fasesPorPagina; i++) {
      const numFase = faseInicial + i;
      const pos = this.slotsTrilha[i];

      const concluida = this.fasesConcluidas.includes(numFase);
      const desbloqueada = numFase <= this.faseMaximaDesbloqueada;

      let classeStatus = 'bloqueada';
      let iconeBadge = '🔒';

      if (concluida) {
        classeStatus = 'concluida';
        iconeBadge = '⭐';
      } else if (desbloqueada) {
        classeStatus = 'desbloqueada';
        iconeBadge = '▶️';
      }

      const btn = document.createElement('button');
      btn.className = `pedra ${classeStatus}`;
      btn.id = `btn-fase-${numFase}`;
      btn.style.left = pos.left;
      btn.style.top = pos.top;
      btn.onclick = () => abrirFase(numFase);
      btn.innerHTML = `
        <span class="num">${numFase}</span>
        <span class="badge">${iconeBadge}</span>
      `;
      container.appendChild(btn);

      // Posiciona a corujinha logo acima da pedra atual sem cobrir o número
      if (numFase === this.faseMaximaDesbloqueada) {
        mascoteMapa.style.left = pos.left;
        mascoteMapa.style.top = `calc(${pos.top} - clamp(52px, 11vh, 88px))`;
        mascoteMapa.style.transform = 'translateX(-50%)';
        mascoteMapa.classList.remove('oculto');
        mascoteVisivelNaPagina = true;
      }
    }

    // Se a criança estiver olhando outra página do mapa, a corujinha fica no canto superior esquerdo
    if (!mascoteVisivelNaPagina) {
      mascoteMapa.style.left = '6%';
      mascoteMapa.style.top = '18%';
    }

    function resetarMascoteFase() {
      const mascoteFase = document.getElementById('mascote-fase');
      if (!mascoteFase) return;

      // Remove qualquer classe extra deixada por outra fase
      mascoteFase.classList.remove('falando', 'oculto');

      // Limpa qualquer tamanho/posição inline que alguma fase tenha alterado
      mascoteFase.removeAttribute('style');
    }

    // Controle de visibilidade e visual das setas < e >
    const totalPaginas = Math.ceil(this.totalFasesPrevistas / this.fasesPorPagina);

    if (this.paginaMapa > 0) {
      btnAnt.classList.remove('oculto', 'seta-proximo-ano', 'seta-ano-anterior', 'seta-tema-2ano');

      if (ehPrimeiraTelaAno2) {
        // Volta para o 1º Ano -> Laranja com plaquinha "1º Ano"
        btnAnt.classList.add('seta-ano-anterior');
        btnAnt.setAttribute('aria-label', 'Voltar para o 1º Ano');
        btnAnt.innerHTML = `
          <span class="rotulo-proximo-ano">1º Ano</span>
          <span class="icone-seta-ano">❮</span>
        `;
      } else {
        if (ehMapaAno2) btnAnt.classList.add('seta-tema-2ano');
        btnAnt.setAttribute('aria-label', 'Fases anteriores');
        btnAnt.innerHTML = '❮';
      }
    } else {
      btnAnt.classList.add('oculto');
      btnAnt.classList.remove('seta-proximo-ano', 'seta-ano-anterior', 'seta-tema-2ano');
      btnAnt.innerHTML = '❮';
    }

    if (this.paginaMapa < totalPaginas - 1) {
      btnProx.classList.remove('oculto', 'seta-proximo-ano', 'seta-ano-anterior', 'seta-tema-2ano');

      if (ehUltimaTelaAno1) {
        // Entra no 2º Ano -> Roxa com plaquinha "2º Ano"
        btnProx.classList.add('seta-proximo-ano');
        btnProx.setAttribute('aria-label', 'Próximas fases: 2º Ano');
        btnProx.innerHTML = `
          <span class="rotulo-proximo-ano">2º Ano</span>
          <span class="icone-seta-ano">❯</span>
        `;
      } else {
        if (ehMapaAno2) btnProx.classList.add('seta-tema-2ano');
        btnProx.setAttribute('aria-label', 'Próximas fases');
        btnProx.innerHTML = '❯';
      }
    } else {
      btnProx.classList.add('oculto');
      btnProx.classList.remove('seta-proximo-ano', 'seta-ano-anterior', 'seta-tema-2ano');
      btnProx.innerHTML = '❯';
    }
  },

  aquecerVoz() {
    if (!('speechSynthesis' in window)) return;
    const silencio = new SpeechSynthesisUtterance(' ');
    silencio.volume = 0;
    silencio.rate = 2;
    window.speechSynthesis.speak(silencio);
  },

  pararFala() {
    this._falaIdAtual++;
    const mascoteMapa = document.getElementById('mascote-mapa');
    const mascoteFase = document.getElementById('mascote-fase');
    if (mascoteMapa) mascoteMapa.classList.remove('falando');
    if (mascoteFase) mascoteFase.classList.remove('falando');

    if ('speechSynthesis' in window) {
      if (this._utteranceAtiva) {
        this._utteranceAtiva.onstart = null;
        this._utteranceAtiva.onend = null;
        this._utteranceAtiva.onerror = null;
        this._utteranceAtiva = null;
      }
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  },

  falar(texto, aoTerminar = null) {
    if (!texto) return;

    this.instrucaoAtual = texto;
    const precisouCancelar = 'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);

    this.pararFala();

    const meuId = this._falaIdAtual;
    const mascoteMapa = document.getElementById('mascote-mapa');
    const mascoteFase = document.getElementById('mascote-fase');

    if (!('speechSynthesis' in window)) {
      if (mascoteMapa) mascoteMapa.classList.add('falando');
      if (mascoteFase) mascoteFase.classList.add('falando');
      if (typeof aoTerminar === 'function') {
        setTimeout(() => {
          if (meuId !== this._falaIdAtual) return;
          if (mascoteMapa) mascoteMapa.classList.remove('falando');
          if (mascoteFase) mascoteFase.classList.remove('falando');
          aoTerminar();
        }, 1800);
      }
      return;
    }

    const iniciarNovaFala = () => {
      if (meuId !== this._falaIdAtual) return;

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utter = new SpeechSynthesisUtterance(texto);
        utter.lang = 'pt-BR';
        utter.rate = 0.92;
        utter.pitch = 1.2;
        this._utteranceAtiva = utter;

        let finalizou = false;
        let timerSeguranca = null;

        const concluirFala = (comRespiro = false) => {
          if (finalizou || meuId !== this._falaIdAtual) return;
          finalizou = true;

          if (timerSeguranca) clearTimeout(timerSeguranca);
          const mMapa = document.getElementById('mascote-mapa');
          const mFase = document.getElementById('mascote-fase');
          if (mMapa) mMapa.classList.remove('falando');
          if (mFase) mFase.classList.remove('falando');

          if (typeof aoTerminar === 'function') {
            if (comRespiro) {
              setTimeout(() => {
                if (meuId === this._falaIdAtual) aoTerminar();
              }, 450);
            } else {
              aoTerminar();
            }
          }
        };

        const qtdPalavras = texto.trim().split(/\s+/).length;
        const tempoEstimado = qtdPalavras <= 2
          ? 850
          : Math.max(3000, (texto.length * 105) + 2000);

        timerSeguranca = setTimeout(() => concluirFala(false), tempoEstimado);

        utter.onstart = () => {
          if (meuId !== this._falaIdAtual) return;
          const mMapa = document.getElementById('mascote-mapa');
          const mFase = document.getElementById('mascote-fase');
          if (mMapa) mMapa.classList.add('falando');
          if (mFase) mFase.classList.add('falando');
        };

        utter.onend = () => concluirFala(true);
        utter.onerror = (e) => {
          if (e && (e.error === 'canceled' || e.error === 'interrupted')) return;
          concluirFala(false);
        };

        window.speechSynthesis.speak(utter);
      } catch (_) {
        if (typeof aoTerminar === 'function') aoTerminar();
      }
    };

    // Respiro de 80ms para o Chrome mobile não engolir a nova fala após cancel()
    if (precisouCancelar) {
      setTimeout(iniciarNovaFala, 80);
    } else {
      iniciarNovaFala();
    }
  },

  definirInstrucao(texto, falarAgora = false, aoTerminar = null) {
    this.instrucaoAtual = texto;
    if (falarAgora) {
      this.falar(texto, aoTerminar);
    }
  },

  concluirFase() {
    const faseConcluida = this.faseAtual;
    this.estado = 'mapa';

    if (!this.fasesConcluidas.includes(faseConcluida)) {
      this.fasesConcluidas.push(faseConcluida);
    }

    const proximaFase = faseConcluida + 1;
    if (proximaFase > this.faseMaximaDesbloqueada) {
      this.faseMaximaDesbloqueada = proximaFase;
    }

    this.salvarProgresso();

    const paginaProxima = Math.floor((this.faseMaximaDesbloqueada - 1) / this.fasesPorPagina);
    const maxPaginas = Math.ceil(this.totalFasesPrevistas / this.fasesPorPagina) - 1;
    this.paginaMapa = Math.min(paginaProxima, maxPaginas);

    const mensagemVitoria = faseConcluida === 15
      ? `Parabéns! Você completou a fase ${faseConcluida}, ganhou uma estrela e passou para o 2º ano!`
      : `Parabéns! Você completou a fase ${faseConcluida} e ganhou uma estrela!`;

    this.falar(mensagemVitoria, () => {
      voltarParaMapa();
    });
  }
};

function mudarPaginaMapa(direcao) {
  const totalPaginas = Math.ceil(Jogo.totalFasesPrevistas / Jogo.fasesPorPagina);
  const novaPagina = Jogo.paginaMapa + direcao;

  if (novaPagina >= 0 && novaPagina < totalPaginas) {
    Jogo.paginaMapa = novaPagina;
    Jogo.renderizarMapa();

    const inicio = novaPagina * Jogo.fasesPorPagina + 1;
    const fim = inicio + Jogo.fasesPorPagina - 1;
    if (inicio === 16) {
      Jogo.falar(`2º ano! Mostrando as fases de ${inicio} até ${fim}.`);
    } else {
      Jogo.falar(`Mostrando as fases de ${inicio} até ${fim}.`);
    }
  }
}

function repetirFala() {
  Jogo.falar(Jogo.instrucaoAtual);
}

function voltarParaMapa() {
  Jogo.pararFala();
  Jogo.estado = 'mapa';
  Jogo.faseAtual = null;

  document.body.classList.remove('fundo-1ano', 'fundo-2ano');
  document.getElementById('tela-fase').classList.add('oculto');
  document.getElementById('btn-mapa').classList.add('oculto');
  document.getElementById('btn-reset').classList.remove('oculto');
  document.getElementById('tela-mapa').classList.remove('oculto');

  Jogo.renderizarMapa();
  Jogo.definirInstrucao(`Toque na pedra número ${Jogo.faseMaximaDesbloqueada} para continuar a aventura!`, true);
}

function abrirFase(numeroFase) {
  if (numeroFase > Jogo.faseMaximaDesbloqueada) {
    Jogo.falar(`A pedra número ${numeroFase} ainda está trancada! Complete a fase anterior primeiro.`);
    return;
  }

  const moduloFase = window.Fases[numeroFase];
  if (!moduloFase) {
    Jogo.falar(`A fase ${numeroFase} está sendo preparada na floresta! Em breve você poderá jogar!`);
    return;
  }

  Jogo.faseAtual = numeroFase;
  Jogo.estado = 'apresentando';

  document.body.classList.remove('fundo-1ano', 'fundo-2ano');
  if (numeroFase >= 1 && numeroFase <= 15) {
    document.body.classList.add('fundo-1ano');
  } else if (numeroFase >= 16 && numeroFase <= 30) {
    document.body.classList.add('fundo-2ano');
  }

  document.getElementById('tela-mapa').classList.add('oculto');
  document.getElementById('btn-reset').classList.add('oculto');
  document.getElementById('btn-mapa').classList.remove('oculto');
  document.getElementById('tela-fase').classList.remove('oculto');

  const areaJogo = document.getElementById('area-jogo');
  areaJogo.innerHTML = '';
  areaJogo.classList.add('bloqueado');

  moduloFase.iniciar(areaJogo);
}

function reiniciarProgresso() {
  // Evita abrir mais de um modal ao mesmo tempo
  const existente = document.getElementById('modal-confirmar-reset');
  if (existente) existente.remove();

  const mensagem = 'Atenção! Se você reiniciar o progresso, vai perder todas as suas estrelas e recomeçar desde a fase 1. Tem certeza que quer reiniciar?';

  if (typeof Jogo !== 'undefined' && typeof Jogo.falar === 'function') {
    Jogo.falar(mensagem);
  }

  const overlay = document.createElement('div');
  overlay.id = 'modal-confirmar-reset';
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 10000;
  `;

  overlay.innerHTML = `
    <div style="
      background: #FFFDF7;
      border: 4px solid #FFB300;
      border-radius: 22px;
      padding: 20px 22px;
      max-width: 400px;
      width: 100%;
      text-align: center;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
      font-family: inherit;
    ">
      <div style="font-size: 2.5rem; line-height: 1; margin-bottom: 8px;">⚠️</div>
      <h3 style="margin: 0 0 10px 0; color: #E65100; font-size: 1.25rem;">
        Reiniciar o progresso?
      </h3>
      <p style="margin: 0 0 18px 0; color: #4E342E; font-size: 0.98rem; line-height: 1.4;">
        Se você reiniciar, vai <strong>perder todas as suas estrelas</strong> e recomeçar desde a fase 1.
      </p>
      <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
        <button type="button" id="btn-cancelar-reset" style="
          flex: 1;
          min-width: 120px;
          padding: 10px 14px;
          border-radius: 999px;
          border: 3px solid #2E7D32;
          background: #43A047;
          color: #FFF;
          font-weight: 800;
          font-size: 0.95rem;
          cursor: pointer;
        ">Não, voltar</button>
        <button type="button" id="btn-confirmar-reset" style="
          flex: 1;
          min-width: 120px;
          padding: 10px 14px;
          border-radius: 999px;
          border: 3px solid #C62828;
          background: #E53935;
          color: #FFF;
          font-weight: 800;
          font-size: 0.95rem;
          cursor: pointer;
        ">Sim, reiniciar</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const fecharModal = () => {
    overlay.remove();
  };

  overlay.querySelector('#btn-cancelar-reset').addEventListener('click', () => {
    fecharModal();
    Jogo.falar('Tudo bem! Suas estrelas estão salvas!');
  });

  overlay.querySelector('#btn-confirmar-reset').addEventListener('click', () => {
    fecharModal();
    localStorage.removeItem(CHAVE_STORAGE);
    Jogo.faseMaximaDesbloqueada = 1;
    Jogo.fasesConcluidas = [];
    Jogo.paginaMapa = 0;
    Jogo.renderizarMapa();
    Jogo.definirInstrucao('O jogo recomeçou! Toque na pedra número 1 para começar!', true);
  });

  // Fecha se tocar fora do card
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) fecharModal();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  Jogo.carregarProgresso();
  Jogo.renderizarMapa();
  if (Jogo.faseMaximaDesbloqueada > 1) {
    Jogo.definirInstrucao(`Que bom te ver de novo! Toque na pedra número ${Jogo.faseMaximaDesbloqueada} para continuar!`);
  }
});

// =========================================================
// BOTÃO DE TELA CHEIA + PRIMEIRO TOQUE
// =========================================================
(function configurarTelaCheia() {
  const btnFullscreen = document.createElement('button');
  btnFullscreen.type = 'button';
  btnFullscreen.id = 'btn-tela-cheia';
  btnFullscreen.setAttribute('aria-label', 'Tela cheia');
  btnFullscreen.innerHTML = '⛶';
  btnFullscreen.style.cssText = `
    position: fixed;
    bottom: 12px;
    right: 12px;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 3px solid #FFF;
    background: rgba(38, 166, 154, 0.92);
    color: #FFF;
    font-size: 1.35rem;
    font-weight: 900;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
    cursor: pointer;
    z-index: 9998;
  `;

  function entrarTelaCheia() {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  }

  function sairTelaCheia() {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }

  function alternarTelaCheia() {
    const emTelaCheia = document.fullscreenElement || document.webkitFullscreenElement;
    if (emTelaCheia) {
      sairTelaCheia();
    } else {
      entrarTelaCheia();
    }
  }

  btnFullscreen.addEventListener('click', (e) => {
    e.stopPropagation();
    alternarTelaCheia();
  });

  const atualizarIcone = () => {
    const emTelaCheia = document.fullscreenElement || document.webkitFullscreenElement;
    btnFullscreen.innerHTML = emTelaCheia ? '✕' : '⛶';
    btnFullscreen.style.background = emTelaCheia
      ? 'rgba(239, 108, 0, 0.9)'
      : 'rgba(38, 166, 154, 0.92)';
  };

  document.addEventListener('fullscreenchange', atualizarIcone);
  document.addEventListener('webkitfullscreenchange', atualizarIcone);

  const ehMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 900;
  if (ehMobile) {
    const aoPrimeiroToque = () => {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        entrarTelaCheia();
      }
      document.removeEventListener('pointerdown', aoPrimeiroToque);
    };
    document.addEventListener('pointerdown', aoPrimeiroToque, { passive: true });
  }

  window.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(btnFullscreen);
  });
  if (document.body) {
    document.body.appendChild(btnFullscreen);
  }
})();