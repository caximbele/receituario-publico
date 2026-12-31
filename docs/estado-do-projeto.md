# Estado do projeto

Atualizado em 31/12/2026. Numa sessão nova, leia este arquivo, o `CONTEXT.md` (glossário) e os ADRs 0009 a 0016. Ao
fim de cada tarefa, atualize as seções "O que foi feito" e "Pendências".

## Onde paramos

Em 04/12/2026, o Prescritor informou que o Receituário publicado (`34aef26`), com a busca dos Padrões, está
funcionando perfeitamente, na USF e na UAI.

Depois, ainda em 04/12/2026, o Prescritor pediu a avaliação das ampolas intramusculares que a página recusa. As
decisões, tomadas com ele no mesmo dia, estão no ADR 0014 e no plano
`docs/superpowers/plans/2026-12-04-linhas-recusadas-do-catalogo.md`, executado de 04 a 06/12/2026, uma Task por sessão,
na ordem 2, 3, 1 e 4. A conferência das linhas no CATMAT está em `docs/pesquisa/catmat-das-linhas-recusadas.md`, e o
que cada Task fez está em "O que foi feito".

Em 06/12/2026, a Task 4, a revisão desde `29437c5` e o fechamento, concluiu o plano. Antes do push, o Prescritor pediu
uma revisão de acessibilidade aprofundada pela extensão Claude in Chrome (06/12/2026) e uma revisão de código no nível
máximo das Tasks e dessa revisão (07/12/2026). As duas corrigiram o que acharam: o anúncio do item que entra ou sai da
lista, o teto de 100 UI da insulina em outras Unidades de dose, a lista das insulinas só em ml e a busca com ponto de
milhar (O que foi feito).

Em 07/12/2026, a pedido do Prescritor, tudo isso foi publicado (`c15e0ed`). A página que o Favorito abre no iSaúde já
tem as linhas recusadas corrigidas e as correções das revisões, e o Favorito não precisa ser recriado, porque o
`favorito.js` não mudou.

Depois, ainda em 07/12/2026, o Prescritor pediu uma pesquisa nas bulas para a Via de administração já vir escolhida em
cada medicamento. A Via principal (ADR 0015) está feita, testada e conferida na demonstração, e passou por uma revisão
de acessibilidade e por uma revisão de código no nível máximo, cujos achados de código foram corrigidos. Em seguida, o
Prescritor decidiu as vias que a pesquisa e a revisão deixaram para ele (O que foi feito), e, a pedido dele, tudo foi
publicado (`94615c8`). O Favorito não precisa ser recriado, porque o `favorito.js` não mudou. Não há trabalho pela
metade. O próximo passo é dele: conferir a Via principal e a ceftriaxona IM pelo Favorito no iSaúde, com Ctrl+F5, e
decidir se as notas e o relatório da pesquisa entram no repositório (Pendências). Também esperam uma decisão dele os
erros de cadastro que a pesquisa achou no catálogo, o propósito do Nome e do Cargo em "Criar o favorito", a exenatida e
a somatropina 12 UI (Pendências). Numa sessão nova, o trabalho sai das Pendências ou de um pedido novo dele.

Em 25/12/2026, o Prescritor informou que o Receituário está funcionando perfeitamente no iSaúde, pelo Favorito, e pediu
o Receituário para quando o iSaúde está fora do ar, com os dados do paciente digitados. O modo sem o iSaúde (ADR 0016)
está feito, testado, conferido na demonstração e revisto. Em 31/12/2026, a pedido dele, o branch
`receituario-sem-o-isaude` foi juntado na `main` e publicado (`234f807`). O Favorito não precisa ser recriado, porque o
`favorito.js` não mudou. O próximo passo é dele: conferir o modo na página publicada e, numa queda do iSaúde, na unidade
(Pendências). Não há trabalho pela metade nem branch aberto. Ele não disse se, ao informar que tudo funciona,
conferiu a Via principal e a ceftriaxona IM, que continuam nas Pendências; perguntar. Numa sessão nova, o trabalho sai
das Pendências ou de um pedido novo dele.

## A proposta

A auditoria do iSaúde de 12 e 13/11/2026 (`Backup/`, fora do git) mostrou que o receituário do próprio iSaúde não
atende às normas nem ao trabalho:
- os controlados das listas A e B saem na receita comum;
- não existe o tipo antimicrobiano;
- as Vias mudam de tela para tela;
- o modelo gasta folhas, e só a Nobe pode mudá-lo.

O Receituário resolve isso sem mexer no iSaúde:
- o Favorito lê o paciente aberto no iSaúde, só com GET, e abre a página com os dados;
- a página monta a Receita de alta com as regras das normas (Lei 5.991/1973, Portaria 344/1998, RDC 471/2021, IN
  360/2025). Ela separa os itens por Tipo de receituário, calcula a Quantidade a dispensar e escreve a Frase. Também
  bloqueia o que não pode sair: o Controle Especial sem CPF, o tratamento acima do limite sem justificativa e o que exige
  Notificação de Receita;
- o impresso é compacto, com as Vias certas de cada tipo;
- o Texto para colar vai para o Receituário Manual do iSaúde, e a Renovação o lê de volta numa próxima consulta;
- os Padrões e a busca deles poupam a digitação dos medicamentos de uso comum, e o Prescritor confere cada um antes de
  acrescentá-lo.

Nada do paciente fica gravado: sem armazenamento, sem URL e sem rede. Só o modo sem o iSaúde guarda no navegador, e só os
dados do Prescritor e da unidade (ADR 0016).

## Os objetivos

- **O Receituário:** uma página estática que monta e imprime a Receita de alta a partir do paciente aberto no iSaúde,
  com as regras das normas sanitárias: Tipo de receituário, Quantidade a dispensar e Vias. Nada do paciente sai da
  memória da página: sem armazenamento, sem URL e sem rede (a política da página tem `connect-src 'none'`). No modo sem
  o iSaúde, só os dados do Prescritor e da unidade ficam no navegador (ADR 0016).
- **O prescritor da UPA** (26 e 27/11/2026, publicado; conferido pelo Prescritor na UAI em 04/12/2026): levar o
  Receituário à tela de atendimento da UPA, a "UAI" (Setor UAI PIEDADE da UPA de Brumadinho), com o quadro Padrões, que
  traz os medicamentos de uso comum com Dose, Posologia, duração e Quantidade definidas pelo Prescritor. Os Padrões são
  só de adulto, de 12 anos para cima.
- **O atendimento da USF** (27/11/2026, publicado): a lista dos Padrões começa fechada, para o Novo item ficar à vista
  (ADR 0013).
- **A busca dos Padrões** (27/11/2026, publicado): achar o Padrão pelo nome, sem abrir nem percorrer a lista.
- **As linhas recusadas do catálogo** (04 a 06/12/2026, ADR 0014; publicado em 07/12/2026, com as correções das
  revisões; conferido na demonstração, e no iSaúde ainda a conferir): receitar as linhas que a página recusava pela
  Unidade de fornecimento, como a ceftriaxona IM e a EV, com a seringa como Unidade de dose dos injetáveis e a lista de
  Unidades de dose só com as que servem ao Produto.
- **A Via principal** (07/12/2026, ADR 0015; publicado; no iSaúde ainda a conferir): escolhido o Produto, a Via de administração
  já vem com a que a bula registrada na ANVISA dá como única ou principal, e o Prescritor a confere.
- **O modo sem o iSaúde** (25/12/2026, ADR 0016; publicado em 31/12/2026, `234f807`): com o iSaúde
  fora do ar e a internet funcionando, a página aberta direto monta a Receita com o paciente digitado e os dados do
  Prescritor e da unidade guardados no navegador. O impresso sai sem a marca, o selo e o rodapé.
- **Fora do escopo:** a Prescrição de uso interno (ADR 0010) e a pediatria por peso ou idade nos Padrões (versão 2). A
  pediatria continua no Novo item, com a dose digitada pelo Prescritor, como sempre.

## Como funciona

1. No iSaúde, o Prescritor clica no Favorito numa Tela de atendimento: a SOAP, a Renovação de receita ou a UPA. O
   Favorito confere o nome logado e o Estabelecimento do topo, lê o paciente na tela e no cadastro (só GET), abre a
   página e manda os dados por `postMessage`. Nada é gravado no iSaúde.
2. A página confere a mensagem (`src/mensagem.js`) e mostra o paciente. Sem o Favorito, ela abre na demonstração.
3. O Prescritor monta os Itens pelo Renovar (cola o Texto para colar de uma Receita anterior), pelo quadro Padrões (a
   busca "Buscar Padrão" ou a lista por Grupo) ou pelo Novo item (busca no catálogo). A cada mudança, a Montagem (`montarReceita`) separa as Receitas por Tipo de
   receituário, calcula a Quantidade, escreve a Frase e aponta erros e bloqueios.
4. Imprimir sai pelo impresso da página. Copiar texto dá o Texto para colar, que o Prescritor cola no iSaúde; a
   Renovação lê esse texto de volta numa próxima consulta (ADR 0008).

