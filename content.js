/* =====================================================================
   content.js — TODO o conteúdo do livro.
   Você NÃO precisa editar este arquivo na mão: use o painel (Ctrl+Shift+E
   ou toque 5x no cantinho inferior esquerdo) e clique em "Publicar".
   ===================================================================== */
window.SITE_CONTENT = {
  meta: {
    title: 'Para você',
    me: 'Seu Nome',            // quem escreve  → {{eu}}
    her: 'Nome Dela',          // quem lê       → {{ela}}
    whatsapp: '',              // seu número com DDI, ex.: 5511999999999 (botão "Avisar no WhatsApp")
    music: '',                 // ex.: media/musica.mp3  (vazio = ambiente sintetizado)
    openText: 'toque para abrir',
    openSub: 'um livro escrito para você',
    adminHash: 'f2b3315b2ad4b241706c8a97050850d52e6c184d908a14ace79385479cac9b8b', // código inicial: lirio2026 (TROQUE no painel)
    github: { owner: '', repo: '', branch: 'main' },
  },
  pages: [
    { id: 'p-capa', type: 'cover', transition: 'petals', data: {}, stickers: [
      { kind: 'icon', icon: 'sparkle', x: 14, y: 18, size: 34, anim: 'twinkle' }, { kind: 'icon', icon: 'butterfly', x: 82, y: 24, size: 46, anim: 'flutter' } ] },
    { id: 'p-carta', type: 'letter', transition: 'flip', data: {}, stickers: [] },
    { id: 'p-quem', type: 'editorial', transition: 'car', data: {}, stickers: [{ kind: 'lily', x: 90, y: 88, size: 90, anim: 'sway' }] },
    { id: 'p-filme', type: 'filmstrip', transition: 'flip', data: {}, stickers: [] },
    { id: 'p-estrada', type: 'drive', transition: 'car', data: {}, stickers: [] },
    { id: 'p-ignicao', type: 'ignition', transition: 'drift', data: {}, stickers: [] },
    { id: 'p-drift', type: 'drift', transition: 'drift', data: {}, stickers: [] },
    { id: 'p-carros', type: 'carshow', transition: 'car', data: {}, stickers: [] },
    { id: 'p-historia', type: 'story', transition: 'petals', data: {}, stickers: [] },
    { id: 'p-chat', type: 'chat', transition: 'flip', data: {}, stickers: [] },
    { id: 'p-tarot', type: 'tarot', transition: 'mist', data: {}, stickers: [] },
    { id: 'p-ritual', type: 'ritual', transition: 'mist', data: {}, stickers: [] },
    { id: 'p-ordem', type: 'ordem', transition: 'mist', data: {}, stickers: [] },
    { id: 'p-nbc', type: 'nbc', transition: 'mist', data: {}, stickers: [] },
    { id: 'p-parabatai', type: 'parabatai', transition: 'petals', data: {}, stickers: [] },
    { id: 'p-flux', type: 'flux', transition: 'mist', data: {}, stickers: [] },
    { id: 'p-museu', type: 'museum', transition: 'flip', data: {}, stickers: [] },
    { id: 'p-starry', type: 'starry', transition: 'petals', data: {}, stickers: [] },
    { id: 'p-lirios', type: 'lilies', transition: 'petals', data: {}, stickers: [] },
    { id: 'p-galeria', type: 'gallery', transition: 'flip', data: {}, stickers: [] },
    { id: 'p-video', type: 'video', transition: 'car', data: {}, stickers: [] },
    { id: 'p-promessa', type: 'ornate', transition: 'petals', data: {}, stickers: [] },
    { id: 'p-final', type: 'final', transition: 'drift', data: {}, stickers: [] },
  ],
};
