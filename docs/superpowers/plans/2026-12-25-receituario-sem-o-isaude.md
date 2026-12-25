# O Receituário sem o iSaúde: plano de implementação

> **Para agentes:** sub-skill obrigatória: superpowers:subagent-driven-development ou superpowers:executing-plans,
> Task por Task. Os passos usam caixas (`- [ ]`) para marcar o que foi feito.

**Objetivo:** um modo "Sem o iSaúde" na página publicada, aberta direto, em que o Prescritor digita o paciente, e os
dados dele e da unidade vêm guardados no navegador.

**Arquitetura:** `atendimento()`, em `tela.js`, é o único lugar de onde vêm o paciente, o Prescritor e a unidade. Ele
ganha um terceiro caminho, ao lado do Favorito e da demonstração. As regras puras (o paciente digitado, o que se guarda
e o que se lê de volta) ficam num módulo novo, `src/sem-o-isaude.js`, testado no Node. A Montagem não muda. O impresso
ganha uma opção para sair sem o rodapé.

**Tecnologia:** JavaScript puro em módulos ES, `node:test`, `localStorage`. Nenhuma dependência nova.

**Spec:** `docs/superpowers/specs/2026-12-25-receituario-sem-o-isaude-design.md`

## Restrições globais

- Nada do paciente vai para `localStorage`, URL ou rede. A política `connect-src 'none'` do `index.html` não muda.
- Só os dados do Prescritor (`nome`, `conselho`, `numero`, `uf`, `cargo`) e da unidade (`nome`, `cnes`, `endereco`,
  `telefone`, `municipio`, `uf`, `cabecalho`) são guardados, numa chave só: `receituario.semOIsaude`.
- Aberta pelo Favorito (`window.opener`), a página não muda: não mostra a escolha de modo nem lê o `localStorage`.
- O `favorito.js` e a página "Criar o favorito" não mudam.
- Texto de tela, de documento e de commit em português, com os termos do `CONTEXT.md`. Commit de uma frase, sem
  prefixo. O ADR novo é o 0016.
- Testes: `node --test tests/` (Node 26). Todos passam ao fim de cada Task.
- O que é da tela se confere no navegador do app com o servidor "receituario" (`http://localhost:8123/`).
- Publicar (push) só com o pedido do Prescritor.

## Foco da revisão

1. **O `localStorage` indisponível** (bloqueado pelo navegador ou cheio): a página funciona, só não guarda, e diz isso
   no quadro, sem erro no console. (Task 2, conferência no navegador.)
2. **O dado guardado estragado ou de outro formato:** é ignorado, e o quadro volta vazio. (Task 1, teste.)
3. **O paciente anterior vazar para o próximo:** "Novo paciente" limpa o paciente e os Itens. Depois de imprimir, o
   `localStorage` só tem a chave `receituario.semOIsaude`, sem nenhum campo do paciente. (Task 3, conferência por script
   no navegador.)
4. **A data de nascimento inválida ou futura:** inválida vira '', com o alerta de sempre. Futura passa, e a idade e o
   quadro Padrões a tratam como hoje. (Task 1, teste.)
5. **Trocar de modo com Itens na lista:** "Demonstração" põe de volta a marca e o selo, e "Sem o iSaúde" os tira. A
   Receita é remontada na hora, e nenhum impresso sai com a marca errada. (Task 3, conferência no navegador.)

---

### Task 1: As regras do modo, no Node

**Arquivos:**
- Criar: `src/sem-o-isaude.js`
- Mudar: `src/mensagem.js` (exportar o que o módulo novo reusa)
- Teste: `tests/sem-o-isaude.test.js`

**Interfaces:**
- Consome, de `src/mensagem.js`, que passam a ser exportados sem mudar: `CHAVES`, `soTextos(parte, chaves)`,
  `soAs(parte, chaves)`, e um `mascararCns(cns: string): string` tirado de `pacienteDoLido`, que passa a usá-lo.
