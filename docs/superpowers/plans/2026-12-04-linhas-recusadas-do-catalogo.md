# Linhas recusadas do catálogo — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** As linhas do catálogo que a Montagem recusa pela Unidade de fornecimento passam a sair, entre elas a
ceftriaxona IM e EV. A seringa vira Unidade de dose dos injetáveis, e a tela oferece só as Unidades de dose que servem ao
Produto.

**Architecture:** A página é estática, em módulos ES, sem rede. A regra fica em `src/montagem.js` e é testada com `node
--test tests/`; a tela (`tela.js`) só lê e mostra. O catálogo (`dados/catalogo.js`) é dado fixo, um Produto por linha, e
é corrigido uma única vez por um script descartável, fora do repositório (ADR 0014).

**Tech Stack:** JavaScript puro (módulos ES), `node:test` e `node:assert/strict` (Node 26), servidor HTTP "receituario"
do `.claude/launch.json`, na porta 8123.

**Spec:** não há spec à parte. O plano sai de:
- `docs/adr/0014-catalogo-corrigido-por-script.md`;
- `CONTEXT.md` (Unidade de fornecimento e Unidade de dose);
- `docs/pesquisa/catmat-das-linhas-recusadas.md` (cada linha no CATMAT, com a fonte);
- as decisões abaixo, do grilling de 04/12/2026 com o Prescritor.

**Execução:** uma Task por sessão, com `/clear` entre elas, na ordem Task 2, Task 3, Task 1 e Task 4. A Task 3 usa a
seringa da Task 2, a Task 1 espera a pesquisa no CATMAT, e a Task 4 revisa tudo. No começo de cada sessão, ler
`docs/estado-do-projeto.md`, o `CONTEXT.md` e este plano. No fim de cada Task, marcar os passos dela aqui e pôr este
arquivo no commit dela.

### Decisões

1. Só a Receita de alta: a ampola aplicada na UAI é Prescrição de uso interno e continua fora (ADR 0010).
2. Entram as 60 linhas que a Montagem recusa com "a frase não sabe escrever a Unidade de fornecimento", cada uma
   conferida no CATMAT.
3. A cópia de uma linha que já sai (mesmo fármaco, concentração, forma e Unidade de fornecimento) sai do catálogo:
   BR0267310 (metoclopramida), BR0411397 (paliperidona), BR3933803 (ácido fólico), BR337457-1 e BR337457-2
   (mometasona), BR0273430 (manitol), BR0271877 (ringer lactato) e BR0308890 (zidovudina). Sai também o diclofenaco
   sódico 75 mg/ml (BR0271004), que não é cópia: a ampola de 3 ml dele teria 225 mg, o CATMAT o grava assim num item
   inativo, e a ampola de 25 mg/ml (BR0271003) continua. Ele já saía na Receita: uma Receita antiga com ele não volta
   pela Renovação ("Produto não encontrado"), e o Prescritor a refaz com a de 25 mg/ml.
