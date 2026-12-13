# Livro interativo

Site em páginas (um "livro") com animações, carros roxos, lírios, ritual paranormal e painel de edição.

## Publicar no GitHub Pages
1. Crie um repositório (pode ser **privado** se tiver GitHub Pro; senão público).
2. Envie todos os arquivos desta pasta para a raiz do repositório.
3. Settings → Pages → Branch `main` / pasta `/ (root)` → Save.
4. O link fica `https://SEU-USUARIO.github.io/NOME-DO-REPO/` (demora ~1 min).

## Abrir o editor
- Computador: `Ctrl + Shift + E`
- Celular: toque **5 vezes rápido** no cantinho inferior esquerdo da tela
- Ou abra o link com `?edit` no final
- **Código inicial: `lirio2026`** → troque já em *Geral → Código do editor*.

## Como editar
Aba **Página**: textos, fotos, vídeos (upload ou link do YouTube), cores, listas.
Aba **Ordem**: reordenar, duplicar, apagar e adicionar páginas (17 modelos).
Aba **Enfeites**: ícones, lírios, carros e imagens suas; arraste direto na página.
Aba **Geral**: nomes, WhatsApp, música, código, dados do GitHub.
Aba **Publicar**: envia tudo para o GitHub.

Use `{{ela}}` e `{{eu}}` nos textos para os nomes; `**negrito**` e `*itálico*`.

## Publicar pelo painel
1. GitHub → Settings → Developer settings → Fine-grained tokens → novo token, só neste repositório, permissão **Contents: Read and write**.
2. Painel → Geral: usuário, repositório, branch e o token (fica só no seu aparelho).
3. Painel → Publicar → **Publicar no GitHub**.

Sem token: baixe `content.js` e as mídias, coloque em `data/` e `media/` e faça commit.

## Segurança (importante)
O site é estático, então o código protege **o editor** (ninguém usa o painel sem ele, e só quem tem seu token publica no repositório). Mas o conteúdo publicado é público para quem tiver o link. Não coloque nada que não possa ser visto por quem receber o link. Troque o código padrão.

## Vídeos
Use link do YouTube (não listado) ou arquivos .mp4 pequenos (< 25 MB). Fotos são reduzidas automaticamente.