- Produz:
  - `CHAVE_GUARDADA = 'receituario.semOIsaude'`
  - `pacienteDigitado(campos: { nome, nascimento, sexo, cns, cpf, endereco, contato }: strings): Paciente`. A
    `nascimento` chega como `AAAA-MM-DD`, do `<input type="date">`, e sai igual, ou '' se `dataExiste` a recusa. Todo
    campo sai sem espaços nas pontas, e o CNS sai com `mascararCns`. O formato é o de `pacienteDoLido`.
  - `paraGuardar({ prescritor, unidade }): string`: o JSON só com as chaves de `CHAVES.prescritor` e
    `CHAVES.unidade`, mais `unidade.cabecalho` (lista de textos).
  - `lerGuardado(texto: string | null): { prescritor, unidade } | null`: `null` para `null`, JSON inválido ou qualquer
    parte fora do formato. A conferência é a de `lerMensagem`: `soTextos` nas duas partes, e `cabecalho` lista de
    textos. Só as chaves conhecidas voltam.

- [ ] **Passo 1: Escrever os testes que falham** em `tests/sem-o-isaude.test.js`:
  - `paciente digitado no formato do Favorito`: `pacienteDigitado({ nome: ' Ana Exemplo ', nascimento: '1960-05-10', sexo: 'Feminino', cns: '000000000000000', cpf: '000.000.000-00', endereco: 'Rua Imaginária, 200', contato: '' })`
    é `deepEqual` a `{ nome: 'Ana Exemplo', nascimento: '1960-05-10', sexo: 'Feminino', cns: '000 0000 0000 0000', cpf: '000.000.000-00', endereco: 'Rua Imaginária, 200', contato: '' }`.
  - `data que não existe fica em branco`: a `nascimento` `'2026-02-30'` sai `''`, e `''` sai `''`. A data futura
    `'2099-01-01'` sai igual: a idade e o quadro Padrões a tratam como já tratam a do Favorito.
  - `ida e volta do guardado`: `lerGuardado(paraGuardar(demonstracao))` é `deepEqual` a
    `{ prescritor: demonstracao.prescritor, unidade: demonstracao.unidade }` (`dados/demonstracao.js`).
  - `nada do paciente é guardado`: `JSON.parse(paraGuardar({ ...demonstracao, paciente: demonstracao.pacientes[0] }))` só
    tem as chaves `prescritor` e `unidade`, e a unidade com uma chave a mais (`{ ...unidade, extra: 'x' }`) volta sem
    ela.
  - `guardado estragado é ignorado`: `lerGuardado` dá `null` para `null`, `'{'`, `'[]'`, `'{"prescritor":{}}'` e para
    um guardado válido com `cabecalho: 'texto'` ou `numero: 5`.

- [ ] **Passo 2: Rodar e ver falhar**

  Rodar: `node --test tests/sem-o-isaude.test.js`. Esperado: falha, porque `../src/sem-o-isaude.js` não existe.

- [ ] **Passo 3: Exportar de `src/mensagem.js` e escrever `src/sem-o-isaude.js`** com as interfaces acima. `lerGuardado`
  põe o `JSON.parse` num `try`.

- [ ] **Passo 4: Rodar todos os testes**

  Rodar: `node --test tests/`. Esperado: todos passam, também `tests/mensagem.test.js`, porque `pacienteDoLido` não
  mudou de comportamento.

- [ ] **Passo 5: Commit**

  `git add src/sem-o-isaude.js src/mensagem.js tests/sem-o-isaude.test.js` e
  `git commit -m "As regras do modo sem o iSaúde: o paciente digitado e os dados do Prescritor e da unidade guardados"`.

### Task 2: Os dados do Prescritor e da unidade guardados

**Arquivos:**
- Mudar: `index.html`, `tela.js`, `estilo.css` (só se o quadro pedir)

**Interfaces:**
- Consome: `CHAVE_GUARDADA`, `paraGuardar`, `lerGuardado` (Task 1); `dadosQueFaltam` (`src/montagem.js`).
- Produz, em `tela.js`: `let guardado = null`, o `{ prescritor, unidade }` lido do `localStorage` na abertura, ou
  `null`. A Task 3 o usa em `atendimento()`.

- [ ] **Passo 1: O quadro em `index.html`.** Uma `<section class="quadro" id="quadro-meus-dados" hidden>` com o título
  "Seus dados e os da unidade". Os campos têm os rótulos de `favorito.html`, sem o "Nome no iSaúde", e ids
  `meus.prescritor.{chave}` e `meus.unidade.{chave}`. O cabeçalho é um `<textarea>`, uma linha por linha do cabeçalho.
  Os botões são "Guardar neste computador" e "Apagar deste computador". Uma `<p role="status" id="resultado-meus-dados">`
  dá o que falta (`dadosQueFaltam`, só `prescritor.` e `unidade.`, como `oQueFalta` em `criar-favorito.js`) e o
  resultado ("Guardado neste computador.", "Apagado deste computador.").