4. A outra linha é corrigida por inteiro, como o CATMAT a descreve e no estilo das linhas que já saem ("Cloridrato de
   metoclopramida" | "5 mg/ml"). O CATMAT liga a Unidade de fornecimento ao PDM, e não ao item, e por isso:
   - o princípio ativo, a concentração e a forma vêm da descrição do item; sem concentração nela, a linha não se
     confirma;
   - a Unidade de fornecimento é a da linha, quando as compras do item a usam, e senão a mais usada nelas; sem compras, é
     a da linha, se estiver na lista do PDM, ou a única do PDM. Assim ficam as apresentações do mesmo item, como as 4
     seringas de paliperidona (achado na Task 1 e decidido pelo Prescritor em 06/12/2026; antes, a regra dizia só "a mais
     usada nas compras"). Ela precisa ser uma palavra que a Receita escreve (ampola, frasco, frasco-ampola, seringa,
     bisnaga, tubete, bolsa…): "EMBALAGEM 60 DOSES" ou "MILILITRO" não servem;
   - a linha que, corrigida, fica igual a uma que já sai, ou a outra corrigida, é cópia e sai; entre duas corrigidas,
     fica a de código sem sufixo;
   - a que não se confirma fica como está, recusada, e entra na lista do ADR 0014. O retinol + colecalciferol
     BR0272568-1 não se confirma: o CATMAT diz gotas, e a linha, ampola.
5. Ceftriaxona: as IM (BR0294097 250 mg, BR0268417 500 mg, BR0268415 1 g) ficam com a forma "Pó para solução injetável
   im" e só a via intramuscular (14); as EV (BR0294096 250 mg, BR0268416 500 mg, BR0268414 1 g), com "Pó para solução
   injetável ev" e só a intravenosa (17). A Unidade de fornecimento das 6 é "frasco-ampola", sem conteúdo: o PDM 4731
   só tem FRASCO-AMPOLA.
6. Hidroxocobalamina BR0271651: o CATMAT diz "HIDROXOCOBALAMINA CLORIDRATO, DOSAGEM: 2,5 MG/ML, INDICAÇÃO: INJETÁVEL", e
   a linha vira "Cloridrato de hidroxocobalamina" | "2,5 mg/ml" | "Solução injetável" | ampola de 2 ml (o PDM 1779 tem
   AMPOLA 2 ML, e 8 das 10 compras registradas foram nela).
7. "Seringa preenchida" e as suas variações viram "seringa". A seringa entra nas Unidades de dose dos injetáveis, como a
   ampola, com o teto de 2 por Tomada. Como a ampola sem conteúdo, a seringa sem conteúdo só sai em seringa (achado na
   Task 2 e aceito pelo Prescritor em 04/12/2026).
8. A lista de Unidade de dose do Produto mostra só as Unidades de dose que servem a ele; com uma só, ela já vem
   escolhida (`preencherOpcoes`, em `tela.js`, já faz isso), salvo quando a gota sai da lista: o líquido oral fora da
   lista curada de gotas mostra "Escolha" e "ml" (achado na Task 3 e decidido pelo Prescritor em 06/12/2026). O texto
   livre continua com todas, e a Renovação não muda.
9. Fora deste plano: os Padrões de injetáveis e a nebulização (forma fora da tabela de Unidades de dose).

## Global Constraints

- A Montagem (`src/montagem.js`) é a única regra da Receita; `tela.js` só lê e mostra.
- `node --test tests/` passa em todo commit (eram 103 testes em 04/12/2026).
- `dados/catalogo.js` muda só pelo script do ADR 0014, uma vez. Cada Produto continua um objeto JSON numa linha, com as
  chaves na mesma ordem, e nenhuma linha fora das decisões 3 a 7 muda. A chave nova `viasAdministracao` vai no fim,
  depois de `gotasPorMl`, como no undecanoato de testosterona (BR0338288).
- Nenhuma Receita antiga muda, salvo as exceções do ADR 0014: `tests/padroes.test.js` e `tests/formas.test.js`
  continuam passando sem alteração nos casos que já existem.
- Texto de tela, de documento e de commit em português, com os termos do `CONTEXT.md`; commit de uma frase, sem prefixo.
- O repositório é publicado no GitHub Pages, que é público: sem push sem o pedido do Prescritor. O Favorito não muda.
- O que é da tela se confere no navegador do app, com o servidor "receituario".

## Review Focus

1. **O Padrão cuja Unidade de dose some da lista:** o clique no Padrão preencheria uma Unidade de dose que a lista não
   tem. Teste na Task 3.
2. **A ceftriaxona IM e a EV, com o mesmo princípio ativo e a mesma concentração:** a Renovação devolveria uma pela
   outra. Teste na Task 1, a volta de cada uma na sua via.
3. **O script mexe numa linha de fora:** teste na Task 1 (códigos únicos) e conferência do diff no Step 5 dela.
4. **O Produto que sai sem nenhuma Unidade de dose na lista:** teste na Task 3.
5. **O texto livre em seringa:** teste na Task 2.

---

### Task 1: As linhas recusadas do catálogo

**Files:**
- Create: `tests/catalogo.test.js`
- Modify: `dados/catalogo.js` (as linhas das decisões 3 a 7 e o comentário da linha 1)
- Modify: `docs/adr/0014-catalogo-corrigido-por-script.md` (seção "As linhas")
- O script fica fora do repositório (na pasta temporária da sessão) e não entra no git.

**Interfaces:**
- Consumes: `montarReceita`, `unidadesDeDose` (`src/montagem.js`), `renovar` (`src/renovacao.js`), `textoParaColar`
  (`src/texto-para-colar.js`) e a `entrada(itens)` de `tests/formas.test.js` (demonstração, emissão `2026-11-26`).
- Produces: as linhas corrigidas. As Tasks 2 e 3 não dependem delas.

- [x] **Step 1: Write the failing tests** em `tests/catalogo.test.js`:
  - `os códigos do catálogo são únicos`: `new Set(catalogo.map((p) => p.codigo)).size === catalogo.length`.
  - `as linhas da decisão 3 saíram do catálogo`: nenhum dos 9 códigos da decisão 3, nem das cópias que a correção
    revelar (decisão 4), está no catálogo.
  - `nenhum Produto é recusado pela Unidade de fornecimento, salvo os não confirmados`: monta cada Produto com
    `{ produto, dose: { valor: '1', unidade: unidadesDeDose(p)[0] ?? 'ml' }, viaAdministracao: 0, posologia: { tipo:
    'dose_unica' } }`, junta os códigos com erro no campo `produto` cuja mensagem cita "Unidade de fornecimento" e
    compara com `NAO_CONFIRMADOS`, a constante com os códigos que a pesquisa não confirmou, na ordem do catálogo.
  - `ceftriaxona IM só pela via intramuscular`, para cada código IM da decisão 5: `viasAdministracao` é `[14]`; com
    Dose 1 frasco-ampola, via 14 e dose única, a Frase é exatamente `Ceftriaxona sódica 500 mg — pó para solução
    injetável im. Aplicar 01 frasco-ampola por via intramuscular, dose única. Quantidade: 01 frasco-ampola.` (com a
    concentração de cada código), o Tipo é `Receituário de antimicrobiano` e a Frase volta igual pela Renovação; com a
    via 17, o erro é `Via de administração não permitida para este Produto.`
  - `ceftriaxona EV só pela via intravenosa`: o mesmo, com `[17]`, "ev", a via 17 e "por via intravenosa"; com a via
    14, o mesmo erro.
  - `hidroxocobalamina 2,5 mg/ml em ampola de 2 ml`: BR0271651, Dose 1 ampola, via 14, dose única, Frase exatamente
    `Cloridrato de hidroxocobalamina 2,5 mg/ml — solução injetável. Aplicar 01 ampola por via intramuscular, dose
    única. Quantidade: 01 ampola de 2 ml.`
  - `paliperidona nas 4 seringas` (acrescentado na execução): BR0411397-1 a -4 em seringa de 1, 1,5, 0,75 e 0,5 ml; a de
    0,75 ml, Dose 1 seringa, via 14, dose única, sai `Palmitato de paliperidona 100 mg/ml — suspensão injetável de
    liberação prolongada. Aplicar 01 seringa por via intramuscular, dose única. Quantidade: 01 (uma) seringa de 0,75
    ml.`, e a Renovação devolve a mesma seringa.

- [x] **Step 2: Run** `node --test tests/catalogo.test.js`. Expected: FAIL (as cópias ainda estão, e há 60 recusados).

- [x] **Step 3: Escrever e rodar o script descartável.** Ele lê `dados/catalogo.js` linha a linha (cada Produto é uma
  linha entre `export default [` e `];`, sem a vírgula do fim), tira as linhas da decisão 3, aplica as decisões 5 e 6 e,
  nas outras linhas confirmadas, os campos da pesquisa, pela tabela abaixo. Ele para se um código da tabela não existir
  ou existir mais de uma vez. Reescreve o arquivo com `JSON.stringify` por linha, as chaves na ordem de antes e as
  linhas juntadas por `,\n`, e troca o comentário da linha 1 por `// Gerado por construir-catalogo.js a partir das
  fontes curadas, com as correções do ADR 0014: não editar à mão.` No fim, imprime a tabela "código | antes | depois"
  para o ADR. Quando a pesquisa contradiz a tabela, vale a pesquisa.

  | Sobra na Unidade de fornecimento | Vira |
  |---|---|
  | "frasco-ampola im", "frasco-ampola iv" | a decisão 5 |
  | "seringa preenchida", "seringa com sistema de aplicação", "seringa preenchida com sistema de aplicação" | "seringa", com o conteúdo em ml da linha ou da pesquisa |
  | "ampola 2" | a decisão 6 |
  | "ampola 3", "ampola 20" | "ampola", com 3 ou 20 ml |
  | "frasco 15", "frasco 100", "frasco 120", "frasco 200", "frasco de", "frasco 60 caps." | "frasco", com o conteúdo e a unidade ("ml" ou "doses") da pesquisa |
  | "mililitro" | "frasco" (o conteúdo em ml já está na linha) |
  | "miligramas" | "frasco-ampola" |
  | "frasco-ampola com equipo", "frasco-ampola lipossomal" | "frasco-ampola"; "lipossomal" passa para o nome, se o CATMAT o escreve |
  | "bisnaga oftálmica" | "bisnaga", com a forma "Pomada oftálmica" |
  | "unidade aplicador preenchido" | "unidade" |

- [x] **Step 4: Run** `node --test tests/`. Expected: PASS em todos.

- [x] **Step 5: Conferir o diff.** `git diff -U0 dados/catalogo.js | grep -c '^-{'` é o número de códigos da tabela do
  script (tirados mais corrigidos), e `git diff -U0 dados/catalogo.js | grep -c '^+{'` é o de corrigidos.

- [x] **Step 6: Preencher a seção "As linhas" do ADR 0014** com a tabela do script e os códigos de `NAO_CONFIRMADOS`.

- [x] **Step 7: Commit**

```bash
git add dados/catalogo.js tests/catalogo.test.js docs/adr/0014-catalogo-corrigido-por-script.md CONTEXT.md docs/pesquisa/catmat-das-linhas-recusadas.md docs/superpowers/plans/2026-12-04-linhas-recusadas-do-catalogo.md
git commit -m "Linhas recusadas do catálogo corrigidas pelo CATMAT, com a ceftriaxona IM e EV (ADR 0014)"
```

**Achado na execução (06/12/2026), decidido pelo Prescritor no mesmo dia:** algumas linhas são apresentações diferentes
do mesmo item do CATMAT, e "a mais usada nas compras" as juntaria numa só. As 4 seringas de paliperidona (0,5, 0,75, 1 e
1,5 ml) aparecem todas nas compras, e ao pé da letra virariam a de 1 ml, com 3 saindo como cópia. O Prescritor decidiu
que fica a Unidade de fornecimento da linha quando as compras do item a usam (a decisão 4 foi emendada). Por isso a
budesonida em aerossol (bucal e nasal) ficou em 200 doses, a insulina asparte BR0383688-1 em seringa de 3 ml e a
metilcelulose BR0273694-1 em seringa de 2 ml, e o teste `paliperidona nas 4 seringas` entrou. O resultado: 39 linhas
corrigidas, 13 tiradas (as 9 da decisão 3 e 4 cópias que a correção revelou: BR0268296, BR0305428-2, BR0274467-2 e
BR0395728-3) e 9 não confirmadas, todas no ADR 0014. As 2 metilceluloses foram corrigidas, mas a forma do CATMAT,
"Solução intra-ocular", não está na tabela de Unidades de dose: continuam recusadas, agora pela forma, como a
nebulização. O diff teve 52 linhas `-{` e 39 `+{`, e nenhuma outra linha mudou. Conferido na demonstração, pelo
navegador do app, sem erro no console: a ceftriaxona IM aparece separada da EV na busca, a Unidade de dose vem só com
"frasco-ampola" e a Via só com "Intramuscular", as duas já escolhidas, e o item sai no Receituário de antimicrobiano.

### Task 2: A seringa como Unidade de dose

**Files:**
- Modify: `src/montagem.js:212` (a regra dos injetáveis em `FORMAS`) e `src/montagem.js:813` (`TETOS_DA_DOSE`)
- Test: `tests/formas.test.js`

**Interfaces:**
- Produces: `unidadesDeDose(produto)` de um injetável passa a ser `['ml', 'ampola', 'frasco-ampola', 'seringa',
  'UI']`, nesta ordem, e `UNIDADES_DE_DOSE_DO_TEXTO_LIVRE` ganha `'seringa'`.

- [x] **Step 1: Write the failing tests** em `tests/formas.test.js`:
  - `enoxaparina em seringa`: BR0272645 (Enoxaparina sódica 40 mg, seringa de 0,4 ml), Dose 1 seringa, via 23, 1 vez
    ao dia por 10 dias: Frase exatamente `Enoxaparina sódica 40 mg — solução injetável. Aplicar 01 seringa por via
    subcutânea, 1 vez ao dia, por 10 dias. Quantidade: 10 seringas de 0,4 ml.`, que volta igual pela Renovação.
  - `seringa acima de 2 por Tomada`: o mesmo Produto, Dose 3 seringas, dose única: um alerta `A Dose de 3 seringas
    passa de 2 por Tomada: confira.`
  - `texto livre em seringa`: `{ textoLivre: 'Remedio inexistente 10 mg', unidadeFornecimento: 'seringa', dose: {
    valor: '1', unidade: 'seringa' }, viaAdministracao: 14, posologia: { tipo: 'dose_unica' }, quantidadeDispensar:
    '1' }`: sem erros, e a Frase termina em `Aplicar 01 seringa por via intramuscular, dose única. Quantidade: 01
    seringa.`

- [x] **Step 2: Run** `node --test tests/formas.test.js`. Expected: FAIL com `Unidade de dose incompatível com a forma
  do Produto.`

- [x] **Step 3:** em `FORMAS`, a regra `/inj|^amp\b|^carpule\b/` passa a `['ml', 'ampola', 'frasco-ampola', 'seringa',
  'UI']`; em `TETOS_DA_DOSE`, `seringa: 2` junto da ampola, e o comentário dos tetos cita a seringa.

- [x] **Step 4: Run** `node --test tests/`. Expected: PASS em todos.

- [x] **Step 5: Commit**

```bash
git add src/montagem.js tests/formas.test.js
git commit -m "Seringa como Unidade de dose dos injetáveis"
```

**Achado na execução (04/12/2026), aceito pelo Prescritor no mesmo dia:** os 5 Produtos em seringa sem conteúdo
(adalimumabe BR0290058, betainterferona 1a BR0394311, gosserrelina BR0268108 e BR0268109, lanreotida BR0404606)
passaram a sair só em seringa, com a Quantidade a dispensar calculada, como a ampola sem conteúdo. Antes saíam em ml ou
UI, com a Quantidade informada, e uma Receita antiga deles em ml ou UI não volta mais pela Renovação. Os 16 em seringa
com conteúdo em ml saem em ml e em seringa. Nos outros injetáveis, a lista só ganhou a seringa, que dá "não se calcula
em seringas" até a Task 3, e as outras Unidades de dose saem como antes (conferido montando todo o catálogo, em cada
Unidade de dose, antes e depois). A decisão está no ADR 0014 e no teste `seringa sem conteúdo só sai em seringa`.

