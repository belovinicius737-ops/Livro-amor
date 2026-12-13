/* ============ car.js — carro esportivo roxo (vista lateral SVG + vista de cima canvas) ============ */
(function () {
  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, p) {
    const [r, g, b] = hex2rgb(hex);
    const t = p < 0 ? 0 : 255, q = Math.abs(p);
    const f = (v) => Math.round((t - v) * q + v);
    return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  function hexA(hex, a) { const [r, g, b] = hex2rgb(hex); return `rgba(${r},${g},${b},${a})`; }
  window.CarUtil = { shade, hexA };

  let n = 0;
  /* ---------- vista lateral, virado para a DIREITA ---------- */
  window.U.carSVG = function (base = '#8b3dff', opt = {}) {
    const u = 'car' + ++n;
    const hi = shade(base, 0.6), lo = shade(base, -0.42), deep = shade(base, -0.72);
    const wheel = (cx, cy) => {
      let sp = '';
      for (let i = 0; i < 5; i++) sp += `<path transform="rotate(${i * 72})" d="M-3.4 -8L-5.2 -25.5 -1 -26.5 0 -9.500zM3.400 -8L5.200 -25.500 1 -26.500 0 -9.500z" fill="url(#${u}r)"/>`;
      return `<g transform="translate(${cx} ${cy})">
        <circle r="38" fill="#08080c"/><circle r="37" fill="none" stroke="#23232c" stroke-width="2"/><circle r="31.500" fill="none" stroke="#14141b" stroke-width="3"/>
        <circle r="27" fill="#0d0d12"/>
        <g class="wheel-spin"><circle r="26" fill="url(#${u}r)"/><circle r="22" fill="#15151c"/>${sp}<circle r="19" fill="none" stroke="#9a8fb8" stroke-width=".8" opacity=".5"/><circle r="7.500" fill="url(#${u}r)"/><circle r="3" fill="#2b1a45"/></g>
        <path d="M6 -19A20 20 0 0 1 19 -6L12 -3.500A13 13 0 0 0 4 -12z" fill="${base}" opacity=".95"/>
      </g>`;
    };
    return `<svg class="car-svg" viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" aria-label="carro roxo">
<defs>
 <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".22" stop-color="${shade(base, 0.2)}"/><stop offset=".5" stop-color="${base}"/><stop offset=".82" stop-color="${lo}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
 <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2362"/><stop offset=".45" stop-color="#0c0617"/><stop offset="1" stop-color="#2b1850"/></linearGradient>
 <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="${u}r" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f4eefc"/><stop offset=".5" stop-color="#a99cc4"/><stop offset="1" stop-color="#4b4166"/></radialGradient>
 <radialGradient id="${u}h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#e8f6ff"/><stop offset="1" stop-color="#9bd3ff" stop-opacity="0"/></radialGradient>
 <filter id="${u}f" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>
 <filter id="${u}f2"><feGaussianBlur stdDeviation="2.200"/></filter>
</defs>
<ellipse cx="320" cy="196" rx="290" ry="9" fill="#000" opacity=".5" filter="url(#${u}f)"/>
<ellipse cx="320" cy="194" rx="262" ry="7" fill="${base}" opacity=".75" filter="url(#${u}f)" class="underglow"/>
<!-- asa -->
<path d="M62 104L58 76 66 76 72 104z" fill="#14101c"/><path d="M108 104L104 82 112 82 114 104z" fill="#14101c"/>
<path d="M30 74L142 68 146 77 34 84z" fill="url(#${u}b)"/><path d="M30 74L142 68 143 70 31 76z" fill="#fff" opacity=".35"/>
<!-- carroceria -->
<path d="M44 168C37 158 37 138 48 130L84 121C118 114 168 110 204 106C232 78 268 56 316 53L372 53C408 56 430 82 450 104C492 108 540 112 578 124C598 130 604 148 602 160L598 170 44 170Z" fill="url(#${u}b)"/>
<!-- reflexo capô/teto -->
<path d="M322 56L370 56C398 58 416 78 434 98L338 92Z" fill="#fff" opacity=".14"/>
<path d="M460 108C500 111 545 116 580 126" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" fill="none" stroke-linecap="round"/>
<path d="M92 126C140 118 190 114 226 110" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/>
<!-- vidros -->
<path d="M212 104C238 72 274 56 316 54L368 54C396 56 416 76 434 100L212 104Z" fill="url(#${u}g)"/>
<path d="M232 100C254 76 284 62 318 60L336 60 300 101z" fill="url(#${u}s)" opacity=".6"/>
<path d="M350 100L372 62 384 64 400 100z" fill="url(#${u}s)" opacity=".35"/>
<path d="M326 55L336 55 334 102 322 102z" fill="${lo}"/>
<!-- linhas e detalhes -->
<path d="M80 140C200 128 400 128 574 142" stroke="${deep}" stroke-opacity=".55" stroke-width="2" fill="none"/>
<path d="M80 137C200 125 400 125 574 139" stroke="#fff" stroke-opacity=".3" stroke-width="1.200" fill="none"/>
<path d="M232 106L226 160M420 108L428 160" stroke="${deep}" stroke-opacity=".7" stroke-width="1.500"/>
<rect x="362" y="114" width="26" height="5" rx="2.500" fill="${deep}" opacity=".6"/><rect x="362" y="113" width="26" height="2.600" rx="1.300" fill="#fff" opacity=".4"/>
<path d="M444 96L470 100 462 108 436 104z" fill="${lo}"/><path d="M446 97L468 100.500" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
<!-- saia lateral -->
<path d="M118 160L526 160 526 172 118 172z" fill="#0d0a14"/><path d="M118 160L526 160" stroke="${base}" stroke-width="2"/>
<!-- farol / lanterna -->
<path d="M558 118L596 128 598 140 560 134z" fill="#0b0814"/><path d="M562 121L592 129 593 135 563 130z" fill="url(#${u}h)"/>
<circle cx="582" cy="130" r="13" fill="#bfe6ff" opacity=".55" filter="url(#${u}f2)" class="headlamp"/>
<path d="M44 130L80 122 82 134 46 142z" fill="#ff2c4d"/><path d="M46 131L78 124 79 130 47 137z" fill="#ff8da0"/>
<circle cx="52" cy="136" r="16" fill="#ff2c4d" opacity=".4" filter="url(#${u}f2)" class="taillamp"/>
<!-- spoiler frontal + escape -->
<path d="M566 170L606 166 608 172 562 174z" fill="#0d0a14"/><path d="M566 170L606 166" stroke="${base}" stroke-width="1.500"/>
<ellipse cx="42" cy="162" rx="5" ry="6.500" fill="#2a2a34"/><ellipse cx="42" cy="162" rx="3" ry="4.500" fill="#07070a"/>
<!-- arcos -->
<circle cx="158" cy="156" r="46" fill="#07050c"/><circle cx="488" cy="156" r="46" fill="#07050c"/>
<path d="M112 156a46 46 0 0 1 92 0" stroke="#000" stroke-width="3" fill="none" opacity=".6"/><path d="M442 156a46 46 0 0 1 92 0" stroke="#000" stroke-width="3" fill="none" opacity=".6"/>
${wheel(158, 156)}${wheel(488, 156)}
</svg>`;
  };

  /* ---------- vista de cima (canvas) ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  window.drawTopCar = function (ctx, x, y, ang, steer, base, s = 1, glow = true) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    if (glow) {
      const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 78);
      g.addColorStop(0, hexA(base, 0.4)); g.addColorStop(1, hexA(base, 0));
      ctx.fillStyle = g; ctx.fillRect(-90, -90, 180, 180);
    }
    ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(ctx, -40, -16, 88, 40, 13); ctx.fill();
    [[-27, -19, 0], [-27, 19, 0], [28, -19, steer], [28, 19, steer]].forEach(([wx, wy, a]) => {
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(a);
      ctx.fillStyle = '#07070a'; rr(ctx, -9.500, -4.800, 19, 9.600, 3); ctx.fill();
      ctx.fillStyle = '#2b2b36'; ctx.fillRect(-6, -4.800, 12, 1.600);
      ctx.restore();
    });
    const g = ctx.createLinearGradient(0, -20, 0, 20);
    g.addColorStop(0, shade(base, -0.3)); g.addColorStop(0.28, shade(base, 0.38)); g.addColorStop(0.5, base); g.addColorStop(1, shade(base, -0.55));
    ctx.fillStyle = g; rr(ctx, -44, -19.500, 88, 39, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.stroke();
    // capô: duas entradas de ar
    ctx.fillStyle = shade(base, -0.5);
    rr(ctx, 22, -11, 14, 4, 2); ctx.fill(); rr(ctx, 22, 7, 14, 4, 2); ctx.fill();
    // cabine
    ctx.fillStyle = '#0c0615';
    ctx.beginPath(); ctx.moveTo(-26, -13.500); ctx.lineTo(-14, -16); ctx.lineTo(8, -15.500); ctx.lineTo(21, -12); ctx.lineTo(21, 12); ctx.lineTo(8, 15.500); ctx.lineTo(-14, 16); ctx.lineTo(-26, 13.500); ctx.closePath(); ctx.fill();
    const rg = ctx.createLinearGradient(-14, -12, 8, 12);
    rg.addColorStop(0, shade(base, 0.3)); rg.addColorStop(1, shade(base, -0.35));
    ctx.fillStyle = rg; rr(ctx, -14, -12.500, 22, 25, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.200;
    ctx.beginPath(); ctx.moveTo(10, -13); ctx.lineTo(18, -9); ctx.moveTo(-18, -12); ctx.lineTo(-24, -9); ctx.stroke();
    // faróis
    ctx.fillStyle = '#eaf8ff'; ctx.shadowColor = '#bfe6ff'; ctx.shadowBlur = 8;
    rr(ctx, 38.500, -16, 5, 7, 2); ctx.fill(); rr(ctx, 38.500, 9, 5, 7, 2); ctx.fill();
    ctx.shadowColor = '#ff2c4d'; ctx.fillStyle = '#ff3355';
    rr(ctx, -44, -16, 3.500, 8, 1.500); ctx.fill(); rr(ctx, -44, 8, 3.500, 8, 1.500); ctx.fill();
    ctx.shadowBlur = 0;
    // aerofólio
    ctx.fillStyle = '#0c0814'; rr(ctx, -49, -18, 7, 36, 2); ctx.fill();
    ctx.fillStyle = base; ctx.fillRect(-49, -18, 1.600, 36);
    // espelhos
    ctx.fillStyle = shade(base, -0.4); rr(ctx, 6, -23, 6, 4.500, 2); ctx.fill(); rr(ctx, 6, 18.500, 6, 4.500, 2); ctx.fill();
    ctx.restore();
  };
})();
