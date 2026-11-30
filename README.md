# PROJECT MIL — site oficial

Site estático da Freeroam Entertainment. As páginas em português, inglês, espanhol e chinês simplificado estão prontas para o GitHub Pages. A arte de carregamento de cada modo acompanha o idioma, e as sete capturas reais foram otimizadas para WebP.

## Atualizar o APK

Publique somente um APK aprovado em GitHub Releases. Edite `apkUrl` em `js/site-config.mjs` com o endereço HTTPS direto do arquivo da release. O botão ficará disponível nos quatro idiomas após o próximo deploy. Uma string vazia restaura o estado de lançamento futuro. Nenhum APK deve entrar neste repositório.

## Atualizar o site

Edite o texto em `locales/`, atualize o estilo em `css/styles.css` ou ajuste a estrutura em `tools/render.mjs`. Execute `node tools/render.mjs` para regenerar as páginas localizadas e arquivos de SEO. Atualizações só de APK, CSS ou JavaScript dispensam essa geração.

Faça commit e push da branch `main`. O GitHub Pages publica automaticamente a partir da raiz da branch. Se o domínio mudar, atualize `siteUrl` e execute novamente o renderizador. Confira o deployment em Settings → Pages e teste as quatro rotas públicas antes da divulgação.

As imagens em destaque são capturas fornecidas para o site. As imagens identificadas como arte de carregamento fazem parte da apresentação visual dos modos. O código da Unity, os arquivos de desenvolvimento do jogo e executáveis ficam fora deste repositório.