### Task 3: Só as Unidades de dose que servem

**Files:**
- Modify: `src/montagem.js` (exportação nova, junto de `unidadesDeDose`, perto da linha 242; na execução, ela ficou
  depois de `erroDaUnidade`, que ela usa, com `foraDaListaDeGotas`)
- Modify: `tela.js:5` (o import) e `tela.js:203` (`opcoesDoProduto` e `preencherOpcoes`)
- Create: `tests/unidades-que-servem.test.js`

**Interfaces:**
- Consumes: `unidadesDeDose` e as funções internas `comoSugerir(produto, unidades)` e `erroDaUnidade(produto, unidade,
  modo)` de `src/montagem.js`; a lista de injetáveis da Task 2.
- Produces: `export const unidadesQueServem = (produto) => string[]`: as Unidades de dose de `unidadesDeDose(produto)`,
  na mesma ordem, em que `erroDaUnidade(produto, u, comoSugerir(produto, unidades))` é `null`; `[]` quando
  `unidadesDeDose(produto)` é vazia ou `comoSugerir` devolve `null` (o Produto que a Montagem recusa).

- [x] **Step 1: Write the failing tests** em `tests/unidades-que-servem.test.js`:
  - `benzatina só em frasco-ampola`: BR0270612 → `['frasco-ampola']`.
  - `ampola de dipirona em ml e ampola`: BR0268252 → `['ml', 'ampola']`.
  - `insulina regular em frasco-ampola`: BR0271154-1 → `['ml', 'frasco-ampola', 'UI']`.
  - `enoxaparina em ml e seringa`: BR0272645 → `['ml', 'seringa']`.
  - `penicilina potássica sem conversão`: BR0270616 → `['ml', 'UI']`.
  - `comprimido`: BR0267203 → `['comprimido']`.
  - `Produto recusado pela forma`: BR0267256 (fenoterol para nebulização) → `[]`.
  - `a Unidade de dose de cada Padrão está na lista`: para cada Padrão de `dados/padroes.js`, `unidadesQueServem` do
    Produto dele inclui `item.dose.unidade`.
  - `todo Produto que a Montagem não recusa tem uma Unidade de dose`: para cada Produto do catálogo sem erro no campo
    `produto` (montado como no teste da Task 1), `unidadesQueServem(p).length >= 1`.
  - `a lista é a das Unidades de dose que a Montagem aceita` (acrescentado na execução): para cada um desses Produtos,
    `unidadesQueServem(p)` é a lista das Unidades de dose de `unidadesDeDose(p)` que, montadas, não dão erro no campo
    `unidade`.
  - `sulfato ferroso fora da lista curada de gotas` (acrescentado na revisão): BR0292345 → `['ml']`, e
    `foraDaListaDeGotas` é `true` nele e `false` na dipirona em gotas (BR0267205-1), no colírio de tobramicina
    (BR0271581) e na benzatina.

