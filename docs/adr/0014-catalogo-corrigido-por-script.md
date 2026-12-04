# O catálogo é corrigido por script, conferido no CATMAT

60 Produtos vieram do gerador com sobras na Unidade de fornecimento ("frasco-ampola im", "ampola 2", "seringa
preenchida", "mililitro"), e a Montagem os recusa: "a frase não sabe escrever a Unidade de fornecimento". Entre eles
estão as 6 ceftriaxonas. O gerador ficou no "prescritor" (ADR 0009). Decidimos, com o Prescritor, em 04/12/2026,
corrigir essas linhas em `dados/catalogo.js` com um script, uma única vez, conferindo cada uma no CATMAT. Uma tabela de
correção no código deixaria o arquivo gerado intacto, mas a página e os testes passariam a carregar o catálogo por ela;
ensinar a Receita a escrever as sobras imprimiria "01 frasco-ampola im" e a ampola sem o volume.

## Consequences

- Revê o ADR 0009 só nisto: o catálogo continua sem edição à mão, mas pode receber correções por script, conferidas no
  CATMAT e por teste. Se o "prescritor" voltar, as correções da lista abaixo vão para o gerador.
- A cópia de uma linha que já sai, com o mesmo fármaco, concentração, forma e Unidade de fornecimento, sai do catálogo.
  A outra é corrigida por inteiro (nome, concentração, forma e Unidade de fornecimento), como o CATMAT a descreve. A que
  o CATMAT não confirma continua recusada e fica na lista.
- Sai também, a pedido do Prescritor, o diclofenaco sódico 75 mg/ml (BR0271004): a ampola de 3 ml dele teria 225 mg,
  o CATMAT o grava assim num item inativo, e a ampola de 25 mg/ml continua.
- A ceftriaxona IM só aceita a via intramuscular, e a EV só a intravenosa. Como o nome das duas seria o mesmo, a via
  entra na forma ("pó para solução injetável im" e "… ev"), como o catálogo já fazia no ferro injetável.
- "Seringa preenchida" e as suas variações viram "seringa", a palavra que a Receita já escreve.
- A seringa entra nas Unidades de dose dos injetáveis, como a ampola, com o teto de 2 por Tomada. Como a ampola sem
  conteúdo, a seringa sem conteúdo só sai em seringa, com a Quantidade a dispensar calculada.
- Nenhuma Receita antiga muda: os Produtos corrigidos nunca saíram numa Receita, e não há Texto para colar deles para a
  Renovação. As exceções, decididas com o Prescritor em 04/12/2026, são:
  - o diclofenaco 75 mg/ml, que saía: a Receita antiga com ele não volta pela Renovação ("Produto não encontrado"), e o
    Prescritor a refaz com a ampola de 25 mg/ml;
  - os 5 Produtos em seringa sem conteúdo (adalimumabe BR0290058, betainterferona 1a BR0394311, gosserrelina BR0268108
    e BR0268109, lanreotida BR0404606), que saíam em ml ou UI, com a Quantidade a dispensar informada: a Receita antiga
    deles em ml ou UI não volta pela Renovação ("Frase diferente"), e o Prescritor a refaz em seringa.

## As linhas

A fonte de cada correção está em `docs/pesquisa/catmat-das-linhas-recusadas.md`. A tabela com cada linha, antes e
depois, entra aqui junto com a correção.
