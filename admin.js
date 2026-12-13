/* ============ admin.js — painel de edição protegido por código ============ */
(function () {
  const { $, $$, esc, el } = U;
  const A = (window.Admin = {});
  const S = () => window.State;
  const ICON_NAMES = Object.keys(U.ICONS);
  const ANIMS = [['float', 'flutuar'], ['sway', 'balançar'], ['twinkle', 'brilhar'], ['spin', 'girar'], ['pulse', 'pulsar'], ['flutter', 'borboleta'], ['none', 'parado']];
  const TRANS = [['flip', 'Virar página'], ['car', 'Carro atravessa'], ['petals', 'Chuva de pétalas'], ['drift', 'Carro derrapando'], ['mist', 'Névoa paranormal'], ['random', 'Aleatória']];
  let tab = 'edit', root, bodyEl, unlocked = false, tmr, selSticker = -1, unlockedAt = 0;

  const isAdmin = () => { try { return localStorage.getItem(S().ADMIN) === '1'; } catch (e) { return false; } };
  const hashes = () => { const h = [window.SITE_CONTENT.meta.adminHash]; try { const d = S().content.meta.adminHash; if (d) h.push(d); } catch (e) {} return h; };
  const save = (re = true) => { S().saveDraft(); updBadge(); if (re) { clearTimeout(tmr); tmr = setTimeout(() => { S().render(S().idx, { silent: true }); }, 450); } };
  const updBadge = () => { const b = $('#admbadge'); if (b) { const n = Store.count; b.textContent = n ? n + ' mídia(s) pendente(s)' : 'rascunho local'; } };
  const page = () => S().content.pages[S().idx];
  const pdata = () => { const pg = page(); pg.data = S().pageData(pg); return pg.data; };

  /* ---------- init ---------- */
  A.init = () => {
    const hot = el('<button id="adminHot" aria-label="editor" tabindex="-1"></button>'); document.body.appendChild(hot);
    let c = 0, t0 = 0;
    hot.addEventListener('click', () => { const n = Date.now(); c = n - t0 < 1500 ? c + 1 : 1; t0 = n; if (c >= 5) { c = 0; A.open(); } });
    addEventListener('keydown', (e) => { if (e.ctrlKey && e.shiftKey && (e.key === 'E' || e.key === 'e')) { e.preventDefault(); A.open(); } });
    if (isAdmin()) { document.body.classList.add('is-admin'); S().bindStickers = bindStickers; } else S().bindStickers = bindStickers;
    window.addEventListener('page-rendered', () => { if (root && root.classList.contains('on') && unlocked) { draw(); } });
  };

  A.open = async () => {
    if (!root) build();
    root.classList.add('on'); document.body.classList.add('admin-open');
    if (isAdmin() && sessionStorage.getItem('livro.unlocked') === '1') { unlocked = true; }
    if (!unlocked) return lockScreen();
    S().bindStickers && S().bindStickers($('#stage .page'));
    draw();
  };
  A.close = () => { root && root.classList.remove('on'); document.body.classList.remove('admin-open'); S().rerender(); };

  function build() {
    root = el(`<aside id="adm"><div class="adm-bar"><b>✦ Editor</b><span id="admbadge"></span><button class="adm-x" title="fechar">×</button></div><nav class="adm-tabs"></nav><div class="adm-body"></div></aside>`);
    document.body.appendChild(root); bodyEl = $('.adm-body', root);
    $('.adm-x', root).addEventListener('click', A.close);
    const tabs = [['edit', 'Página'], ['pages', 'Ordem'], ['deco', 'Enfeites'], ['geral', 'Geral'], ['pub', 'Publicar']];
    $('.adm-tabs', root).innerHTML = tabs.map(([k, l]) => `<button data-t="${k}">${l}</button>`).join('');
    $('.adm-tabs', root).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; draw(); } });
  }

  async function lockScreen() {
    bodyEl.innerHTML = `<div class="adm-lock"><div class="lk-ico">${U.icon('key')}</div><h3>Área restrita</h3><p>Digite seu código para editar o livro.</p><input id="lkcode" type="password" autocomplete="off" placeholder="código"><button id="lkgo" class="btn">Entrar</button><small id="lkerr"></small></div>`;
    $('.adm-tabs', root).style.display = 'none';
    const go = async () => {
      const h = await U.hashCode($('#lkcode').value.trim());
      if (hashes().includes(h)) { try { localStorage.setItem(S().ADMIN, '1'); sessionStorage.setItem('livro.unlocked', '1'); } catch (e) {} unlocked = true; document.body.classList.add('is-admin'); S().rerender(); $('.adm-tabs', root).style.display = ''; draw(); }
      else { $('#lkerr').textContent = 'código incorreto'; $('#lkcode').value = ''; $('.lk-ico').classList.add('shake'); setTimeout(() => { const k = $('.lk-ico'); k && k.classList.remove('shake'); }, 500); }
    };
    $('#lkgo').addEventListener('click', go); $('#lkcode').addEventListener('keydown', (e) => e.key === 'Enter' && go()); setTimeout(() => $('#lkcode').focus(), 60);
  }

  /* ---------- desenhar abas ---------- */
  function draw() {
    if (!unlocked) return;
    $$('.adm-tabs button', root).forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    updBadge();
    ({ edit: drawEdit, pages: drawPages, deco: drawDeco, geral: drawGeral, pub: drawPub })[tab]();
  }

  /* ---------- campos genéricos ---------- */
  function fieldHTML(f, val, path) {
    const id = path, lab = `<label>${esc(f.l)}</label>`;
    switch (f.t) {
      case 'area': return `<div class="f">${lab}<textarea data-p="${id}" rows="4">${esc(val ?? '')}</textarea></div>`;
      case 'color': return `<div class="f row">${lab}<input type="color" data-p="${id}" value="${esc(val || '#8b3dff')}"></div>`;
      case 'number': return `<div class="f">${lab}<input type="number" data-p="${id}" value="${esc(val ?? 0)}"></div>`;
      case 'select': return `<div class="f">${lab}<select data-p="${id}">${(f.opts || []).map((o) => `<option ${o === val ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
      case 'strings': return `<div class="f">${lab}<textarea data-p="${id}" data-k="strings" rows="${Math.min(8, (val || []).length + 1)}">${esc((val || []).join('\n'))}</textarea></div>`;
      case 'image': case 'video': return `<div class="f media">${lab}<div class="mrow">${f.t === 'image' ? `<img class="mthumb" src="${esc(U.src(val) || U.ph('vazio'))}" alt="">` : ''}<input type="text" data-p="${id}" value="${esc(val || '')}" placeholder="${f.t === 'video' ? 'link do YouTube ou arquivo' : 'caminho ou link da imagem'}"><label class="btn sm up">${f.t === 'video' ? 'vídeo' : 'foto'}<input type="file" hidden data-up="${id}" accept="${f.t === 'video' ? 'video/*' : 'image/*'}"></label>${val ? `<button class="btn sm ghost" data-clr="${id}">✕</button>` : ''}</div></div>`;
      case 'list': return `<div class="f list"><label>${esc(f.l)}</label><div class="items">${(val || []).map((it, i) => `<details class="item" data-i="${i}"><summary><span>${esc(f.item || 'Item')} ${i + 1}</span><span class="ia"><button data-mv="${id}|${i}|-1">↑</button><button data-mv="${id}|${i}|1">↓</button><button data-del="${id}|${i}">🗑</button></span></summary>${f.of.map((sf) => fieldHTML(sf, it[sf.k], `${id}.${i}.${sf.k}`)).join('')}</details>`).join('')}</div><button class="btn sm" data-add="${id}">+ adicionar ${esc(f.item || 'item').toLowerCase()}</button></div>`;
      default: return `<div class="f">${lab}<input type="text" data-p="${id}" value="${esc(val ?? '')}"></div>`;
    }
  }
  const getp = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setp = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
  const blank = (fields) => Object.fromEntries(fields.map((f) => [f.k, f.t === 'list' || f.t === 'strings' ? [] : f.t === 'number' ? 0 : '']));
  const findF = (fields, path) => { // acha a definição do campo pelo caminho
    const ks = path.split('.'); let list = fields, f;
    for (let i = 0; i < ks.length; i++) { if (/^\d+$/.test(ks[i])) continue; f = list.find((x) => x.k === ks[i]); if (!f) return null; if (f.t === 'list') list = f.of; }
    return f;
  };

  function wire(container, fields, getObj, onChange, rerender) {
    container.addEventListener('input', (e) => {
      const t = e.target, p = t.dataset.p; if (!p) return;
      const o = getObj(); let v = t.value;
      if (t.dataset.k === 'strings') v = v.split('\n').map((s) => s.trimEnd()).filter((s) => s.trim());
      else if (t.type === 'number') v = parseFloat(v) || 0;
      setp(o, p, v); onChange();
    });
    container.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.dataset.up) {
        const file = t.files[0]; if (!file) return;
        if (file.size > 90 * 1024 * 1024) return S().toast('arquivo grande demais (máx. ~90MB). Use link do YouTube.');
        S().toast('processando…'); const path = await Store.addFile(file); setp(getObj(), t.dataset.up, path); onChange(true); rerender();
      }
    });
    container.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const o = getObj();
      if (b.dataset.clr) { setp(o, b.dataset.clr, ''); onChange(true); rerender(); }
      if (b.dataset.add) { const f = findF(fields, b.dataset.add); const arr = getp(o, b.dataset.add); arr.push(blank(f.of)); onChange(true); rerender(); }
      if (b.dataset.del) { const [p, i] = b.dataset.del.split('|'); getp(o, p).splice(+i, 1); onChange(true); rerender(); }
      if (b.dataset.mv) { const [p, i, d] = b.dataset.mv.split('|'); const arr = getp(o, p), a = +i, c = a + +d; if (c >= 0 && c < arr.length) { [arr[a], arr[c]] = [arr[c], arr[a]]; onChange(true); rerender(); } }
    });
  }

  /* ---------- aba Página ---------- */
  function drawEdit() {
    const pg = page(), def = Pages[pg.type], data = pdata();
    bodyEl.innerHTML = `<div class="adm-h"><span class="pill">${S().idx + 1}/${S().content.pages.length}</span><h4>${esc(def.label)}</h4></div>
      <div class="f"><label>Transição ao entrar nesta página</label><select id="trsel">${TRANS.map(([k, l]) => `<option value="${k}" ${pg.transition === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <p class="tip">Dica: use <b>**negrito**</b>, <i>*itálico*</i>, e <code>{{ela}}</code> / <code>{{eu}}</code> para os nomes.</p>
      ${def.fields.map((f) => fieldHTML(f, data[f.k], f.k)).join('')}
      <div class="adm-nav"><button class="btn sm ghost" id="aprev">← página</button><button class="btn sm ghost" id="anext">página →</button></div>`;
    const keep = bodyEl.scrollTop;
    $('#trsel').addEventListener('change', (e) => { pg.transition = e.target.value; save(false); });
    $('#aprev').addEventListener('click', () => S().go(S().idx - 1, true)); $('#anext').addEventListener('click', () => S().go(S().idx + 1, true));
    if (!bodyEl._wired) bodyEl._wired = null;
    wireOnce('edit', def.fields, pdata, (structural) => save(true), () => { const k = bodyEl.scrollTop; drawEdit(); bodyEl.scrollTop = k; });
    bodyEl.scrollTop = keep;
  }
  let wiredFor = null, wiredFn = null;
  function wireOnce(name, fields, getObj, onChange, rerender) {
    // remove ouvintes antigos clonando o container
    const clone = bodyEl.cloneNode(true); bodyEl.parentNode.replaceChild(clone, bodyEl); bodyEl = clone;
    wire(bodyEl, fields, getObj, onChange, rerender);
    rebindLocal();
  }
  function rebindLocal() {
    const t = $('#trsel'); if (t) { const pg = page(); t.addEventListener('change', (e) => { pg.transition = e.target.value; save(false); }); }
    const p = $('#aprev'); if (p) p.addEventListener('click', () => S().go(S().idx - 1, true));
    const n = $('#anext'); if (n) n.addEventListener('click', () => S().go(S().idx + 1, true));
  }

  /* ---------- aba Ordem ---------- */
  function drawPages() {
    const pgs = S().content.pages;
    bodyEl = swapBody();
    bodyEl.innerHTML = `<p class="tip">Toque numa página para editá-la. Reordene, duplique ou apague.</p>
      <div class="plist">${pgs.map((pg, i) => `<div class="prow ${i === S().idx ? 'on' : ''}" data-i="${i}"><span class="n">${i + 1}</span><span class="nm">${esc(Pages[pg.type].label)}</span><span class="ia"><button data-a="up">↑</button><button data-a="dn">↓</button><button data-a="dup">⧉</button><button data-a="del">🗑</button></span></div>`).join('')}</div>
      <div class="f"><label>Adicionar página</label><select id="newtype">${Object.entries(Pages).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}</select></div><button class="btn" id="addpg">+ adicionar depois da atual</button>`;
    bodyEl.addEventListener('click', (e) => {
      const row = e.target.closest('.prow'), b = e.target.closest('button[data-a]');
      if (b && row) {
        const i = +row.dataset.i, a = b.dataset.a;
        if (a === 'up' && i > 0) { [pgs[i - 1], pgs[i]] = [pgs[i], pgs[i - 1]]; if (S().idx === i) S().idx--; }
        if (a === 'dn' && i < pgs.length - 1) { [pgs[i + 1], pgs[i]] = [pgs[i], pgs[i + 1]]; if (S().idx === i) S().idx++; }
        if (a === 'dup') { const c = JSON.parse(JSON.stringify(pgs[i])); c.id = 'p' + Date.now().toString(36); pgs.splice(i + 1, 0, c); }
        if (a === 'del') { if (pgs.length <= 1) return S().toast('precisa ter ao menos 1 página'); if (!confirm('Apagar esta página?')) return; pgs.splice(i, 1); S().idx = Math.min(S().idx, pgs.length - 1); }
        S().saveDraft(); S().render(S().idx, { silent: true }); drawPages(); return;
      }
      if (row) { S().go(+row.dataset.i, true); setTimeout(() => { tab = 'edit'; draw(); }, 50); }
    });
    $('#addpg').addEventListener('click', () => {
      const type = $('#newtype').value, id = 'p' + Date.now().toString(36);
      pgs.splice(S().idx + 1, 0, { id, type, transition: 'flip', data: {}, stickers: [] }); S().saveDraft(); S().go(S().idx + 1, true); setTimeout(() => { tab = 'edit'; draw(); }, 50);
    });
  }
  function swapBody() { const c = bodyEl.cloneNode(false); bodyEl.parentNode.replaceChild(c, bodyEl); return c; }

  /* ---------- aba Enfeites ---------- */
  function drawDeco() {
    bodyEl = swapBody();
    const pg = page(); pg.stickers = pg.stickers || [];
    const fx = ['clr:#c084fc', 'clr:#f0abfc', 'clr:#ffffff', 'clr:#ff6fae', 'clr:#ffd166'];
    bodyEl.innerHTML = `<p class="tip">Toque num ícone para colocá-lo nesta página. Depois <b>arraste direto na página</b> para posicionar.</p>
      <div class="igrid">${ICON_NAMES.map((n) => `<button data-ic="${n}" title="${n}">${U.icon(n)}</button>`).join('')}</div>
      <div class="arow"><button class="btn sm" id="addcar">+ carro roxo</button><label class="btn sm up">+ minha imagem<input type="file" accept="image/*" hidden id="addimg"></label></div>
      <h5>Nesta página (${pg.stickers.length})</h5>
      <div class="slist">${pg.stickers.map((s, i) => `<div class="srow ${i === selSticker ? 'on' : ''}" data-i="${i}"><span class="sp">${s.kind === 'icon' ? U.icon(s.icon) : s.kind === 'lily' ? U.icon('lily') : s.kind === 'car' ? U.icon('car') : U.icon('camera')}</span>
        <input type="range" min="20" max="260" value="${s.size || 64}" data-sz="${i}" title="tamanho"><input type="color" value="${s.color || '#c084fc'}" data-col="${i}"><select data-an="${i}">${ANIMS.map(([k, l]) => `<option value="${k}" ${s.anim === k ? 'selected' : ''}>${l}</option>`).join('')}</select><button data-rm="${i}">🗑</button></div>`).join('') || '<p class="tip">nenhum enfeite ainda</p>'}</div>`;
    bodyEl.addEventListener('click', (e) => {
      const ic = e.target.closest('[data-ic]'), rm = e.target.closest('[data-rm]');
      if (ic) { pg.stickers.push({ kind: 'icon', icon: ic.dataset.ic, x: 50 + (Math.random() - 0.5) * 30, y: 30 + Math.random() * 30, size: 56, anim: 'float', color: '#d8b4fe' }); selSticker = pg.stickers.length - 1; refresh(); }
      if (e.target.id === 'addcar') { pg.stickers.push({ kind: 'car', x: 30, y: 80, size: 70, anim: 'none', color: '#8b3dff' }); refresh(); }
      if (rm) { pg.stickers.splice(+rm.dataset.rm, 1); selSticker = -1; refresh(); }
    });
    bodyEl.addEventListener('input', (e) => {
      const t = e.target, i = t.dataset.sz ?? t.dataset.col ?? t.dataset.an; if (i === undefined) return; const s = pg.stickers[+i];
      if (t.dataset.sz !== undefined) s.size = +t.value; if (t.dataset.col !== undefined) s.color = t.value; if (t.dataset.an !== undefined) s.anim = t.value;
      save(true);
    });
    $('#addimg').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; const path = await Store.addFile(f); pg.stickers.push({ kind: 'img', src: path, x: 60, y: 40, size: 120, anim: 'float' }); refresh(); });
    function refresh() { S().saveDraft(); S().render(S().idx, { silent: true }); drawDeco(); }
  }

  /* arrastar stickers na página (modo admin) + interação do visitante */
  function bindStickers(sec) {
    if (!sec) return;
    const pg = S().content.pages[S().idx], adminOn = document.body.classList.contains('admin-open') && unlocked;
    $$('.stk', sec).forEach((node) => {
      const s = pg.stickers[+node.dataset.i];
      if (!adminOn) { node.addEventListener('pointerdown', () => { U.Sfx.pop(700); const r = node.getBoundingClientRect(); for (let i = 0; i < 6; i++) FX.top.spark(r.left + r.width / 2, r.top + r.height / 2, '#e9d5ff', { sp: 90, g: 0 }); node.classList.remove('hit'); void node.offsetWidth; node.classList.add('hit'); }); return; }
      node.classList.add('editable');
      let sx, sy, ox, oy, drag = false;
      node.addEventListener('pointerdown', (e) => { drag = true; const r = sec.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = s.x; oy = s.y; node.setPointerCapture(e.pointerId); e.stopPropagation(); });
      node.addEventListener('pointermove', (e) => { if (!drag) return; const r = sec.getBoundingClientRect(); s.x = U.clamp(ox + ((e.clientX - sx) / r.width) * 100, -5, 100); s.y = U.clamp(oy + ((e.clientY - sy) / r.height) * 100, -5, 100); node.style.left = s.x + '%'; node.style.top = s.y + '%'; });
      node.addEventListener('pointerup', () => { if (drag) { drag = false; S().saveDraft(); } });
    });
  }

  /* ---------- aba Geral ---------- */
  function drawGeral() {
    bodyEl = swapBody();
    const m = S().content.meta; m.github = m.github || { owner: '', repo: '', branch: 'main' };
    bodyEl.innerHTML = `<div class="f"><label>Título da aba do navegador</label><input data-m="title" value="${esc(m.title)}"></div>
      <div class="f"><label>Seu nome → {{eu}}</label><input data-m="me" value="${esc(m.me)}"></div>
      <div class="f"><label>Nome dela → {{ela}}</label><input data-m="her" value="${esc(m.her)}"></div>
      <div class="f"><label>WhatsApp (com DDI, só números)</label><input data-m="whatsapp" value="${esc(m.whatsapp)}" placeholder="5511999999999"></div>
      <div class="f"><label>Texto do botão de abrir</label><input data-m="openText" value="${esc(m.openText)}"></div>
      <div class="f"><label>Frase da abertura</label><input data-m="openSub" value="${esc(m.openSub)}"></div>
      <div class="f media"><label>Música de fundo (mp3)</label><div class="mrow"><input data-m="music" value="${esc(m.music || '')}" placeholder="vazio = som ambiente"><label class="btn sm up">mp3<input type="file" hidden accept="audio/*" id="musicup"></label></div></div>
      <h5>Código do editor</h5><div class="f"><label>Novo código (deixe vazio para manter)</label><input id="newcode" type="password" placeholder="••••••"></div><button class="btn sm" id="setcode">trocar código</button>
      <h5>GitHub (para publicar daqui)</h5>
      <div class="f"><label>Usuário</label><input data-g="owner" value="${esc(m.github.owner)}"></div><div class="f"><label>Repositório</label><input data-g="repo" value="${esc(m.github.repo)}"></div><div class="f"><label>Branch</label><input data-g="branch" value="${esc(m.github.branch || 'main')}"></div>
      <div class="f"><label>Token (fica só neste aparelho)</label><input id="gtoken" type="password" value="${esc(Store.token())}" placeholder="github_pat_…"></div>`;
    bodyEl.addEventListener('input', (e) => { const t = e.target; if (t.dataset.m) m[t.dataset.m] = t.value; if (t.dataset.g) m.github[t.dataset.g] = t.value; if (t.id === 'gtoken') Store.setToken(t.value.trim()); S().saveDraft(); if (t.dataset.m === 'title') document.title = U.plain(t.value); });
    $('#musicup').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; m.music = await Store.addFile(f); S().saveDraft(); drawGeral(); });
    $('#setcode').addEventListener('click', async () => { const v = $('#newcode').value.trim(); if (v.length < 4) return S().toast('use ao menos 4 caracteres'); m.adminHash = await U.hashCode(v); S().saveDraft(); $('#newcode').value = ''; S().toast('código trocado. Publique para valer em todos os aparelhos.'); });
  }

  /* ---------- aba Publicar ---------- */
  function drawPub() {
    bodyEl = swapBody();
    bodyEl.innerHTML = `<p class="tip">Tudo que você edita fica salvo <b>só neste aparelho</b> (rascunho). Ela só vê as mudanças depois que você publicar.</p>
      <button class="btn big" id="pubgh">🚀 Publicar no GitHub</button>
      <div class="pubrow"><button class="btn sm ghost" id="dlc">baixar content.js</button><button class="btn sm ghost" id="dlm">baixar mídias (${Store.count})</button></div>
      <pre id="publog" class="log"></pre>
      <h5>Zona de cuidado</h5>
      <button class="btn sm ghost" id="discard">descartar rascunho (voltar ao publicado)</button>
      <button class="btn sm ghost" id="logout">sair do editor</button>
      <p class="tip">Sem token? Baixe o <code>content.js</code> e as mídias, coloque em <code>data/</code> e <code>media/</code> do repositório e faça commit.</p>`;
    const log = (t) => { const p = $('#publog'); p.textContent += t + '\n'; p.scrollTop = 1e9; };
    $('#pubgh').addEventListener('click', async (e) => {
      e.target.disabled = true; $('#publog').textContent = '';
      try { const n = await Store.publish(log); log(`✔ publicado! (${n} mídia(s)). O GitHub Pages atualiza em ~1 min.`); updBadge(); S().toast('publicado ✔'); }
      catch (err) { log('✖ ' + err.message); } e.target.disabled = false;
    });
    const dl = (name, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    $('#dlc').addEventListener('click', () => dl('content.js', new Blob([Store.contentText()], { type: 'text/javascript' })));
    $('#dlm').addEventListener('click', () => Object.entries(Store.pending).forEach(([p, b], i) => setTimeout(() => dl(p.split('/').pop(), b), i * 300)));
    $('#discard').addEventListener('click', () => { if (!confirm('Descartar tudo que ainda não foi publicado?')) return; localStorage.removeItem(S().DRAFT); Object.keys(Store.pending).forEach((p) => Store.clear(p)); S().rerender(); draw(); });
    $('#logout').addEventListener('click', () => { localStorage.removeItem(S().ADMIN); sessionStorage.removeItem('livro.unlocked'); unlocked = false; document.body.classList.remove('is-admin'); A.close(); });
  }
})();