- [x] **Step 2: Run** `node --test tests/unidades-que-servem.test.js`. Expected: FAIL (`unidadesQueServem` não existe).

- [x] **Step 3:** implementar `unidadesQueServem` em `src/montagem.js`, com a interface acima, e usá-la em
  `opcoesDoProduto` de `tela.js` no lugar de `unidadesDeDose(escolhido)`. O texto livre continua com
  `UNIDADES_DE_DOSE_DO_TEXTO_LIVRE`. Na execução, `opcoesDoProduto` passou a deixar o ml sem escolha quando a gota sai
  da lista (decisão 8): `preencherOpcoes` ganhou o parâmetro `emBranco`, que recebe `foraDaListaDeGotas(escolhido)`,
  de `src/montagem.js`.

- [x] **Step 4: Run** `node --test tests/`. Expected: PASS em todos.

- [x] **Step 5: Conferir no navegador do app**, na demonstração (`http://localhost:8123/`), sem erro no console:
  - "benzilpenicilina benzatina 1.200" → a Unidade de dose mostra só "frasco-ampola", já escolhida;
  - "dipirona 500 mg/ml" (a ampola) → "Escolha", "ml" e "ampola";
  - "enoxaparina 40" → "Escolha", "ml" e "seringa";
  - o Padrão "Dipirona 500 mg — dor" → "comprimido" escolhido;
  - pelo teclado, o Tab chega à Unidade de dose e as setas trocam a opção;
  - "sulfato ferroso 125" → "Escolha" e "ml", sem escolha, e o Enter pede a Unidade de dose (decisão 8); gravado em
    ml, o item volta com o ml escolhido em "editar";
  - a dipirona em gotas (da lista curada) → "Escolha", "gota" e "ml"; o colírio de tobramicina → "gota", já escolhida.

