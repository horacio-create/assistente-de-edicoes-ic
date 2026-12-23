# Histórico de versões

## 1.19.1 — Ofertas: encarte de Ano Novo da Uniforça — 23/12/2026

- Bebidas com a foto colada embaixo do selo: cada foto ia para a oferta da fileira de baixo, e a importação parava em "Não foi possível isolar a foto de Suco De Uva Terra Sol Integral 1,5L". Agora cada garrafa fica com o próprio selo.
- Uma arte com margem transparente (painel da Batata Palha Yoki) não engole mais a foto do produto vizinho (Molho de Tomate Predilecta).
- Painel com dois produtos lado a lado (Carvão Phoenix e Acendedor Paraná): cada oferta recorta o seu lado, com o aviso para conferir o recorte.
- Conferido nos 52 encartes da Uniforça de outubro a dezembro: os demais saem iguais, e o Wafer Bauducco da capa de 15 a 21.10 passa a trazer os três sabores.

## 1.19.0 — Vídeos numerados, fundo desfocado nas Imagens e painel de tarefas — 22/12/2026

- Vídeos: com "Manter os nomes originais dos arquivos" marcado, a nova opção "Numerar" salva como "VT 1 - nome original", "VT 2 - …", na ordem da fila.
- Imagens: "Desfocar fundo" passa a aparecer também nas opções de fundo das imagens.
- Painel de tarefas: no modo escuro o cabeçalho ficava branco com letra branca; agora fica escuro e legível.
- Painel de tarefas: cada tarefa concluída ganha um X (ao passar o mouse) para tirá-la da lista, como no Google Drive.

## 1.18.1 — Ofertas: foto embaixo do selo de preço — 19/12/2026

- Na leitura de encartes com grade densa, uma oferta sem foto acima do selo agora pega a foto logo abaixo dele. No encarte de Natal da Uniforça, a faixa de vinhos e destilados do rodapé tem as garrafas embaixo dos selos, e a importação parava em "Não foi possível isolar a foto de Vinho Brasileiro Almaden Frisante 750ml (Tipos)".
- Cópias encostadas da mesma imagem vão juntas para o selo mais próximo: uma cópia do Red Label escondida atrás da Ypióca ia para a foto da cachaça.
- Só vale para ofertas que ficavam sem foto; as demais leituras não mudam.

## 1.18.0 — Retenção de 7 dias no servidor — 10/12/2026

- No servidor, edições de Imagens e Vídeos sem alteração há 7 dias são apagadas automaticamente, com as mídias e logos. O registro no Histórico continua.
- Nas Ofertas, os vídeos gerados há mais de 7 dias são apagados (o arquivo e o item da lista de vídeos), assim como as prévias de cartelas sem uso, que o app gera de novo quando o pedido é aberto. Pedidos, biblioteca de imagens, miniaturas, templates, modelos, encartes e lotes nunca são apagados.
- A limpeza roda ao subir o servidor e a cada 6 horas. Edições recentes e a lista de vídeos das Ofertas mostram o aviso do prazo.
- Ligada por `INDOOR_RETENCAO_DIAS` no `deploy/compose.yaml`. Sem a variável (app local), nada é apagado.

## 1.17.5 — Ofertas: tabela de tamanhos das fraldas como tag — 03/12/2026

- Na leitura de encartes, a tabela de tamanhos das fraldas ("Clube de desconto · Tam · Qtd · Preço") vira tag do produto com os números. A moldura da tabela é uma imagem e os valores são texto do PDF; quando a tabela era mais alta que meia foto, ela ficava grudada na foto da fralda, vazia.
- Vale para qualquer imagem pequena com texto do PDF escrito por cima. Nos outros encartes conferidos, a leitura não mudou.

## 1.17.4 — Ofertas: data da oferta numa linha só (Hora da Feira e Hora da Carne) — 28/11/2026

- Nos templates Hora da Feira e Hora da Carne, o período das ofertas fica numa linha só abaixo de "Ofertas válidas para os dias". Datas longas, como "30 de Novembro e 01 de Dezembro de 2026", quebravam para uma terceira linha que ficava escondida atrás do painel branco; agora a letra diminui o necessário para caber.
- As cópias desses templates já instaladas são atualizadas automaticamente, com backup; templates personalizados pela tela são preservados.

## 1.17.3 — Ofertas: template Black Friday Uniforça — 26/11/2026

- Novo template "Black Friday — Rede Uniforça" no formato do 3 Dias + Baratos: arte do encarte Black Friday (bloco de neon, logo, "Ofertas Imbatíveis pra você!" e o aviso do Clube de Descontos), com as texturas do fundo do encarte.
- Mesmos campos e cartelas flexíveis do 3 Dias + Baratos; a data já vem como 27 a 29 de novembro de 2026 e continua editável.

## 1.17.2 — Cartelas: conferência do briefing já monta as cartelas — 19/11/2026

- No Cartelas de VT, depois de ler mensagens, prints e áudios, o botão "Montar as cartelas" leva o roteiro ao pedido e já monta as cartelas, abrindo a etapa Materiais. Antes era preciso clicar em "Usar no pedido do trabalho" e depois em "Organizar cartelas".
- Se o trabalho já tiver cartelas, o sistema pede confirmação antes de substituí-las.

## 1.17.1 — Cartelas: roteiro organizado ao avançar — 19/11/2026

- No Cartelas de VT, avançar do Pedido para Materiais, Estilo ou as etapas seguintes organiza o roteiro em cartelas automaticamente. Antes era possível seguir sem clicar em "Organizar cartelas": o trabalho ficava sem cartelas, os templates não podiam ser aplicados e o roteiro, a logo e as fotos não eram distribuídos.
- Sem roteiro escrito, o Cartelas permanece no Pedido e avisa o que falta.

## 1.17.0 — Cartelas de VT no Assistente de Edições — 19/11/2026

- O Assistente de Cartelas passa a ser uma ferramenta do Assistente de Edições: "Cartelas de VT" aparece no menu e na tela inicial e abre dentro do sistema, sem precisar iniciar o Cartelas separado.
- O fluxo continua o mesmo (Pedido → Materiais → Estilo → Edição → Revisão e entrega), com PSDs em camadas quando o Photoshop está instalado no computador e leitura local de prints e áudios quando preparada (Preparar leitura local.cmd na pasta cartelas).
- Backups, entregas e capturas do Cartelas ficam na pasta de dados do sistema (dados/cartelas).
- No servidor, o acesso é liberado por cargo em Usuários, como as demais ferramentas.

## 1.16.5 — Preços do vídeo iguais aos do editor — 17/11/2026