## Onde está cada coisa

| Caminho | O que é |
|---|---|
| `index.html`, `tela.js`, `estilo.css` | A página. A tela só lê e mostra: nenhuma regra fica em `tela.js`. |
| `src/montagem.js` | A Montagem, a única regra da Receita: formas, Unidades de dose, Quantidade, Frase, Tipo de receituário. |
| `src/padroes.js` | Quando o quadro Padrões aparece (`quadroDosPadroes`). |
| `src/mensagem.js` | A mensagem do Favorito: telas aceitas (`TELAS`), sexo por extenso, nome sem o prontuário. |
| `src/renovacao.js`, `src/texto-para-colar.js` | A Renovação e o Texto para colar. |
| `src/sem-o-isaude.js` | O modo sem o iSaúde (ADR 0016): o paciente digitado no formato do Favorito e o que se guarda no navegador e se lê de volta. |
| `src/busca.js`, `src/produto.js`, `src/texto.js`, `src/datas.js`, `src/folhas.js` | Busca de Produtos e de Padrões, nome do Produto, números e plurais, datas e idade, folhas do impresso. |
| `impresso.js` | O impresso: Vias e folhas. |
| `favorito.js` | O Favorito, que roda dentro do iSaúde. Não pode ter `import`: a página "Criar o favorito" o transforma em link pelo `toString()`. |
| `favorito.html`, `criar-favorito.js` | A página "Criar o favorito": o Prescritor preenche os seus dados e os das unidades, e arrasta o link. |
| `dados/catalogo.js` | O catálogo do CATMAT. É dado fixo e não se edita à mão: o gerador ficou no "prescritor" (ADR 0009). As linhas recusadas foram corrigidas uma vez por script, conferidas no CATMAT (ADR 0014). |
| `dados/padroes.js` | Os 71 Padrões, em 10 Grupos, conferidos por `tests/padroes.test.js`. |
| `dados/vias-principais.js` | A Via principal dos 523 Produtos em que a regra da forma não basta, e os 16 sem Via principal (null): a água destilada e o soro fisiológico em frasco. Gravada uma vez por script a partir da pesquisa nas bulas (ADR 0015) e conferida por `tests/via-principal.test.js`; para voltar à via da forma, apaga-se a linha. |
| `dados/configuracao.js`, `dados/demonstracao.js` | A configuração (a validade da Receita simples de uso contínuo) e os pacientes, o Prescritor e a unidade da demonstração. |
| `docs/padroes-para-conferir.md` | Os Padrões aprovados, com a Frase de cada um, as notas da revisão e as fontes. |
| `docs/pesquisa/tela-da-upa.md` | O DOM da tela da UPA, o cadastro do paciente, a unidade logada e o que foi conferido. |
| `docs/pesquisa/catmat-das-linhas-recusadas.md` | Cada linha que a Montagem recusa pela Unidade de fornecimento, conferida no CATMAT, com a fonte. |
| `docs/pesquisa/via-principal-pela-bula.md` | A pesquisa nas bulas da Via principal (ADR 0015): a regra da forma, as exceções, os casos ambíguos e os erros de cadastro achados. As notas de cada pesquisador, com a fonte de cada Produto, estão em `research_notes/Via de administração principal pela bula/`, fora do git. |
| `research_notes/Via de administração principal pela bula/`, `reports/` | As notas dos seis pesquisadores e o relatório original da pesquisa nas bulas (skill deep-research, 07/12/2026). Ficam fora do git, sem estar no `.git/info/exclude`: um `git add -A` os publicaria. O Prescritor decide se entram no repositório, onde ficam públicos. A cópia do relatório que vale para o projeto é a de `docs/pesquisa/`. |
| `docs/superpowers/plans/2026-11-26-prescritor-da-upa.md` | O plano do prescritor da UPA, já executado e conferido pelo Prescritor na UAI em 04/12/2026 (os passos não foram marcados). |
| `docs/superpowers/plans/2026-12-04-linhas-recusadas-do-catalogo.md` | O plano das linhas recusadas do catálogo (ADR 0014), executado de 04 a 06/12/2026, uma Task por sessão, com os passos feitos marcados. |
| `tests/` | Os testes do motor, do catálogo, da lista de Unidades de dose, da Via principal, dos Padrões e da busca deles, da mensagem, do modo sem o iSaúde e do Favorito (`node:test`). |
| `CONTEXT.md`, `docs/adr/` | O glossário e as decisões (ADRs 0009 a 0016). |
| `docs/estado-do-projeto.md` | Este arquivo. |
| `.claude/launch.json` | O servidor local na porta 8123. Fica fora do git (`.git/info/exclude`). |
| `Backup/` | A auditoria do iSaúde de 12 e 13/11/2026 (como o iSaúde gera os PDFs, os achados, as amostras). Fica fora do git (`/Backup/` no `.git/info/exclude` deste computador). Para entendê-la, ler primeiro `Backup/README.md` e `Backup/CONTEXTO-PARA-CLAUDE.md`. |
| `receituario-publico-main/` | Uma cópia antiga, o download de 19/11/2026, igual ao 1º commit (`1be829e`). Fica fora do git (`.git/info/exclude`) e pode ser apagada. |

## Como o código está montado

- **A Montagem** (`montarReceita`, em `src/montagem.js`) recebe o paciente, o Prescritor, a unidade, a emissão, o
  catálogo e os itens, e devolve, por item, a Frase, a conta, os erros e os alertas; as Receitas separadas por Tipo de
  receituário; e os bloqueios (CPF, justificativa, Notificação de Receita). As tabelas que mandam nela: `TIPOS_DE_RECEITA`
  (Vias, validade, CPF), `FORMAS` (Unidades de dose por forma), `POSOLOGIAS` (tipos de Posologia e como contam as
  Tomadas) e `TETOS_DA_DOSE`. Cada regra cita a norma ou a decisão que a criou. A insulina em ml, seringa, ampola ou
  frasco-ampola tem o teto da UI, contado nas UI da Dose (`uiDeUma`). Um Produto do catálogo pode trazer
  `viasAdministracao`, que limita as Vias de administração (`viasPermitidas`): a ceftriaxona IM só sai pela via
  intramuscular, e a EV, pela intravenosa. A Via principal (`viaPrincipal`) é a do Produto em `dados/vias-principais.js`
  ou, sem ela, a da regra da forma (`VIA_DA_FORMA`), sempre entre as permitidas; o null da tabela deixa o Produto sem
  Via principal, como a água destilada. A Montagem não a usa: só a tela a escolhe. A Frase escreve a Via por `porViaDe`
  ("por via oral", e "por outra via" e "em irrigação" nas Vias cujo uso não é adjetivo), e `verbo` só pinga a gota.
- **A Renovação** (`src/renovacao.js`) só devolve a linha do Texto para colar se, montada de novo, ela der a mesma Frase
  sob o mesmo título de Receituário. Por isso uma mudança na Frase pode impedir a Renovação de Receitas antigas:
  `tests/padroes.test.js` confere a volta de todos os Padrões.
- **A tela** (`tela.js`) guarda só a lista de itens e chama a Montagem a cada mudança. `opcoesDoProduto` põe na lista
  de Unidade de dose só as que servem ao Produto (`unidadesQueServem`, de `src/montagem.js`), e a única já vem
  escolhida, menos o ml do líquido oral fora da lista curada de gotas, o da "Solução" de Via principal oral e o da
  insulina (`unidadeEmBranco`). A Via de administração vem com a Via principal; o Padrão e o item da lista trazem a
  deles, e o texto livre fica em "Escolha". Reescolher o mesmo Produto, ou marcar e desmarcar "Fora do catálogo", mantém
  a Via (`viaGuardada`); trocar o Produto de um Padrão ou de um item a deixa em "Escolha" (`doPadraoOuItem`).
  `anunciarLista` diz ao leitor de tela o item que entrou, foi gravado ou saiu da lista. `mostrarTopo` decide se
  o quadro Padrões aparece; `usarPadrao` preenche o Novo item com uma cópia do Padrão; o botão `#abrir-padroes` abre e fecha a
  lista. A busca `#buscar-padrao`, na linha do título, mostra por cima da tela os Padrões que `buscarPadroes`
  (`src/busca.js`) acha, no padrão da busca do Medicamento, mas com o 1º achado já em foco: o Enter o passa a
  `usarPadrao`. Nas duas buscas, só o mouse que se mexe muda a opção em foco, sem rolar a página, e o 2º clique de um
  clique duplo é engolido (`engolirCliqueDuplo`). `medirFolga` põe na folga de rolagem do foco a altura do topo e da
  barra fixos, mais 45 px; ela roda no fim de `atualizar()` e quando eles mudam de altura.
- **O impresso** (`impresso.js`) mede a altura no papel para repartir as Vias em folhas (A4 retrato, ou 2 Vias lado a
  lado em A4 paisagem). `folhasDoImpresso(receitas, viasPorFolha, { rodape })` deixa o rodapé de fora no modo sem o
  iSaúde, e a medida das folhas já é feita sem ele.