- [x] **Step 6: Commit**

```bash
git add src/montagem.js tela.js tests/unidades-que-servem.test.js docs/superpowers/plans/2026-12-04-linhas-recusadas-do-catalogo.md
git commit -m "Tela mostra só as Unidades de dose que servem ao Produto"
```

**Achado na execução (06/12/2026), decidido pelo Prescritor no mesmo dia:** a lista muda em 1.085 Produtos. Os 60
recusados ficam sem nenhuma Unidade de dose, e 630 ficam com uma só. Entre esses estão 310 líquidos orais fora da lista
curada de gotas, como o sulfato ferroso 125 mg/ml da rede (BR0292345), que se receita em gotas. Antes, a lista deles
mostrava ml e gota, e a gota dava "Este Produto não está na lista curada de gotas: receite em ml.". Pela decisão 8, como
estava, eles teriam só o ml, já escolhido, e um "8" pensado em gotas sairia "Tomar 08 ml", sem alerta. O Prescritor
decidiu que a lista mostra "Escolha" e "ml", e ele escolhe o ml. Os outros 320, todos injetáveis, vêm com a Unidade de
dose já escolhida: 185 em frasco-ampola, ampola ou seringa, como a benzatina, e 135 em ml, nenhum deles da rede (em
frasco, carpule ou tubete, como a água destilada e a bupivacaína). Os 73 Produtos cuja forma só tem o ml, como o soro,
já vinham com ele escolhido. Perguntado na revisão, o Prescritor decidiu deixar o ml desses 135 já escolhido: eles
quase nunca saem numa Receita de alta. Em 07/12/2026, na revisão de código, ele decidiu que as 6 insulinas entre eles
vêm em "Escolha", como o sulfato ferroso: um "10" pensado em UI sairia "Aplicar 10 ml".