- Nos templates de cartelas flexíveis, o tamanho do selo, dos preços e dos títulos passa a ser calculado em cada cartela. Antes era calculado com todos os produtos da página: o editor (com todos os produtos do encarte) e cada vídeo (só com os seus) desenhavam a mesma cartela de jeitos diferentes, e os preços apareciam deslocados no vídeo.
- Os templates já instalados recebem a correção automaticamente; templates personalizados pelo designer são preservados.

## 1.16.4 — Template Ofertas para Encher o Seu Carrinho — 16/11/2026

- Novo template "Ofertas para Encher o Seu Carrinho" (Rede Uniforça), com a data editável abaixo de "Ofertas Válidas para os dias" (dias e mês em negrito, como na arte).

## 1.16.3 — Encartes em PDF com títulos pequenos ou encostados no selo — 16/11/2026

- Encartes em PDF como a Quinzenal 17 a 22.11 voltam a ser lidos: títulos com letra pequena em painéis de destaque, títulos encostados à esquerda do selo e títulos com entrelinha apertada (ex.: "Refrigerante Guaraná Antarctica Zero 1L") são reconhecidos.
- Uma oferta sem título identificado entra como "Nome não identificado" para completar na conferência, em vez de impedir a leitura do encarte inteiro.

## 1.16.2 — Encartes em página única, "Leve 2 por" no selo e padronização dos valores — 16/11/2026

- Encartes em imagem numa página única comprida (ex.: encarte inteiro exportado como uma tira) e em alta resolução passam a ser lidos por completo, com fotos e preços tirados da imagem original.
- A faixa escura embaixo do selo ("Nessa promoção a unidade sai por", "Nesta embalagem 1L sai a") é lida como o complemento do selo editável, não como tag.
- Novo campo "Chamada no selo" nos templates flexíveis (ex.: "LEVE 2 POR:"), acima do preço do selo; o leitor preenche quando o encarte traz a chamada.
- "Padronizar várias cartelas" também copia R$, números inteiros, centavos e unidades do preço normal, do selo e do complemento, além do texto e da chamada do selo.

## 1.16.1 — Item ativo do menu igual em todas as ferramentas — 12/11/2026

- O item da ferramenta aberta no menu lateral fica igual em todas as ferramentas (fundo discreto e tracinho verde, como em Vídeos). Em Ofertas, Vetorização M6S, Logo EAP e Molduras de TV ele era pintado inteiro com a cor da ferramenta e o texto perdia o contraste.

## 1.16.0 — Editor de vídeos, Vetorização M6S, Molduras de TV e acabamento da interface — 12/11/2026

**Editor de vídeos**
- Marcadores fixos de 15 s e 30 s (tempos de veiculação) na timeline e na régua da prévia; só aparecem quando a timeline chega a esse tempo, e as bordas dos trechos encaixam neles.
- A timeline cabe na largura, sem rolagem horizontal em 100%, e a régua acompanha o tamanho do painel.
- Tempo total da timeline editável ao lado do tempo atual: muda só a timeline (os vídeos não mudam); o fim sem informação fica hachurado e Exportar, Adicionar à fila e Todas à fila avisam onde está o espaço vazio. O servidor também recusa exportar com espaço vazio.
- Botão ≅: arredonda a montagem para 15 ou 30 s mudando a velocidade (acelera ou desacelera).
- Ferramenta Seleção na timeline: vários trechos por Shift/Ctrl + clique, por caixa (arrastar numa área vazia) ou Ctrl + A; Delete remove todos e arrastar um deles move o grupo.
- O tempo atual tem largura fixa: durante a reprodução, os botões ao lado não tremem mais.
- Faixa do vídeo no verde de sempre, mesmo quando o vídeo começa num quadro preto.

**Vetorização M6S**
- Seleção de várias partes: arrastar um retângulo (pega as partes inteiras dentro dele), Shift + clique, Ctrl + A e Delete.
- Novo botão "Manter só a seleção": seleciona a logo e apaga telefone, site e endereço de uma vez.
- Edição avançada no VectorCraft: baixa o desenho em SVG (em mm), edita no programa e traz de volta (SVG, PDF ou AI), mantendo o nome do DXF e explicando o que corrigir se o arquivo vier com texto ou linhas soltas.
- Prévia maior, ocupando a altura da tela sem rolar a página.
- O botão Exportar DXF não fica mais desativado depois de uma edição.

**Molduras de TV**
- Corrigido: arrastar uma forma às vezes a jogava para fora da folha (parecia apagada). Clicar e arrastar agora é um gesto só, e só a tecla Delete apaga.
- Barra de edição sobre a forma selecionada (Cor, Pattern, Frente, Trás, Duplicar, Apagar) e duplo clique para trocar a cor ou colocar um pattern na forma.
- Importar arte pronta (SVG, PDF ou AI) no lugar do layout: cada forma continua editável, com as cores do arquivo.
- Editar no VectorCraft: baixa um modelo com a folha nas medidas da moldura, o desenho atual e as guias (corte, tela, logos). No Chrome e no Edge, cada vez que o arquivo é salvo no VectorCraft a moldura se atualiza sozinha; nos outros navegadores a volta é manual, com aviso.
- Copiar instruções para o Claude: texto pronto com as medidas e as cores para pedir a arte no claude.ai e trazê-la por "Importar arte".

**Interface**
- Acabamento geral com a paleta oficial da Indoor Channel, tema claro como padrão e o botão de tema mostrando o sol no modo escuro (e a lua no claro).
- Prévias das Molduras, Estampas e Vetorização não estouram mais a área em alguns navegadores (Safari, e o Chrome às vezes).

## 1.15.3 — Encartes em imagem com selo do Clube e cores do nome e do preço — 11/11/2026

- Leitor de encartes em imagem adaptado a layouts como o da CAPA (selos "Clube de Desconto" com título acima da foto): nomes, preços normal e Clube, unidade e equivalência por quilo corretos, sem o produto falso do cabeçalho e com o banner lido à parte.
- Recortes mais inteiros: a foto começa logo abaixo do título, frascos brancos não somem, garrafas atrás do selo terminam retas e fotos pequenas são recortadas ampliadas. A página que é só uma imagem é lida nos pixels originais (centavos mais precisos).
- Templates flexíveis: novos campos "Cor do nome dos produtos" e "Cor do preço normal", valendo para todas as cartelas do projeto, com o botão "Cor do template" para voltar à cor da arte.

## 1.15.2 — Template Dia dos Supermercados — 11/11/2026

- Novo template "Dia dos Supermercados", com a data editável no selo azul abaixo do título e os nomes em Montserrat, como na arte.

## 1.15.1 — Equivalência por quilo nos encartes em imagem e template Super Oferta Tijuca — 09/11/2026