- **O modo sem o iSaúde** (ADR 0016): `atendimento()`, em `tela.js`, tem três caminhos, nesta ordem: o Favorito
  (`recebido`), o modo sem o iSaúde (`semOIsaude()`, com a página aberta direto e o `#modo` em "Sem o iSaúde") e a
  demonstração. No modo, o paciente vem de `pacienteDigitado` (os campos `digitado.*`), e o Prescritor e a unidade vêm
  de `guardado`, lido do `localStorage` (`CHAVE_GUARDADA`, `receituario.semOIsaude`) por `lerGuardado`, que confere os
  textos como `lerMensagem` confere a mensagem do Favorito. `paraGuardar` só leva o Prescritor e a unidade. O
  `localStorage` só é lido sem `window.opener` e fica sempre num `try`. O quadro dos seus dados (`meus.*`) abre sem nada
  guardado ou com "Trocar seus dados" (`trocandoMeusDados`); `novoPaciente` limpa o paciente, os Itens e o Renovar. A
  marca e o selo saem da Montagem só com `demonstracao: true`, que o modo não passa.
- **Conferir na página:** a demonstração (página aberta sem o Favorito) tem 3 pacientes fictícios, todos com data de
  nascimento; o caso sem data só aparece com o Favorito no modo de sempre, e no modo sem o iSaúde basta deixar a data em
  branco. O modo sem o iSaúde se confere escolhendo-o no topo; os dados de teste guardados no `localStorage` de
  `localhost:8123` ou da página publicada se apagam com "Apagar deste computador" (ou
  `localStorage.removeItem('receituario.semOIsaude')` no console).

## Como rodar, testar e publicar

- **Rodar:** o servidor "receituario" do `.claude/launch.json`, em `http://localhost:8123/`. Os módulos ES não carregam
  em `file://`. O `.claude/` fica só neste computador (`.git/info/exclude`); num clone novo, qualquer servidor HTTP
  estático na porta 8123 serve, de preferência sem cache.
- **Testar:** `node --test tests/` (Node 26). Em 31/12/2026 eram 168 testes, todos passando.
- **O Favorito:** a regra fica em `favorito.js`; os testes simulam os globais do navegador em `tests/favorito.test.js`.
  No iSaúde, ele se confere rodando o mesmo código pelo console da página, com `alert` interceptado e `window.open`
  trocado por uma função que devolve `null`: o código para nas conferências de tela, nome e unidade, sem abrir a
  janela e sem ler valores do paciente. Se `window.open` devolver um objeto, ele lê a tela e o cadastro.
- **Publicar:** só com o pedido do Prescritor. É o push da `main` para `github.com/caximbele/receituario-publico`, que
  o GitHub Pages serve em `https://caximbele.github.io/receituario-publico/`. O Git deste computador vem sem
  `credential.helper`, e o push só passa com o Git Credential Manager:
  `git -c credential.helper=manager push origin main`. O Pages leva cerca de um minuto, e o navegador guarda os
  arquivos por até 10 minutos. Para conferir o que foi publicado: `curl` no arquivo em
  `https://caximbele.github.io/receituario-publico/` com um `?v=` qualquer, e um `grep` simples. Os commits ainda não
  publicados aparecem em `git log --oneline origin/main..HEAD`. Em 07/12/2026, o Pages publicou em cerca de 20 segundos;
  além do `curl`, vale abrir a página publicada no navegador do app, na demonstração, e ver o console.
- **Pesquisa na web:** a skill deep-research divide o trabalho entre pesquisadores e grava as notas em `research_notes/`
  e o relatório em `reports/`; a cópia que vale para o projeto vai para `docs/pesquisa/`. Na pesquisa das vias, o
  Bulário Eletrônico da ANVISA não abriu (é uma aplicação em JavaScript, e a chamada direta à API foi bloqueada pelas
  permissões da sessão), e os créditos do Firecrawl acabaram no meio: as bulas vieram de PDFs dos fabricantes e de sites
  que reproduzem o texto aprovado. Para decisões clínicas em lote, as perguntas com opções, a proposta da pesquisa
  primeiro, funcionaram bem com o Prescritor.
- **Revisões:** a de acessibilidade se faz na página, pelo navegador do app ou pela extensão Claude in Chrome (teclado,
  foco, contraste do texto e das bordas, alvo de 24 px, zoom de 200% e 400%). Na extensão, a rolagem pelo teclado é
  suave, e a posição se mede 1 s depois da tecla; o zoom se confere num iframe do tamanho da janela dividido pelo zoom
  (1366×768 com 400% dá cerca de 341×160 px).
  A revisão de código no nível máximo usa muitos agentes e custa caro: só quando o Prescritor pedir. Na de 07/12/2026,
  os revisores rodaram scripts só de leitura sobre o catálogo inteiro (a volta pela Renovação, a lista contra a
  Montagem, a Receita antiga contra a nova), e só quem coordenava usou a extensão, para eles não disputarem a aba. O que
  muda a Dose de uma insulina pede atenção à parte: o teto dela é em UI. Na da Via principal, também de 07/12/2026, foi
  igual: os verificadores montaram as Receitas por script, e só quem coordenava usou o navegador do app.
- **Uma funcionalidade nova** (como o modo sem o iSaúde, de 25 a 31/12/2026): primeiro as perguntas com opções ao
  Prescritor e o desenho em `docs/superpowers/specs/`, aprovado por ele; depois o plano em `docs/superpowers/plans/`,
  com Tasks pequenas, testes primeiro no que é de `src/` e conferência no navegador no que é da tela; a execução num
  branch próprio, com um commit por Task; e, no fim, uma revisão só, por um agente novo, do branch inteiro. Só depois do
  "Juntar e publicar" dele o branch entra na `main` com `--ff-only` e vai para o GitHub.
- **Depois de publicar uma mudança em `favorito.js`:** o Prescritor recria o Favorito na página "Criar o favorito",
  recarregada com Ctrl+F5, e apaga o antigo. O link leva o código dentro, e o Favorito antigo continua com o código
  antigo.
- **Levar para outro computador:** copiar a pasta inteira, com a pasta oculta `.git`, que leva os commits ainda sem
  push. Um clone do GitHub não os tem, e o push da `main` publica a página. Fora do git, só a cópia da pasta leva o
  `.claude/launch.json`, a `Backup/` e as notas e o relatório da pesquisa nas bulas (`research_notes/` e `reports/`); a
  cópia antiga `receituario-publico-main/` pode ficar para trás. Num clone
  novo, pôr `.claude/` e `/Backup/` no `.git/info/exclude` antes de copiar a `Backup/` para dentro dele. A memória do
  Claude Code fica no perfil do usuário, fora da pasta, e não vai junto: o que ela guarda está neste arquivo. No outro
  computador, instalar o Node 26 e o Git e, na sessão nova, pedir para ler este arquivo, o `CONTEXT.md` e o plano em
  execução, se houver. O push pede o login do GitHub, que é do Prescritor.

## O que foi feito

**O começo, até 19/11/2026.** O Receituário nasceu no repositório "prescritor", com a spec das Fases 1 a 3 e os ADRs
0001 a 0008, que não estão aqui (ver "O que ficou no 'prescritor'"). Esta pasta começou como a saída de publicação
dele: o 1º commit, `1be829e` ("Publicação do Receituário (prescritor db83e1a)", de 19/11/2026), já trazia:
- o Favorito, que lia o paciente na SOAP e na Renovação de receita, sem escrever nada no iSaúde, e a página "Criar o
  favorito";
- a Montagem, uma função pura: o Tipo de receituário de cada item (simples, de antimicrobiano, de agonista de GLP-1 e de
  Controle Especial), a Quantidade a dispensar, a Frase, o texto livre e os bloqueios (o CPF, a justificativa e a
  Notificação de Receita);
- o impresso compacto, com as Vias de cada tipo, repartidas em folhas pela altura medida no papel (ADR 0006);
- o Texto para colar e a Renovação, que o lê de volta (ADR 0008);
- o catálogo do CATMAT, com 3.340 Produtos, feito pelo gerador do "prescritor", e a demonstração, com 3 pacientes
  fictícios.

Os testes ficaram no "prescritor": os de `tests/` foram escritos aqui, desde 26/11/2026, quando o Prescritor decidiu
que esta pasta passa a ser a fonte (ADR 0009).

Na manhã de 26/11/2026, direto na `main` e publicado (`ffaa210` a `ebabe95`): a escolha dos itens que saem em cada
impressão, com a caixa "imprimir todos"; Imprimir e Copiar texto desligados com item marcado com erro; o Tipo de
receituário escolhido no texto livre; os tipos passam a se chamar "Receituário"; e o Receituário simples em duas vias
com 2 Vias por folha.

Em 26/11/2026, no branch `prescritor-da-upa`, juntado na `main` e publicado no mesmo dia (`2d4e90f`):