**A revisão da Task 3 (06/12/2026)**, dos padrões do repositório e da spec, não achou requisito faltando. Ela levou a
três correções: a regra da lista citava o ADR 0014, que não fala dela, e passou a citar a decisão do Prescritor; a regra
da gota saiu da tela para `foraDaListaDeGotas`, com teste; e o parâmetro `escolher`, que deixaria já escolher a 1ª de
várias opções, virou `emBranco`.

### Task 4: Revisão e fechamento

**Files:**
- Modify: `docs/estado-do-projeto.md`

- [x] **Step 1:** rodar `/mattpocock-skills:code-review` desde `29437c5`, com o ADR 0014 e este plano como spec, e
  corrigir o que for real, com o teste junto.

- [x] **Step 2:** atualizar `docs/estado-do-projeto.md`:
  - em "O que foi feito", a correção (quantas linhas foram corrigidas, tiradas e não confirmadas), a seringa (com os 5
    Produtos em seringa sem conteúdo, do achado na Task 2) e a lista de Unidades de dose;
  - em "Pendências", trocar "As ampolas que a página recusa" e "O diclofenaco sódico 75 mg/ml" pelas linhas não
    confirmadas, e manter a nebulização;
  - em "Onde paramos", a conferência da ceftriaxona IM pelo Favorito, no iSaúde, que é do Prescritor;
  - nas regras, "O próximo ADR é o 0015".