- O leitor de encartes em imagem também lê a equivalência por quilo do selo ("No Clube de Desconto o preço do Kg sai por: R$ 42,99"), desenhada pelo selo editável do template, como nos encartes em PDF.
- Preços com um único dígito grande (ex.: R$ 4,29) passam a ser lidos também em PNG; a leitura ficou mais rápida (12 a 20 s por encarte).
- Novo template "Super Oferta Tijuca Alimentos", com a área amarela dos produtos 10% maior, a data editável na faixa escura e os nomes em Montserrat, como na arte.

## 1.15.0 — Encartes em imagem — 09/11/2026

- Encartes enviados como imagem (PNG/JPG) e PDFs que são só uma foto da página passam a ter os produtos lidos automaticamente: OCR local encontra cada oferta pelo selo "Clube de Desconto", sugere nome, preço normal, preço do clube e unidade, e recorta a foto do produto sem o fundo.
- O recorte combina a remoção de fundo por IA com a separação pelas cores do fundo da arte, o que funciona até com produto da mesma cor do fundo (bandejas amarelas sobre fundo amarelo) e remove a sombra do produto.
- Cada produto lido da imagem vem com o aviso para conferir nome, preços e recorte; se a leitura falhar, o encarte continua disponível para marcar as ofertas à mão.
- Template Casa Limpa: nomes dos produtos em Montserrat, como na arte do encarte, com mais espaço entre letras e linhas.
- Novo template "Mega Oferta Alvoar Lácteos", com a data da oferta editável na faixa azul e os nomes em Montserrat.

## 1.14.1 — Encartes maiores, gerar com avisos e template Casa Limpa — 06/11/2026

- Encartes PDF de até 300 MB (antes 200 MB), para arquivos com fotos em alta resolução como o Ofertas Bebê.
- A tabela de tamanhos de cada fralda sai com os próprios números (tamanho, quantidade e preço por unidade), em vez da moldura vazia repetida.
- Tags movidas ou redimensionadas no editor (como a tabela de tamanhos) não bloqueiam mais a geração com "ajustes visuais inválidos".
- Nova opção "Gerar mesmo com avisos" na etapa de geração: ajustes, tags e textos com problema voltam ao padrão do template; produto sem preço continua impedindo o vídeo.
- Novo template "Casa Limpa Economia em Dobro (Ypê)", com a data da oferta editável na faixa laranja.

## 1.14.0 — Tags dos produtos e recortes do encarte — 05/11/2026

- Recortes de fotos mais confiáveis na importação do encarte: fundos sem transparência ficam fora da foto, cópias da mesma imagem lado a lado formam um produto só e, quando o PDF não traz o produto recortado, o fundo é removido automaticamente (com aviso se a separação for incerta).
- Tags do produto: aviso +18, logos de marca e tabela de tamanhos das fraldas são recortados do encarte como até 4 tags editáveis por cartela.
- Balões "Nesta Embalagem … Sai Por" saem com as cores do encarte, o "R$" e a unidade (cada/KG).
- O editor comporta até 150 produtos, o encarte inteiro; cada vídeo continua com no máximo 30.
- Novo template "Uniforça 3 Dias + Baratos", com as datas da oferta editáveis.

## 1.13.10 — Publicação das melhorias — 04/11/2026

- Atualiza o teste de exportação pelo navegador para a numeração sem zero à esquerda (VT 1, VT 2), removendo a falha que impedia publicar as versões 1.13.7 a 1.13.9.

## 1.13.9 — Produtos com embalagens estreitas — 03/11/2026

- A leitura de encartes conserva embalagens estreitas e reúne variantes lado a lado pelo título, alinhamento e proximidade.
- Corrige a oferta de Mortadela Gostosinha no Carnes.pdf, preservando a foto completa, descrição e os preços normal e do clube.

## 1.13.8 — Modo escuro e entrega automática — 03/11/2026

- Tema escuro em toda a interface, incluindo acesso, com alternância e preferência salva neste navegador. Artes, templates e mídias conservam as cores originais.
- A etapa 3 de Ofertas permite escolher a pasta de saída e o número inicial antes da geração; os MP4s são entregues automaticamente ao terminar.
- A entrega continua disponível para vídeos já gerados, com nomes VT 1.mp4, VT 2.mp4 e preservação de arquivos existentes.

## 1.13.7 — Exportação de Ofertas e imagens em timelines — 30/10/2026

- Imagens e vídeos podem ser importados em sequência ou em uma timeline por arquivo, com envio de todas à fila.
- Ofertas: exportar vídeos prontos ou ainda em geração para a pasta escolhida, com numeração inicial e preservação de arquivos existentes.
- Nomes padrão dos MP4s: VT 1, VT 2, VT 3, mantendo a opção de nomes originais no editor.
- Novo template Ofertas Incríveis, com data editável, e extração de encartes com grades mistas.

## 1.13.6 — PDFs como imagens e ampliação de produtos — 27/10/2026

- Imagens: botão Importar PDF na tela inicial e na biblioteca; cada página vira uma imagem independente, com edição e exportação JPG/PNG. Mensagem informa quantas páginas foram convertidas.
- Ofertas: fotos podem ser ampliadas até 1200%; os limites usam a imagem visível, descontando margens transparentes e o espaço de enquadramento.
- Ajustes maiores são preservados no salvamento, na exportação e na padronização de várias cartelas.
- Atualização dos oito templates com backup, preservando artes e componentes personalizados.


## 1.13.4 — Ofertas e edição de vídeos em lote — 23/10/2026

- Ofertas: opções de divisão e geração na terceira etapa, com preservação dos ajustes e geração de todos os vídeos previstos; títulos com até 150 caracteres.
- Complemento de preço equivalente e tag promocional opcionais, identificados por produto no encarte. Seta selecionável e ajustável separadamente.
- Vídeos: escolha de uma timeline única ou uma por arquivo na importação, envio de todas à fila sem duplicar itens e opção de manter os nomes originais na exportação.
- Novos vídeos e timelines começam sem áudio; a opção de restaurar o áudio continua disponível.
- Templates de fábrica recebem atualização com backup, preservando personalizações.

## 1.13.3 — Nome do DXF da M6S — 20/10/2026

- O DXF da Vetorização M6S sugere o nome no padrão da equipe, com a medida do vetor:
  "Impressão logo M6S - PAPITO (33,18mm x 12mm).dxf".

## 1.13.2 — Cores da marca Indoor Channel — 19/10/2026

- A interface usa as cores da marca: textos em #2d3144, secundários em #626266, linhas em #dadae5,
  fundos claros em #f9f9f9, barra lateral em #1a1a39, roxo #6a68cb (hover #4336b9), lavanda #b6b9f1 e
  verde #46d880 (hover #75dba9). Arte de cliente, cores das camisas e cores de alerta ficam como estavam.