- [ ] **Passo 2: Ler, guardar e apagar em `tela.js`.** Na abertura direta (sem `window.opener`), `guardado` vem de
  `lerGuardado(localStorage.getItem(CHAVE_GUARDADA))`. Guardar só passa com nada faltando: faz `setItem` com
  `paraGuardar` e atualiza `guardado`. Apagar faz `removeItem`, `guardado = null` e limpa os campos. Todo acesso ao
  `localStorage` fica num `try`. Na falha, a mensagem é "Este navegador não deixa guardar: os dados valem só até fechar a
  página.", e `guardado` fica com o digitado, na memória.

- [ ] **Passo 3: Conferir no navegador**, na demonstração. O quadro só aparece no modo da Task 3. Até lá, conferir
  tirando o `hidden` pelo console. Guardar, recarregar e ver os campos de volta. Apagar, recarregar e ver os campos
  vazios. Com `localStorage.setItem('receituario.semOIsaude', '{')` antes de recarregar, os campos vêm vazios, sem erro
  no console. Com `Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); }` no
  console, Guardar dá a mensagem de que o navegador não deixa guardar, e a Receita sai com os dados digitados (Foco da
  revisão 1).

- [ ] **Passo 4: Rodar `node --test tests/`** (todos passam) **e fazer o commit** de `index.html` e `tela.js`:
  `"Os dados do Prescritor e da unidade guardados neste navegador, para o modo sem o iSaúde"`.

### Task 3: A escolha do modo e o paciente digitado

**Arquivos:**
- Mudar: `index.html`, `tela.js`, `estilo.css` (só se preciso)

**Interfaces:**
- Consome: `pacienteDigitado` (Task 1); `guardado` (Task 2).
- Produz: `semOIsaude(): boolean` em `tela.js`, verdadeiro com a página aberta direto e o modo "Sem o iSaúde". A Task 4
  o usa no impresso.

- [ ] **Passo 1: A escolha no topo, em `index.html`.** Um `<select id="modo">` com o rótulo "Modo", com as opções
  "Demonstração" (`demonstracao`) e "Sem o iSaúde" (`sem-o-isaude`), num `<div class="campo" id="bloco-modo" hidden>`
  antes de `#bloco-paciente-ficticio`.

- [ ] **Passo 2: O quadro do paciente.** Uma `<section class="quadro" id="quadro-paciente" hidden>` com o título
  "Paciente", antes de "Renovar". Os campos têm ids `digitado.{chave}`: Nome, Data de nascimento (`type="date"`), Sexo
  (`<select>` com '', "Feminino" e "Masculino"), CPF, CNS, Endereço e Contato. Todos com `autocomplete="off"`, para o
  Chrome não oferecer o paciente anterior. Um botão "Novo paciente".

- [ ] **Passo 3: `atendimento()` com o terceiro caminho.** A ordem: `recebido` (o Favorito, sem mudança); depois, com
  `semOIsaude()`, `{ paciente: pacienteDigitado(campos de #quadro-paciente), prescritor: guardado?.prescritor ?? {},
  unidade: guardado?.unidade ?? { cabecalho: [] }, demonstracao: false }`; por fim, a demonstração, como hoje.

- [ ] **Passo 4: Mostrar e esconder.** Em `mostrarTopo()`: `#bloco-modo` aparece só sem `recebido`;
  `#bloco-paciente-ficticio` e `#selo` só na demonstração; `#quadro-paciente` só com `semOIsaude()`; e
  `#quadro-meus-dados` com `semOIsaude()`, aberto quando `guardado` é `null`. No topo, ao lado do Prescritor, um botão
  "Trocar" mostra o quadro. Digitar no paciente e trocar o modo chamam `mostrarTopo()` e `atualizar()`, como a troca do
  paciente fictício.

- [ ] **Passo 5: O modo da abertura e o "Novo paciente".** Aberta direto, a página começa em "Sem o iSaúde" quando
  `guardado` não é `null`, e na demonstração quando é. "Novo paciente" limpa os campos do paciente, a lista de Itens
  (`itens.length = 0`, com `editando = null`) e o Novo item. Depois, põe o foco no Nome e anuncia "Paciente e itens
  apagados." com `anunciarLista('Paciente e itens apagados.')`, depois de `atualizar()`.