- [x] **Step 3: Run** `node --test tests/`. Expected: PASS. Commit:

```bash
git add docs/estado-do-projeto.md
git commit -m "Estado do projeto com as linhas recusadas do catálogo corrigidas"
```

- [ ] **Step 4:** push só com o pedido do Prescritor: `git -c credential.helper=manager push origin main`. O Favorito
  não precisa ser recriado.

**A revisão da Task 4 (06/12/2026)**, dos padrões do repositório e da spec, desde `29437c5`, não achou requisito
faltando, escopo a mais nem implementação errada. Ela levou a correções só em documentos, que entraram no commit do
Step 3 com este plano e o ADR 0014: o termo "Unidade de fornecimento" numa linha do ADR e, no estado do projeto, a conta
das linhas tiradas (12 das 60 recusadas, mais o diclofenaco 75 mg/ml, que não era recusado) e os 96 Produtos com a
forma fora da tabela de Unidades de dose, entre eles 2 injetáveis em "Pó + diluente". Ficaram como estão os julgamentos
sobre o código, como a conta do `modo` repetida em `unidadesQueServem` e em `montarReceita`, que um teste mantém
iguais. A revisão notou também que a decisão 3 chama a BR0411397 de cópia de "uma linha que já sai", mas a BR0411397-3
também era recusada, e pela decisão 4 ficaria a de código sem sufixo: valeu a lista da decisão 3, e as 4 seringas
ficaram com os seus códigos, como o Prescritor decidiu.