- Contornos de foco finos (1,5 px, colados no elemento) em todo o sistema, inclusive no login.
- Medida da estampa: campos menores, alinhados com "Estampa" e "cm", com arredondamento em duas casas.

## 1.13.1 — Visualizador de mockups — 19/10/2026

- As setas do mockup ampliado respondem a todo clique (antes, ao apertar, a seta pulava para baixo e o
  clique podia se perder); a janela não muda de tamanho ao trocar de vista nem seleciona texto no duplo clique.
- Troca de vista com uma animação de escala simples; a seta some na primeira e na última vista.
- Mais espaço entre a contagem ("1 de 4") e a borda da janela.

## 1.13.0 — Estampas de camisa — 19/10/2026

- Nova ferramenta Estampas de camisa (permissão própria por cargo): a arte do cliente vira um PDF por
  tamanho e local, pronto para o DTF, na medida exata da arte.
- O cargo "Colaborador EAP" passa a usar as Estampas, junto com a Vetorização M6S e a Logo EAP (liberado
  uma única vez na atualização; o administrador pode tirar depois sem a permissão voltar).
- Tamanhos: comum P, M, G, GG e XGG; baby look P, M e G, todos marcados por padrão. A arte ocupa o maior
  tamanho que cabe na área segura (longe das costuras), sem distorcer, alinhada pelo topo.
- Áreas da frente conforme a gráfica; GG (28 × 38) e XGG (31 × 39,5) calculados pela proporção dos outros
  tamanhos; costas iguais à frente; mangas 9 × 9 cm (comum) e 7 × 7 cm (baby look). Os calculados e os
  padrões aparecem como "a confirmar" até a gráfica validar.
- Locais: frente, costas e mangas. Ao importar, uma janela pergunta onde a estampa vai; dá para usar
  artes diferentes por local (ex.: logo do cliente na frente e logo EAP nas costas).
- Conferência: resolução em cada tamanho (abaixo de 150 dpi e de 300 dpi), fundo branco (com remoção
  automática em PNG/JPG), traços abaixo de 0,5 mm e textos de SVG fora de curvas.
- Folha de conferência em PDF (A3): todos os tamanhos lado a lado, em escala, com camisa, área e arte.
- Mockups: fotos com modelo em cada tamanho (frente, costas e as duas laterais), com a camisa recolorida na cor
  escolhida e a estampa na medida real. A arte acompanha o corpo: curva nas laterais do tronco, se deforma sobre o
  busto e a barriga e segue as dobras do tecido. Prévia no passo 6 e exportação em JPG (4 por tamanho), nas
  pastas "Camisa comum - mockups" e "Camisa baby look - mockups" quando houver mais de 6 tamanhos.
- Várias estampas no mesmo lado (ex.: duas logos no peito): cada uma com o seu tamanho e posição no editor, com
  um X para remover; nenhuma pode ficar por cima de outra, e um aviso pede para remover ou diminuir quando não
  cabem. Na exportação, cada lado vira um PDF só, do tamanho do conjunto, com as estampas nas posições exatas.
- Medida da estampa editável em cm (largura ou altura), com a proporção travada.
- Mockup ampliado com setas (e ← →) para passar pelas 4 vistas.
- Exportação com mais de 6 tamanhos (comum e baby look juntos): os PDFs saem em pastas separadas,
  "Camisa comum - impressão" e "Camisa baby look - impressão" (as de mockups virão com eles); a folha de
  conferência fica na raiz. Opção de compactar tudo em um único .zip.
- Cor da camisa: as 18 cores da Algodão 30.1 Vortex (Click Camisetas), perguntada ao importar e trocável a
  qualquer momento; a prévia e a folha de conferência mostram a camisa nessa cor, e o sistema avisa quando a
  estampa tem pouco contraste com o tecido.
- Tamanho e posição da estampa: arrastar na prévia, puxar o canto ou usar o controle de tamanho (20% a 100%);
  ela nunca sai da área segura e o ajuste vale para todos os tamanhos.
  Ao arrastar, gruda no centro horizontal da área (com guia); a altura fica livre. Alt solta o snap.
- Desenho novo da camisa (comum e baby look, frente e costas), na proporção real: a silhueta recebe a cor da
  camisa e as linhas mudam de cor para continuar visíveis; cada tamanho ajusta o desenho às suas medidas.
- Prévia com a camisa do tamanho, as medidas LARGURA e ALTURA, a área tracejada e a arte.
- Mockups com modelo: espaço reservado na tela; prompts para gerar as fotos em
  docs/prompts-mockups-estampas.md.

## 1.12.1 — Vídeos de até 200 MB — 14/10/2026

- Editor de vídeos aceita arquivos de até 200 MB (antes, 100 MB). Imagens, logos, patterns e as outras
  ferramentas continuam com 100 MB.
- No servidor, o limite do proxy (Caddy) vem de INDOOR_UPLOAD_MAX no compose.yaml (210 MB): mudar a
  variável recria o proxy no deploy, o que só editar o Caddyfile não fazia.
- Teste de carga com vídeos 2K (2560 × 1440) e o servidor preso a 4 núcleos, como a VM: 187 MB / 100 s
  importado em 16 s; 174 MB / 10 min em 60 s; os dois ao mesmo tempo em 36 s e 73 s. Pico de memória
  ~1 GB no total (de 12 GB); o sistema seguiu respondendo em 0,1 s; quadros da prévia em menos de 1 s.

## 1.12.0 — Molduras de TV — 14/10/2026

- Nova ferramenta Molduras de TV (permissão própria por cargo): moldura personalizada na identidade
  do cliente, com folha de impressão e faca de corte em PDF.
