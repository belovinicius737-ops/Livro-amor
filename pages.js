/* ============ pages.js — todos os tipos de página do livro ============ */
(function () {
  const { fmt, esc, rand, pick, clamp, Sfx } = U;
  const P = (window.Pages = {});
  const im = (s, l, i) => esc(U.img(s, l, i));
  const T = (k, l, t = 'text', extra = {}) => Object.assign({ k, l, t }, extra);
  const d = (n) => `style="--d:${n}s"`;
  const photo = (p, i, label) => `<div class="ph" data-bw><img src="${im(p, label || 'foto', i)}" alt="" draggable="false"></div>`;

  /* ============================================================ CAPA */
  P.cover = {
    label: 'Capa', mood: 'lily',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('subtitle', 'Subtítulo', 'area'), T('hint', 'Texto da dica'), T('bg', 'Foto de fundo (opcional)', 'image'), T('carColor', 'Cor do carro', 'color')],
    def: { kicker: 'um livro em capítulos', title: 'Para {{ela}}', subtitle: 'Escrevi tudo isso pensando em você.\nVire a página com calma… cada uma foi feita pra você.', hint: 'vire a página', bg: '', carColor: '#8b3dff' },
    render: (p) => `<div class="cover">
      ${p.bg ? `<div class="cover-bg" style="background-image:${U.cssUrl(U.src(p.bg))}"></div>` : ''}
      <div class="cover-glow"></div>
      <div class="cover-lily rv" ${d(0.1)}>${U.lilyBloom()}</div>
      <p class="kicker rv" ${d(0.6)}>${fmt(p.kicker)}</p>
      <h1 class="cover-title rv" ${d(0.9)}>${fmt(p.title)}</h1>
      <p class="cover-sub rv" ${d(1.3)}>${fmt(p.subtitle)}</p>
      <p class="hint rv" ${d(2)}>${fmt(p.hint)} <span>→</span></p>
      <div class="cover-road"><div class="cover-car">${U.carSVG(p.carColor || '#8b3dff')}</div></div></div>`,
    mount: (el, p, c) => { const t = setTimeout(c.ready, 2400); return () => clearTimeout(t); },
  };

  /* ============================================================ CARTA */
  P.letter = {
    label: 'Carta', mood: 'calm',
    fields: [T('title', 'Saudação'), T('body', 'Texto da carta', 'area'), T('sign', 'Assinatura'), T('photo', 'Foto (polaroid)', 'image'), T('caption', 'Legenda da polaroid'), T('stamp', 'Foto pequena (selo)', 'image')],
    def: {
      title: 'Querida {{ela}},',
      body: 'Escrevo essa carta porque algumas coisas a gente sente demais pra dizer rápido.\nVocê entrou na minha vida e, sem pedir licença, virou meu lugar favorito.\nÉ nas pequenas coisas: no seu jeito de rir, no seu abraço, na forma como o tempo muda quando você está perto.\nObrigado por existir do jeito que você existe.',
      sign: 'Com todo o meu carinho,\n{{eu}}', photo: '', caption: '{{ela}}.', stamp: '',
    },
    render: (p) => `<div class="letter scroll"><div class="lt-wrap">
      <div class="lt-pol polaroid rv rv-rot" ${d(0.2)}><i class="tape"></i>${photo(p.photo, 0, 'sua foto')}<span class="script">${fmt(p.caption)}</span></div>
      <div class="lt-env rv" ${d(0.1)}><div class="lt-flap"></div></div>
      <div class="lt-paper rv" ${d(0.7)}><div class="lt-lace"><div class="lt-inner">
        <p class="lt-title">${fmt(p.title)}</p><p class="lt-body" data-type>${fmt(p.body)}</p><p class="lt-sign script">${fmt(p.sign)}</p></div></div></div>
      <div class="lt-stamp polaroid rv rv-rot" ${d(1.2)}>${photo(p.stamp, 1, 'selo')}</div>
      <span class="lt-bf">${U.icon('butterfly')}</span><span class="lt-flower">${U.lilyBloom()}</span></div></div>`,
    mount(el, p, c) {
      const body = el.querySelector('[data-type]');
      const t = setTimeout(() => { Sfx.flip(); c.cancel = U.typewriter(body, 22, c.ready); }, 1300);
      return () => { clearTimeout(t); c.cancel && c.cancel(); };
    },
  };

  /* ============================================================ EDITORIAL */
  P.editorial = {
    label: 'Editorial (Quem é você)', mood: 'lily', light: true,
    fields: [T('t1', 'Título linha 1'), T('t2', 'Título linha 2 (itálico)'), T('t3', 'Título linha 3'), T('p1', 'Parágrafo 1', 'area'), T('p2', 'Parágrafo 2', 'area'), T('quote', 'Citação (caixa)', 'area'), T('p3', 'Coluna esquerda', 'area'), T('p4', 'Coluna direita', 'area'),
      T('photos', 'Fotos (1ª grande, 2 pequenas)', 'list', { item: 'Foto', of: [T('src', 'Foto', 'image')] })],
    def: {
      t1: 'Quem', t2: 'é você', t3: 'para mim?',
      p1: 'Quando penso em você, não penso só na pessoa que **gosto**, penso em tudo o que você significa na minha vida.',
      p2: '**Você é minha calma no meio do caos**, o sorriso que ilumina meus dias e o abraço que me lembra que tudo vai ficar bem.',
      quote: '“Hoje eu brindo por você, por tudo o que você é, e por tudo de bonito que ainda vamos viver.”',
      p3: 'Ao seu lado eu descobri que os momentos simples são os mais valiosos: uma conversa, uma risada, um silêncio que não incomoda.',
      p4: 'Amo ser testemunha de tudo que você conquista. **Quero estar ao seu lado em cada meta que você perseguir.**',
      photos: [{ src: '' }, { src: '' }, { src: '' }],
    },
    render: (p) => `<div class="ed scroll"><div class="ed-grid">
      <header class="ed-head rv"><h2><span>${fmt(p.t1)}</span><em>${fmt(p.t2)}</em><strong>${fmt(p.t3)}</strong></h2>
        <div class="ed-text"><p>${fmt(p.p1)}</p><p>${fmt(p.p2)}</p></div></header>
      <div class="ed-big rv rv-r" ${d(0.3)}>${photo((p.photos[0] || {}).src, 0, 'foto grande')}</div>
      <div class="ed-small rv" ${d(0.5)}>${photo((p.photos[1] || {}).src, 1, 'foto 2')}${photo((p.photos[2] || {}).src, 2, 'foto 3')}</div>
      <div class="ed-right"><blockquote class="ed-quote rv" ${d(0.7)}>${fmt(p.quote)}</blockquote>
        <div class="ed-cols rv" ${d(0.9)}><p>${fmt(p.p3)}</p><p>${fmt(p.p4)}</p></div></div></div></div>`,
    mount: (el, p, c) => { const t = setTimeout(c.ready, 2600); return () => clearTimeout(t); },
  };

  /* ============================================================ FILME (filmstrip) */
  P.filmstrip = {
    label: 'Filme / colagem retrô', mood: 'calm', light: true,
    fields: [T('frames', 'Quadros do filme', 'list', { item: 'Quadro', of: [T('src', 'Foto', 'image')] }), T('line', 'Frase (use **negrito**)'), T('bubble', 'Texto central (balão)'), T('photoA', 'Foto A', 'image'), T('photoB', 'Foto B', 'image'), T('disc', 'Texto do disco'), T('disc2', 'Texto pequeno do disco')],
    def: { frames: [{ src: '' }, { src: '' }, { src: '' }, { src: '' }], line: 'eu **amo** como você me faz sentir', bubble: 'como se **TUDO** fosse possível', photoA: '', photoB: '', disc: 'NOSSA MÚSICA', disc2: 'lado A' },
    render(p) {
      const fr = (p.frames.length ? p.frames : [{ src: '' }]).map((f, i) => `<div class="fs-frame"><img src="${im(f.src, 'quadro', i)}" alt="" draggable="false"></div>`).join('');
      const words = fmt(p.line).split(' ').map((w) => `<span>${w}</span>`).join('');
      return `<div class="fs"><div class="fs-strip rv"><div class="fs-track">${fr}${fr}${fr}${fr}</div></div>
        <div class="fs-line rv" ${d(0.4)}>${words}</div>
        <div class="fs-stage"><i class="fs-tail rv" ${d(0.7)}></i>
          <div class="fs-cut a rv rv-l" ${d(0.8)}>${photo(p.photoA, 1, 'foto A')}</div>
          <div class="fs-mid rv rv-zoom" ${d(1.1)}><p class="fs-bubble">${fmt(p.bubble)}</p>
            <div class="fs-disc"><span>${fmt(p.disc)}</span><small>${fmt(p.disc2)}</small></div></div>
          <div class="fs-cut b rv rv-r" ${d(0.9)}>${photo(p.photoB, 2, 'foto B')}</div></div></div>`;
    },
    mount: (el, p, c) => { const t = setTimeout(c.ready, 2400); return () => clearTimeout(t); },
  };

  /* ============================================================ ESTRADA */
  P.drive = {
    label: 'Estrada noturna (carro)', mood: 'none',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area'), T('hint', 'Dica'), T('carColor', 'Cor do carro', 'color')],
    def: { kicker: 'capítulo da estrada', title: 'Com você, qualquer estrada vira destino', text: 'Eu sei o quanto você ama carros.\nEu amo o jeito que seus olhos brilham quando um passa na rua.\nSe a vida é uma estrada, eu quero dividir o banco do passageiro com você.', hint: 'segure a tela para acelerar', carColor: '#8b3dff' },
    render: (p) => `<div class="dr"><canvas class="dr-cv"></canvas>
      <div class="dr-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="dr-text rv" ${d(0.5)}>${fmt(p.text)}</p></div>
      <div class="dr-car"><div class="dr-beam"></div>${U.carSVG(p.carColor || '#8b3dff')}<div class="dr-flame"></div><div class="dr-smoke"></div></div>
      <p class="hint dr-hint rv" ${d(1.4)}>${fmt(p.hint)}</p></div>`,
    mount(el, p, c) {
      const scene = new FX.DriveScene(el.querySelector('.dr-cv')), root = el.querySelector('.dr'), car = el.querySelector('.dr-car');
      let boosted = false;
      const down = (e) => { if (e.target.closest('button')) return; boosted = true; scene.target = 3.6; car.classList.add('boost'); Sfx.engine(2, 60, 260, 0.2); };
      const up = () => { if (!boosted) return; boosted = false; scene.target = 1; car.classList.remove('boost'); };
      root.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      const smoke = setInterval(() => { const r = car.getBoundingClientRect(); if (boosted && FX.top) FX.top.smoke(r.left + r.width * 0.04, r.top + r.height * 0.7, '216,180,255', { vx: -80, s: 8, a: 0.4 }); }, 70);
      const t = setTimeout(c.ready, 3200);
      return () => { scene.destroy(); clearInterval(smoke); clearTimeout(t); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    },
  };

  /* ============================================================ IGNIÇÃO */
  P.ignition = {
    label: 'Ligar o motor (interativo)', mood: 'calm', gate: true,
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area'), T('btn', 'Texto do botão'), T('ok', 'Texto ao ligar')],
    def: { kicker: 'antes de continuar', title: 'Ligue o motor', text: 'Segure o botão até o ponteiro chegar na zona vermelha.\nA próxima parte do livro só abre com o motor roncando.', btn: 'START', ok: 'motor ligado. vamos?' },
    render(p) {
      let ticks = '', nums = '';
      for (let i = 0; i <= 8; i++) {
        const a = -225 + i * (270 / 8);
        ticks += `<g transform="rotate(${a} 150 150)"><rect x="147.500" y="38" width="5" height="18" rx="1.500" fill="${i >= 6 ? '#ff2c5a' : '#e9d5ff'}"/></g>`;
        const r = 104, rad = (a * Math.PI) / 180;
        nums += `<text x="${150 + r * Math.cos(rad)}" y="${155 + r * Math.sin(rad)}" text-anchor="middle" font-size="16" fill="${i >= 6 ? '#ff6b8b' : '#d8b4fe'}" font-family="Cinzel,serif">${i}</text>`;
      }
      let mt = '';
      for (let i = 0; i < 64; i++) { if (i % 8) { const a = -225 + i * (270 / 64); mt += `<g transform="rotate(${a} 150 150)"><rect x="149" y="40" width="2" height="8" fill="#a78bda" opacity=".6"/></g>`; } }
      return `<div class="ig"><div class="ig-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div>
        <div class="ig-dash rv rv-zoom" ${d(0.6)}>
          <svg class="tach" viewBox="0 0 300 300"><circle cx="150" cy="150" r="146" fill="#0b0615" stroke="#6d3bb8" stroke-width="3"/><circle cx="150" cy="150" r="136" fill="none" stroke="#2a1650" stroke-width="2"/>
            <path d="M239 61A126 126 0 0 1 276 150" stroke="#ff2c5a" stroke-width="5" fill="none" opacity=".55" transform="rotate(0)"/>${mt}${ticks}${nums}
            <text x="150" y="196" text-anchor="middle" fill="#a78bda" font-size="11" letter-spacing="3" font-family="Cinzel,serif">x1000 RPM</text>
            <g class="needle" style="transform-origin:150px 150px"><path d="M150 150L146 150 150 52 154 150z" fill="#ff3d71"/><circle cx="150" cy="150" r="11" fill="#1a0d33" stroke="#c084fc" stroke-width="3"/></g></svg>
          <button class="ig-btn" aria-label="ligar"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#2a1650" stroke-width="5"/><circle class="ig-ring" cx="50" cy="50" r="46" fill="none" stroke="#c084fc" stroke-width="5" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="289" transform="rotate(-90 50 50)"/></svg><span>${fmt(p.btn)}</span></button></div>
        <p class="ig-ok"></p></div>`;
    },
    mount(el, p, c) {
      const btn = el.querySelector('.ig-btn'), ring = el.querySelector('.ig-ring'), needle = el.querySelector('.needle'), ok = el.querySelector('.ig-ok'), root = el.querySelector('.ig');
      let prog = 0, hold = false, done = false, raf, last = performance.now(), nt = 0, snd = 0;
      const setN = (v) => (needle.style.transform = `rotate(${-225 + v * (270 / 8)}deg)`);
      setN(0);
      const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!done) {
          prog = clamp(prog + (hold ? dt / 1.8 : -dt / 0.7), 0, 1);
          ring.style.strokeDashoffset = 289 * (1 - prog);
          nt = prog * 7.4 + (hold ? Math.sin(now / 40) * 0.12 : 0); setN(nt);
          if (hold && now - snd > 650) { snd = now; Sfx.engine(0.9, 50 + prog * 60, 110 + prog * 190, 0.1 + prog * 0.1); }
          if (prog >= 1) {
            done = true; setN(8); root.classList.add('on'); Sfx.engine(2.2, 90, 330, 0.28); setTimeout(() => Sfx.boom(), 100);
            ok.textContent = U.plain(p.ok); ok.classList.add('show');
            FX.top.confetti(innerWidth / 2, innerHeight * 0.5, 60);
            c.unlock();
            setTimeout(() => { setN(1.1); c.next(); }, 2300);
          }
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const dn = (e) => { e.preventDefault(); Sfx.init(); hold = true; btn.classList.add('hold'); };
      const up = () => { hold = false; btn.classList.remove('hold'); };
      btn.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
      return () => { cancelAnimationFrame(raf); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    },
  };

  /* ============================================================ DRIFT */
  P.drift = {
    label: 'Arena de drift (carros roxos)', mood: 'none',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area'), T('hint', 'Dica'), T('colors', 'Cores dos carros (uma por linha, #hex)', 'strings')],
    def: { kicker: 'noite de pista', title: 'Segura firme', text: 'Três carros, uma pista vazia e você no comando.', hint: 'toque na pista e o carro roxo vem derrapar até você', colors: ['#9b4dff', '#7b2cff', '#c084fc'] },
    render: (p) => `<div class="df"><canvas class="df-cv"></canvas><div class="df-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div><p class="hint df-hint rv" ${d(1)}>${fmt(p.hint)}</p></div>`,
    mount(el, p, c) {
      const cols = (p.colors && p.colors.length ? p.colors : ['#9b4dff']).filter((x) => /^#[0-9a-f]{3,6}$/i.test(x.trim())).map((x) => x.trim());
      const arena = new FX.DriftArena(el.querySelector('.df-cv'), cols.length ? cols : ['#9b4dff']);
      const t = setTimeout(() => { Sfx.engine(1.6, 70, 240, 0.12, 'pass'); c.ready(); }, 1500);
      return () => { arena.destroy(); clearTimeout(t); };
    },
  };

  /* ============================================================ HISTÓRIA (site-colagem) */
  P.story = {
    label: 'Nossa história (colagem estilo site)', mood: 'lily', light: true,
    fields: [T('place', 'Local / linha pequena'), T('title', 'Título grande'), T('quote', 'Frase', 'area'), T('rows', 'Linhas de detalhe', 'list', { item: 'Linha', of: [T('l', 'Esquerda'), T('r', 'Direita')] }),
      T('body', 'Texto principal', 'area'), T('sign', 'Assinatura'), T('dayName', 'Dia da semana'), T('num', 'Número'), T('lyric', 'Trecho de música/frase', 'area'), T('items', 'Itens com ícone (um por linha)', 'strings'),
      T('bigPhoto', 'Foto grande', 'image'), T('thumbs', 'Miniaturas', 'list', { item: 'Miniatura', of: [T('src', 'Foto', 'image'), T('cap', 'Legenda')] }),
      T('dayLabel', 'Título da faixa'), T('tabs', 'Abas (uma por linha)', 'strings'),
      T('boardTitle', 'Título do quadro'), T('boardPhoto', 'Foto do quadro', 'image'),
      T('linksTitle', 'Título: lista 1'), T('links', 'Lista 1', 'strings'), T('firstTitle', 'Título: lista 2'), T('first', 'Lista 2', 'strings'), T('goalsTitle', 'Título: lista 3'), T('goals', 'Lista 3', 'strings'),
      T('memTitle', 'Título: memórias'), T('memories', 'Memórias', 'list', { item: 'Memória', of: [T('src', 'Foto', 'image'), T('cap', 'Legenda')] }),
      T('poolTitle', 'Título: palavras'), T('pool', 'Palavras para você', 'list', { item: 'Grupo', of: [T('code', 'Código'), T('name', 'Nome'), T('words', 'Palavras (uma por linha)', 'strings')] }), T('footer', 'Rodapé')],
    def: {
      place: 'NOSSA CIDADE · NOSSA HISTÓRIA', title: 'NOSSO CAPÍTULO', quote: 'Eu sou a pessoa que você acha que eu sou, a pessoa que você diz que eu sou, a pessoa que você me faz ser.',
      rows: [{ l: 'MOMENTOS', r: 'INFINITOS' }, { l: 'SAUDADE', r: 'SEMPRE' }],
      body: 'Bom dia pra mulher da minha vida. Às vezes me surpreendo com a rapidez com que o tempo passa quando estou perto de você.\nTe digo isso toda hora, mas é a verdade: não existe nada melhor do que acordar e ver suas mensagens.\nObrigado por se interessar pelas minhas coisas, pelo que eu gosto e pelo que eu não gosto.\nTenho muitas coisas pra agradecer. Te amo muito.',
      sign: '{{eu}}', dayName: 'SÁBADO', num: '03.', lyric: 'noites e noites\nque a gente adormece juntos', items: ['Nossa música', 'Nosso lugar', 'Nossa lembrança'],
      bigPhoto: '', thumbs: [{ src: '', cap: 'MAI.' }, { src: '', cap: 'JUN.' }, { src: '', cap: 'JUL.' }],
      dayLabel: "NOSSO DIA · 003", tabs: ['BELEZA', 'DETALHES', 'ESTILO', 'VIDA', 'SONHOS'],
      boardTitle: 'QUADRO DE SETEMBRO', boardPhoto: '', linksTitle: 'LINKS', links: ['ENCONTRO', 'LEITURAS', 'VIAGEM DOS SONHOS', 'PIQUENIQUE COM BOLO'],
      firstTitle: 'NOSSAS PRIMEIRAS FOTOS', first: ['EM CASA (CAMA E ESPELHO)', 'ME BEIJA', 'DE MÃOS DADAS', 'RINDO'], goalsTitle: 'METAS DE MENSAGENS', goals: ['FOTOS NO STORY', 'UM VÍDEO JUNTOS'],
      memTitle: 'MEMÓRIAS', memories: [{ src: '', cap: 'AML82A MERAKI' }, { src: '', cap: 'BTH24S EUNOMIA' }, { src: '', cap: 'ALD04K LIMERÊNCIA' }, { src: '', cap: 'SGW89F VIRAGO' }],
      poolTitle: 'PALAVRAS PRA VOCÊ', pool: [{ code: 'AML82A', name: 'MERAKI', words: ['ALMA', 'CRIATIVIDADE', 'AMOR'] }, { code: 'BTH24S', name: 'EUNOMIA', words: ['PURO', 'BELO', 'PENSAMENTO'] }, { code: 'ALD04K', name: 'LIMERÊNCIA', words: ['INVOLUNTÁRIA', 'ROMÂNTICA', 'ATRAÇÃO'] }, { code: 'SGW89F', name: 'VIRAGO', words: ['FORTE E BRAVA', 'MULHER GUERREIRA', 'EXEMPLAR E HEROICA'] }],
      footer: '© NOSSO LIVRO · TODOS OS DIREITOS RESERVADOS',
    },
    render(p) {
      const li = (a) => (a || []).map((x) => `<li>${fmt(x)}</li>`).join('');
      return `<div class="st scroll">
      <div class="st-top">
        <figure class="st-main rv rv-l"><div class="st-frame">${photo(p.bigPhoto, 0, 'foto grande')}</div><span class="st-v l">${fmt(p.place)}</span></figure>
        <div class="st-info">
          <p class="st-place rv">${fmt(p.place)}</p>
          <h2 class="st-title rv" ${d(0.2)}>${fmt(p.title)}</h2>
          <p class="st-quote rv" ${d(0.3)}>${fmt(p.quote)}</p>
          ${(p.rows || []).map((r) => `<div class="st-row rv" ${d(0.4)}><span>${fmt(r.l)}</span><span>${fmt(r.r)}</span></div>`).join('')}
          <p class="st-body rv" ${d(0.6)}>${fmt(p.body)}</p><p class="st-sign rv" ${d(0.7)}>${fmt(p.sign)}</p>
          <div class="st-day rv" ${d(0.8)}><span>${fmt(p.dayName)}</span><b>✕</b></div>
          <p class="st-num rv" ${d(0.9)}>${fmt(p.num)}</p><p class="st-lyric rv" ${d(1)}>${fmt(p.lyric)}</p>
          <ul class="st-icons rv" ${d(1.1)}>${(p.items || []).map((x, i) => `<li>${U.icon(['calendar', 'search', 'file'][i % 3])}<span>${fmt(x)}</span></li>`).join('')}</ul>
        </div>
        <div class="st-thumbs rv" ${d(0.8)}>${(p.thumbs || []).map((t, i) => `<figure><div class="st-th">${photo(t.src, i + 1, 'foto')}</div><figcaption>${fmt(t.cap)}</figcaption></figure>`).join('')}</div>
      </div>
      <div class="st-bar rv"><h3>${fmt(p.dayLabel)}</h3><nav>${(p.tabs || []).map((x) => `<span>${fmt(x)}</span>`).join('')}</nav></div>
      <div class="st-cols">
        <aside>
          <h4 class="bar rv">${fmt(p.boardTitle)}</h4><div class="st-board rv">${photo(p.boardPhoto, 2, 'quadro')}</div>
          <h4 class="bar rv">${fmt(p.linksTitle)}</h4><ul class="st-list rv">${li(p.links)}</ul>
          <h4 class="bar rv">${fmt(p.firstTitle)}</h4><ul class="st-list rv">${li(p.first)}</ul>
          <h4 class="bar rv">${fmt(p.goalsTitle)}</h4><ul class="st-list rv">${li(p.goals)}</ul>
        </aside>
        <section>
          <h4 class="st-mem rv">${fmt(p.memTitle)} <span>00</span></h4>
          <div class="st-memgrid">${(p.memories || []).map((m, i) => `<figure class="rv" ${d(0.1 * i)}>${photo(m.src, i, 'memória')}<figcaption>${U.icon('file')} ${fmt(m.cap)}</figcaption></figure>`).join('')}</div>
          <h4 class="bar rv">${fmt(p.poolTitle)}</h4>
          <div class="st-pool rv">${(p.pool || []).map((g) => `<div><b>${fmt(g.code)}: ${fmt(g.name)}</b><ul>${li(g.words)}</ul></div>`).join('')}</div>
        </section>
      </div>
      <footer class="st-foot">${fmt(p.footer)}</footer>
      <svg class="st-x" viewBox="0 0 120 140"><path d="M10 10C40 50 70 90 112 132M108 12C80 50 40 92 8 130" stroke="#1a0b2e" stroke-width="13" stroke-linecap="round" fill="none"/></svg></div>`;
    },
    mount: (el, p, c) => { const t = setTimeout(c.ready, 3000); return () => clearTimeout(t); },
  };

  /* ============================================================ CHAT / PLAYER */
  P.chat = {
    label: 'Mensagens + player (azul/lilás)', mood: 'calm', light: true,
    fields: [T('a', 'Título (linha 1)'), T('b', 'Título (linha 2, script)'), T('mailTo', 'E-mail: Para'), T('mailSubject', 'E-mail: Assunto'), T('mailBody', 'E-mail: Corpo', 'area'), T('mailFrom', 'E-mail: Assinatura'),
      T('photo1', 'Foto 1', 'image'), T('photo2', 'Foto 2', 'image'), T('input', 'Mensagem sendo digitada'),
      T('messages', 'Conversa', 'list', { item: 'Mensagem', of: [T('who', 'Quem', 'select', { opts: ['me', 'her'] }), T('text', 'Texto')] }),
      T('songTitle', 'Música'), T('songArtist', 'Artista'), T('songSub', 'Subtítulo'), T('dictWord', 'Dicionário: palavra'), T('dictPron', 'Pronúncia'), T('dictType', 'Classe'), T('dictDef', 'Definição', 'area'), T('dictMark', 'Trecho destacado')],
    def: {
      a: 'VOCÊ É MEU', b: 'Tudo', mailTo: 'Minha lua', mailSubject: 'Nosso tempo juntos',
      mailBody: 'Hoje eu celebro essa história linda que começou há um tempo, cheia de risos, calor e amor. Obrigado por ser minha paz, minha força e meu sorriso. Cada dia ao seu lado me mostra como é bom amar e ser amado.', mailFrom: 'Com todo o amor,\n{{eu}}',
      photo1: '', photo2: '', input: 'quero te beijar..',
      messages: [{ who: 'her', text: 'Posso te ligar?' }, { who: 'me', text: 'Tô ouvindo música, mas não tá bastando' }, { who: 'her', text: 'Quero ouvir sua voz 💜' }],
      songTitle: 'nossa música', songArtist: 'a que toca quando penso em você', songSub: '0 defeitos e tudo mais.',
      dictWord: 'alma gêmea', dictPron: '/ˈaw.ma ˈʒẽ.mja/', dictType: 'substantivo', dictDef: 'pessoa idealmente combinada com outra, como um grande amigo ou parceiro romântico.', dictMark: 'grande amigo',
    },
    render: (p) => `<div class="ch scroll">
      <h2 class="ch-title rv"><span>${fmt(p.a)}</span><em>${fmt(p.b)}</em></h2>
      <div class="ch-grid">
        <div class="ch-mail rv" ${d(0.2)}><span class="ch-seal">${U.icon('heart')}</span>
          <div class="ch-l"><i>Para:</i><span class="chip">${fmt(p.mailTo)}</span></div><div class="ch-l"><i>Assunto:</i><span>${fmt(p.mailSubject)}</span></div>
          <p class="ch-mb" data-type>${fmt(p.mailBody)}</p><div class="ch-foot"><span>${fmt(p.mailFrom)}</span><b>☆</b></div></div>
        <div class="ch-ph rv rv-r" ${d(0.4)}>${photo(p.photo1, 0, 'foto 1')}</div>
        <div class="ch-slider rv" ${d(0.5)}><span>${U.icon('hourglass')}</span><input type="range" min="0.4" max="3" step="0.1" value="1" aria-label="velocidade"><span>${U.icon('bolt')}</span></div>
        <div class="ch-input rv" ${d(0.6)}><b>＋</b><div class="ch-typed" data-t="${esc(U.plain(p.input))}"></div><i>↑</i></div>
        <div class="ch-song rv" ${d(0.7)}><div class="ch-art">${U.icon('vinyl')}</div><div><b>${fmt(p.songTitle)}</b><small>${fmt(p.songArtist)}</small><small class="mut">${fmt(p.songSub)}</small></div><span>›</span></div>
        <ul class="ch-menu rv" ${d(0.8)}><li>Compartilhar música… ${U.icon('envelope')}</li><li>Ver álbum ${U.icon('music')}</li></ul>
        <div class="ch-msgs"></div>
        <div class="ch-ph2 rv rv-l" ${d(0.9)}>${photo(p.photo2, 1, 'foto 2')}</div>
        <div class="ch-dict rv" ${d(1)}><h5>Dicionário</h5><div class="ch-search">Buscar uma palavra</div>
          <p class="dw">${fmt(p.dictWord)}</p><p class="dp">${fmt(p.dictPron)}</p><p class="dt">${fmt(p.dictType)}</p>
          <p class="dd">${esc(U.plain(p.dictDef)).replace(esc(U.plain(p.dictMark || '§')), `<mark>${esc(U.plain(p.dictMark))}</mark>`)}</p>
          <div class="ch-pop"><span>Copiar</span><span>Buscar</span><span>Compartilhar…</span></div></div>
      </div></div>`,
    mount(el, p, c) {
      const tm = [], msgs = el.querySelector('.ch-msgs'), typed = el.querySelector('.ch-typed');
      const body = el.querySelector('[data-type]'), slider = el.querySelector('input[type=range]');
      slider.addEventListener('input', () => { FX.bg.speed = +slider.value; Sfx.pop(300 + slider.value * 200); });
      tm.push(setTimeout(() => { c.cancel = U.typewriter(body, 18); }, 900));
      tm.push(setTimeout(() => { let i = 0; const s = typed.dataset.t; const iv = setInterval(() => { typed.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(iv); }, 90); tm.push(iv); }, 1400));
      (p.messages || []).forEach((m, i) => {
        tm.push(setTimeout(() => {
          const b = U.el(`<div class="msg ${m.who === 'me' ? 'me' : 'her'}"><span class="dots"><i></i><i></i><i></i></span></div>`);
          msgs.appendChild(b); requestAnimationFrame(() => b.classList.add('show'));
          tm.push(setTimeout(() => { b.innerHTML = fmt(m.text); Sfx.pop(m.who === 'me' ? 720 : 520); }, 900));
        }, 2200 + i * 2300));
      });
      tm.push(setTimeout(c.ready, 2200 + (p.messages || []).length * 2300 + 800));
      return () => { tm.forEach((t) => { clearTimeout(t); clearInterval(t); }); c.cancel && c.cancel(); FX.bg.speed = 1; };
    },
  };

  /* ============================================================ TAROT */
  P.tarot = {
    label: 'Carta de tarô + espelho', mood: 'ritual',
    fields: [T('kicker', 'Linha pequena'), T('prompt', 'Texto de convite'), T('no', 'Número da carta'), T('name', 'Nome da carta'), T('quoteA', 'Frase 1'), T('quoteB', 'Frase 2'), T('poem', 'Poema / texto', 'area'), T('final', 'Frase final'), T('photo', 'Foto no espelho', 'image')],
    def: { kicker: 'uma carta foi sorteada', prompt: 'toque na carta', no: 'VI', name: 'OS ENAMORADOS', quoteA: 'Amar você é destino.', quoteB: 'Somos união eterna.', poem: 'Desde que te vi, soube que minha alma já te procurava em outras vidas.\nSeu nome virou minha oração favorita e seu sorriso, minha razão de ficar.\nComo uma lua que sempre volta pra mesma noite, eu volto pra você, e sempre voltarei.', final: 'você é a magia que eu escolhi.', photo: '' },
    render: (p) => `<div class="tr"><div class="tr-moon"></div><span class="tr-orn a">${U.icon('sparkle')}</span><span class="tr-orn b">${U.icon('moon')}</span>
      <p class="kicker rv">${fmt(p.kicker)}</p>
      <div class="tr-stage"><div class="tr-card rv rv-zoom" ${d(0.3)}><div class="tr-inner">
        <div class="tr-back"><svg viewBox="-60 -60 120 120">${U.lilyInner()}</svg></div>
        <div class="tr-front">${tarotFront(p.no, p.name)}</div></div></div>
        <div class="tr-mirror rv" ${d(0.6)}><div class="tr-mfr">${photo(p.photo, 0, 'sua foto')}</div></div></div>
      <p class="hint tr-prompt">${fmt(p.prompt)}</p>
      <div class="tr-text"><p class="tr-qa">${fmt(p.quoteA)}</p><p class="tr-qb">${fmt(p.quoteB)}</p><p class="tr-poem">${fmt(p.poem)}</p><p class="tr-final">${fmt(p.final)}</p></div></div>`,
    mount(el, p, c) {
      const card = el.querySelector('.tr-card'), poem = el.querySelector('.tr-poem'), root = el.querySelector('.tr');
      let done = false, cancel;
      card.addEventListener('click', () => {
        if (done) return; done = true; card.classList.add('flipped'); Sfx.flip(); setTimeout(() => Sfx.chime([523, 659, 784, 1047, 1319]), 450); Sfx.whisper();
        root.classList.add('open'); FX.top.confetti(innerWidth / 2, innerHeight * 0.35, 28);
        setTimeout(() => { cancel = U.typewriter(poem, 26, () => { root.classList.add('fin'); c.ready(); }); }, 1700);
      });
      return () => cancel && cancel();
    },
  };
  function tarotFront(no, name) {
    return `<svg viewBox="0 0 240 380" class="tr-art"><defs><mask id="cm${U._n}"><rect x="-80" y="-80" width="160" height="160" fill="#fff"/><circle cx="16" r="38" fill="#000"/></mask></defs>
      <rect x="6" y="6" width="228" height="368" rx="12" fill="#150510" stroke="#c9a7ff" stroke-width="2.500"/><rect x="15" y="15" width="210" height="350" rx="7" fill="none" stroke="#c9a7ff" stroke-opacity=".45"/>
      <text x="120" y="46" text-anchor="middle" fill="#e9d5ff" font-family="Cinzel,serif" font-size="20" letter-spacing="4">${esc(no)}</text>
      <g transform="translate(120 190)"><circle r="92" fill="none" stroke="#a855f7" stroke-opacity=".55"/><circle r="76" fill="none" stroke="#a855f7" stroke-opacity=".3" stroke-dasharray="3 6"/>
        <g transform="translate(-40 0)"><circle r="40" fill="#e9d5ff" mask="url(#cm${U._n})" transform="scale(1)"/></g>
        <g transform="translate(40 0) scale(-1 1)"><circle r="40" fill="#f0abfc" mask="url(#cm${U._n})"/></g>
        <g transform="scale(.3)">${U.lilyInner()}</g>
        ${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a}) translate(0 -92)" d="M0-7C1 -2 3 0 7 0 3 1 1 3 0 7-1 3-3 1-7 0-3 0-1-2 0-7z" fill="#fde68a"/>`).join('')}</g>
      <path d="M40 300H200" stroke="#c9a7ff" stroke-opacity=".6"/><text x="120" y="334" text-anchor="middle" fill="#e9d5ff" font-family="Cinzel,serif" font-size="15" letter-spacing="3">${esc(U.plain(name))}</text></svg>`;
  }

  /* ============================================================ RITUAL */
  P.ritual = {
    label: 'Ritual paranormal (círculo)', mood: 'ritual', gate: true,
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('intro', 'Introdução', 'area'), T('hint', 'Dica'),
      T('symbols', 'Símbolos (5 recomendado)', 'list', { item: 'Símbolo', of: [T('name', 'Nome'), T('icon', 'Ícone', 'select', { opts: ['heart', 'skull', 'eye', 'bolt', 'ghost', 'flame', 'moon', 'star', 'key', 'rose', 'crown', 'bat', 'spiral'] }), T('text', 'Texto', 'area')] }), T('done', 'Mensagem final do ritual', 'area')],
    def: {
      kicker: 'o outro lado', title: 'O Ritual', intro: 'Existem coisas que a razão não explica.\nAcenda os cinco símbolos para completar o ritual.', hint: 'toque em cada símbolo',
      symbols: [
        { name: 'SANGUE', icon: 'heart', text: 'Pulsa mais forte quando você chega. Tudo em mim tem o seu ritmo.' },
        { name: 'MORTE', icon: 'skull', text: 'O fim de quem eu era antes de te conhecer. Você me fez recomeçar.' },
        { name: 'CONHECIMENTO', icon: 'eye', text: 'Quero te decifrar por inteiro: cada segredo, cada riso, cada silêncio.' },
        { name: 'ENERGIA', icon: 'bolt', text: 'Você é a eletricidade dos meus dias. Perto de você eu nunca fico sem força.' },
        { name: 'MEDO', icon: 'ghost', text: 'Só tenho medo de um mundo sem você. De resto, ao seu lado eu enfrento tudo.' },
      ],
      done: 'O ritual está completo.\nO que existe entre nós nenhum mundo explica, e nenhum mundo desfaz.',
    },
    render(p) {
      const S = p.symbols || [], n = S.length || 1, R = 138;
      const pos = S.map((s, i) => { const a = (-90 + (i * 360) / n) * (Math.PI / 180); return [Math.cos(a) * R, Math.sin(a) * R]; });
      let lines = '';
      for (let i = 0; i < n; i++) { const a = pos[i], b = pos[(i + 2) % n]; lines += `<line class="rt-ln" data-a="${i}" data-b="${(i + 2) % n}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
      let runes = '';
      for (let i = 0; i < 48; i++) { const a = (i / 48) * 360; runes += `<g transform="rotate(${a}) translate(0 -176)"><rect width="2" height="${i % 4 ? 5 : 10}" x="-1" fill="#c084fc" opacity=".7"/></g>`; }
      return `<div class="rt"><div class="rt-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rt-title rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rt-intro rv" ${d(0.4)}>${fmt(p.intro)}</p></div>
        <div class="rt-circle rv rv-zoom" ${d(0.5)}><svg viewBox="-200 -200 400 400">
          <g class="rt-spin"><circle r="190" fill="none" stroke="#a855f7" stroke-width="1.500"/><circle r="182" fill="none" stroke="#a855f7" stroke-opacity=".5" stroke-dasharray="2 7"/>${runes}</g>
          <g class="rt-spin2"><circle r="160" fill="none" stroke="#7c3aed" stroke-opacity=".6" stroke-dasharray="14 8"/></g>
          <circle r="112" fill="none" stroke="#a855f7" stroke-opacity=".25"/>${lines}
          ${S.map((s, i) => `<g class="rt-node" data-i="${i}" transform="translate(${pos[i][0]} ${pos[i][1]})" tabindex="0" role="button" aria-label="${esc(s.name)}"><circle class="rt-halo" r="42"/><circle class="rt-c" r="30"/><g transform="translate(-14 -14) scale(1.17)" class="rt-ic" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${U.ICONS[s.icon] || U.ICONS.star}</g></g>`).join('')}
          <g class="rt-core"><circle r="26" fill="#14031f" stroke="#c084fc"/><g transform="translate(-14 -14) scale(1.17)" fill="none" stroke="#e9d5ff" stroke-width="1.5">${U.ICONS.spiral}</g></g></svg></div>
        <div class="rt-info"><p class="rt-name"></p><p class="rt-text"></p></div><p class="hint rt-hint">${fmt(p.hint)}</p>
        <div class="rt-done"><p></p></div><span class="candle l"><i></i></span><span class="candle r"><i></i></span></div>`;
    },
    mount(el, p, c) {
      const S = p.symbols || [], lit = new Set(), root = el.querySelector('.rt'), name = el.querySelector('.rt-name'), text = el.querySelector('.rt-text'), done = el.querySelector('.rt-done p');
      let cancel, cancel2;
      el.querySelectorAll('.rt-node').forEach((nd) => {
        const act = () => {
          const i = +nd.dataset.i; if (!S[i]) return;
          Sfx.init(); Sfx.chime([196 * (1 + i * 0.12), 294 * (1 + i * 0.12)], 0.2, 0.12); Sfx.whisper();
          nd.classList.add('lit'); lit.add(i);
          el.querySelectorAll('.rt-ln').forEach((l) => { if (lit.has(+l.dataset.a) && lit.has(+l.dataset.b)) l.classList.add('on'); });
          name.textContent = U.plain(S[i].name); text.textContent = U.plain(S[i].text); text.classList.remove('f'); void text.offsetWidth; text.classList.add('f');
          const b = nd.getBoundingClientRect(); for (let k = 0; k < 14; k++) FX.top.spark(b.left + b.width / 2, b.top + b.height / 2, pick(['#e9d5ff', '#ff6fae', '#c084fc']), { sp: rand(40, 160), g: -20 });
          if (lit.size >= S.length) {
            setTimeout(() => {
              root.classList.add('complete'); Sfx.boom(); Sfx.engine(1.4, 40, 90, 0.2); FX.top.confetti(innerWidth / 2, innerHeight * 0.4, 50);
              name.textContent = ''; text.textContent = ''; done.innerHTML = fmt(p.done);
              cancel2 = U.typewriter(done, 34, () => { c.unlock(); c.ready(); });
            }, 900);
          }
        };
        nd.addEventListener('click', act); nd.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') act(); });
      });
      return () => { cancel && cancel(); cancel2 && cancel2(); };
    },
  };

  /* ============================================================ JARDIM DE LÍRIOS */
  P.lilies = {
    label: 'Jardim de lírios roxos (interativo)', mood: 'lily',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area'), T('goal', 'Quantos lírios plantar', 'number'), T('doneText', 'Texto ao completar', 'area'), T('hint', 'Dica')],
    def: { kicker: 'seu jardim', title: 'Lírios roxos', text: 'Eu sei que você ama lírios.\nPlante alguns aqui. Cada um é um motivo pra eu te escolher de novo.', goal: 7, doneText: 'Um jardim inteiro só pra você.\nE ainda assim, nenhuma flor é mais bonita que você.', hint: 'toque no jardim para plantar' },
    render: (p) => `<div class="ll"><div class="ll-moon"></div><div class="ll-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div>
      <div class="ll-field"></div><div class="ll-ground"></div><div class="ll-count"><b>0</b> / <span>${+p.goal || 7}</span></div>
      <p class="hint ll-hint">${fmt(p.hint)}</p><p class="ll-done"></p></div>`,
    mount(el, p, c) {
      const field = el.querySelector('.ll-field'), cnt = el.querySelector('.ll-count b'), done = el.querySelector('.ll-done'), goal = +p.goal || 7;
      let n = 0, finished = false, cancel;
      const plant = (x, y, silent) => {
        const H = field.clientHeight, s = rand(0.85, 1.15), w = 130 * s, hh = (H - y) / s + 64;
        const box = U.el(`<div class="lily-pl" style="left:${x}px;width:${w}px;height:${hh * s}px">${U.lilySide(Math.max(140, hh))}</div>`);
        field.appendChild(box);
        if (!silent) { Sfx.pop(480 + Math.random() * 300); for (let i = 0; i < 8; i++) FX.top.petal(field.getBoundingClientRect().left + x, field.getBoundingClientRect().top + y, { vx: rand(-60, 60), vy: rand(-60, 20), g: 60, s: rand(5, 9), life: 2.5 }); }
        n++; cnt.textContent = n;
        if (n >= goal && !finished && !silent) {
          finished = true; Sfx.chime([523, 659, 784, 1047, 1319, 1568]); FX.top.confetti(innerWidth / 2, innerHeight * 0.4, 40); done.innerHTML = fmt(p.doneText); el.querySelector('.ll').classList.add('fin'); c.unlock(); c.ready();
        }
      };
      field.addEventListener('pointerdown', (e) => { const r = field.getBoundingClientRect(); plant(e.clientX - r.left, clamp(e.clientY - r.top, field.clientHeight * 0.28, field.clientHeight - 10)); });
      const tm = [];
      [[0.15, 0.62], [0.82, 0.58], [0.3, 0.78], [0.66, 0.74], [0.5, 0.66]].forEach(([fx, fy], i) => tm.push(setTimeout(() => { if (field.clientHeight) { plant(fx * field.clientWidth, fy * field.clientHeight, true); } }, 700 + i * 350)));
      const t = setTimeout(() => { if (!finished) c.ready(); }, 4000);
      return () => { tm.forEach(clearTimeout); clearTimeout(t); cancel && cancel(); };
    },
  };

  /* ============================================================ GALERIA POLAROID */
  P.gallery = {
    label: 'Galeria de polaroids (arrastar)', mood: 'lily',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area'), T('hint', 'Dica'), T('photos', 'Fotos', 'list', { item: 'Foto', of: [T('src', 'Foto', 'image'), T('cap', 'Legenda')] })],
    def: { kicker: 'varal de memórias', title: 'Momentos', text: 'Cada foto é um pedaço do que a gente viveu.', hint: 'arraste as fotos · toque para ampliar', photos: [{ src: '', cap: 'primeiro encontro' }, { src: '', cap: 'nossa risada' }, { src: '', cap: 'aquele dia' }, { src: '', cap: 'sempre juntos' }, { src: '', cap: 'meu lugar favorito' }, { src: '', cap: 'você' }] },
    render: (p) => `<div class="gl"><div class="gl-lights"></div><div class="gl-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div>
      <div class="gl-board"></div><p class="hint gl-hint">${fmt(p.hint)}</p><div class="gl-lb"><button class="gl-x" aria-label="fechar">×</button><figure><img alt=""><figcaption></figcaption></figure></div></div>`,
    mount(el, p, c) {
      const board = el.querySelector('.gl-board'), ph = p.photos && p.photos.length ? p.photos : [{ src: '', cap: '' }], lb = el.querySelector('.gl-lb');
      const cols = innerWidth < 640 ? 2 : innerWidth < 1000 ? 3 : 4, rows = Math.ceil(ph.length / cols);
      board.style.minHeight = rows * (innerWidth < 640 ? 210 : 270) + 80 + 'px';
      const z = { v: 10 };
      ph.forEach((f, i) => {
        const col = i % cols, row = Math.floor(i / cols), s = Math.sin((i + 1) * 91.7), t = Math.cos((i + 1) * 47.3);
        const left = ((col + 0.5) / cols) * 100 + s * 4, top = row * (innerWidth < 640 ? 210 : 270) + 20 + t * 18, rot = s * 9;
        const node = U.el(`<div class="polaroid gl-p" style="left:${left}%;top:${top}px;--r:${rot}deg"><i class="tape"></i><div class="ph" data-bw><img src="${im(f.src, f.cap || 'foto', i)}" alt="" draggable="false"></div><span class="script">${fmt(f.cap)}</span></div>`);
        board.appendChild(node);
        setTimeout(() => node.classList.add('in'), 500 + i * 140);
        let sx, sy, ox, oy, moved = 0, drag = false;
        node.addEventListener('pointerdown', (e) => { drag = true; moved = 0; sx = e.clientX; sy = e.clientY; ox = node.offsetLeft; oy = node.offsetTop; node.style.zIndex = ++z.v; node.setPointerCapture(e.pointerId); node.classList.add('drag'); });
        node.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - sx, dy = e.clientY - sy; moved += Math.abs(dx) + Math.abs(dy) > 4 ? 1 : 0; node.style.left = ox + dx + 'px'; node.style.top = oy + dy + 'px'; });
        const end = () => { if (!drag) return; drag = false; node.classList.remove('drag'); if (moved < 2) { lb.querySelector('img').src = U.img(f.src, f.cap, i); lb.querySelector('figcaption').innerHTML = fmt(f.cap); lb.classList.add('on'); Sfx.pop(500); } else Sfx.flip(); };
        node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
      });
      lb.addEventListener('click', () => lb.classList.remove('on'));
      const t = setTimeout(c.ready, 2200 + ph.length * 120);
      return () => clearTimeout(t);
    },
  };

  /* ============================================================ VÍDEO */
  P.video = {
    label: 'Vídeo (moldura de museu)', mood: 'calm',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('video', 'Vídeo (arquivo, link do YouTube ou caminho)', 'video'), T('poster', 'Capa do vídeo', 'image'), T('plaque', 'Placa (texto da plaquinha)', 'area'), T('caption', 'Legenda')],
    def: { kicker: 'sessão especial', title: 'Um filme só nosso', video: '', poster: '', plaque: 'NOSSO FILME\n2026 · produção independente', caption: 'aperte o play, eu fiz isso pensando em você.' },
    render: (p) => `<div class="vd"><div class="vd-spot"></div><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2>
      <div class="vd-frame rv rv-zoom" ${d(0.4)}><div class="vd-in">${U.videoEl(p.video, p.poster)}</div></div>
      <div class="vd-plaque rv" ${d(0.8)}>${fmt(p.plaque)}</div><p class="vd-cap rv" ${d(1)}>${fmt(p.caption)}</p></div>`,
    mount: (el, p, c) => { const v = el.querySelector('video'); if (v) v.addEventListener('play', () => { const a = document.querySelector('audio'); a && !a.paused && a.pause(); }); const t = setTimeout(c.ready, 2000); return () => clearTimeout(t); },
  };

  /* ============================================================ ORNAMENTADA */
  const corner = `<svg viewBox="0 0 120 120" fill="none" stroke="#e8dcf7" stroke-width="1.600" stroke-linecap="round"><path d="M4 116V30C4 14 14 4 30 4h86"/><path d="M14 116V36c0-12 10-22 22-22h80"/><path d="M26 26c14 0 22 8 22 20 0 10-8 14-14 12-8-2-8-12 0-14M26 26c0 14 8 22 20 22M52 14c10 2 18 10 14 20M14 52c2 10 10 18 20 14"/><circle cx="26" cy="26" r="3" fill="#e8dcf7"/><path d="M60 8c4 6 4 10 0 14-4-4-4-8 0-14zM8 60c6 4 10 4 14 0-4-4-8-4-14 0z" fill="#e8dcf7" stroke="none"/></svg>`;
  P.ornate = {
    label: 'Ornamentada (preto + filigrana)', mood: 'lily',
    fields: [T('title', 'Título (script)'), T('p1', 'Parágrafo 1', 'area'), T('p2', 'Parágrafo 2', 'area'), T('p3', 'Parágrafo 3', 'area'), T('sign', 'Assinatura'), T('image', 'Imagem central (vazio = lírio)', 'image')],
    def: { title: 'Eu prometo…', p1: 'Te ofereço meu coração aberto e a palma da minha mão estendida. O que sinto é maior do que qualquer palavra que eu consiga escrever, mas eu tento, todo dia, em cada gesto.', p2: 'Quero ser quem te escuta, quem te respeita, quem te protege. Prometo carinho nos dias bons e paciência nos dias difíceis.', p3: 'Não sou perfeito com palavras, mas sou inteiro nas minhas atitudes.', sign: '{{eu}} & {{ela}}', image: '' },
    render: (p) => `<div class="or scroll"><i class="or-c a">${corner}</i><i class="or-c b">${corner}</i><i class="or-c c">${corner}</i><i class="or-c d">${corner}</i>
      <div class="or-in"><div class="or-swans rv">${U.icon('feather')}</div><h2 class="or-title rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.p1)}</p>
      <div class="or-box rv rv-zoom" ${d(0.7)}>${p.image ? `<img src="${esc(U.src(p.image))}" alt="">` : U.lilyBloom()}</div>
      <p class="or-sign rv" ${d(1)}>${fmt(p.sign)}</p><p class="rv" ${d(1.2)}>${fmt(p.p2)}</p><p class="rv" ${d(1.4)}>${fmt(p.p3)}</p></div></div>`,
    mount: (el, p, c) => { const t = setTimeout(() => { FX.top.petalRain(40, 3); c.ready(); }, 1500); return () => clearTimeout(t); },
  };

  /* ============================================================ FINAL */
  P.final = {
    label: 'A pergunta final', mood: 'lily',
    fields: [T('kicker', 'Linha pequena'), T('pre', 'Texto antes da pergunta', 'area'), T('title', 'A pergunta'), T('sub', 'Subtítulo'), T('yes', 'Botão SIM'), T('no', 'Botão NÃO'), T('taunts', 'Frases do botão NÃO (uma por linha)', 'strings'),
      T('afterTitle', 'Título depois do SIM'), T('afterText', 'Texto depois do SIM', 'area'), T('waText', 'Mensagem do WhatsApp (botão "Avisar")')],
    def: {
      kicker: 'última página', pre: 'Eu poderia escrever mais mil páginas e ainda assim faltariam palavras.\nEntão vou ser direto, do jeito mais sincero que eu sei:',
      title: 'Quer namorar comigo?', sub: 'prometo que a estrada vai ser a melhor parte', yes: 'SIM 💜', no: 'não',
      taunts: ['Tem certeza?', 'Pensa melhor… 🥺', 'Errou o botão, né?', 'Esse botão tá quebrado', 'Última chance!', 'Tá bom, vou ficar triste 💜', 'O SIM tá logo ali, ó'],
      afterTitle: 'Ela disse SIM!', afterText: 'Você acabou de me fazer a pessoa mais feliz do mundo.\nProcurei as palavras certas por todo o livro, e a resposta mais bonita foi a sua.\nAgora é com a gente: vamos escrever os próximos capítulos juntos. 💜', waText: 'Eu disse SIM! 💜',
    },
    render: (p) => `<div class="fn"><div class="fn-glow"></div><div class="fn-q">
      <p class="kicker rv">${fmt(p.kicker)}</p><p class="fn-pre rv" ${d(0.3)}>${fmt(p.pre)}</p>
      <h2 class="fn-title rv rv-zoom" ${d(1.2)}>${fmt(p.title)}</h2><p class="fn-sub rv" ${d(1.8)}>${fmt(p.sub)}</p>
      <div class="fn-btns rv" ${d(2.3)}><button class="fn-yes">${fmt(p.yes)}</button><button class="fn-no">${fmt(p.no)}</button></div></div>
      <div class="fn-a"><div class="fn-lily">${U.lilyBloom()}</div><h2 class="fn-at">${fmt(p.afterTitle)}</h2><p class="fn-ap"></p><p class="fn-date"></p><div class="fn-acts"><a class="fn-wa" target="_blank" rel="noopener">Avisar no WhatsApp</a><button class="fn-again">Reler o livro</button></div></div></div>`,
    mount(el, p, c) {
      const yes = el.querySelector('.fn-yes'), no = el.querySelector('.fn-no'), root = el.querySelector('.fn'), taunts = (p.taunts && p.taunts.length ? p.taunts : ['Tem certeza?']);
      let tries = 0, yesScale = 1, cancel;
      const dodge = (e) => {
        if (e && e.cancelable) e.preventDefault(); tries++; Sfx.pop(260 + tries * 30);
        const r = root.getBoundingClientRect(), bw = no.offsetWidth, bh = no.offsetHeight;
        no.classList.add('run'); no.style.left = rand(10, r.width - bw - 10) + 'px'; no.style.top = rand(r.height * 0.1, r.height - bh - 90) + 'px';
        no.textContent = U.plain(taunts[Math.min(tries - 1, taunts.length - 1)]);
        no.style.transform = `scale(${Math.max(0.5, 1 - tries * 0.06)})`;
        yesScale = Math.min(2.1, 1 + tries * 0.16); yes.style.transform = `scale(${yesScale})`;
      };
      no.addEventListener('pointerenter', dodge); no.addEventListener('pointerdown', dodge); no.addEventListener('click', (e) => e.preventDefault());
      const fire = () => {
        Sfx.init(); root.classList.add('yes'); try { localStorage.setItem('livro.said_yes', Date.now()); } catch (e) {}
        Sfx.chime([523, 659, 784, 988, 1319, 1568], 0.12, 0.14); Sfx.boom();
        for (let i = 0; i < 9; i++) setTimeout(() => { FX.top.firework(rand(innerWidth * 0.1, innerWidth * 0.9), rand(innerHeight * 0.12, innerHeight * 0.5)); Sfx.pop(300 + rand(0, 300)); }, i * 380);
        FX.top.petalRain(220, 4); for (let i = 0; i < 30; i++) setTimeout(() => FX.top.heart(rand(0, innerWidth), innerHeight + 10), i * 140);
        [0, 1, 2, 3].forEach((i) => setTimeout(() => { U.driveBy(['#9b4dff', '#7b2cff', '#c084fc', '#6d28d9'][i], 18 + i * 17, i % 2 ? -1 : 1, 1.8 + i * 0.25); }, 600 + i * 700));
        const ap = el.querySelector('.fn-ap'); ap.innerHTML = fmt(p.afterText);
        setTimeout(() => { cancel = U.typewriter(ap, 30); }, 1500);
        const dt = new Date(); el.querySelector('.fn-date').textContent = 'começamos oficialmente em ' + dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
        const num = ((window.SITE_CONTENT.meta || {}).whatsapp || '').replace(/\D/g, '');
        const wa = el.querySelector('.fn-wa'); if (num) wa.href = `https://wa.me/${num}?text=${encodeURIComponent(U.plain(p.waText))}`; else wa.style.display = 'none';
        c.hideNav();
      };
      yes.addEventListener('click', fire);
      el.querySelector('.fn-again').addEventListener('click', () => c.goTo(0));
      return () => cancel && cancel();
    },
  };

  /* ============================================================ CAR SHOW (carros realistas) */
  P.carshow = {
    label: 'Garagem de carros', mood: 'car',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area'),
      T('cars', 'Carros', 'list', { item: 'Carro', of: [T('src', 'Foto', 'image'), T('name', 'Nome'), T('cap', 'Legenda')] })],
    def: {
      kicker: 'potência e desejo',
      title: 'Nossa garagem',
      text: 'Cada um desses carros carrega um pedaço do nosso ritmo. Escolhi os mais selvagens e elegantes pra você.',
      cars: [
        { src: 'media/102662.jpg', name: 'Dodge Challenger SRT', cap: 'Preto absoluto. Como a noite em que eu te pedi pra ficar.' },
        { src: 'media/102655.jpg', name: 'Mercedes C-Class Coupé', cap: 'Matte black. Sofisticação que combina com o seu olhar.' },
        { src: 'media/102656.jpg', name: 'Lexus LC 500', cap: 'Widebody, asa, postura. Pronto pra qualquer curva.' },
        { src: 'media/102657.jpg', name: 'Ford GT', cap: 'Carbono, velocidade e o rugido que eu sinto quando você sorri.' },
      ],
    },
    render: (p) => `<div class="cshow scroll"><div class="cshow-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div>
      <div class="cshow-grid">${(p.cars||[]).map((c,i)=>`<figure class="cshow-card rv" ${d(0.5+i*0.15)}><div class="cshow-img"><img src="${im(c.src,c.name,i)}" alt="${esc(c.name)}"></div><figcaption><strong>${fmt(c.name)}</strong><span>${fmt(c.cap)}</span></figcaption></figure>`).join('')}</div></div>`,
    mount: (el, p, c) => { const t = setTimeout(c.ready, 1800); return () => clearTimeout(t); },
  };

  /* ============================================================ ORDEM PARANORMAL */
  P.ordem = {
    label: 'Ordem Paranormal', mood: 'ritual',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto intro', 'area'),
      T('elements', 'Elementos', 'list', { item: 'Elemento', of: [T('name', 'Nome'), T('desc', 'Descrição', 'area'), T('color', 'Cor', 'color')] })],
    def: {
      kicker: 'do outro lado',
      title: 'Os cinco elementos',
      text: 'No universo de Ordem Paranormal, o Medo se manifesta em cinco forças. Eu escolhi cada uma pensando em você — porque o que a gente sente também é algo que atravessa a Membrana.',
      elements: [
        { name: 'Sangue', desc: 'Emoção crua. Amor, ódio, desejo. Tudo que pulsa. Você é o meu Sangue.', color: '#c41e3a' },
        { name: 'Morte', desc: 'Tempo, memória, o lodo preto que guarda o que já foi. Com você o tempo desacelera.', color: '#1a1a1a' },
        { name: 'Conhecimento', desc: 'Sigilos, segredos, a verdade que dói e liberta. Quero aprender tudo sobre você.', color: '#c9a227' },
        { name: 'Energia', desc: 'Caos, plasma, o imprevisível. Nosso beijo é Energia pura.', color: '#7b2cff' },
        { name: 'Medo', desc: 'A entidade maior. O que nos move. Eu tenho medo de te perder — e isso me faz te amar mais.', color: '#e8e8e8' },
      ],
    },
    render: (p) => `<div class="ord scroll"><div class="ord-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div>
      <div class="ord-grid">${(p.elements||[]).map((e,i)=>`<div class="ord-card rv" ${d(0.5+i*0.12)} style="--c:${e.color||'#8b3dff'}"><div class="ord-sym"></div><h3>${fmt(e.name)}</h3><p>${fmt(e.desc)}</p></div>`).join('')}</div></div>`,
    mount: (el, p, c) => { const t = setTimeout(c.ready, 2200); return () => clearTimeout(t); },
  };

  /* ============================================================ NIGHTMARE BEFORE CHRISTMAS */
  P.nbc = {
    label: 'Estranho Mundo de Jack', mood: 'ritual',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('quote', 'Citação', 'area'), T('text', 'Texto', 'area'), T('bg', 'Foto de fundo (opcional)', 'image')],
    def: {
      kicker: 'what\'s this?',
      title: 'O Estranho Mundo de Jack',
      quote: '“Meus sentimentos eu não consigo explicar… mas algo me diz que você é especial.”',
      text: 'Você é a minha Sally — costurada com carinho, coragem e um pouco de magia negra. Eu sou o Jack, sempre caçando o próximo Natal, mas o único lugar onde quero ficar é ao seu lado.\nNeste mundo de abóboras e ossos, o nosso amor é o único feitiço que funciona de verdade.',
      bg: '',
    },
    render: (p) => `<div class="nbc ${p.bg?'has-bg':''}">
      ${p.bg?`<div class="nbc-bg" style="background-image:${U.cssUrl(U.src(p.bg))}"></div>`:''}
      <div class="nbc-moon"></div><div class="nbc-hills"></div>
      <div class="nbc-content"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="nbc-title rv" ${d(0.3)}>${fmt(p.title)}</h2>
      <blockquote class="nbc-quote rv" ${d(0.7)}>${fmt(p.quote)}</blockquote>
      <p class="nbc-text rv" ${d(1.1)}>${fmt(p.text)}</p></div>
      <div class="nbc-spooky">${Array.from({length:12},(_,i)=>`<span class="nbc-bat" style="--i:${i}"></span>`).join('')}</div></div>`,
    mount: (el, p, c) => { const t = setTimeout(c.ready, 2500); return () => clearTimeout(t); },
  };

  /* ============================================================ PARABATAI */
  P.parabatai = {
    label: 'Juramento Parabatai', mood: 'lily',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('oath', 'Texto do juramento', 'area'), T('text', 'Texto após', 'area')],
    def: {
      kicker: 'instrumentos mortais',
      title: 'Juramento Parabatai',
      oath: 'Então, no nome do Anjo, eu te tomo como meu parabatai, e juro ficar ao seu lado na batalha e nas trevas, e te proteger com a minha vida.\nQue a minha mão seja a sua mão, e o meu coração o seu coração.\nQue a minha força seja a sua força, e o meu poder o seu poder.\nQue nós dois sejamos um, agora e para sempre, até a morte nos separar.',
      text: 'Não somos caçadores de sombras, mas eu juro isso mesmo assim. Você é a minha lâmina e o meu escudo. Onde você for, eu vou. O que você enfrentar, eu enfrento. Até o fim.',
    },
    render: (p) => `<div class="para scroll"><div class="para-rune"></div>
      <p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2>
      <div class="para-oath rv" ${d(0.6)}><p data-type>${fmt(p.oath)}</p></div>
      <p class="para-after rv" ${d(1.4)}>${fmt(p.text)}</p>
      <div class="para-runes">${Array.from({length:6},(_,i)=>`<span style="--i:${i}"></span>`).join('')}</div></div>`,
    mount(el, p, c) {
      const body = el.querySelector('[data-type]');
      const t = setTimeout(() => { Sfx.chime([392,523,659]); c.cancel = U.typewriter(body, 28, c.ready); }, 900);
      return () => { clearTimeout(t); c.cancel && c.cancel(); };
    },
  };

  /* ============================================================ FLUX - ESCULTURA CINÉTICA */
  P.flux = {
    label: 'Escultura Cinética Fluxos', mood: 'ritual',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto', 'area')],
    def: {
      kicker: 'tudo flui',
      title: 'Fluxos',
      text: 'Como as varas de luz que giram e se torcem sem nunca se tocarem, o nosso amor também é movimento. Às vezes lento, às vezes frenético, sempre hipnótico. Sente-se. Observe. O padrão muda, mas a dança continua.',
    },
    render: (p) => `<div class="flux"><div class="flux-stage" id="flux-stage"></div>
      <div class="flux-ui"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.5)}>${fmt(p.text)}</p></div></div>`,
    mount(el, p, c) {
      const stage = el.querySelector('#flux-stage');
      const N = 36;
      for (let i = 0; i < N; i++) {
        const rod = document.createElement('div');
        rod.className = 'flux-rod';
        rod.style.setProperty('--i', i);
        rod.style.setProperty('--n', N);
        stage.appendChild(rod);
      }
      let phase = 0, raf;
      const tick = () => {
        phase += 0.018;
        stage.querySelectorAll('.flux-rod').forEach((r, i) => {
          const a = (i / N) * Math.PI * 2 + phase;
          const h = 40 + Math.sin(a * 1.7) * 28 + Math.sin(phase * 0.6 + i * 0.3) * 12;
          r.style.height = h + '%';
          r.style.opacity = 0.45 + Math.sin(a) * 0.35;
        });
        raf = requestAnimationFrame(tick);
      };
      tick();
      const t = setTimeout(c.ready, 2000);
      return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    },
  };

  /* ============================================================ MUSEU VAN GOGH */
  P.museum = {
    label: 'Museu Van Gogh', mood: 'calm',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('text', 'Texto intro', 'area'),
      T('arts', 'Obras', 'list', { item: 'Obra', of: [T('src', 'Imagem (URL ou upload)', 'image'), T('name', 'Nome da obra'), T('cap', 'Legenda romântica', 'area')] })],
    def: {
      kicker: 'pintado com o coração',
      title: 'Museu para {{ela}}',
      text: 'Cada quadro carrega uma memória nossa. Toque nas obras. Leia o que o céu e as flores me fizeram lembrar de você.',
      arts: [
        { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1280px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg', name: 'A Noite Estrelada', cap: 'O céu estrelado me lembra seus olhos lindos e difíceis de entender — aonde começa e aonde para.' },
        { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg/800px-Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg', name: 'Girassóis', cap: 'Amarelo intenso. Como o calor que você deixa quando toca minha mão.' },
        { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg/800px-Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg', name: 'Autorretrato', cap: 'Ele pintava a si mesmo para não desaparecer. Eu te olho pra me encontrar.' },
        { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Vincent_Willem_van_Gogh_007.jpg/800px-Vincent_Willem_van_Gogh_007.jpg', name: 'A Noite Estrelada sobre o Ródano', cap: 'As luzes na água são o reflexo do que sinto quando você ri no escuro.' },
      ],
    },
    render: (p) => `<div class="mus scroll"><div class="mus-head"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.2)}>${fmt(p.title)}</h2><p class="rv" ${d(0.4)}>${fmt(p.text)}</p></div>
      <div class="mus-grid">${(p.arts||[]).map((a,i)=>`<figure class="mus-card rv" ${d(0.5+i*0.12)} data-i="${i}"><div class="mus-frame"><img src="${im(a.src,a.name,i)}" alt="${esc(a.name)}"></div><figcaption><strong>${fmt(a.name)}</strong><span>${fmt(a.cap)}</span></figcaption></figure>`).join('')}</div>
      <div class="mus-lb"><button class="mus-x">×</button><figure><img alt=""><figcaption></figcaption></figure></div></div>`,
    mount(el, p, c) {
      const arts = p.arts || [];
      const lb = el.querySelector('.mus-lb');
      el.querySelectorAll('.mus-card').forEach((card) => {
        card.addEventListener('click', () => {
          const i = +card.dataset.i; const a = arts[i];
          lb.querySelector('img').src = U.img(a.src, a.name, i);
          lb.querySelector('figcaption').innerHTML = `<strong>${fmt(a.name)}</strong><br>${fmt(a.cap)}`;
          lb.classList.add('on'); Sfx.pop(520);
        });
      });
      lb.addEventListener('click', () => lb.classList.remove('on'));
      const t = setTimeout(c.ready, 2000);
      return () => clearTimeout(t);
    },
  };

  /* ============================================================ STARRY NIGHT dedicada */
  P.starry = {
    label: 'Noite Estrelada', mood: 'calm',
    fields: [T('kicker', 'Linha pequena'), T('title', 'Título'), T('quote', 'Citação principal', 'area'), T('text', 'Texto', 'area'), T('src', 'Imagem (deixe vazio pro padrão)', 'image')],
    def: {
      kicker: 'vincent & nós',
      title: 'A Noite Estrelada',
      quote: 'O céu estrelado me lembra seus olhos lindos e difíceis de entender — aonde começa e aonde para.',
      text: 'Van Gogh pintou o turbilhão porque sentia demais. Eu olho esse quadro e vejo a mesma coisa que vejo em você: movimento, profundidade, uma luz que não se explica, só se sente. Toda vez que o céu escurece, eu penso em você.',
      src: '',
    },
    render: (p) => {
      const img = p.src || 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1280px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg';
      return `<div class="starry"><div class="starry-bg" style="background-image:url('${img}')"></div>
        <div class="starry-veil"></div>
        <div class="starry-content"><p class="kicker rv">${fmt(p.kicker)}</p><h2 class="rv" ${d(0.3)}>${fmt(p.title)}</h2>
        <blockquote class="starry-q rv" ${d(0.8)}>${fmt(p.quote)}</blockquote>
        <p class="starry-t rv" ${d(1.3)}>${fmt(p.text)}</p></div></div>`;
    },
    mount: (el, p, c) => { const t = setTimeout(c.ready, 2200); return () => clearTimeout(t); },
  };

  /* carros atravessando a tela (transição / final) */
  U.driveBy = (color, topPct, dir, dur) => {
    const w = Math.min(520, innerWidth * 0.7), car = U.el(`<div class="driveby" style="top:${topPct}%;width:${w}px;--dur:${dur}s">${U.carSVG(color)}</div>`);
    if (dir < 0) car.style.transform = 'scaleX(-1)';
    document.body.appendChild(car);
    const a = car.animate([{ left: dir > 0 ? `${-w - 40}px` : `${innerWidth + 40}px` }, { left: dir > 0 ? `${innerWidth + 40}px` : `${-w - 40}px` }], { duration: dur * 1000, easing: 'cubic-bezier(.5,0,.4,1)' });
    Sfx.engine(dur, 70, 250, 0.1, 'pass');
    const iv = setInterval(() => { const r = car.getBoundingClientRect(); FX.top.smoke(dir > 0 ? r.left + w * 0.06 : r.right - w * 0.06, r.top + r.height * 0.72, '200,160,255', { s: 9, a: 0.35, vx: -dir * 60 }); }, 60);
    a.onfinish = () => { clearInterval(iv); car.remove(); };
  };
})();
