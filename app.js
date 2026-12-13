/* ============ app.js — motor do livro ============ */
(function () {
  const { $, $$, rand, pick, Sfx } = U;
  const S = (window.State = { idx: 0, pages: [], cleanup: null, busy: false, locked: false, ctrl: null, adminOn: false });
  const DRAFT = 'livro.draft.v1', ADMIN = 'livro.admin';

  /* ---------- conteúdo (rascunho do admin sobrepõe) ---------- */
  function deepMerge(a, b) { return Object.assign({}, a, b); }
  S.load = () => {
    let c = JSON.parse(JSON.stringify(window.SITE_CONTENT));
    try { if (localStorage.getItem(ADMIN) === '1') { const d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); if (d && d.pages) c = d; } } catch (e) {}
    S.content = c; window.SITE_CONTENT_LIVE = c;
    window.SITE_CONTENT_META = c.meta;
    return c;
  };
  S.saveDraft = () => { try { localStorage.setItem(DRAFT, JSON.stringify(S.content)); } catch (e) { console.warn('rascunho não salvo', e); } };
  S.pageData = (pg) => { const t = Pages[pg.type]; return deepMerge(JSON.parse(JSON.stringify(t.def)), pg.data || {}); };

  /* ---------- dom ---------- */
  const stage = () => $('#stage');
  const nextBtn = () => $('#next'), prevBtn = () => $('#prev');

  /* ---------- renderizar página ---------- */
  S.render = (i, opts = {}) => {
    const pg = S.content.pages[i]; if (!pg) return;
    if (S.cleanup) { try { S.cleanup(); } catch (e) { console.error(e); } S.cleanup = null; }
    const def = Pages[pg.type] || Pages.cover, data = S.pageData(pg);
    const sec = U.el(`<section class="page t-${pg.type} ${def.light ? 'light' : ''}" data-i="${i}"></section>`);
    sec.innerHTML = def.render(data);
    // stickers
    const stk = U.el(`<div class="stickers"></div>`);
    (pg.stickers || []).forEach((s, k) => stk.insertAdjacentHTML('beforeend', U.stickerHTML(s, k)));
    sec.appendChild(stk);
    stage().innerHTML = ''; stage().appendChild(sec);
    sec.scrollTop = 0;
    document.body.dataset.page = pg.type; document.body.classList.toggle('light-page', !!def.light);
    FX.bg.setMood(def.mood || 'lily'); FX.bg.p = FX.bg.p.filter((q) => ['petal', 'fly', 'orb', 'ember'].includes(q.t) || true);
    const ctrl = (S.ctrl = {
      ready() { nextBtn().classList.add('ready'); },
      unlock() { S.locked = false; nextBtn().classList.remove('locked'); nextBtn().classList.add('ready'); },
      next: () => S.go(S.idx + 1),
      goTo: (n) => S.go(n),
      hideNav() { document.body.classList.add('nav-off'); },
    });
    document.body.classList.remove('nav-off');
    S.locked = !!def.gate; nextBtn().classList.toggle('locked', !!def.gate); nextBtn().classList.remove('ready');
    if (i === S.content.pages.length - 1) nextBtn().classList.add('last'); else nextBtn().classList.remove('last');
    prevBtn().classList.toggle('hide', i === 0);
    S.cleanup = def.mount ? def.mount(sec, data, ctrl) : null;
    S.updateDots(); S.bindStickers && S.bindStickers(sec);
    if (opts.silent !== true) { try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {} }
    window.dispatchEvent(new CustomEvent('page-rendered', { detail: { i, pg } }));
  };

  S.updateDots = () => {
    const n = S.content.pages.length, box = $('#dots');
    box.innerHTML = '';
    for (let k = 0; k < n; k++) { const d = U.el(`<i class="${k === S.idx ? 'on' : k < S.idx ? 'past' : ''}"></i>`); box.appendChild(d); }
    $('#pgnum').textContent = U.roman(S.idx + 1) + ' / ' + U.roman(n);
  };

  /* ---------- transições ---------- */
  const TRANS = ['flip', 'car', 'petals', 'drift', 'mist'];
  S.go = async (n, force) => {
    const total = S.content.pages.length;
    if (S.busy || n < 0 || n >= total || n === S.idx) return;
    if (!force && n > S.idx && S.locked) { Sfx.pop(180); const b = nextBtn(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast('complete esta página para continuar'); return; }
    S.busy = true; Sfx.init();
    const dir = n > S.idx ? 1 : -1, kind = (S.content.pages[n].transition === 'random' ? pick(TRANS) : S.content.pages[n].transition) || 'flip';
    const T = Trans[kind] || Trans.flip;
    document.body.classList.add('transitioning');
    await T(dir, () => { S.idx = n; S.render(n); });
    document.body.classList.remove('transitioning');
    S.busy = false;
  };
  const veil = () => { const v = $('#veil'); v.className = ''; v.style.cssText = ''; return v; };
  const Trans = {
    async flip(dir, swap) {
      const st = stage(); st.classList.add('flip-out'); Sfx.flip(); await U.sleep(520);
      swap(); st.classList.remove('flip-out'); st.classList.add('flip-in'); await U.sleep(620); st.classList.remove('flip-in');
    },
    async car(dir, swap) {
      const v = veil(); v.classList.add('wipe'); v.style.setProperty('--dir', dir);
      U.driveBy(pick(['#9b4dff', '#7b2cff', '#a855f7']), 38 + rand(-8, 10), dir, 1.5);
      v.classList.add('go'); await U.sleep(780); swap(); v.classList.add('out'); await U.sleep(780); v.className = '';
    },
    async petals(dir, swap) {
      const v = veil(); v.classList.add('plum'); FX.top.petalBurst(200); Sfx.whisper(); Sfx.chime([659, 880, 1175], 0.09, 0.07);
      requestAnimationFrame(() => v.classList.add('go')); await U.sleep(900); swap(); v.classList.add('out'); await U.sleep(800); v.className = '';
    },
    async drift(dir, swap) {
      const v = veil(); v.classList.add('plum', 'spin');
      const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.3; let t = 0;
      Sfx.skid(); Sfx.engine(1.4, 70, 230, 0.14);
      FX.top.actor((ctx, dt) => {
        t += dt; if (t > 1.5) return false;
        const a = t * 7 + (dir > 0 ? 0 : Math.PI), r = R * (1.1 - t * 0.45);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7;
        FX.top.smoke(x, y, '230,200,255', { s: 10, a: 0.5 }); if (Math.random() < 0.6) FX.top.spark(x, y, '#ffd9ff', { sp: rand(40, 160), g: 80, life: 0.6 });
        drawTopCar(ctx, x, y, a + Math.PI / 2 + 0.8, -0.4, '#a855f7', 1.4, true); return true;
      });
      requestAnimationFrame(() => v.classList.add('go')); await U.sleep(900); swap(); v.classList.add('out'); await U.sleep(800); v.className = '';
    },
    async mist(dir, swap) {
      const v = veil(); v.classList.add('mist'); Sfx.whisper(); requestAnimationFrame(() => v.classList.add('go'));
      for (let i = 0; i < 30; i++) FX.top.smoke(rand(0, innerWidth), rand(innerHeight * 0.3, innerHeight), '120,70,190', { s: 40, a: 0.5 });
      await U.sleep(900); swap(); v.classList.add('out'); await U.sleep(800); v.className = '';
    },
  };

  /* ---------- toast ---------- */
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
  S.toast = toast;

  /* ---------- áudio / música ---------- */
  const Music = (S.Music = {
    el: null, on: true,
    start() {
      const src = S.content.meta.music;
      if (src) {
        if (!this.el) { this.el = new Audio(U.src(src)); this.el.loop = true; this.el.volume = 0.55; }
        this.el.play().catch(() => {});
      } else { Sfx.pad(true); }
    },
    stop() { if (this.el) this.el.pause(); Sfx.pad(false); },
    toggle() {
      this.on = !this.on; Sfx.on = this.on;
      if (this.on) this.start(); else this.stop();
      $('#snd').classList.toggle('off', !this.on);
    },
  });

  /* ---------- abertura ---------- */
  function buildOpen() {
    const m = S.content.meta, ov = $('#open');
    ov.innerHTML = `<div class="open-glow"></div><div class="open-lily">${U.lilyBloom()}</div><h1>${U.esc(U.plain(m.title || 'Para você'))}</h1><p>${U.esc(m.openSub || '')}</p><button id="openbtn"><span>${U.esc(m.openText || 'toque para abrir')}</span></button>`;
    $('#openbtn').addEventListener('click', async () => {
      Sfx.init(); Sfx.chime([523, 659, 784, 1047, 1319]); Sfx.boom(); Music.start();
      ov.classList.add('go'); FX.top.petalBurst(160); FX.top.confetti(innerWidth / 2, innerHeight / 2, 30);
      setTimeout(() => { ov.remove(); document.body.classList.add('started'); }, 1300);
      U.driveBy('#9b4dff', 62, 1, 1.7);
    });
  }

  /* ---------- gestos ---------- */
  function gestures() {
    addEventListener('keydown', (e) => {
      if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') S.go(S.idx + 1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') S.go(S.idx - 1);
    });
    let sx = 0, sy = 0, st = 0;
    stage().addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
    stage().addEventListener('touchend', (e) => {
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Date.now() - st < 700 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && !e.target.closest('input,.gl-p,video,iframe,.rt-circle')) S.go(S.idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    nextBtn().addEventListener('click', () => S.go(S.idx + 1));
    prevBtn().addEventListener('click', () => S.go(S.idx - 1));
    $('#snd').addEventListener('click', () => Music.toggle());
    $('#fs').addEventListener('click', () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen && d.documentElement.requestFullscreen().catch(() => {}); });
    // seletor de cor de fundo
    const themes = ['#0b0614', '#0a0a12', '#12080c', '#061018', '#0c1008', '#140a18', '#0a0610'];
    let themeIdx = 0;
    try { themeIdx = parseInt(localStorage.getItem('livro.theme') || '0', 10) || 0; } catch(e){}
    const applyTheme = (i) => {
      themeIdx = ((i % themes.length) + themes.length) % themes.length;
      document.documentElement.style.setProperty('--bg', themes[themeIdx]);
      document.body.style.background = themes[themeIdx];
      try { localStorage.setItem('livro.theme', themeIdx); } catch(e){}
    };
    applyTheme(themeIdx);
    const thBtn = $('#theme');
    if (thBtn) thBtn.addEventListener('click', () => applyTheme(themeIdx + 1));
    // cursor com brilho (desktop)
    if (matchMedia('(pointer:fine)').matches) {
      let lt = 0;
      addEventListener('pointermove', (e) => { const n = performance.now(); if (n - lt < 60) return; lt = n; if (document.body.classList.contains('started') && Math.random() < 0.6) FX.top.spark(e.clientX, e.clientY, pick(['#e9d5ff', '#c084fc', '#f0abfc']), { sp: rand(10, 50), g: 30, s: rand(1, 2.2), life: 0.7 }); });
    }
    // toque gera pétalas
    stage().addEventListener('pointerdown', (e) => { if (e.target.closest('button,input,a,.polaroid,.rt-node,.tr-card,.ig-btn,.stk,video')) return; for (let i = 0; i < 4; i++) FX.top.petal(e.clientX, e.clientY, { vx: rand(-80, 80), vy: rand(-90, -20), g: 120, s: rand(5, 10), life: 1.6 }); });
  }

  /* ---------- parallax suave (mouse) ---------- */
  addEventListener('pointermove', (e) => { document.documentElement.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3)); document.documentElement.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3)); });

  /* ---------- boot ---------- */
  S.boot = async () => {
    if (window.Store) await Store.init();
    S.load();
    document.title = U.plain(S.content.meta.title || 'Para você');
    FX.init(); buildOpen(); gestures();
    const h = parseInt((location.hash || '').slice(1), 10);
    S.idx = h > 0 && h <= S.content.pages.length ? h - 1 : 0;
    S.render(S.idx, { silent: true });
    if (window.Admin) Admin.init();
    if (/[?&]edit/.test(location.search) && window.Admin) Admin.open();
  };
  S.rerender = () => { S.load(); if (S.idx >= S.content.pages.length) S.idx = S.content.pages.length - 1; S.render(S.idx, { silent: true }); };
  S.ADMIN = ADMIN; S.DRAFT = DRAFT;
  document.addEventListener('DOMContentLoaded', S.boot);
})();