- [ ] **Passo 6: Conferir no navegador, sem erro no console:**
  - sem nada guardado, a página abre na demonstração, como hoje;
  - em "Sem o iSaúde", o quadro dos seus dados abre. Guardados os dados, o topo mostra o Prescritor e a unidade;
  - sem o nome do paciente, Imprimir fica desligado com "Falta o nome do paciente.";
  - com o nascimento de uma criança, o quadro Padrões some;
  - sem o CPF, o Controle Especial fica bloqueado;
  - a prévia sai sem a marca e sem o selo;
  - trocar para "Demonstração" com Itens na lista põe a marca de volta, e voltar a tira (Foco da revisão 5);
  - "Novo paciente" limpa o paciente e os Itens;
  - depois de imprimir, `Object.keys(localStorage)` no console dá só `['receituario.semOIsaude']`, e o valor não tem o
    nome digitado (Foco da revisão 3);
  - o Texto para colar e o Renovar funcionam.

- [ ] **Passo 7: Rodar `node --test tests/`** (todos passam) **e fazer o commit**:
  `"O modo sem o iSaúde: a escolha no topo e o paciente digitado"`.

### Task 4: O impresso sem o rodapé

**Arquivos:**
- Mudar: `impresso.js`, `tela.js`

**Interfaces:**
- Consome: `semOIsaude()` (Task 3).
- Produz: `folhasDoImpresso(receitas, viasPorFolha, { rodape = true } = {})`. Com `rodape: false`, `blocoDaVia` não
  cria a linha `.rodape`, e `blocoNaFolha` não escreve a `.contagem`.

- [ ] **Passo 1: A opção em `impresso.js`.** `blocoNaFolha` pula a contagem quando não acha `.contagem`. A medida da
  altura (`cabemNaFolha`) usa os blocos sem o rodapé, e a repartição em folhas continua certa.

- [ ] **Passo 2: As duas chamadas em `tela.js`** (a prévia e a impressão, hoje nas linhas 891 e 907) passam
  `{ rodape: !semOIsaude() }`.

- [ ] **Passo 3: Conferir no navegador.** Em "Sem o iSaúde", a prévia não tem o nome do paciente nem "Folha 1 de 1" no
  pé. Uma Receita com Itens para duas folhas também sai sem eles. Na demonstração, o rodapé continua.

- [ ] **Passo 4: Rodar `node --test tests/`** (todos passam) **e fazer o commit**:
  `"O impresso do modo sem o iSaúde sai sem o rodapé"`.

### Task 5: A decisão, os documentos e as revisões

**Arquivos:**
- Criar: `docs/adr/0016-dados-do-prescritor-guardados-no-modo-sem-o-isaude.md`
- Mudar: `CONTEXT.md`, `docs/estado-do-projeto.md`, `tela.js` (o comentário da linha 3, "sem armazenamento do
  navegador")

- [ ] **Passo 1: O ADR 0016**, no formato dos ADRs 0009 a 0015. O contexto é o iSaúde fora do ar, com a internet
  funcionando. A decisão: o modo na página publicada; os dados do Prescritor e da unidade em `localStorage`, numa chave
  só; o paciente nunca guardado; o impresso sem o rodapé. Os caminhos descartados são os do desenho.

- [ ] **Passo 2: O `CONTEXT.md`** ganha "Modo sem o iSaúde", na seção "O iSaúde". O `docs/estado-do-projeto.md` ganha
  o objetivo, o módulo e o teste novos em "Onde está cada coisa", e "Nada do paciente fica gravado" passa a dizer que só
  o Prescritor e a unidade ficam, e só neste modo. O comentário do topo de `tela.js` diz o mesmo.

- [ ] **Passo 3: A revisão de acessibilidade** dos dois quadros novos e da escolha de modo, pelo navegador do app, como
  as anteriores. A lista: rótulos, ordem do Tab, foco visível, mensagens no `aria-describedby`, o anúncio do "Novo
  paciente", o alvo de 24 px, o zoom de 200% e 400% sem rolagem lateral, e o topo fixo sem cobrir o campo em foco.

- [ ] **Passo 4: Rodar `node --test tests/`** (todos passam) **e fazer o commit**:
  `"A decisão do modo sem o iSaúde (ADR 0016) e os documentos"`.