- **O glossário e as decisões:** `CONTEXT.md` e os ADRs 0009 (este repositório é a fonte), 0010 (só a Receita de
  alta), 0011 (Padrões próprios) e 0012 (unidade pelo Estabelecimento do topo).
- **Os Padrões:** a lista saiu do catálogo do prescritor antigo e foi revista pela bula e pela literatura. São 71, com
  Recomendações fixas e as Quantidades fixas escolhidas pelo Prescritor. Ibuprofeno e soro fisiológico ficaram "se
  necessário", e a tobramicina ficou em 1 gota de 6 em 6 horas por 7 dias. Os que saíram e os que ainda não entram
  estão no fim de `docs/padroes-para-conferir.md`.
- **O quadro Padrões:** um clique preenche o Novo item, e o Enter confirma. O quadro some abaixo de 12 anos completos na
  data de emissão e, sem a data de nascimento, aparece com um alerta.
- **O motor:** loção, xampu e solução tópica são prescritos em aplicação; a solução, em ml; o envelope virou Unidade de
  dose. O "se necessário" ganhou a condição "congestão nasal". O Padrão pode trazer Recomendações fixas.
- **O Favorito:**
  - lê a tela da UPA ("Atendimentos de Consultório", `clinical_attendances`), com a data de nascimento e o CPF tirados
    do cadastro, porque a tela não os mostra;
  - confere a unidade pelo Estabelecimento do topo, e não pelo almoxarifado (ADR 0012);
  - abre também na renovação em Consultar, porque o iSaúde só deixa editar a renovação a quem a emitiu, no mesmo dia;
  - aceita o nome do Prescritor copiado do topo ("{número} - {NOME} - {especialidade}") ou só o nome.
- **A mensagem:** aceita a tela da UPA, tira o prontuário do nome também nela, como já fazia na SOAP, e escreve o sexo
  por extenso ("Feminino"/"Masculino").

Em 27/11/2026, publicado a pedido do Prescritor:

- **Este arquivo**, com o estado do projeto.
- **A lista dos Padrões começa fechada** (ADR 0013): o título "Padrões" é um botão que a abre e fecha, para o Novo
  item subir na tela do atendimento da USF. A página não lembra a escolha. O alerta sem data de nascimento fica entre o
  título e a lista. Conferido na demonstração: fechada ao abrir, os 10 Grupos ao abrir, o clique num Padrão preenche o
  Novo item e põe o foco na Dose (ou na Posologia, quando a Dose é por Etapa), e o quadro some para a criança.
- **Os dados do Prescritor** saíram de `docs/padroes-para-conferir.md` e de `tests/favorito.test.js`. O histórico do
  GitHub continua com eles.
- **As revisões:** a de acessibilidade e uma revisão de código no nível máximo, com 15 achados. A posição do alerta e o
  título dentro do `<summary>` (o JAWS não o achava) levaram ao botão no título; os outros eram deste arquivo e do ADR
  0013. Ficou de fora só o que "nova" quer dizer em "Renovação de receita (nova e em Editar)", abaixo.

Em 27/11/2026, depois, a pedido do Prescritor:

- **A busca dos Padrões:** o campo "Buscar Padrão", na linha do título do quadro, acha o Padrão pelo nome como a busca
  do Medicamento acha o Produto: cada palavra digitada é o começo de uma palavra do nome, sem acento ("dipi feb",
  "cistite"). Os achados aparecem por cima da tela, sem abrir a lista por Grupo, e o 1º já vem em foco: o Enter o
  escolhe, as setas, o mouse e o clique escolhem outro. O Padrão preenche o Novo item como o clique na lista, e o campo
  fica em branco. Esc fecha os achados e, com eles já fechados, limpa o campo. O título continua abrindo e fechando a
  lista pela linha toda, menos a busca, e o Favorito não precisa ser recriado. Conferido na demonstração, em 1366×768:
  as setas, o Enter, o clique, o Esc, o clique fora; o Padrão por Etapa põe o foco na Posologia; o quadro some para a
  criança; a lista por Grupo abre e fecha como antes; nenhum erro no console.
- **A revisão de acessibilidade da busca**, pelo navegador do app, sem Lighthouse nem axe. A busca passou em:
  - nome, papel e estado da combobox, da lista e das opções;
  - teclado e foco visível;
  - contraste do texto e alvo de 24 px;
  - zoom de 200% e 400% sem rolagem lateral, e espaçamento de texto ampliado.

  Ela achou dois problemas antigos, da página toda, e os dois foram corrigidos:
  - a borda dos campos tinha 2,56:1 contra o branco, abaixo dos 3:1 (WCAG 1.4.11), e passou a 4,76:1 (`#64748b`, o
    cinza da borda dos botões);
  - a folga fixa de rolagem deixava o topo cobrir o campo em foco quando ele crescia com o zoom (WCAG 2.4.11). Agora
    a `tela.js` mede a altura do topo e da barra, como no item seguinte.
- **A revisão de código no nível máximo** da busca e dessas correções (5 olhares, 13 verificações e 1 varredura), com
  15 achados, todos corrigidos e conferidos no Chrome:
  - o mouse parado onde a lista abre tirava o foco do 1º achado, e passar o mouse nas opções de baixo rolava a página:
    nas duas buscas, só o mouse que se mexe muda a opção em foco, sem rolar;
  - o 2º clique de um clique duplo num achado caía no que a lista cobria (a caixa "Fora do catálogo", um botão de
    Padrão): agora ele é engolido, nas duas buscas;
  - o Tab com uma lista longa aberta deixava o foco no body (no Chrome 130+, a lista com rolagem vira parada do Tab):
    as duas listas têm `tabindex="-1"`;
  - o Enter segurado acrescentava o Padrão sem a revisão do ADR 0011: o formulário ignora a tecla repetida;
  - uma consulta só com sinal ("+", o acento antes da vogal) achava os 71 Padrões e destacava a Dipirona: agora não
    acha nada;
  - os achados cobriam o alerta sem data de nascimento: o alerta tem uma linha só dele, entre o título e a busca, e o
    campo o cita no `aria-describedby`;
  - a folga do foco medida pelo `ResizeObserver` chegava um quadro atrasada: aberta pelo Favorito com zoom de 125%, o
    Medicamento ficava inteiro embaixo da barra. `medirFolga` roda também no fim de `atualizar()`, soma 45 px para a
    mensagem do campo e é zero quando o topo e a barra não são fixos;
  - com zoom de 175% ou mais (janela abaixo de 400 px de altura), o topo e a barra rolam com a página: com 400%, eles
    cobriam a tela inteira;
  - a busca acha "500mg" como "500 mg", nas duas buscas; "d3" e "b12" continuam uma palavra só;
  - o botão do título voltou a ocupar a linha toda, menos a busca;
  - o texto deste arquivo e o comentário de `src/busca.js`.

Em 04/12/2026, a pedido do Prescritor, antes de um /clear: este arquivo foi consolidado com a proposta, o ponto em que
paramos e as Pendências separadas entre o que se confere no iSaúde e o que se faz no código. `docs/pesquisa/tela-da-upa.md`
ganhou uma nota sobre as seções escritas antes do Favorito novo. Depois, o Prescritor informou que a UAI também está
funcionando, e ela saiu das Pendências.

Em 04/12/2026, depois, a pedido do Prescritor:

- **A avaliação das ampolas recusadas** virou, numa conversa de decisões com o Prescritor, o ADR 0014 (o catálogo é
  corrigido por script, conferido no CATMAT), a pesquisa `docs/pesquisa/catmat-das-linhas-recusadas.md`, o plano das
  linhas recusadas e, no `CONTEXT.md`, a Unidade de fornecimento e a Unidade de dose.
- **A Task 2 do plano, a seringa como Unidade de dose:** os injetáveis aceitam ml, ampola, frasco-ampola, seringa e
  UI, e a seringa tem o teto de 2 por Tomada, como a ampola. O texto livre também aceita a seringa. A enoxaparina 40 mg
  sai "Aplicar 01 seringa por via subcutânea, 1 vez ao dia, por 10 dias. Quantidade: 10 seringas de 0,4 ml." e volta
  pela Renovação; conferido na demonstração. Até a Task 3, a lista oferecia a seringa a todo injetável, e nos que não
  são em seringa ela dava "não se calcula em seringas".
- **A revisão da Task 2**, dos padrões do repositório e da spec, não achou requisito faltando. Ela apontou que os 5
  Produtos em seringa sem conteúdo (adalimumabe, betainterferona 1a, gosserrelina 3,6 e 10,8 mg, lanreotida) passaram
  a sair só em seringa, com a Quantidade a dispensar calculada, e o Prescritor aceitou: a Receita antiga deles em ml ou
  UI não volta pela Renovação. A decisão entrou no ADR 0014, num teste e no plano, que também passou a dizer "Unidade
  de dose", e não "Unidade" sozinha.

Em 06/12/2026, a pedido do Prescritor:

- **A Task 3 do plano, só as Unidades de dose que servem:** a lista de Unidade de dose do Produto mostra só as que a
  Montagem aceita para ele (`unidadesQueServem`), e um teste confere que a lista e a Montagem não divergem. A lista
  muda em 1.085 Produtos: os 60 recusados ficam sem nenhuma, e 630 ficam com uma só. A benzatina sai só em
  frasco-ampola, já escolhido, e a ampola de dipirona, em ml ou ampola. A Renovação e o texto livre não mudam.
- **O ml sem a gota:** entre os 630 estão 310 líquidos orais fora da lista curada de gotas, como o sulfato ferroso
  125 mg/ml da rede, que se receita em gotas. Antes, a lista deles mostrava ml e gota, e a gota mandava receitar em ml.
  Só com o ml já escolhido, um "8" pensado em gotas sairia "Tomar 08 ml", sem alerta. O Prescritor decidiu que a lista
  deles mostra "Escolha" e "ml", e ele escolhe o ml. Os outros 320 são injetáveis e vêm já escolhidos. Entre eles há
  135 só em ml, nenhum da rede, e o Prescritor decidiu deixá-los assim.
- **A revisão da Task 3**, dos padrões do repositório e da spec, não achou requisito faltando. Ela corrigiu a citação
  da regra da lista, que apontava o ADR 0014 e é a decisão 8 do plano, e levou a regra da gota para a Montagem
  (`foraDaListaDeGotas`), com teste. Também trocou o parâmetro de `preencherOpcoes`, que deixaria já escolher a 1ª de
  várias opções.
- Conferido na demonstração, pelo navegador do app, sem erro no console: a benzatina, as ampolas de dipirona, a
  enoxaparina, o sulfato ferroso (o Enter pede a Unidade de dose, e o item gravado em ml volta assim em "editar"), a
  dipirona em gotas, o colírio, o fenoterol, o texto livre, o Padrão da dipirona e o teclado.

Em 06/12/2026, depois, a pedido do Prescritor:

- **A Task 1 do plano, as linhas recusadas do catálogo:** um script descartável, fora do repositório, corrigiu uma vez
  `dados/catalogo.js` pelo CATMAT (ADR 0014). Das 60 linhas que a Montagem recusava pela Unidade de fornecimento:
  - 39 foram corrigidas por inteiro (nome, concentração, forma e Unidade de fornecimento). Entre elas, a ceftriaxona IM
    e a EV, cada uma só na sua via e com a via na forma ("pó para solução injetável im" e "… ev"); as 4 seringas de
    paliperidona, agora "Palmitato de paliperidona"; a hidroxocobalamina 2,5 mg/ml em ampola de 2 ml. Delas, 37 saem
    agora, e as 2 metilceluloses continuam recusadas, pela forma (Pendências);
  - 12 saíram: as 8 cópias da decisão 3 e 4 cópias que a correção revelou (ácido nalidíxico, carmelose, hialuronato de
    sódio 1 % e guaco). Pela mesma decisão 3, saiu o diclofenaco 75 mg/ml, que não era recusado: 13 linhas ao todo;
  - 9 não se confirmaram no CATMAT e continuam recusadas (a lista está nas Pendências).

  A tabela de cada linha, antes e depois, está no ADR 0014, e `tests/catalogo.test.js` confere as linhas tiradas, as
  não confirmadas, a ceftriaxona em cada via (com a volta pela Renovação) e a hidroxocobalamina. Nenhuma outra linha do
  catálogo mudou, e nenhuma Receita antiga muda, salvo a do diclofenaco 75 mg/ml, já decidida.
- **A Unidade de fornecimento das apresentações do mesmo item:** a regra do plano, "a mais usada nas compras do item",
  juntaria as 4 seringas de paliperidona (0,5, 0,75, 1 e 1,5 ml) na de 1 ml. O Prescritor decidiu que fica a da linha
  quando as compras do item a usam, e o teste `paliperidona nas 4 seringas` confere a decisão. Por ela, a budesonida em
  aerossol ficou em 200 doses e a insulina asparte BR0383688-1 em seringa de 3 ml.
- Conferido na demonstração, pelo navegador do app, sem erro no console: a busca separa a ceftriaxona IM da EV; na IM, a
  Unidade de dose vem só com "frasco-ampola" e a Via só com "Intramuscular", as duas já escolhidas; o item sai no
  Receituário de antimicrobiano.

Em 06/12/2026, por fim, a pedido do Prescritor:

- **A Task 4 do plano, a revisão e o fechamento:** a revisão de código desde `29437c5`, com o ADR 0014 e o plano como
  spec, olhou em separado os padrões do repositório e a spec, e não achou requisito faltando, escopo a mais nem
  implementação errada. Por script, ela conferiu que os testes passam em cada um dos 7 commits, que o catálogo mudou só
  nas 52 linhas da tabela do ADR 0014, na ordem de antes, e que nenhuma Receita antiga muda fora das exceções do ADR. No
  navegador, conferiu o sulfato ferroso e a ceftriaxona IM, sem erro no console.
- **O que a revisão corrigiu**, só em documentos: o termo "Unidade de fornecimento" numa linha do ADR 0014 e, neste
  arquivo, a conta das linhas tiradas e o número de Produtos com a forma fora da tabela de Unidades de dose. A budesonida
  nasal em dobro e a folitropina foram para as Pendências. Ficaram como estão os julgamentos sobre o código, como a conta
  do `modo` repetida em `unidadesQueServem` e em `montarReceita`, que o teste "a lista é a das Unidades de dose que a
  Montagem aceita" mantém iguais.

Em 06/12/2026, antes do push, a pedido do Prescritor:

- **A revisão de acessibilidade pela extensão Claude in Chrome**, na demonstração e em "Criar o favorito", sem
  Lighthouse nem axe:
  - por script na página: o contraste de todo texto visível e das bordas dos campos, o alvo de 24 px (com a exceção do
    espaço), os nomes, as referências ARIA, os ids, os títulos e as regiões;
  - pelo teclado: a ordem do Tab, o foco visível, nenhum campo embaixo do topo ou da barra, as duas buscas, o erro que
    leva o foco ao campo, a prévia (diálogo modal, Esc e rolagem), Copiar texto, tirar e Renovar;
  - a lista de Unidades de dose desta leva: o sulfato ferroso, a ceftriaxona IM, a enoxaparina, a benzatina e o
    fenoterol;
  - num iframe: 320 px, o zoom de 200% e 400% e o espaçamento de texto ampliado, sem rolagem lateral nem texto cortado,
    também com item na lista e com a prévia aberta.
- **O que ela corrigiu:** o item que entra ou sai da lista não era anunciado ao leitor de tela (WCAG 4.1.3), porque o
  foco volta ao Medicamento. A 1ª correção fez do resumo da barra ("Saem: …") uma região de status; a revisão de código
  de 07/12/2026 achou que o item bloqueado não muda o resumo e a trocou por um anúncio próprio (abaixo). Renovar e
  Copiar texto já anunciavam.
- **O que ficou como está:**
  - a borda dos botões dos Padrões e dos atalhos, a 2,56:1: o texto já identifica o botão, e a WCAG 1.4.11 não exige a
    borda nesse caso;
  - o botão do calendário de "Início do tratamento", com o contorno de foco do próprio Chrome, mais fino que o da
    página;
  - a marca d'água da demonstração na prévia, clara de propósito: o aviso está também no selo e no quadro do pé da Via;
  - "im" e "ev" na forma da ceftriaxona, que o leitor de tela pode ler como palavras (WCAG 3.1.4, nível AAA);
  - em "Criar o favorito", o link do Favorito só vai para a barra arrastado, o que é função do Chrome, fora da WCAG
    2.5.7;
  - a contagem das duas buscas, que é reescrita a cada tecla, como nas buscas acessíveis, que anunciam o total depois de
    cada letra.

Em 07/12/2026, antes do push, a pedido do Prescritor:

- **A revisão de código no nível máximo**, desde `29437c5` e das mudanças ainda sem commit, com 5 olhares, uma
  verificação por candidato e uma varredura, e o comportamento conferido no Chrome pela extensão. Mais de 10 mil
  Receitas antigas voltam pela Renovação com a mesma Frase, a lista de Unidades de dose e a Montagem concordam em todo o
  catálogo, e as 52 linhas do ADR 0014 batem campo a campo. Ela achou 6 problemas, todos corrigidos:
  - **O teto da insulina em outras Unidades de dose:** "1 seringa" da caneta de insulina asparte 30/70 de 3 ml
    (BR0383688-1, liberada na Task 1) são 300 UI e saíam sem alerta, como já saíam "1 frasco-ampola" da regular e da NPH
    da rede (1.000 UI), a ampola e o ml. Agora a insulina em ml, seringa, ampola ou frasco-ampola tem o teto de 100 UI,
    contado nas UI da Dose, quando a concentração diz as UI por ml: "A Dose de 1 seringa, 300 UI, passa de 100 UI por
    Tomada: confira.".
  - **As insulinas só em ml:** 6 insulinas fora da rede, sem as UI por ml na concentração (detemir BR0337472, lispro +
    protamina BR0276235, BR0405965, BR0401324 e BR0401325, NPH + regular 70/30 em frasco BR0342445), vinham com o ml já
    escolhido, e um "10" pensado em UI saía "Aplicar 10 ml". O Prescritor decidiu que elas vêm em "Escolha", como o
    sulfato ferroso. Os outros injetáveis só em ml continuam como ele decidiu em 06/12/2026.
  - **O anúncio da lista:** o resumo da barra não muda com o item bloqueado (sem CPF, com Notificação de Receita), e
    nada era anunciado. Agora, depois que o foco volta ao Medicamento, um anúncio só para o leitor de tela diz "Item 3
    acrescentado à lista.", "Item 2 gravado." ou "Item 2 tirado da lista.", com o resumo e o motivo de Imprimir
    desligado.
  - **A busca com ponto de milhar:** "alfaepoetina 40000" não achava a alfaepoetina 40.000 UI, corrigida na Task 1, e o
    mesmo valia para 81 linhas, como "benzilpenicilina 1200000". Agora o ponto de milhar sai da consulta e do nome.
  - **Os documentos:** o comentário que dizia que todo item era anunciado; a conta dos líquidos orais só em ml, que são
    316 com o catálogo da Task 1, e não 310; o comentário MULTIDOSE, que dava a seringa como dose única.
- **O que ela descartou:** a lista vazia dos Produtos recusados, decidida na Task 3, e a gota sem as gotas por ml em 3
  líquidos orais sem conversão, como a vacina oral da poliomielite, que se dá em gotas.
- Conferido no Chrome, pela extensão, sem erro no console: o alerta da caneta, a NPH + regular em "Escolha", os
  anúncios de acrescentar, gravar e tirar, também do item bloqueado, e a busca da alfaepoetina. Os testes passaram a
  128.

Em 07/12/2026, por fim, a pedido do Prescritor:

- **A publicação:** o push levou o GitHub de `29437c5` a `c15e0ed`, com as Tasks das linhas recusadas, as duas revisões
  e as correções delas (`e77ca2b`, o código, e `c15e0ed`, este arquivo, num branch juntado na `main` com `--ff-only`).
  Conferido no GitHub Pages com `curl`: o anúncio da lista, o teto da insulina, a busca com ponto de milhar e a
  ceftriaxona IM no catálogo. O `favorito.js` publicado é igual ao local, e o Favorito não precisa ser recriado.
- **Este arquivo**, completado antes de um /clear.

Em 07/12/2026, depois da publicação, a pedido do Prescritor:

- **A pesquisa nas bulas:** seis pesquisadores percorreram os 3.327 Produtos do catálogo pelo Vocabulário Controlado da
  ANVISA (2011) e pelas bulas: as formas, os comprimidos e as cápsulas que não são orais, as formas de via variável e os
  injetáveis, em três partes. O relatório está em `docs/pesquisa/via-principal-pela-bula.md`.
- **A Via principal já escolhida** (ADR 0015): `viaPrincipal`, em `src/montagem.js`, dá a Via do Produto em
  `dados/vias-principais.js` ou, sem ela, a da regra da forma (`VIA_DA_FORMA`), sempre entre as permitidas, e
  `opcoesDoProduto`, em `tela.js`, a escolhe. A tabela tem 541 Produtos: 366 injetáveis que não vão pela veia (184
  intramusculares e 129 subcutâneos, entre outros) e 175 de outras formas, como as 13 cápsulas de pó para inalar, o
  misoprostol e a progesterona 200 mg vaginais, o permanganato de potássio dermatológico e as formas de via variável.
  Onde os pesquisadores divergiram, valeram as convenções que o relatório recomendou: a infiltração na subcutânea, também
  a bupivacaína a 0,25 %; os antibióticos de 4/4 a 6/6 horas (ampicilina, ampicilina + sulbactam, cefalotina,
  benzilpenicilina potássica) pela veia; as duas ampolas de midazolam 15 mg e a nalbufina na intramuscular. O salbutamol
  aerossol fica na inalatória, a única que o catálogo deixa, embora a bula dê a inalatória oral, como nas outras
  bombinhas.
- **Os testes** (`tests/via-principal.test.js`): todo Produto tem uma Via principal permitida, a tabela só traz o que a
  forma não dá, 16 casos e os Padrões, que concordam com a Via principal, menos o cetoconazol xampu da pitiríase
  versicolor, que fica na dermatológica. A Montagem, a Frase e a Renovação não mudaram nesse passo; a revisão de código,
  abaixo, mudou a Frase em três casos raros.
- Conferido na demonstração, pelo navegador do app, sem erro no console: a dipirona em comprimido vem "Oral"; a
  benzatina, "Intramuscular", e sai "Aplicar 01 frasco-ampola por via intramuscular, dose única."; a ceftriaxona IM, só
  com "Intramuscular"; o tiotrópio, "Inalatória por via oral"; a enoxaparina, "Subcutânea"; o metronidazol gel,
  "Vaginal"; o Padrão do cetoconazol na pitiríase mantém a "Dermatológica"; o texto livre fica em "Escolha".
- **A revisão de acessibilidade da Via principal** (/accessibility, pelo navegador do app, sem Lighthouse nem axe), sem
  nada a corrigir. O campo Via mantém:
  - o rótulo "Via de administração";
  - a caixa de mensagens no `aria-describedby`;
  - o `aria-invalid`.

  O Tab passa por Medicamento, Dose, Unidade de dose e Via, com o contorno de foco de 3 px, e o campo fica fora do topo
  e da barra fixos. As setas trocam a via. Com a via em "Escolha", o Enter não acrescenta o item: o foco vai ao campo,
  com `aria-invalid="true"` e "Erro: Informe a Via de administração.", e escolher uma via limpa o erro. O Padrão, a
  edição, o texto livre e o anúncio da lista ficam como antes. Ao trocar o Produto, a via muda sem anúncio, como já
  mudava a Unidade de dose. Isso não é falha da WCAG, cujo 3.2.2 trata de mudança de contexto, e o leitor de tela lê a
  via nova ao passar pelo campo. Sem mudança de cor nem de layout, o contraste e o zoom não foram refeitos.
- **A revisão de código no nível máximo da Via principal** (/code-review max): 5 olhares, uma verificação por
  candidato (22, com 3 refutados) e uma varredura, que deram 15 achados. Corrigidos no código:
  - a Via trocada sem aviso: reescolher o mesmo Produto, ou marcar e desmarcar "Fora do catálogo", tirava a Via do
    Padrão ou do item, e trocar o Produto de um Padrão punha a Via principal sem parada. Agora a Via fica, e a troca de
    Produto num Padrão ou num item deixa a Via em "Escolha";
  - a água destilada vinha "Intravenosa": agora fica sem Via principal (null na tabela);
  - as gotas orais cadastradas como "Solução" (a dipirona com escopolamina e o colecalciferol) saíam em ml já escolhido,
    e um "20" pensado em gotas saía "Tomar 20 ml": o ml da "Solução" de Via principal oral não vem mais escolhido, pela
    decisão do Prescritor de 06/12/2026;
  - a Frase "por via outros" e "por via irrigação" virou "por outra via" e "em irrigação", e o intravítreo deixou de
    "Pingar 01 seringa": a seringa se aplica. A Renovação lê as Frases novas;
  - a aroeira de 10 e 30 g vinha "Vaginal", contra a regra do relatório: agora vem "Dermatológica", pela forma;
  - os testes fixam as linhas da tabela em que a via da forma seria perigosa e uma forma de cada regra.

  Os achados de vias que pedem a decisão do Prescritor foram para as Pendências. Ficaram como estão o risco do cache
  depois da publicação (o tela.js novo com o `src/montagem.js` velho, que já existia: recarregar com Ctrl+F5) e o
  commit, que precisa levar os 4 arquivos novos (`dados/vias-principais.js`, o teste, o ADR e a pesquisa).
- **As decisões do Prescritor sobre as vias**, em três rodadas de perguntas:
  - mudaram: os antibióticos injetáveis de várias doses por dia (cefazolina, cefotaxima, ceftazidima, cefuroxima,
    aztreonam, cefepima, clindamicina e tobramicina) passaram à veia, e o soro fisiológico 0,9 % em frasco ficou sem Via
    principal (null na tabela); o Padrão da lavagem nasal continua nasal;
  - ficaram como a pesquisa propôs: a progesterona em cápsula (200 mg vaginal, 100 mg oral); as bombinhas na inalatória
    oral, e o salbutamol na inalatória; os injetáveis da UPA intramusculares (dexametasona, betametasona, hidrocortisona
    100 mg, metilprednisolona 125 mg, dipirona, escopolamina + dipirona, metoclopramida, ondansetrona, tenoxicam,
    tramadol e cetorolaco); a lidocaína em ampola subcutânea; os cremes que só a bisnaga separa, na vaginal; os Produtos
    de forma errada e os de descrição incoerente, com a via proposta; o Garasone otológico; o policresuleno vaginal; a
    fitomenadiona e a leuprorrelina 7,5 mg intramusculares.

  Conferido na demonstração, sem erro no console: a cefazolina vem "Intravenosa"; o soro em frasco, em "Escolha"; o
  Padrão do soro, "Nasal".
