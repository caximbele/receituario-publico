# O Receituário sem o iSaúde: desenho

Aprovado pelo Prescritor em 25/12/2026, na conversa que fixou as decisões abaixo. O que está marcado "decisão de quem
constrói" não foi perguntado a ele e pode ser revisto.

## Por que

Quando o iSaúde sai do ar, o Favorito não tem de onde ler o paciente, e o Prescritor fica sem o Receituário. Nessas
horas, a internet da unidade costuma continuar funcionando. O Prescritor quer então abrir a mesma página, digitar os
dados do paciente e montar e imprimir a Receita de alta com as mesmas regras: os Tipos de receituário, a Quantidade a
dispensar, as Vias, os Padrões e os bloqueios.

## Objetivos

- Um modo "Sem o iSaúde" na página publicada, aberta direto, sem o Favorito.
- O paciente é digitado num formulário com os campos que o Favorito traz: nome, data de nascimento, sexo, CPF, CNS,
  endereço e contato.
- Os dados do Prescritor e da unidade são digitados uma vez e guardados no navegador deste computador, com um botão para
  apagá-los.
- A Montagem, os Padrões, o Novo item, a Renovação, o Texto para colar e o impresso funcionam como com o Favorito.
- O impresso não tem marca d'água, selo, aviso de que os dados foram digitados nem rodapé. Isso tira do pé de cada folha
  o nome do paciente e o "Folha {n} de {m}", só neste modo.

## Fora do escopo

- Abrir a página sem internet, como um arquivo salvo no computador ou uma página guardada pelo navegador. A internet
  costuma ficar, e os módulos da página não carregam em `file://`.
- Guardar qualquer dado do paciente. O paciente digitado vive só na memória da página, como o lido pelo Favorito.
- Mudar o Favorito ou a página "Criar o favorito". O `favorito.js` não muda, e o Favorito não precisa ser recriado.

## O que seria um fracasso, mesmo funcionando

- Um dado do paciente ficar gravado no navegador, na URL ou na rede.
- A Receita sair sem as regras de sempre, por exemplo o Controle Especial sem CPF.
- O modo com o Favorito mudar de comportamento.
- A Receita sair com os dados de outro Prescritor sem que isso fique à vista antes de imprimir, num computador
  compartilhado.

## Os caminhos considerados

1. **Um modo na página publicada (o escolhido).** A página aberta direto já é a demonstração, que monta tudo com
   pacientes fictícios (`atendimento()`, em `tela.js`). O modo novo troca o paciente fictício pelo digitado e os dados
   fictícios do Prescritor e da unidade pelos guardados. A Montagem e o impresso já recebem esses dados de fora.
2. **Uma página para abrir sem internet** (o arquivo salvo ou a página guardada pelo navegador). Ficou de fora porque a
   internet costuma ficar, e isso exigiria juntar os módulos num arquivo só ou ter uma cópia guardada no navegador, com o
   risco de imprimir com regras antigas.
3. **Uma página separada só para este uso.** Ficou de fora porque duplicaria a tela, e cada mudança teria de ser feita
   duas vezes.

## O que o Prescritor decidiu

- A internet da unidade costuma continuar funcionando quando o iSaúde cai: basta o modo na página publicada.
- Os dados do Prescritor e da unidade ficam guardados neste navegador, com um botão para apagar. Os do paciente nunca
  ficam.
- O impresso sai sem o rodapé (o nome do paciente e "Folha {n} de {m}") e sem nenhum aviso de digitação.
- Os campos do paciente são os do Favorito. Obrigatório, só o que a Montagem já exige do paciente (`DADOS_EXIGIDOS`):
  o nome. O CPF só é cobrado no Controle Especial, pelo bloqueio que já existe, e a falta da data de nascimento e do
  endereço dá os alertas de sempre.
- O Texto para colar continua: quando o sistema volta, o Prescritor cola a Receita no iSaúde, e ela fica no prontuário.

## As regras que valem

- **Nada do paciente fica gravado.** A política da página (`connect-src 'none'`) continua. O que se guarda,
  no `localStorage` da origem do GitHub Pages, são só os campos do Prescritor (nome, conselho, número, UF, cargo) e da
  unidade (nome, CNES, endereço, telefone, município, UF, cabeçalho), os mesmos que a mensagem do Favorito leva
  (`CHAVES` em `src/mensagem.js`), sem o "Nome no iSaúde".
- **É a primeira vez que a página guarda alguma coisa.** A decisão vira o ADR 0016. O `docs/estado-do-projeto.md`
  ("sem armazenamento") e o `CONTEXT.md` (o termo novo, "Modo sem o iSaúde") são atualizados junto.
- **O que se lê do `localStorage` é dado de fora:** passa pela mesma conferência dos textos que a mensagem do Favorito
  passa (`soTextos` e `soAs`, em `src/mensagem.js`). Dado guardado que não confere é ignorado, e o formulário volta
  vazio.
- **O modo com o Favorito não muda.** Aberta pelo Favorito, a página nunca mostra a escolha de modo nem lê o
  `localStorage`.

## O que fica para quem constrói

- **A escolha do modo:** no topo da página aberta direto, ao lado do paciente fictício, "Demonstração" ou "Sem o
  iSaúde". Decisão de quem constrói: com dados guardados, a página já abre em "Sem o iSaúde", e sem eles, na
  demonstração, como hoje.
- **O formulário do paciente:** no lugar do quadro do paciente da demonstração, com o mesmo padrão de rótulo, mensagem
  e foco do Novo item. A data de nascimento no formato da tela, conferida por `dataExiste`; o CNS e o CPF com as máscaras
  que `pacienteDoLido` já aplica. Decisão de quem constrói: um botão "Novo paciente" limpa o paciente e os Itens, para
  o próximo atendimento não herdar a Receita do anterior.
- **Os dados do Prescritor e da unidade:** um quadro com os campos de "Criar o favorito", conferidos por
  `dadosQueFaltam`, como lá. Decisão de quem constrói: uma unidade só por navegador, porque o computador fica numa
  unidade. O topo mostra o Prescritor e a unidade guardados, com "Trocar" e "Apagar deste computador".
- **O impresso:** a Montagem só põe a marca com `demonstracao: true` (`marca` em `montarReceita`), e o modo novo
  passa `false`. Falta a tela, ou `impresso.js`, deixar de pôr o
  rodapé neste modo.
- **Os testes:** `node --test` para o que for função pura (o paciente digitado no mesmo formato do lido pelo Favorito,
  a leitura e a conferência do que está guardado). O resto (a escolha de modo, o formulário, o impresso sem rodapé, o
  teclado e o foco) se confere no navegador, como nas revisões anteriores, com uma revisão de acessibilidade no fim.