- Medidas tiradas das facas reais: janela = medida da TV; bordas fixas de 5,5 cm (4,5 cm na de 32");
  aba da logo de 58,5 × 5,5 cm, ampliada nas molduras maiores que 105,5 cm; folha com 1,25 cm de
  margem, sangria de 0,5 cm e marcas de corte. Os sete tamanhos em uso já vêm na lista; para outra
  TV, as polegadas sugerem a medida (≈ 2,2 cm por polegada) e a medida real pode ser corrigida.
- 40 layouts vetoriais, 4 por ramo: supermercados, academias, restaurantes, lanchonetes, clínicas,
  salões de beleza, padarias, confeitarias, conveniências e ambientes corporativos. Cada um usa cinco papéis
  de cor; trocar uma cor recolore a moldura inteira.
- Cores do cliente lidas da logo e de referências (prints de posts, fachada, cardápio), com
  distribuição automática; sem identidade visual, cada ramo tem uma paleta própria.
- Logo do cliente na aba, com tamanho ajustável e fundo opcional (placa, círculo ou forma orgânica);
  PDF, AI e SVG continuam vetoriais no arquivo final. Aviso quando a logo fica com pouco contraste.
- Logo Indoor Channel automática: branca sobre fundo escuro e escura sobre fundo claro.
- Editar desenho: clicar numa forma, trocar a cor, trazer para frente, enviar para trás, duplicar,
  apagar, arrastar e mover pontos (avançado); desfazer e voltar ao layout original.
- PDFs em CMYK no tamanho real, com a caixa Cliente/Tamanho/Quantidade/Material; nomes no padrão
  "Folha de Impressão <Cliente> - <N> Polegadas (L x A cm)" e "Faca de Corte ...".
- Patterns: um grafismo repetido no fundo ou dentro de uma forma, com tamanho, espaçamento, giro,
  opacidade e cor (paleta, branco, cores originais, qualquer cor ou "Tom suave", perto da cor de fundo).
  Quatro prontos por ramo (espiga, pão, baguete, grão de café, halter, cruz, cupcake...) e importação
  de SVG, AI e PDF (vetoriais, recortados no contorno, recoloríveis) ou PNG e JPG (imagem).
  Lista "Patterns aplicados" no passo 5 para editar ou remover cada um, ou remover todos.
- Editor de molduras na altura da janela, sem rolar a página (como o editor de vídeos): a prévia
  cresce, a barra de exportação fica sempre visível e só o painel de ajustes rola. Botão
  "Exportar PDFs" numa linha só.
- Molduras salvas por cliente, para a equipe toda reabrir, ajustar ou gerar outro tamanho.
- Prévia "Faca de corte" só com o guia de corte (contorno, janela e identificação): sem logo Indoor
  Channel e sem as etapas de logo, cores, layout e desenho, que ficam na folha de impressão.
- Ícone da ferramenta no formato da moldura Indoor Channel, com a aba da logo.
- Zoom nas prévias da Vetorização M6S e das Molduras: lupa no canto inferior direito ou Alt + roda
  do mouse, de 100% a 800%. Com zoom, a vista se move segurando Espaço e arrastando, arrastando
  com o botão da roda ou com Alt + arrastar.
- Pontos de âncora de "Mover pontos" menores e sempre do mesmo tamanho na tela, em qualquer zoom.

## 1.11.0 — Relatórios do Clockify e edição de vetores M6S — 13/10/2026

### Relatórios

- Nova tela Relatórios (só superadmin), com os dados do Clockify pela API: horas, tarefas,
  alterações e colaboradores do mês; horas por etiqueta, projeto, colaborador e tarefa; tarefas
  com mais alterações; todos os registros com filtro. Botão Atualizar.
- Exporta PDF (resumo com gráficos) e Excel (resumo, cortes, alterações e todos os registros).
- Alteração: tarefa com "alteração" na descrição ou numa etiqueta; conta para a tarefa original.
- Chave em CLOCKIFY_API_KEY (no servidor, em deploy/.env); sem ela, a tela explica o que falta.
- O cronômetro próprio (caixa "Nova atividade" antes das ferramentas, etiquetas, pausa e
  correções) fica guardado e desligado: a equipe registra o tempo no Clockify.
  INDOOR_CRONOMETRO=1 religa.
- Nova dependência: openpyxl 3.1.5, para gerar a planilha.

### Vetorização M6S

- Altura fixa de 12 mm, a medida do microfone M6S; a largura acompanha a proporção da logo,
  sem limite. O campo de largura saiu da tela.
- SVG, AI e PDF com formas vetoriais usam as curvas do próprio arquivo, sem redesenhar; partes
  brancas viram furos. Texto não convertido em curvas, imagem embutida ou só linhas fazem o
  sistema redesenhar a partir da imagem, com o motivo explicado. Dá para escolher a origem.
- Nova seção "Editar vetores": clique numa parte da prévia para Apagar parte ou Preencher furo;
  Suavizar bordas e Engrossar traços (na parte escolhida ou no desenho todo); Mover pontos
  (avançado) com pontos verdes arrastáveis; Desfazer (Ctrl+Z) e Voltar ao automático.
  Toda edição recalcula a largura mantendo 12 mm, e o DXF exporta o que foi editado.
- Aviso de traços com menos de 0,1 mm sugere usar "Engrossar traços".
- Nova dependência: shapely 2.1.2, para as operações de forma.

## 1.10.0 — Tela Home e marca por cargo — 09/10/2026

- Tela Home, aberta ao entrar, pela logo do menu ou pelo novo ícone de casa no topo da barra:
  faixa de boas-vindas ("Bem-vindo, nome") com fotos dos colaboradores que se alternam com
  esmaecimento e leve aproximação, cartões das ferramentas liberadas pelo cargo e tutoriais.
- Tutoriais filtrados no servidor: cada vídeo só aparece, e só abre, para quem tem a ferramenta.
- Conteúdo da Home (só superadmin, ou qualquer um no app local): enviar e remover fotos (até 12)
  e um tutorial MP4 por ferramenta. Acesso pela própria Home ou pela tela Usuários.
- Cargos ganham o campo Marca (Indoor Channel ou EAP). Marca EAP troca a logo do menu, o ícone
  e o nome da aba para "EAP · Assistente de edições". O cargo "Colaborador EAP" já vem criado,
  com Vetorização M6S e Logo EAP. Superadmins continuam com a marca Indoor Channel.
- "Vetorização MS6" passa a se chamar "Vetorização M6S" na interface e nos arquivos sugeridos.
- Inicialização espera todos os scripts da página antes de aplicar acesso e marca.

## 1.9.0 — Desfocar fundo — 09/10/2026

- Novo enquadramento "Desfocar fundo" no editor de vídeos: a própria mídia, ampliada até cobrir
  a tela e desfocada, fica sob o trecho, coberta por uma cor a 50% (padrão: cor predominante).
  Desfoque de 0 a 100% e cor ajustáveis em Ajustes; a faixa "Fundo desfocado" aparece na
  timeline logo abaixo do trecho, acompanha cortes e posição e tem olho só para a prévia.
  Vale para vídeos e imagens da montagem, na prévia e na exportação.
- Exportação mistura a cor do preenchimento em RGB, sem desbotar o fundo; teste automático
  confere a cor das áreas de fundo em vídeos e imagens.

## 1.8.1 — refinamentos de interface — 08/10/2026

- Alinhamento e espaçamentos dos menus, campos, ícones e ações de Imagens, Vídeos,
  Ofertas, Usuários e Tarefas; ajustes responsivos em janelas menores.
- Guias de edição, título e botão + compartilham o centro vertical; adicionar e
  fechar usam vetores. Preservadas as curvas da guia ativa e o limite de cinco guias.
- Ferramentas laterais alinhadas à régua da timeline, com botões de mesmo tamanho
  e recuos iguais aos da biblioteca de mídias.
- Chaves de início/fim em vetores espelhados e centralizados. Ícone Fila menor,
  alinhado ao texto e com espaçamento regular; mantido o desenho de mídias empilhadas.
- Botão + das guias de edição logo após a curva da guia ativa, sem espaço sobrando.
- Tempo atual da timeline maior (18 px), à esquerda e alinhado à coluna de ferramentas,
  como o timecode do Premiere; largura estável durante a reprodução.
- Coluna de ferramentas da timeline com o mesmo recuo dos dois lados; setas de mover
  trecho redesenhadas no tamanho dos demais ícones e opticamente centralizadas.
- Ícones unificados no conjunto Lucide (via Iconify, fonte da skill Better Icons), com
  traço único de 1,75 em `static/icons.js`; caracteres usados como ícone (▶, ×, ↶, ↗, 🔒, ⚠)
  trocados por SVG. Mantidos o ✓ dos resultados de exportação e o X vermelho do áudio mudo.
- Auditoria de espaçamentos: mesma borda esquerda para formatos, título, biblioteca e
  timeline; espaçamentos de 4/8 px na prévia, na barra de exportação e nas guias da biblioteca;
  botões de texto do painel alinhados à coluna; rotação e espelhos nas mesmas duas colunas
  de posição e escala; controles das faixas em 28 × 28 px.
- Editor de imagens: frase de apoio logo abaixo do título e guias de edição encaixadas no
  cartão Formato da tela; título do cartão, formatos e miniaturas em espaçamentos de 8 px;
  ＋ de Nova seção, Importar, Adicionar e telas vazias trocado pelo ícone Lucide.
- Mantidos os cortes, cancelamento de importação, login e fila de exportação em
  segundo plano da main, sem alterações nas edições ou mídias dos usuários.

## 1.8.0 — versão oficial — 06/10/2026

### Guias e transformação de 08/10/2026

- Até cinco guias de edição por seção, com +, fechar, renomear e aviso do limite.
  Fechar mantém o trabalho salvo; guias, timeline aberta e ajustes são recuperáveis.
- Corrente clicável liga/libera largura e altura, incluindo alças de esticamento,
  prévia, exportação e persistência. Home e Ajustar à tela restauram a proporção.
- Medidas superiores retiradas da vista de vídeo; Personalizado abre Tamanho da tela.
- Espelhamentos padronizados nos editores de imagem e vídeo, com dicas por hover.
  Em vídeo ficam à direita da rotação, num campo compacto com ° junto ao número.
- Rotação preserva o sentido anti-horário com valores negativos; voltas completas
  são reduzidas ao ângulo equivalente.

### Refinamentos visuais da fila de 07/10/2026

- Adicionar à fila e Fila recebem rótulos separados e ícones de mídias empilhadas.
  Contagem oculta quando vazia; quantidade em elipse verde quando houver itens.
- Tempo atual mantém edição sem caixa e usa o verde da barra de reprodução.
- Ícone de áudio mais próximo do texto; setas da timeline ampliadas e preenchidas em SVG,
  com as mesmas dimensões dos demais ícones; seta de Exportar maior e próxima do nome.

### Controles de tempo e medidas de 07/10/2026

- Relógio ao lado do olho/mudo abre velocidade e duração do trecho, com porcentagem
  de duração: abaixo de 100% acelera, acima desacelera. Porcentagem e segundos ligados.
- Duplo clique no bloco da timeline abre Ajustar trecho, preservando a barra verde
  e suas duas alças para início/fim. Aplicar confirma; Cancelar e Esc preservam o corte.
- Painel direito concentra transformação: posição cartesiana X/Y em pixels,
  rotação em graus e largura/altura proporcionais em pixels, além do modelo de timelines.
- Tempo sai do painel direito; tamanho máximo continua editável na revisão da exportação.
  Nas selecionadas deixa de aparecer em edições de vídeo. T abre duração; P abre exportação.
- Mantidos desfazer/refazer, bloqueios e velocidades entre 0,25× e 4×; imagens e áudio
  continuam com duração editável. Exportação real conferida com o novo tempo e geometria.

### Reutilização de timelines de 07/10/2026

- Em todas utiliza a timeline aberta como modelo completo: saída, rotação, escala,
  posição, cortes, duração e camadas. Cada destino mantém seu arquivo principal.
- Com uma única timeline, cria uma por arquivo do mesmo tipo, até dez por edição.
  Lista os arquivos excedentes e orienta a continuar em outra edição.
- Cortes são adaptados à duração disponível, com aviso por arquivo quando a montagem
  é encurtada ou alongada; logos e áudio acompanham o tempo adaptado.
- Mantém nomes, números e identificadores da fila, atualizando os modelos das timelines
  afetadas. Timelines bloqueadas são preservadas. Ctrl+Z desfaz a operação inteira.

### Correção de exportação de 07/10/2026

- Exportação individual e em fila detecta a opção de leitura de filtros disponível no
  FFmpeg instalado: compatível com o FFmpeg 5.1 do servidor e com motores recentes
  do portátil, preservando os filtros em arquivos para montagens com muitos trechos.
- Seleção de pasta pelo navegador sugere Downloads, explica pastas protegidas e oferece
  Baixar em Downloads mesmo quando o seletor de pastas está disponível. Cancelar a
  seleção não inicia downloads; pastas permitidas mantêm a gravação direta.

### Empacotamento Windows de 07/10/2026

- Portátil atualizado com FFmpeg/FFprobe e inclusão do código/templates de Ofertas.
- Teste de regressão do ZIP interno e validação automatizada do executável para imagens, vídeo, DXF, EAP e limpeza temporária.

### Melhorias de 07/10/2026

- Seção redundante Logo na montagem removida do editor de vídeos: imagens e logos
  usam a importação da biblioteca e faixas superiores. Transparência preservada
  para imagens comuns na prévia e no MP4, com propriedade Escala.
- Ícones centralizados, distância menor até seus nomes e estado Áudio mantido em negrito na fila.
- Biblioteca Mídias/Edição e divisão entre prévia e timeline redimensionáveis, com limites,
  ajuste por teclado, restauração por duplo clique e preferência preservada neste navegador.
- Importação de músicas e áudio, ícones de tipo na biblioteca e faixas roxas abaixo dos vídeos.
- Ondas sonoras reais acompanham os cortes; faixas recebem Vídeo 01… e Áudio 01….
- Cadeado e mudo por faixa de áudio, respeitados na prévia, nas timelines salvas e na exportação.
- Cortes, velocidade, copiar/colar entre timelines, fila e limite de tamanho também aceitam áudio.
- Identificadores compatíveis com a importação em conexões HTTP da rede local.
- Caixa de transformação para imagens, vídeos e logos, com alças de escala e rotação livre,
  botão para ocultar os controles e arraste restrito ao objeto selecionado.
- Home restaura posição, rotação e escala sem alterar o corte; propriedades da logo usam Escala.
- Validação: 112 testes Python, cinco JavaScript e testes de navegador com exportação real.
- Integração com o módulo Ofertas já enviado à main, preservando suas rotas, templates e interface.
  Suite integrada: 135 testes Python executados, 116 aprovados e 19 pulados por ausência
  do motor de Ofertas/encartes de referência; 13 testes JavaScript aprovados. Caminho do
  template nos testes de contrato corrigido para Windows e URLs com caracteres escapados.

- Editor de vídeos, composição com imagens, múltiplas timelines, fila de exportação,
  navegação precisa e ajustes de experiência reunidos na versão oficial 1.8.0.
- Integração das alterações de Logo EAP, Vetorização MS6 e suporte ao macOS já
  presentes na branch principal. Entradas ativas substituem os avisos Em breve.
- 101 testes Python e cinco JavaScript aprovados no Windows após a integração.
- Identificadores 1.7.0 a 1.10.0 abaixo registram etapas internas de desenvolvimento
  do editor de vídeos, sem constituir lançamentos oficiais separados.

- Logo EAP ativa: logo em PNG, JPG, WebP, BMP, TIFF, PDF, AI ou SVG sai em PNG 1024 × 1024 com fundo branco, preto e transparente, centralizada com margem ajustável (padrão 10%).
- Avaliação automática da qualidade (ampliação necessária e qualidade estimada do JPEG) com recomendação entre Remover fundo e Vetorizar; a equipe pode trocar.
- Remover fundo: borda suave pela distância de cor, sem halo do fundo; opção de preservar áreas internas da cor do fundo (texto branco em selo).
- Vetorizar: mantém as cores principais (automático ou 1 a 8), corrige emendas escuras de JPEG entre cores e redesenha com curvas limpas; SVG opcional.
- Fundos difíceis: detecção de fundo não liso (estampa, foto), modos Manter arte inteira e Isolar por cor (clique na cor da logo) e contorno uniforme com espessura e cor.
- Correção de emendas de JPEG automática só em JPEG comprimido, para não apagar contornos finos de propósito.
- Vetorização até 4× mais rápida: busca de contornos do potrace em tempo linear, com resultado idêntico, e resolução de trabalho de 1600 px.
- Fundo preto: aviso quando preto ou cinza escuro some, com opção de clarear só esses tons nessa versão; cores da marca não mudam.
- Exportação nunca substitui arquivos existentes. Gravação atômica compartilhada com a Vetorização MS6.
- Logo EAP validada anteriormente no macOS com 63 testes Python e cinco JavaScript.


### Etapas de desenvolvimento do editor de vídeos

#### Etapa interna 1.10.0 — 06/10/2026
- Campos de tempo/tamanho mostram até duas casas decimais, preservando a precisão
  interna dos cortes. Régua, cursor e linha de encaixe respeitam a coluna fixa das faixas.
- Arquivos externos podem ser arrastados para a biblioteca ou área do editor de vídeos.
- Ferramentas na lateral esquerda da timeline, com ícones verdes #81D680 e dicas
  após três segundos. Botão redundante Adicionar mídia retirado da área de montagem.
- Abas Mídias/Edição e até vinte timelines independentes por projeto, com abas acima
  da montagem, prévia preta quando vazias e biblioteca compartilhada.
- Renomeação da timeline por duplo clique; exclusão preserva mídias e fila, com Ctrl+Z.
  Novos nomes consideram a quantidade ativa e evitam nomes automáticos repetidos.
- Ctrl+C/Ctrl+V copia cortes e seus ajustes entre timelines da mesma edição.
- Fila junto de Exportar, com contador de dois dígitos e até cinquenta cópias independentes.
  Alterar ou excluir uma timeline não altera as montagens já adicionadas à fila.
- Exportação sequencial em MP4 com nomes VT 01, VT 02… e prévia individual da fila.
  Progresso identifica o arquivo; cancelamento mantém concluídos e itens pendentes.
- Retirada dos itens concluídos e fila restante persistidas no servidor, inclusive se
  o navegador deixar de receber a resposta. Numeração dos pendentes preservada.

#### Etapa interna 1.9.3 — 06/10/2026
- Tempo atual editável em segundos com vírgula ou ponto; Enter confirma, Esc cancela.
- Régua com números maiores, traços e tempo destacado junto do cursor de reprodução.
- Alt + rolagem amplia/reduz a timeline mantendo o ponto sob o mouse; limites entre
  100% (visão padrão) e 40 px por quadro da montagem a 30 fps. Botão volta a 100%.
- Régua renderizada somente perto da área visível para manter a navegação leve.
- Adicionar logo em Vídeos inclui a mídia na biblioteca e em uma faixa superior,
  inicialmente durante toda a montagem. Posição, cortes e duração são ajustáveis.
- Transparência da logo preservada na prévia e no MP4; editor de imagens preservado.

#### Etapa interna 1.9.2 — 06/10/2026
- Prévia transacional: preserva o último quadro completo durante buscas, sem substituir
  o vídeo pelo pôster; aplica o último destino solicitado ao terminar a busca anterior.
- Marcadores verdes contidos na barra de corte de 26 px, sem sobreposição dos rótulos.
- Texto redundante de áudio removido; botão global com ícone preservado.
- Renomeação no editor e nas edições recentes, com controle de revisão e histórico.
- Sugestão pelo primeiro arquivo; nomes genéricos usam textos visíveis via OCR local
  do Windows, com alternativa pelo arquivo. Nome da edição independente da exportação.
- Janela “Exportando” com arquivo, progresso real das duas passagens e estimativa de tempo.
- Cancelamento interrompe o processo de exportação, remove temporários e preserva
  resultados já concluídos; revisão de destino renovada para nova tentativa.
- Linha do cursor não intercepta o arraste dos trechos; o anzol permanece arrastável.


#### Etapa interna 1.9.1 — 06/10/2026
- Editor de vídeos ocupa a altura da janela, com cabeçalho e formatos compactos, sem rolagem da página.
- Reprodução de uma linha com largura da prévia; timeline aproximada, controles de corte/duração em Ajustes.
- Rolagem interna de Ajustes, biblioteca e timeline preserva a visualização da montagem.
- Faixas e cabeçalhos contidos em seu painel, corrigindo a sobreposição na barra de exportação.
- Explicações por dicas após três segundos de repouso do mouse, inclusive controles dinâmicos;
  explicação de enquadramento acompanha o modo escolhido, mantendo rótulos de caixas de seleção.
- Conferência de cinco tamanhos de janela, dicas e retorno para Imagens, sem erros de JavaScript;
  fluxo completo de composição/exportação e os 54 testes Python + cinco JavaScript aprovados.

#### Etapa interna 1.9.0 — 06/10/2026
- Biblioteca de fontes distintas, preparação por duplo clique e seleções reutilizáveis salvas.
- Vídeos e imagens na mesma montagem; imagem estática e apresentação de slides com durações próprias.
- Timeline em cascata: uma faixa inicialmente, espaço para criar faixas por arraste, até dez faixas;
  sobreposição com a faixa superior cobrindo a inferior na prévia e no MP4.
- Cadeado e olho por faixa à esquerda; olho altera só a prévia. Ferramentas acima da timeline.
- Posição na montagem logo abaixo da prévia, encaixe automático e indicador vertical de snap.
- Janela central Adicionando sua mídia com bolinhas animadas em ambas as seções.
- Exportação em duas passagens reúne fontes, ajustes, logos e áudio, respeitando o limite de tamanho.
- Ctrl+Z/refazer inclui a montagem; recuperação preserva faixas e mídias. Montagens antigas mantêm
  cortes, cadeados, visibilidade e dimensões ao abrir na nova interface.
- 54 testes Python e cinco JavaScript aprovados. Teste de navegador sem erros de JavaScript,
  com importação, arraste, preparação, prévia, exportação, recuperação e regressão do editor de imagens.

#### Etapa interna 1.8.0 — 06/10/2026
- Montagem de múltiplos trechos do mesmo vídeo, com divisão no cursor, remoção, adição e reordenação.
- Faixa contínua com encaixe automático: linhas nas junções e destaque vertical durante o arraste.
- Régua e cursor de reprodução com alça; prévias reproduzem a sequência descartando os intervalos removidos.
- Cadeado protege o trecho selecionado; olho oculta somente a prévia e preserva o resultado exportado.
- Atalhos de vídeo nos botões e guia recolhível, protegidos durante digitação e em diálogos.
- Cortes antigos continuam compatíveis. Desfazer/refazer, salvamento e recuperação incluem a montagem.
- Ajustes em lote preservam os cortes e cadeados próprios de cada vídeo.
- Exportação concatena quadros contínuos e áudio alinhado por trecho, sem lacunas entre cortes;
  lê cada intervalo separadamente para evitar acumular quadros de um vídeo longo fora de ordem.
- 47 testes Python e cinco JavaScript; teste real de todos os quadros em montagem descontínua,
  reordenada e acelerada, com e sem áudio, mantendo limite de tamanho.

#### Etapa interna 1.7.0 — 06/10/2026
- Seção Vídeos abaixo de Imagens, mantendo edições separadas durante a sessão.
- Importação MP4, AVI, MOV, MKV, WebM, M4V, WMV e MPEG; prévia compatível com navegador.
- Timeline com corte por início/fim, reprodução, posição e duração final por velocidade.
- Enquadramento, zoom, posição, rotação, espelhamento, fundo, logo e ajustes em lote para vídeos.
- MP4/H.264 em duas passagens, limite de tamanho conferido após codificar e manutenção opcional do áudio.
- Remover/restaurar áudio próximo de Exportar, ícones de alto-falante e X vermelho; Ctrl+Z preservado.
- Migração do histórico preserva imagens e edições existentes. Originais de vídeos são guardados sem alterações.
- Instalação local do FFmpeg e inclusão no processo de empacotamento portátil.
- 44 testes Python, cinco JavaScript e conferência de interface com importação, corte,
  duração, áudio, desfazer/refazer, alternância de seções, recuperação e exportação MP4.
- Exemplo sintético: 25 s, 1920×1080, 51.759.860 bytes, com áudio → 1280×720,
  25 s, 3.834.726 bytes, sem áudio, com limite de 4.000.000 bytes.

## 1.7.0 — 06/10/2026

- Vetorização MS6 ativa: logo em PNG, JPG, WebP, BMP, TIFF, PDF, AI ou SVG vira contornos fechados para gravação a laser (Cloudray CRS335-5F).
- Separação automática do fundo pela cor das bordas (Otsu), com sensibilidade manual, inversão, redução de ruído de JPG, suavidade das curvas e remoção de detalhes em mm.
- Largura final em mm medida na arte, sem margens; altura proporcional. Prévia de gravação, contornos e original.
- DXF R12 com POLYLINE fechadas em mm, camada GRAVACAO, centralizado na origem e com extensões corretas. Um arquivo existente nunca é substituído.
- Aviso de traços com menos de 0,1 mm e de excesso de contornos.
- Suporte ao macOS: Instalar.command, Iniciar.command, seletor de pastas do Finder e acesso por NOME.local.
- Novas dependências: numpy, potracer e ezdxf. 45 testes Python e cinco JavaScript aprovados no macOS.

## 1.6.2 — 05/10/2026

- PDFs rasterizados com fundo branco opaco.
- Cinza de 16 bits reduzido para 8 bits antes da conversão.
- Remoção do endpoint de listagem de pastas.
- Exportação libera o lock global durante renderização e gravação; revisão revalidada antes de publicar.
- Arquivos novos publicados completos, sem sobrescrever chegadas tardias, com alternativa segura no Windows.
- Host validado contra nomes e endereços locais conhecidos.
- Campo portable e aviso ao fechar sessão com mídias; lançador C/MinGW e build Windows, com detecção do fechamento pelo lockfile.
- 35 testes Python e cinco JavaScript aprovados. Validação manual completa do portátil pendente. Otimização opcional de prévias adiada.

## 1.6.0 — 05/10/2026

- Versão atual sempre visível no rodapé da barra lateral.
- Desfazer ajustes com Ctrl+Z e refazer com Ctrl+Shift+Z ou Ctrl+Y. Arrastes e digitação contínua de um valor contam como uma ação. Aplicar ajustes ao lote também pode ser desfeito em uma ação.
- Numeração dos arquivos no padrão VT 1, VT 2…
- Check verde de conclusão durante três segundos após exportar todos os arquivos com sucesso.

## 1.5

Base web anterior à criação do executável portátil, com formatos de tela, edição individual, logo, ordenação de miniaturas, exportação e histórico.

## 1.6.1 — 05/10/2026

- Seletor nativo de pasta associado à janela em primeiro plano, evitando que fique atrás do navegador.
