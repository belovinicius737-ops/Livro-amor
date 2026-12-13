/* ============ util.js — utilitários, ícones, lírios, áudio ============ */
(function () {
  const U = (window.U = {});
  U._n = 0;
  U.preview = {}; // caminho -> blob URL (pré-visualização de uploads)

  U.$ = (s, r = document) => r.querySelector(s);
  U.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  U.el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  U.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.pick = (a) => a[Math.floor(Math.random() * a.length)];
  U.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  U.roman = (n) => {
    const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let r = '';
    m.forEach(([v, s]) => { while (n >= v) { r += s; n -= v; } });
    return r || '—';
  };

  /* texto: {{ela}} {{eu}}, **negrito**, *itálico*, quebra de linha */
  U.fmt = (s) => {
    const m = (window.SITE_CONTENT && window.SITE_CONTENT.meta) || {};
    s = U.esc(s);
    s = s.replace(/\{\{ela\}\}/g, U.esc(m.her || 'Amor')).replace(/\{\{eu\}\}/g, U.esc(m.me || 'Eu'));
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>');
    return s;
  };
  U.plain = (s) => {
    const m = (window.SITE_CONTENT && window.SITE_CONTENT.meta) || {};
    return String(s ?? '').replace(/\{\{ela\}\}/g, m.her || 'Amor').replace(/\{\{eu\}\}/g, m.me || 'Eu');
  };

  /* ---------- mídia ---------- */
  U.ph = (label = 'sua foto aqui', seed = 0) => {
    const h = [270, 285, 300, 255][seed % 4];
    let pet = '';
    for (let i = 0; i < 6; i++) pet += `<ellipse cx='0' cy='-48' rx='20' ry='52' fill='hsl(${h},70%,${60 - (i % 2) * 14}%)' transform='rotate(${i * 60})'/>`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${h},45%,24%)'/><stop offset='1' stop-color='hsl(${h + 30},50%,7%)'/></linearGradient></defs><rect width='400' height='500' fill='url(#g)'/><g transform='translate(200 215)' opacity='.5'>${pet}<circle r='9' fill='#f3c969'/></g><text x='200' y='430' fill='#e9d5ff' fill-opacity='.75' font-family='Georgia,serif' font-style='italic' font-size='24' text-anchor='middle'>${U.esc(label)}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  };
  U.src = (s) => (s && (U.preview[s] || s)) || '';
  U.img = (s, label, seed) => U.src(s) || U.ph(label, seed || 0);
  U.cssUrl = (u) => `url("${String(u).replace(/"/g, '%22')}")`;
  U.isVideo = (s) => /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(s || '') || /^blob:/.test(s || '');
  U.videoEl = (src, poster) => {
    if (!src) return `<div class="vid-empty"><span>✦</span><p>adicione um vídeo<br>no painel</p></div>`;
    const yt = src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    if (yt) return `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1&playsinline=1" allow="accelerometer;autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe>`;
    const vm = src.match(/vimeo\.com\/(\d+)/);
    if (vm) return `<iframe src="https://player.vimeo.com/video/${vm[1]}" allow="autoplay;fullscreen;picture-in-picture" allowfullscreen></iframe>`;
    return `<video controls playsinline preload="metadata" ${poster ? `poster="${U.esc(U.src(poster))}"` : ''} src="${U.esc(U.src(src))}"></video>`;
  };

  /* ---------- typewriter (preserva <b>, <br>) ---------- */
  U.typewriter = (el, speed = 26, done) => {
    const nodes = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) { if (n.nodeValue.length) { nodes.push([n, n.nodeValue]); n.nodeValue = ''; } }
    const caret = document.createElement('span');
    caret.className = 'caret';
    el.appendChild(caret);
    let ni = 0, ci = 0, stop = false, tm;
    const step = () => {
      if (stop) return;
      if (ni >= nodes.length) { caret.remove(); done && done(); return; }
      const [node, txt] = nodes[ni];
      ci++;
      node.nodeValue = txt.slice(0, ci);
      const ch = txt[ci - 1];
      if (ci >= txt.length) { ni++; ci = 0; }
      tm = setTimeout(step, speed * (/[.!?]/.test(ch) ? 9 : /[,;:]/.test(ch) ? 5 : 1));
    };
    step();
    return () => { stop = true; clearTimeout(tm); nodes.forEach(([nd, t]) => (nd.nodeValue = t)); caret.remove(); };
  };

  /* ---------- sha256 ---------- */
  function sha256js(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    const mp = Math.pow, mw = mp(2, 32);
    let i, j, result = '';
    const words = [], bl = ascii.length * 8;
    const hash = [], k = [];
    let pc = 0;
    const comp = {};
    for (let c = 2; pc < 64; c++) {
      if (!comp[c]) {
        for (i = 0; i < 313; i += c) comp[i] = c;
        hash[pc] = (mp(c, 0.5) * mw) | 0;
        k[pc++] = (mp(c, 1 / 3) * mw) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << (((3 - i) % 4) * 8); }
    words[words.length] = (bl / mw) | 0;
    words[words.length] = bl;
    let H = hash.slice(0, 8);
    for (j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const old = H;
      H = H.slice(0, 8);
      for (i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = H[0], e = H[4];
        const t1 = H[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & H[5]) ^ (~e & H[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & H[1]) ^ (a & H[2]) ^ (H[1] & H[2]));
        H = [(t1 + t2) | 0].concat(H);
        H[4] = (H[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + old[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { const b = (H[i] >> (j * 8)) & 255; result += (b < 16 ? 0 : '') + b.toString(16); }
    return result;
  }
  U.sha256 = async (str) => {
    try {
      if (window.crypto && crypto.subtle) {
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { /* fallback */ }
    return sha256js(unescape(encodeURIComponent(str)));
  };
  U.hashCode = (code) => U.sha256('livro::' + code);

  /* =========================================================
     LÍRIOS ROXOS (SVG)
     ========================================================= */
  U.lilyInner = (o = {}) => {
    const id = 'lb' + ++U._n;
    const c2 = o.c2 || '#a855f7', c3 = o.c3 || '#5b1a9c';
    let spots = '';
    for (let i = 0; i < 9; i++) spots += `<circle cx="${(Math.sin(i * 7.3) * 4).toFixed(1)}" cy="${-14 - i * 6.5}" r="${(1 + (i % 3) * 0.35).toFixed(2)}" fill="#3b0b66" fill-opacity=".55"/>`;
    const petal = (rot, sc, op, dark) => `<g transform="rotate(${rot}) scale(${sc})" opacity="${op}"><path d="M0 0C-27 -20 -33 -64 0 -106C33 -64 27 -20 0 0Z" fill="url(#${id}${dark ? 'd' : 'p'})"/><path d="M0 -6C-3 -36 -1.5 -64 0 -94" stroke="#3b0b66" stroke-opacity=".28" stroke-width="1.3" fill="none"/><path d="M-9 -30C-12 -52 -6 -76 0 -96M9 -30C12 -52 6 -76 0 -96" stroke="#fff" stroke-opacity=".16" stroke-width="1" fill="none"/>${dark ? '' : spots}</g>`;
    let st = '';
    for (let i = 0; i < 6; i++) {
      const a = i * 60 - 20;
      st += `<g transform="rotate(${a})"><path d="M0 0C3 -18 -2 -34 2 -54" stroke="#e8d9a8" stroke-width="1.6" fill="none"/><ellipse cx="2" cy="-57" rx="2.8" ry="7" fill="#e49b2d" transform="rotate(6 2 -57)"/></g>`;
    }
    return `<defs>
      <radialGradient id="${id}p" cx="0" cy="0" r="106" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff7ff"/><stop offset=".18" stop-color="#ecd2ff"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>
      <radialGradient id="${id}d" cx="0" cy="0" r="106" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d9b0ff"/><stop offset=".5" stop-color="${c3}"/><stop offset="1" stop-color="#2a0a4d"/></radialGradient>
      <radialGradient id="${id}c" cx="0" cy="0" r="16" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b6e07a"/><stop offset="1" stop-color="#3f7d3a"/></radialGradient>
    </defs>
    <g class="lily-bloom">
      ${[30, 90, 150, 210, 270, 330].map((r) => petal(r, 0.88, 0.95, true)).join('')}
      ${[0, 60, 120, 180, 240, 300].map((r) => petal(r, 1, 1, false)).join('')}
      <circle r="14" fill="url(#${id}c)" opacity=".85"/>
      ${st}
      <circle r="4.5" fill="#6db35a"/>
    </g>`;
  };
  U.lilyBloom = (o = {}) => `<svg class="lily-svg" viewBox="-115 -115 230 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${U.lilyInner(o)}</svg>`;

  /* lírio com caule (jardim). H = altura do viewBox; flor em (70,64) */
  U.lilySide = (H = 300, o = {}) => {
    const g = 'ls' + ++U._n;
    const lean = (Math.random() - 0.5) * 18;
    const leaf = (y, dir) => `<path class="leaf" d="M70 ${y}C${70 + dir * 34} ${y - 12} ${70 + dir * 58} ${y - 40} ${70 + dir * 62} ${y - 78}C${70 + dir * 32} ${y - 62} ${70 + dir * 8} ${y - 34} 70 ${y}Z" fill="url(#${g})"/>`;
    return `<svg class="lily-side" viewBox="0 0 140 ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c7a4b"/><stop offset="1" stop-color="#103a27"/></linearGradient></defs>
      <path class="stem" d="M70 ${H}C${62 + lean} ${H * 0.7} ${78 - lean} ${H * 0.4} 70 66" stroke="#1f6b43" stroke-width="4.2" stroke-linecap="round" fill="none"/>
      ${H > 170 ? leaf(H - 40, -1) : ''}${H > 230 ? leaf(H - 100, 1) : ''}${H > 300 ? leaf(H - 160, -1) : ''}
      <g class="bloom-anim" style="transform-origin:70px 64px"><g transform="translate(70 64) scale(.5)">${U.lilyInner(o)}</g></g>
    </svg>`;
  };

  /* =========================================================
     ÍCONES (traço 24x24)
     ========================================================= */
  U.ICONS = {
    heart: '<path d="M12 20.5S3.5 15.2 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 5.800-8.500 11.100-8.500 11.100z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',
    moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
    sparkle: '<path d="M12 2.500c.8 5.200 2.800 7.200 8 9-5.200 1.800-7.200 3.800-8 9-.8-5.200-2.800-7.200-8-9 5.200-1.800 7.200-3.800 8-9z"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3.500M21 12v2.500"/>',
    car: '<path d="M2.500 16v-3.200l2.200-.9L7.500 8h8l3 3.300 3 .8V16h-2M5.500 16h9"/><circle cx="7.500" cy="16.500" r="2"/><circle cx="17" cy="16.500" r="2"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.200"/><path d="M12 3v6.800M3.500 14.500l6.600-1.800M20.500 14.500l-6.600-1.800"/>',
    flame: '<path d="M12 2.500c.9 3.800 5.500 6 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1-3.700 2.300-4.800.1 1.800.9 2.800 2 3.100-.7-3.600-.4-6.500 1.200-9.300z"/>',
    candle: '<rect x="8" y="10" width="8" height="11" rx="1"/><path d="M12 10V8.200M12 2.500c1.400 1.500 2 2.600 2 3.600a2 2 0 0 1-4 0c0-1 .6-2.100 2-3.600z"/>',
    skull: '<path d="M12 3a7.500 7.500 0 0 0-7.500 7.500c0 2.700 1.300 4.300 3 5.300V20h9v-4.200c1.700-1 3-2.600 3-5.300A7.500 7.500 0 0 0 12 3z"/><circle cx="9" cy="11" r="1.600"/><circle cx="15" cy="11" r="1.600"/><path d="M12 13.500v2M10.500 20v-2.500M13.500 20v-2.500"/>',
    ghost: '<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.300-1.800L14.300 21 12 19.200 9.700 21l-2.400-1.800z"/><circle cx="9.500" cy="11" r="1" fill="currentColor"/><circle cx="14.500" cy="11" r="1" fill="currentColor"/>',
    eye: '<path d="M2 12s3.800-7 10-7 10 7 10 7-3.800 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    butterfly: '<path d="M12 7v11M12 9C9.500 4 4 3.500 3.500 6.500c-.4 2.500 2 4.200 4.500 4.500-2.200.5-3.500 2.200-2.800 4C6 17 10 16 12 13M12 9c2.500-5 8-5.500 8.500-2.500.4 2.500-2 4.200-4.500 4.500 2.200.5 3.500 2.200 2.800 4C18 17 14 16 12 13M10.500 5l-1.500-2M13.500 5l1.500-2"/>',
    feather: '<path d="M20.500 3.500c-9 0-14 5.500-14 12.500L4 21l4.500-2.500c7 0 12-5 12-15z"/><path d="M6.500 16L15 8"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.500-3h5L16 7"/><circle cx="12" cy="13.500" r="3.500"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="1.500"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    vinyl: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="5.500" stroke-dasharray="2 3"/>',
    ring: '<circle cx="12" cy="15" r="5.500"/><path d="M9 6.500L12 3l3 3.500-3 3z"/>',
    crown: '<path d="M3.500 18.500l-1-10 5 4 4.500-7 4.500 7 5-4-1 10z"/><path d="M4 21.500h16"/>',
    bat: '<path d="M12 8c1-1.500 1.500-3 1.500-4 1.300 1 2 2.500 2.500 4 3 0 6.500-1.500 7.500-3-.5 4-1.300 7.500-3.500 9.500-1-1.500-2.500-1.800-4-.5L12 21l-2.500-3.500c-1.500-1.300-3-1-4 .5C3.300 16 2.500 12.500 2 8.500c1 1.500 4.500 3 7.500 3C10 10 10.700 8.800 12 8z"/>',
    cross: '<path d="M12 2.500v19M6 8h12"/>',
    spiral: '<path d="M12 12m0 0a1.500 1.500 0 1 1 3 0 3 3 0 1 1-6 0 4.500 4.500 0 1 1 9 0 6 6 0 1 1-12 0 7.500 7.500 0 1 1 15 0"/>',
    pentagram: '<path d="M12 2.500l5.600 17.200L3 9.100h18L6.400 19.700z"/><circle cx="12" cy="12" r="9.800"/>',
    envelope: '<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="M3.500 6.500L12 13l8.500-6.500"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
    dagger: '<path d="M12 2l2 11-2 2-2-2z"/><path d="M7.500 15h9M12 15v6.500"/>',
    rose: '<path d="M12 11.500c-3-.5-4-3-3.500-5C9 4.500 11 4 12 5c1-1 3-.5 3.500 1.500.5 2-.5 4.500-3.500 5z"/><path d="M12 11.500V21M12 16c-2-1.500-4-1.500-5.500-.5 1 1.500 3.500 2 5.500.5zM12 18c2-1.500 4-1.500 5.500-.5-1 1.500-3.500 2-5.500.5z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
    tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 7v10M7 12h10"/>',
    bolt: '<path d="M13 2L4.500 13.500H11L10 22l9-12h-6.500z"/>',
    calendar: '<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
    file: '<path d="M6 3h8l4.500 4.500V21H6z"/><path d="M14 3v5h5"/>',
    lily: '__LILY__',
  };
  U.icon = (name, cls = '') => {
    const d = U.ICONS[name];
    if (!d) return '';
    if (name === 'lily') return `<svg class="ico ${cls}" viewBox="-115 -115 230 230">${U.lilyInner({})}</svg>`;
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  };

  /* stickers decorativos ----------------------------------- */
  U.stickerHTML = (s, i) => {
    const size = s.size || 64;
    let inner = '';
    if (s.kind === 'img') inner = `<img src="${U.esc(U.src(s.src))}" alt="" draggable="false">`;
    else if (s.kind === 'lily') inner = U.lilyBloom({});
    else if (s.kind === 'car') inner = U.carSVG(s.color || '#8b3dff');
    else inner = U.icon(s.icon || 'sparkle');
    const w = s.kind === 'car' ? size * 2.6 : size;
    return `<div class="stk a-${s.anim || 'float'}" data-i="${i}" style="left:${s.x}%;top:${s.y}%;width:${w}px;--rot:${s.rot || 0}deg;color:${s.color || 'var(--lilac)'}"><div class="stk-in">${inner}</div></div>`;
  };

  /* =========================================================
     ÁUDIO (WebAudio sintetizado)
     ========================================================= */
  const Sfx = (U.Sfx = {
    ctx: null, on: true, master: null, padNodes: null,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.8;
        this.master.connect(this.ctx.destination);
      } catch (e) { /* sem áudio */ }
    },
    ok() { return this.on && this.ctx; },
    noise(d) {
      const c = this.ctx, b = c.createBuffer(1, Math.max(1, c.sampleRate * d), c.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource();
      s.buffer = b;
      return s;
    },
    flip() {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime, n = this.noise(0.6), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3800, t + 0.4);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 0.6);
    },
    engine(dur = 1.2, f0 = 55, f1 = 190, vol = 0.16, curve = 'up') {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime;
      const g = c.createGain(), lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.Q.value = 4;
      lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(2400, t + dur * 0.8);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
      g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const am = c.createGain(); am.gain.value = 0.75;
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 26; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(am.gain); lfo.start(t); lfo.stop(t + dur + 0.1);
      [1, 1.005, 0.5].forEach((m, i) => {
        const o = c.createOscillator();
        o.type = i === 2 ? 'square' : 'sawtooth';
        if (curve === 'pass') {
          o.frequency.setValueAtTime(f0 * m, t); o.frequency.linearRampToValueAtTime(f1 * m, t + dur * 0.45); o.frequency.linearRampToValueAtTime(f0 * 0.7 * m, t + dur);
        } else {
          o.frequency.setValueAtTime(f0 * m, t); o.frequency.exponentialRampToValueAtTime(f1 * m, t + dur * 0.85);
        }
        o.connect(lp); o.start(t); o.stop(t + dur + 0.1);
      });
      lp.connect(am); am.connect(g); g.connect(this.master);
    },
    skid() {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime, n = this.noise(0.9), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.Q.value = 6; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(2300, t + 0.4); f.frequency.linearRampToValueAtTime(1300, t + 0.9);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 0.9);
    },
    chime(notes = [659, 784, 988, 1319], gap = 0.11, vol = 0.1) {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime;
      notes.forEach((fr, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t + i * gap); g.gain.exponentialRampToValueAtTime(vol, t + i * gap + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * gap + 1.4);
        o.connect(g); g.connect(this.master); o.start(t + i * gap); o.stop(t + i * gap + 1.5);
      });
    },
    pop(f = 620) {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.35, t + 0.14);
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.2);
    },
    whisper() {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime, n = this.noise(2.2), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1700, t + 1.1); f.frequency.linearRampToValueAtTime(700, t + 2.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 2.3);
    },
    boom() {
      if (!this.ok()) return;
      const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.8);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 1.1);
    },
    /* pad ambiente (quando não há música) */
    pad(start) {
      if (!this.ctx) return;
      const c = this.ctx;
      if (!start) {
        if (this.padNodes) { const { g, oscs, tm } = this.padNodes; clearInterval(tm); g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 1.2); setTimeout(() => oscs.forEach((o) => { try { o.stop(); } catch (e) {} }), 1400); this.padNodes = null; }
        return;
      }
      if (this.padNodes) return;
      const chords = [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]];
      const g = c.createGain(), lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 800; g.gain.value = 0.0001;
      g.gain.linearRampToValueAtTime(0.05, c.currentTime + 3);
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 0.12; lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      const oscs = [lfo];
      const vs = [0, 1, 2].map((i) => { const o = c.createOscillator(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = chords[0][i]; o.connect(lp); o.start(); oscs.push(o); return o; });
      const sub = c.createOscillator(); sub.type = 'sine'; sub.frequency.value = 55; sub.connect(lp); sub.start(); oscs.push(sub);
      lp.connect(g); g.connect(this.master);
      let ci = 0;
      const tm = setInterval(() => { ci = (ci + 1) % chords.length; vs.forEach((o, i) => o.frequency.linearRampToValueAtTime(chords[ci][i], c.currentTime + 3)); sub.frequency.linearRampToValueAtTime(chords[ci][0] / 4, c.currentTime + 3); }, 7000);
      this.padNodes = { g, oscs, tm };
    },
  });
})();