- **A publicação:** a pedido do Prescritor, o push levou o GitHub de `9a712ee` a `94615c8`, com a Via principal e as
  decisões dele. O Pages publicou em cerca de 20 segundos. Conferido com `curl` nos arquivos publicados (a tabela com 539
  linhas, 16 delas sem Via principal; `viaPrincipal` e `porViaDe` na Montagem; a leitura nova da Renovação; a tela) e na
  página publicada, na demonstração: ela abre, a benzatina vem "Intramuscular", e o console não tem erro. O
  `favorito.js` não mudou, e o Favorito não precisa ser recriado. O registro da publicação neste arquivo também foi
  publicado (`e8d7c1c`).
- **Este arquivo**, completado antes de um /clear.

Em 25/12/2026, a pedido do Prescritor, no branch `receituario-sem-o-isaude`:

- **O desenho e o plano** (`docs/superpowers/specs/2026-12-25-receituario-sem-o-isaude-design.md` e
  `docs/superpowers/plans/2026-12-25-receituario-sem-o-isaude.md`), com as decisões dele: a internet da unidade costuma
  ficar quando o iSaúde cai, os dados dele e da unidade ficam guardados no navegador, e o impresso sai sem o rodapé.
- **O modo sem o iSaúde** (ADR 0016): a escolha "Demonstração" ou "Sem o iSaúde" no topo da página aberta direto; o
  quadro "Seus dados e os da unidade", com Guardar e Apagar deste computador, e "Trocar seus dados" no topo; o quadro
  "Paciente", com "Novo paciente", que apaga o paciente, os Itens e o texto colado em Renovar. Com os dados guardados, a
  página abre nesse modo, com o foco no nome do paciente. As regras puras estão em `src/sem-o-isaude.js`, com 5 testes
  (168 ao todo).
- Conferido na demonstração, pelo navegador do app, sem erro no console: o que falta nos seus dados, a volta depois de
  recarregar, o dado estragado ignorado, o navegador que não deixa guardar, a criança sem o quadro Padrões, o Controle
  Especial bloqueado sem CPF, a prévia sem a marca, o selo e o rodapé (também numa Via de 4 folhas), a troca de modo
  com Itens na lista, o Texto para colar e a Renovação dele, "Novo paciente" e o `localStorage` só com a chave
  `receituario.semOIsaude`, sem nada do paciente. A revisão de acessibilidade (rótulos, Tab, foco, alvo de 24 px,
  contraste, topo sem cobrir o foco e 320 px) passou.
- **A revisão independente do branch** não achou problema crítico nem importante. Dois menores foram corrigidos: o
  Sexo sem `autocomplete="off"` (no Firefox, o F5 deixava o sexo do paciente anterior) e o foco na abertura, que ia ao
  Medicamento. Dois ficaram nas Pendências.
- **A publicação**, em 31/12/2026, a pedido do Prescritor: o branch entrou na `main` com `--ff-only`, e o push levou o
  GitHub de `39ea24e` a `234f807`. Conferido com `curl` nos arquivos publicados (`src/sem-o-isaude.js`, o quadro do
  paciente, "Novo paciente", o impresso sem o rodapé e `mascararCns`) e na página publicada: o modo "Sem o iSaúde" abre
  os dois quadros, sem o selo, e o console não tem erro. O `favorito.js` publicado é igual ao local.

Conferido no iSaúde:

- Em 27/11/2026, o Prescritor confirmou que o Favorito publicado funciona na SOAP e na Renovação de receita (nova e em
  Editar).
- Na USF, o Estabelecimento do topo bate com o nome de unidade que já se usava no Favorito.
- A Receita pediátrica pelo Novo item foi conferida no motor, para uma criança de 4 anos (amoxicilina suspensão e
  paracetamol gotas): saiu sem erros e sem o quadro Padrões.
- Em 04/12/2026, o Prescritor informou que o Receituário publicado (`34aef26`), com a busca dos Padrões, está
  funcionando perfeitamente.
- Em 04/12/2026, o Prescritor informou também que o Receituário está funcionando na UAI, pelo Favorito, na tela de
  atendimento da UPA.

## Pendências

A conferir no iSaúde, pelo Prescritor. Registrar só o que funcionou ou não, nunca valores do paciente.

- **A Via principal pelo Favorito** (publicada em 07/12/2026, `94615c8`): conferir que, escolhido o Produto, a Via de
  administração já vem escolhida (a dipirona em comprimido, "Oral"; a benzatina, "Intramuscular"), que o Padrão e o
  item da lista mantêm a via deles e que a água destilada e o soro fisiológico em frasco ficam em "Escolha". Se a página
  abrir sem as mudanças, ou em branco, recarregar com Ctrl+F5.
- **A ceftriaxona IM pelo Favorito:** as linhas recusadas do catálogo foram publicadas em 07/12/2026 (`c15e0ed`).
  Conferir que a busca separa a ceftriaxona IM da EV, que a IM vem com "frasco-ampola" e "Intramuscular" já escolhidos e
  que ela sai no Receituário de antimicrobiano. Se a página abrir sem as mudanças, recarregar com Ctrl+F5.
- **O alerta sem data de nascimento:** só aparece com um paciente sem data, pelo Favorito (todos os pacientes fictícios
  da demonstração têm a data). Conferir que ele sai na linha dele, entre o título e a busca.
- **A renovação em Consultar** (`/saude/prescription_renewals/{n}`): o Favorito a aceita, mas ainda não foi conferida
  no iSaúde.
- **"Nova" em "Renovação de receita (nova e em Editar)":** perguntar ao Prescritor o que conferiu, porque o
  Favorito não aceita `/new`.
- **O modo sem o iSaúde** (publicado em 31/12/2026, `234f807`): abrir a página publicada direto, sem o Favorito, e
  conferir em "Sem o iSaúde" os seus dados guardados, o paciente digitado e o impresso sem o rodapé. Numa queda do
  iSaúde, conferir na unidade. Se a página abrir sem as mudanças, recarregar com Ctrl+F5.

A fazer no código e nos documentos:

- **O modo sem o iSaúde, o que a revisão deixou** (25/12/2026): "Trocar seus dados" não tem Cancelar, e o quadro só
  fecha com Guardar (a Receita continua com os dados guardados, que o topo mostra); "Apagar deste computador" só aparece
  dentro do quadro, e não no topo, como o desenho dizia.

- **As vias que ficaram na proposta sem pergunta** (ADR 0015): a furosemida injetável na veia e o glucagon subcutâneo; a
  morfina 10 mg/ml e a metadona saem sempre bloqueadas pela Notificação de Receita. As decisões do Prescritor de
  07/12/2026 estão em "O que foi feito". Para mudar uma via, troca-se o valor em `dados/vias-principais.js`; para voltar à
  via da forma, apaga-se a linha, e `null` deixa o Produto em "Escolha".
- **Os erros de cadastro que a pesquisa achou no catálogo:**
  - de forma: a beclometasona 250 mcg/dose da rede (BR0267581) está como "Solução oral" e é aerossol (a Via vem certa,
    mas a Unidade de dose sai em ml); a budesonida em "Aerossol bucal" (BR0266699-2) é o aerossol oral; a beclometasona +
    salbutamol em "Suspensão para nebulização" (BR0284429) é bombinha; o hidróxido de magnésio (BR0397872) está como
    "Suspensão oftálmica"; a vacina rotavírus (BR0318725), oral, está em carpule; o Purisole (BR0273434), de irrigação
    uretral e proibido na veia, está como "Solução injetável"; o etonogestrel (BR0393920), como adesivo de 68 mcg, deve ser
    o implante de 68 mg; o eucalipto + menta (BR0437483), em "Pó para inalação oral", é para inalar o vapor; a pirenoxina
    (BR0434130) é um comprimido que vira colírio;
  - de concentração ou de volume: a levotiroxina "37,5 mg" (BR0437374) e a budesonida "200 mg" (BR0352397) devem ser
    mcg; o nitrendipino (BR0275116) traz a concentração de outro Produto; o misoprostol "25" (BR0273481) não tem unidade;
    a ropivacaína "7,5 %" (BR0269470) deve ser 7,5 mg/ml; a mometasona creme "1 %" (BR0273484) deve ser 0,1 %; a
    medroxiprogesterona + cipionato de estradiol (BR0416731) está em ampola de 0,05 ml, e é 0,5 ml; o metaraminol
    (BR0273675) está em ampola de 100 ml;
  - 13 códigos malformados: 5 com espaço antes do hífen (BR0340195 -1, BR0366861 -2, BR0267418 -1 a -3), 5 com 6 dígitos
    (BR393493, BR038719, BR039680-1 e -3, BR040521), 2 com 8 (BR02715701, BR02667158) e 1 com barra (BR0392113/00111).

  Até a correção, os de forma errada saem com a Unidade de dose da forma do cadastro, como "Tomar 15 gotas por via oral"
  no leite de magnésia, sem o alerta do teto de gotas (o Prescritor manteve a via deles em 07/12/2026). Corrigir pede o
  CATMAT e o script do ADR 0014.
