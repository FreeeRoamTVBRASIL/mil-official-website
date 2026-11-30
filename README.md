# PROJECT MIL — website V2 / Dossiê de operações

Experiência editorial em oito capítulos, publicada no mesmo GitHub Pages. Abertura com a marca oficial, infiltração com revelação vertical, ambientes, arsenal, seleção de operações, Saque Noturno, comunidade e Android. O checkpoint anterior à reconstrução é o commit `ffe95e2`.

## Direção e movimento

Rolagem nativa, duas sequências sticky e transformações ligadas ao progresso visível. O JavaScript mede apenas as cenas próximas à viewport e agenda um único frame por evento de rolagem; não há loop contínuo, canvas de tela inteira, áudio automático ou dependência GSAP. O menu permite reduzir movimento. A preferência do sistema, economia de dados e hardware reportado com até 2 GB/2 núcleos ativam a apresentação simplificada por padrão. Essas heurísticas não substituem testes em aparelhos físicos.

O recorte e a composição mobile são próprios, com imagens responsivas, navegação por toque e capítulos acessíveis diretamente. As operações usam abas com teclado; imagens ampliadas usam diálogo com Escape e retorno de foco.

## Fontes visuais

Somente a marca confirmada, as sete capturas fornecidas, o retrato oficial, o quadro do menu e fragmentos das artes de carregamento aprovadas. Não foram criados cenários, armas ou personagens. Perk e Saque Noturno estão identificados como arte de carregamento, e não como capturas de gameplay. O horizonte de Perk e o retrato têm resolução nativa limitada; o site não apresenta reconstruções artificiais desses recursos.

Os fragmentos das artes são preparados por `tools/prepare-art.py` (Pillow), lendo os originais sem alterá-los. Opcionalmente, o primeiro argumento é o diretório das sete capturas originais. A fonte Barlow Condensed é local, com licença OFL preservada.

## Verificação

`tools/verify-v2.py` executa validação em Edge isolado; `--record` grava a rolagem real em desktop e mobile. `tools/qa-v2.py` captura os capítulos para inspeção. Dependências temporárias ficam em `.qa-deps`, resultados em `.qa`; ambas as pastas estão excluídas do Git e são removíveis. A validação requer Python, Playwright, Edge e o codificador FFmpeg de teste. Não interfere na Unity nem gera executáveis do jogo.

Texto dos capítulos em `locales/chapters.mjs`; traduções e metadados preservados em `locales/*.json`. Estrutura em `tools/render.mjs`, apresentação em `css/styles.css`, interação em `js/main.js`. `node tools/render.mjs` gera os quatro HTMLs estáticos. O modo `--pilot` serve apenas à inspeção inicial; nunca publicar suas páginas parciais.

Site estático da Freeroam Entertainment. As páginas em português, inglês, espanhol e chinês simplificado estão prontas para o GitHub Pages. A arte de carregamento de cada modo acompanha o idioma, e as sete capturas reais foram otimizadas para WebP.

## Atualizar o APK

Publique somente um APK aprovado em GitHub Releases. Edite `apkUrl` em `js/site-config.mjs` com o endereço HTTPS direto do arquivo da release. O botão ficará disponível nos quatro idiomas após o próximo deploy. Uma string vazia restaura o estado de lançamento futuro. Nenhum APK deve entrar neste repositório.

## Atualizar o site

Edite o texto em `locales/`, atualize o estilo em `css/styles.css` ou ajuste a estrutura em `tools/render.mjs`. Execute `node tools/render.mjs` para regenerar as páginas localizadas e arquivos de SEO. Atualizações só de APK, CSS ou JavaScript dispensam essa geração.

Faça commit e push da branch `main`. O GitHub Pages publica automaticamente a partir da raiz da branch. Se o domínio mudar, atualize `siteUrl` e execute novamente o renderizador. Confira o deployment em Settings → Pages e teste as quatro rotas públicas antes da divulgação.

As imagens em destaque são capturas fornecidas para o site. As imagens identificadas como arte de carregamento fazem parte da apresentação visual dos modos. O código da Unity, os arquivos de desenvolvimento do jogo e executáveis ficam fora deste repositório.
