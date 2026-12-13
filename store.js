/* ============ store.js — mídia pendente (IndexedDB) + publicação no GitHub ============ */
(function () {
  const DB = 'livro-media', ST = 'files';
  let db = null;
  const open = () => new Promise((res) => {
    if (!window.indexedDB) return res(null);
    const rq = indexedDB.open(DB, 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore(ST);
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => res(null);
  });
  const tx = (mode, fn) => new Promise((res) => {
    if (!db) return res(null);
    try { const t = db.transaction(ST, mode), s = t.objectStore(ST), r = fn(s); t.oncomplete = () => res(r && r.result !== undefined ? r.result : true); t.onerror = () => res(null); } catch (e) { res(null); }
  });

  const Store = (window.Store = {
    pending: {}, // path -> Blob
    async init() {
      db = await open();
      if (!db) return;
      await new Promise((res) => {
        const t = db.transaction(ST, 'readonly'), s = t.objectStore(ST), rq = s.openCursor();
        rq.onsuccess = () => { const c = rq.result; if (c) { Store.pending[c.key] = c.value; U.preview[c.key] = URL.createObjectURL(c.value); c.continue(); } else res(); };
        rq.onerror = () => res();
      });
    },
    async put(path, blob) { Store.pending[path] = blob; U.preview[path] = URL.createObjectURL(blob); await tx('readwrite', (s) => s.put(blob, path)); },
    async clear(path) { delete Store.pending[path]; await tx('readwrite', (s) => s.delete(path)); },
    get count() { return Object.keys(Store.pending).length; },

    /* reduz foto antes de guardar (cabe no GitHub e carrega rápido) */
    async shrink(file, max = 1800, q = 0.86) {
      if (!/^image\/(jpe?g|png|webp)/.test(file.type)) return file;
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
        const k = Math.min(1, max / Math.max(img.width, img.height));
        if (k === 1 && file.size < 600000) return file;
        const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        return await new Promise((res) => cv.toBlob((b) => res(b || file), 'image/jpeg', q));
      } catch (e) { return file; } finally { URL.revokeObjectURL(url); }
    },
    slug: (n) => n.toLowerCase().replace(/\.[^.]+$/, '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'arquivo',
    async addFile(file) {
      const isImg = /^image\//.test(file.type);
      const blob = isImg ? await Store.shrink(file) : file;
      const ext = isImg ? (blob.type === 'image/jpeg' ? 'jpg' : (file.name.split('.').pop() || 'png').toLowerCase()) : (file.name.split('.').pop() || 'bin').toLowerCase();
      const path = `media/${Date.now().toString(36)}-${Store.slug(file.name)}.${ext}`;
      await Store.put(path, blob); return path;
    },

    /* ---------- GitHub ---------- */
    token: () => { try { return localStorage.getItem('livro.token') || ''; } catch (e) { return ''; } },
    setToken: (t) => { try { t ? localStorage.setItem('livro.token', t) : localStorage.removeItem('livro.token'); } catch (e) {} },
    async gh(method, path, body) {
      const m = (window.State.content.meta.github) || {};
      const r = await fetch(`https://api.github.com/repos/${m.owner}/${m.repo}/contents/${path}${method === 'GET' ? `?ref=${encodeURIComponent(m.branch || 'main')}` : ''}`, {
        method, headers: { Authorization: 'Bearer ' + Store.token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: body ? JSON.stringify(body) : undefined,
      });
      if (r.status === 404 && method === 'GET') return null;
      if (!r.ok) { let t = ''; try { t = (await r.json()).message; } catch (e) {} throw new Error(`${r.status} ${t}`); }
      return r.json();
    },
    toB64: (blob) => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.onerror = rej; f.readAsDataURL(blob); }),
    async putFile(path, b64, msg) {
      const m = window.State.content.meta.github, ex = await Store.gh('GET', path);
      return Store.gh('PUT', path, { message: msg, content: b64, branch: m.branch || 'main', ...(ex && ex.sha ? { sha: ex.sha } : {}) });
    },
    contentText() { return `/* gerado pelo painel em ${new Date().toLocaleString('pt-BR')} */\nwindow.SITE_CONTENT = ${JSON.stringify(window.State.content, null, 2)};\n`; },
    async publish(log) {
      const m = window.State.content.meta.github || {};
      if (!m.owner || !m.repo) throw new Error('Preencha usuário e repositório na aba Geral.');
      if (!Store.token()) throw new Error('Cole seu token do GitHub na aba Geral.');
      const paths = Object.keys(Store.pending);
      for (let i = 0; i < paths.length; i++) {
        log(`enviando mídia ${i + 1}/${paths.length}: ${paths[i]}`);
        await Store.putFile(paths[i], await Store.toB64(Store.pending[paths[i]]), 'mídia: ' + paths[i]);
      }
      log('enviando conteúdo…');
      const text = Store.contentText();
      await Store.putFile('data/content.js', btoa(unescape(encodeURIComponent(text))), 'atualiza conteúdo do livro');
      for (const p of paths) await Store.clear(p);
      return paths.length;
    },
  });
})();