- **As Recomendações do Padrão ficam ao trocar o Produto** (visto na conferência de 07/12/2026, e já era assim antes):
  depois de um Padrão, escolher outro Medicamento mantém as Recomendações dele, que sairiam na Receita do outro. Desde a
  revisão de código de 07/12/2026, a troca deixa ao menos a Via em "Escolha".
- **As notas e o relatório da pesquisa nas bulas** estão fora do git, em `research_notes/` e `reports/`: guardar no
  repositório, onde ficam públicos, ou apagar, a critério do Prescritor.

- **As linhas que o CATMAT não confirmou** (Task 1, em 06/12/2026): continuam recusadas pela Unidade de fornecimento, e o
  porquê de cada uma está no ADR 0014. São a albumina humana 20 % (BR0268377), a anfotericina B 100 mg (BR0276823), o
  ioversol 320 e 350 (BR0340320 e BR0340319), o propionato de fluticasona 250 mcg (BR0392762), o guaco 117,6 mg/ml
  (BR0368779), o retinol + colecalciferol (BR0272568-1), a somatropina 5 mg (BR0339979) e a triptorrelina 11,25 mg
  (BR0342680). Nenhuma é da rede.
- **Linhas que saem, mas contradizem o CATMAT** (achadas na pesquisa de 04/12/2026, fora do plano): o guaco
  BR0368779-1 e BR0368779-2 sai como xarope a 117,6 mg/ml, e o item do CATMAT é "EXTRATO FLUIDO", sem concentração; a
  budesonida BR0266701, -1, -3 e -4 sai como suspensão ou solução nasal, e o item é "AEROSSOL NASAL". Ver
  `docs/pesquisa/catmat-das-linhas-recusadas.md`. A BR0266701-2, corrigida na Task 1, já é "Aerossol nasal" de 200
  doses, e a busca mostra duas budesonidas nasais de 50 mcg/dose em frasco de 200 doses: se a BR0266701 for corrigida,
  uma das duas vira cópia.
- **A nebulização e outras formas fora da tabela de Unidades de dose:** o fenoterol e o ipratrópio da rede não saem,
  porque "Solução para nebulização" e "Solução para inalação" não estão na tabela de Unidades de dose. São 96 Produtos
  ao todo, e só esses dois são da rede. Entre eles estão a metilcelulose BR0273694 e BR0273694-1, corrigida na Task 1,
  com a forma do CATMAT, "Solução intra-ocular", e dois injetáveis em "Pó + diluente": a somatropina 8 UI (BR0318988) e
  a folitropina alfa (BR0284842), que ainda tem "seringa preenchida" na Unidade de fornecimento. Se essa forma entrar na
  tabela, a Unidade de fornecimento da folitropina precisa antes ser corrigida, como no ADR 0014. Escolhido, o Produto
  recusado deixa a lista de Unidade de dose vazia, e o motivo só aparece no Enter.
- **As gotas fora da lista curada** (achado na Task 3, em 06/12/2026): 316 líquidos orais (310 na Task 3, antes da
  correção do catálogo) não têm as gotas por ml e só se receitam em ml, que a lista não escolhe sozinha. Entre eles há
  Produtos que se receitam em gotas, como o sulfato ferroso 125 mg/ml da rede (BR0292345). Pôr as gotas por ml num
  deles muda `dados/catalogo.js`, que não se edita à mão (ADRs 0009 e 0014): pede uma decisão do Prescritor, com a
  fonte de cada fator.
- **A unidade com Setor:** o Favorito já aceita a linha inteira do topo, "{Estabelecimento} - {Setor}", e, com dois
  nomes que servem, fica com o mais longo. Isso separa a UAI da UPA central. Mas não há teste desse caso, a ajuda de
  "Criar o favorito" ainda diz "antes do ' - '", e o ADR 0012 fala só do Estabelecimento.
- **A renovação nova antes de salvar:** o Favorito não aceita a página `/saude/prescription_renewals/new`.
- **O propósito do Nome e do Cargo em "Criar o favorito"** (WCAG 1.3.5, nível AA, achado em 06/12/2026): os dois campos
  herdam o `autocomplete="off"` do formulário, e a norma pede `autocomplete="name"` e `"organization-title"`. Não mudou:
  com o propósito marcado, o preenchimento automático do Chrome pode oferecer o endereço e o telefone salvos no perfil
  para os campos da unidade, que saem no impresso. Decisão do Prescritor.
- **A exenatida e o Receituário de agonista de GLP-1** (achado na revisão de código de 07/12/2026): as 3 linhas da
  exenatida (BR0390440, -1 e -2) não estão marcadas como agonista de GLP-1, e a liraglutida está. Se a IN 360 a incluir,
  ela sai na Receita simples. Conferir na IN 360 e, com o OK do Prescritor, corrigir por script, como no ADR 0014.
- **A somatropina 12 UI** (BR0266963 e BR0404846): só em ml, já escolhido, e um "2" pensado em UI sai "2 ml" (16 UI),
  sem alerta. A decisão de 07/12/2026 foi só para a insulina, e nenhuma delas é da rede.
- **Leitor de tela:** a página nunca foi testada com NVDA ou JAWS. As revisões de 06 e 07/12/2026 conferiram os papéis,
  os nomes e os anúncios pelo DOM, não pela fala.
- **Revisão automática:** nunca rodou. O Lighthouse roda pelo F12 do Chrome (aba Lighthouse), sem baixar nada, e a
  extensão Claude in Chrome não abre o F12; o axe exige download, com o OK do Prescritor.
- **Ainda não entram:** a beclometasona (precisa do gerador do catálogo), a benzidamina, o naratriptano e o
  levofloxacino 750 mg.
- **A tabela dos Padrões:** `docs/padroes-para-conferir.md` foi gerado por um script de rascunho, que não está no
  repositório. Ao mudar um Padrão, atualize a tabela à mão junto com `dados/padroes.js`.
- **A limpeza:** os branches `prescritor-da-upa`, `estado-do-projeto` e `busca-dos-padroes` já estão na `main` e podem
  ser apagados. A pasta `receituario-publico-main/` também pode ser apagada.

## Regras que valem sempre

- **O iSaúde é produção.** Só observar: telas, GETs e JS no console. Usar só o paciente teste "TESTE DA SILVA TESTE"
  (id 261622). Nunca salvar nem encerrar um atendimento. O login no iSaúde é sempre feito pelo Prescritor.
- **Com um paciente real na tela,** ler só a estrutura (ids, rótulos, máscaras), nunca os valores, e não abrir o
  cadastro nem o histórico dele. Ao ler uma lista, como a das renovações, filtrar no próprio JS e devolver só o paciente
  teste ou contagens.
- **O GitHub Pages é público:** `docs/` e `CONTEXT.md` ficam públicos no push. Nenhum dado de paciente real, nem do
  Prescritor, entra no repositório. A pasta `Backup/` (a auditoria do iSaúde de 12 e 13/11/2026) nunca entra no git.
- **O estilo:** texto de tela, de documento e de commit em português, com os termos do `CONTEXT.md`. Commit de uma
  frase, sem prefixo. O próximo ADR é o 0017.
- **As decisões clínicas são do Prescritor:** Doses, Posologias, durações, Quantidades fixas, as Vias principais e o
  que entra ou sai do catálogo. Mostrar a fonte (bula, literatura, CATMAT) e deixar a escolha com ele. Os logins, no iSaúde e no GitHub,
  também são dele.
- **Antes de um /clear ou de levar a pasta para outro computador:** completar este arquivo e fazer o commit, sem push.
- **Conferir a tela no navegador:** os testes do Node cobrem só `src/`. O que é da tela (mouse, teclado, foco, rolagem,
  zoom, anúncios) se confere no navegador do app ou pela extensão Claude in Chrome, com o servidor local, medindo na
  página, como nas revisões de 27/11 e de 06 e 07/12/2026.

## O que ficou no "prescritor"

O repositório "prescritor" não está disponível (ADR 0009). Lá ficaram os ADRs 0001 a 0008, a spec e o glossário
completo das Fases 1 a 3 (termos como Montagem, Frase e Texto para colar não estão no `CONTEXT.md`), o
`docs/pesquisa/leitura-do-isaude.md` (citado em `favorito.js`) e o gerador do catálogo, `construir-catalogo.js`. Os
comentários do código citam os tickets e as decisões de lá; as regras estão escritas no próprio código.
