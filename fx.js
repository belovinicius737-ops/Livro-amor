/* ============ fx.js — partículas, arena de drift, cena de estrada ============ */
(function () {
  const { rand, pick, clamp } = U;
  const TAU = Math.PI * 2;
  const PETALS = ['#c084fc', '#a855f7', '#9333ea', '#e9d5ff', '#7e22ce', '#d8b4fe'];
  const EMBERS = ['#ff4d6d', '#c026d3', '#a855f7', '#ff9bd0'];

  /* ---------------- camada de partículas ---------------- */
  class Layer {
    constructor(canvas, ambient) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.p = []; this.actors = []; this.mood = ambient ? 'lily' : null; this.ambient = ambient;
      this.speed = 1; this.last = performance.now(); this.running = true;
      this.resize(); addEventListener('resize', () => this.resize());
      const loop = (t) => { if (this.running) this.tick(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      this.W = innerWidth; this.H = innerHeight;
      this.cv.width = this.W * d; this.cv.height = this.H * d;
      this.ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    setMood(m) { this.mood = m; }
    count(t) { let n = 0; for (const q of this.p) if (q.t === t) n++; return n; }
    petal(x, y, o = {}) {
      this.p.push({ t: 'petal', x, y, vx: o.vx ?? rand(-12, 12), vy: o.vy ?? rand(18, 46), r: rand(0, TAU), vr: rand(-1.4, 1.4), s: o.s ?? rand(7, 15), col: o.col || pick(PETALS), sw: rand(0, TAU), swA: rand(10, 34), a: o.a ?? rand(0.5, 0.95), g: o.g || 0, life: o.life ?? 99 });
    }
    fly(x, y) { this.p.push({ t: 'fly', x, y, ang: rand(0, TAU), sp: rand(6, 22), ph: rand(0, TAU), s: rand(1.2, 2.8), col: pick(['#e9d5ff', '#d8b4fe', '#f0abfc', '#fff7ad']) }); }
    orb(x, y) { this.p.push({ t: 'orb', x, y, vx: rand(-9, 9), vy: rand(-6, 6), s: rand(60, 150), ph: rand(0, TAU), col: pick(['168,85,247', '236,72,153', '99,102,241']) }); }
    ember(x, y) { this.p.push({ t: 'ember', x, y, vx: rand(-10, 10), vy: -rand(20, 70), s: rand(1, 3), ph: rand(0, TAU), col: pick(EMBERS), life: rand(3, 7) }); }
    smoke(x, y, col = '200,170,255', o = {}) { this.p.push({ t: 'smoke', x, y, vx: rand(-20, 20) + (o.vx || 0), vy: rand(-26, 6) + (o.vy || 0), s: o.s || rand(10, 20), grow: rand(30, 60), a: o.a ?? 0.5, col, life: 1 }); }
    spark(x, y, col, o = {}) { const a = o.ang ?? rand(0, TAU), sp = o.sp ?? rand(60, 320); this.p.push({ t: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col: col || pick(PETALS), s: o.s || rand(1.5, 3.5), g: o.g ?? 260, life: o.life ?? rand(0.7, 1.6), max: 1.6, trail: o.trail !== false }); }
    heart(x, y) { this.p.push({ t: 'heart', x, y, vx: rand(-20, 20), vy: -rand(50, 120), s: rand(10, 26), col: pick(['#f0abfc', '#c084fc', '#ff6fae', '#e9d5ff']), ph: rand(0, TAU), life: rand(2.2, 4) }); }
    confetti(x, y, n = 40) { for (let i = 0; i < n; i++) this.spark(x, y, pick(['#c084fc', '#f0abfc', '#fff', '#a855f7', '#ffd166', '#ff6fae']), { s: rand(2, 4), sp: rand(120, 520), g: 340, life: rand(1.2, 2.4), trail: false }); }
    firework(x, y) {
      const col = pick(['#c084fc', '#f0abfc', '#ffd166', '#ff6fae', '#8ecbff']);
      for (let i = 0; i < 70; i++) this.spark(x, y, col, { ang: (i / 70) * TAU + rand(-0.05, 0.05), sp: rand(120, 300), g: 120, life: rand(0.9, 1.7) });
    }
    petalRain(n = 80, spread = 1.2) { for (let i = 0; i < n; i++) setTimeout(() => this.petal(rand(0, this.W), -20, { vy: rand(60, 160), vx: rand(-30, 30), s: rand(9, 18), a: 0.95 }), i * (spread * 1000 / n)); }
    petalBurst(n = 160) { for (let i = 0; i < n; i++) this.petal(rand(-40, this.W * 0.2), rand(0, this.H), { vx: rand(260, 900), vy: rand(-80, 80), s: rand(8, 18) }); }
    actor(fn) { this.actors.push(fn); }

    tick(now) {
      const dt = Math.min(0.05, (now - this.last) / 1000) * this.speed; this.last = now;
      const { ctx, W, H } = this;
      ctx.clearRect(0, 0, W, H);
      if (this.ambient) this.maintain();
      for (let i = this.p.length - 1; i >= 0; i--) {
        const q = this.p[i];
        if (!this.step(q, dt, ctx)) this.p.splice(i, 1);
      }
      for (let i = this.actors.length - 1; i >= 0; i--) { if (!this.actors[i](ctx, dt, W, H)) this.actors.splice(i, 1); }
    }
    maintain() {
      const m = { lily: { petal: 16, fly: 28, orb: 0, ember: 0 }, ritual: { petal: 0, fly: 0, orb: 5, ember: 34 }, calm: { petal: 3, fly: 20, orb: 2, ember: 0 }, none: { petal: 0, fly: 0, orb: 0, ember: 0 } }[this.mood || 'lily'] || {};
      const c = { petal: 0, fly: 0, orb: 0, ember: 0 };
      for (const q of this.p) if (c[q.t] !== undefined) c[q.t]++;
      ['petal', 'fly', 'orb', 'ember'].forEach((t) => {
        if (c[t] < (m[t] || 0) && Math.random() < 0.12) {
          if (t === 'petal') this.petal(rand(0, this.W), -20, { s: rand(7, 14) });
          if (t === 'fly') this.fly(rand(0, this.W), rand(0, this.H));
          if (t === 'orb') this.orb(rand(0, this.W), rand(0, this.H));
          if (t === 'ember') this.ember(rand(0, this.W), this.H + 10);
        }
      });
    }
    step(q, dt, ctx) {
      const { W, H } = this;
      switch (q.t) {
        case 'petal': {
          q.sw += dt * 1.6; q.x += (q.vx + Math.sin(q.sw) * q.swA) * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.r += q.vr * dt; q.life -= dt;
          if (q.y > H + 30 || q.x > W + 60 || q.x < -80 || q.life <= 0) return false;
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.scale(1, 0.55 + Math.abs(Math.sin(q.sw * 0.9)) * 0.45);
          ctx.globalAlpha = q.a * Math.min(1, q.life); ctx.fillStyle = q.col;
          ctx.beginPath(); ctx.moveTo(0, -q.s); ctx.bezierCurveTo(q.s * 0.9, -q.s * 0.4, q.s * 0.6, q.s * 0.7, 0, q.s); ctx.bezierCurveTo(-q.s * 0.6, q.s * 0.7, -q.s * 0.9, -q.s * 0.4, 0, -q.s); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, -q.s * 0.8); ctx.lineTo(0, q.s * 0.8); ctx.stroke();
          ctx.restore(); return true;
        }
        case 'fly': {
          q.ang += (Math.random() - 0.5) * 0.25; q.ph += dt * 2;
          q.x += Math.cos(q.ang) * q.sp * dt; q.y += Math.sin(q.ang) * q.sp * dt - 2 * dt;
          if (q.x < -20) q.x = W + 20; if (q.x > W + 20) q.x = -20; if (q.y < -20) q.y = H + 20; if (q.y > H + 20) q.y = -20;
          const a = 0.35 + 0.65 * Math.abs(Math.sin(q.ph));
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.s * 6);
          g.addColorStop(0, q.col); g.addColorStop(1, 'rgba(168,85,247,0)');
          ctx.globalAlpha = a * 0.8; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * 6, 0, TAU); ctx.fill();
          ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * 0.6, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; return true;
        }
        case 'orb': {
          q.ph += dt * 0.5; q.x += q.vx * dt + Math.sin(q.ph) * 6 * dt; q.y += q.vy * dt;
          if (q.x < -200) q.x = W + 200; if (q.x > W + 200) q.x = -200; if (q.y < -200) q.y = H + 200; if (q.y > H + 200) q.y = -200;
          const a = 0.07 + 0.06 * Math.sin(q.ph * 2);
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.s);
          g.addColorStop(0, `rgba(${q.col},${a * 2})`); g.addColorStop(1, `rgba(${q.col},0)`);
          ctx.fillStyle = g; ctx.fillRect(q.x - q.s, q.y - q.s, q.s * 2, q.s * 2); return true;
        }
        case 'ember': {
          q.ph += dt * 3; q.x += (q.vx + Math.sin(q.ph) * 14) * dt; q.y += q.vy * dt; q.life -= dt;
          if (q.life <= 0 || q.y < -10) return false;
          ctx.globalAlpha = Math.min(1, q.life) * 0.85; ctx.fillStyle = q.col; ctx.shadowColor = q.col; ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; return true;
        }
        case 'smoke': {
          q.x += q.vx * dt; q.y += q.vy * dt; q.s += q.grow * dt; q.life -= dt * 0.9;
          if (q.life <= 0) return false;
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.s);
          g.addColorStop(0, `rgba(${q.col},${q.a * q.life})`); g.addColorStop(1, `rgba(${q.col},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill(); return true;
        }
        case 'spark': {
          q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; q.vx *= 0.992;
          if (q.life <= 0) return false;
          ctx.globalAlpha = clamp(q.life / q.max * 1.4, 0, 1); ctx.fillStyle = q.col; ctx.strokeStyle = q.col; ctx.lineWidth = q.s * 0.7;
          if (q.trail) { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.04, q.y - q.vy * 0.04); ctx.stroke(); }
          ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; return true;
        }
        case 'heart': {
          q.ph += dt * 3; q.x += (q.vx + Math.sin(q.ph) * 24) * dt; q.y += q.vy * dt; q.life -= dt;
          if (q.life <= 0) return false;
          ctx.save(); ctx.translate(q.x, q.y); ctx.globalAlpha = Math.min(1, q.life); ctx.fillStyle = q.col; const s = q.s;
          ctx.beginPath(); ctx.moveTo(0, s * 0.35); ctx.bezierCurveTo(-s, -s * 0.2, -s * 0.5, -s, 0, -s * 0.45); ctx.bezierCurveTo(s * 0.5, -s, s, -s * 0.2, 0, s * 0.35); ctx.fill(); ctx.restore(); return true;
        }
      }
      return false;
    }
  }

  /* ---------------- arena de drift (vista de cima) ---------------- */
  class DriftArena {
    constructor(cv, colors) {
      this.cv = cv; this.ctx = cv.getContext('2d');
      this.marks = document.createElement('canvas'); this.mctx = this.marks.getContext('2d');
      this.parts = []; this.colors = colors; this.t = 0; this.raf = 0; this.dead = false;
      this.focus = null; this.fx = { x: 0, y: 0 };
      this.cars = colors.map((c, i) => ({ col: c, k: i, ang: 0, h: 0, steer: 0, pos: { x: 0, y: 0 }, slip: 0, ph: i * 2.1 }));
      this.resize = () => {
        const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
        this.W = r.width; this.H = r.height;
        cv.width = this.W * d; cv.height = this.H * d; this.ctx.setTransform(d, 0, 0, d, 0, 0);
        this.marks.width = this.W; this.marks.height = this.H;
        this.fx = { x: this.W / 2, y: this.H * 0.55 };
        if (!this.focus) this.focus = { ...this.fx };
      };
      this.resize(); addEventListener('resize', this.resize);
      cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); this.focus = { x: e.clientX - r.left, y: e.clientY - r.top }; U.Sfx.skid(); this.ring = { x: this.focus.x, y: this.focus.y, t: 0 }; });
      let last = performance.now();
      const loop = (now) => { if (this.dead) return; const dt = Math.min(0.04, (now - last) / 1000); last = now; this.step(dt); this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    }
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); removeEventListener('resize', this.resize); }
    path(car, t) {
      const { W, H } = this, m = Math.min(W, H);
      if (car.k === 0) { const R = m * 0.24, a = t * 1.5; return { x: this.fx.x + Math.cos(a) * R * 1.15, y: this.fx.y + Math.sin(a) * R * 0.95 }; }
      if (car.k === 1) { const a = t * 0.95 + car.ph, d = 1 + Math.sin(a) ** 2; return { x: W / 2 + (W * 0.36 * Math.cos(a)) / d, y: H * 0.5 + (H * 0.38 * Math.sin(a) * Math.cos(a)) / d }; }
      const a = -t * 1.15 + car.ph; return { x: W / 2 + Math.cos(a) * W * 0.4, y: H * 0.5 + Math.sin(a) * H * 0.32 };
    }
    step(dt) {
      this.t += dt;
      this.fx.x += (this.focus.x - this.fx.x) * Math.min(1, dt * 1.6); this.fx.y += (this.focus.y - this.fx.y) * Math.min(1, dt * 1.6);
      const { ctx, mctx, W, H } = this;
      mctx.globalCompositeOperation = 'destination-out'; mctx.fillStyle = 'rgba(0,0,0,.012)'; mctx.fillRect(0, 0, W, H); mctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      this.cars.forEach((c) => {
        const e = 0.012, p0 = this.path(c, this.t - e), p1 = this.path(c, this.t), p2 = this.path(c, this.t + e);
        const vx = (p2.x - p0.x) / (2 * e), vy = (p2.y - p0.y) / (2 * e), ax = (p2.x - 2 * p1.x + p0.x) / (e * e), ay = (p2.y - 2 * p1.y + p0.y) / (e * e);
        const cross = vx * ay - vy * ax, va = Math.atan2(vy, vx);
        const slipT = clamp(Math.sign(cross) * Math.min(0.95, Math.abs(cross) / 160000 + 0.25), -0.95, 0.95);
        c.slip += (slipT - c.slip) * Math.min(1, dt * 4);
        const target = va + c.slip;
        let d = target - c.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); c.ang += d * Math.min(1, dt * 10);
        c.steer = clamp(-c.slip * 0.9, -0.6, 0.6);
        c.pos = p1;
        const cs = Math.cos(c.ang), sn = Math.sin(c.ang), rear = [[-27, -19], [-27, 19]];
        rear.forEach(([lx, ly], wi) => {
          const wx = p1.x + lx * cs - ly * sn, wy = p1.y + lx * sn + ly * cs;
          if (Math.abs(c.slip) > 0.3) {
            if (c['m' + wi]) { mctx.strokeStyle = 'rgba(8,4,16,.55)'; mctx.lineWidth = 5; mctx.lineCap = 'round'; mctx.beginPath(); mctx.moveTo(c['m' + wi][0], c['m' + wi][1]); mctx.lineTo(wx, wy); mctx.stroke(); }
            c['m' + wi] = [wx, wy];
            if (Math.random() < 0.7) this.parts.push({ x: wx, y: wy, vx: rand(-15, 15), vy: rand(-15, 15), s: rand(6, 12), a: 0.5, g: rand(22, 44) });
          } else c['m' + wi] = null;
        });
      });
      ctx.drawImage(this.marks, 0, 0);
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const q = this.parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.s += q.g * dt; q.a -= dt * 0.55;
        if (q.a <= 0) { this.parts.splice(i, 1); continue; }
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.s);
        g.addColorStop(0, `rgba(215,190,255,${q.a})`); g.addColorStop(1, 'rgba(215,190,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill();
      }
      if (this.ring) { const r = this.ring; r.t += dt; if (r.t > 1.2) this.ring = null; else { ctx.strokeStyle = `rgba(216,180,254,${1 - r.t / 1.2})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, 10 + r.t * 90, 0, TAU); ctx.stroke(); } }
      this.cars.forEach((c) => drawTopCar(ctx, c.pos.x, c.pos.y, c.ang, c.steer, c.col, Math.min(1.35, Math.max(0.8, Math.min(W, H) / 520)), true));
    }
  }

  /* ---------------- cena de estrada (vista lateral parallax) ---------------- */
  class DriveScene {
    constructor(cv) {
      this.cv = cv; this.ctx = cv.getContext('2d');
      this.speed = 1; this.target = 1; this.t = 0; this.off = [0, 0, 0, 0]; this.dead = false;
      this.stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.55, s: Math.random() * 1.6 + 0.3, p: Math.random() * 6 }));
      const mk = (n, wmin, wmax, hmin, hmax, win) => {
        const arr = []; let x = 0;
        while (x < 2400) {
          const w = rand(wmin, wmax), h = rand(hmin, hmax), lit = [];
          if (win) for (let yy = 12; yy < h - 8; yy += 16) for (let xx = 8; xx < w - 10; xx += 14) if (Math.random() < 0.28) lit.push([xx, yy, pick(['#ffd98a', '#e9c2ff', '#ff9be0', '#a9d6ff'])]);
          arr.push({ x, w, h, lit }); x += w + rand(0, 8);
        }
        return arr;
      };
      this.L = [mk(0, 40, 90, 120, 260, false), mk(1, 50, 110, 150, 340, true), mk(2, 60, 130, 120, 300, true)];
      this.resize = () => {
        const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
        this.W = r.width; this.H = r.height; cv.width = this.W * d; cv.height = this.H * d; this.ctx.setTransform(d, 0, 0, d, 0, 0);
      };
      this.resize(); addEventListener('resize', this.resize);
      let last = performance.now();
      const loop = (now) => { if (this.dead) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; this.draw(dt); this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    }
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); removeEventListener('resize', this.resize); }
    draw(dt) {
      const { ctx, W, H } = this;
      this.speed += (this.target - this.speed) * Math.min(1, dt * 2.2); this.t += dt;
      const roadY = H * 0.74;
      const sk = ctx.createLinearGradient(0, 0, 0, roadY); sk.addColorStop(0, '#0a0418'); sk.addColorStop(0.55, '#2a0f4f'); sk.addColorStop(1, '#6b2a8f');
      ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      this.stars.forEach((s) => { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 1.5 + s.p)); ctx.fillStyle = '#fff'; ctx.fillRect(s.x * W, s.y * H, s.s, s.s); });
      ctx.globalAlpha = 1;
      // lua
      const mx = W * 0.8, my = H * 0.5, mr = Math.min(W, H) * 0.08;
      const mg = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 4); mg.addColorStop(0, 'rgba(233,213,255,.5)'); mg.addColorStop(1, 'rgba(233,213,255,0)');
      ctx.fillStyle = mg; ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
      ctx.fillStyle = '#f3e8ff'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(160,110,210,.35)'; [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.3], [-0.1, 0.4, 0.16]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(mx + a * mr, my + b * mr, r * mr, 0, TAU); ctx.fill(); });
      // prédios
      const cols = ['#1b0c33', '#150a2a', '#0d0618'], speeds = [18, 55, 130], hs = [0.9, 1, 1.1];
      this.L.forEach((layer, li) => {
        this.off[li] = (this.off[li] + speeds[li] * this.speed * dt) % 2400;
        ctx.fillStyle = cols[li];
        for (let rep = -1; rep < 2; rep++) layer.forEach((b) => {
          const x = b.x - this.off[li] + rep * 2400; if (x > W + 10 || x + b.w < -10) return;
          const h = b.h * hs[li] * (H / 700);
          ctx.fillStyle = cols[li]; ctx.fillRect(x, roadY - h, b.w, h);
          if (li === 0) { ctx.fillStyle = 'rgba(168,85,247,.12)'; ctx.fillRect(x, roadY - h, b.w, 2); }
          b.lit.forEach(([wx, wy, c]) => { if (wy < h - 6) { ctx.globalAlpha = 0.85; ctx.fillStyle = c; ctx.fillRect(x + wx, roadY - h + wy, 6, 8); } });
          ctx.globalAlpha = 1;
        });
        if (li === 0) { const fg = ctx.createLinearGradient(0, roadY - 160, 0, roadY); fg.addColorStop(0, 'rgba(168,85,247,0)'); fg.addColorStop(1, 'rgba(168,85,247,.35)'); ctx.fillStyle = fg; ctx.fillRect(0, roadY - 160, W, 160); }
      });
      // estrada
      const rg = ctx.createLinearGradient(0, roadY, 0, H); rg.addColorStop(0, '#16101f'); rg.addColorStop(1, '#07040c');
      ctx.fillStyle = rg; ctx.fillRect(0, roadY, W, H - roadY);
      ctx.fillStyle = 'rgba(168,85,247,.55)'; ctx.fillRect(0, roadY, W, 2);
      const rl = ctx.createLinearGradient(0, roadY, 0, H); rl.addColorStop(0, 'rgba(216,180,254,.07)'); rl.addColorStop(1, 'rgba(216,180,254,0)');
      ctx.fillStyle = rl; ctx.fillRect(W * 0.1, roadY + 3, W * 0.8, (H - roadY) * 0.5);
      this.off[3] = (this.off[3] + 520 * this.speed * dt) % 200;
      ctx.fillStyle = 'rgba(255,240,255,.75)';
      for (let x = -200 + (200 - this.off[3]); x < W + 200; x += 200) { ctx.beginPath(); const y = roadY + (H - roadY) * 0.58; ctx.moveTo(x, y); ctx.lineTo(x + 100, y); ctx.lineTo(x + 92, y + 6); ctx.lineTo(x - 8, y + 6); ctx.fill(); }
      // postes
      const lampOff = (this.off[2] * 1.4) % 480;
      for (let x = -lampOff; x < W + 60; x += 480) {
        ctx.fillStyle = '#0a0612'; ctx.fillRect(x, roadY - 130, 4, 130); ctx.fillRect(x, roadY - 130, 30, 4);
        const lg = ctx.createRadialGradient(x + 28, roadY - 124, 0, x + 28, roadY - 124, 120); lg.addColorStop(0, 'rgba(240,200,255,.55)'); lg.addColorStop(1, 'rgba(240,200,255,0)');
        ctx.fillStyle = lg; ctx.fillRect(x - 100, roadY - 250, 260, 260);
      }
      // linhas de velocidade
      if (this.speed > 1.6) {
        ctx.strokeStyle = `rgba(233,213,255,${Math.min(0.5, (this.speed - 1.6) * 0.3)})`; ctx.lineWidth = 1.5;
        for (let i = 0; i < 14; i++) { const y = rand(H * 0.3, H * 0.95), x = rand(0, W), l = rand(80, 260) * this.speed; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l, y); ctx.stroke(); }
      }
    }
  }

  window.FX = {
    Layer, DriftArena, DriveScene, bg: null, top: null,
    init() {
      this.bg = new Layer(document.getElementById('fx-bg'), true);
      this.top = new Layer(document.getElementById('fx-top'), false);
    },
  };
})();
