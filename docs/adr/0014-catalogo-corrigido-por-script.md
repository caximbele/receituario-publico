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

A fonte de cada correção está em `docs/pesquisa/catmat-das-linhas-recusadas.md`. Em 06/12/2026, o script corrigiu 39
linhas e tirou 13; 9 não se confirmaram no CATMAT e continuam recusadas.

Como o CATMAT foi lido, além das decisões do plano de 04/12/2026:
- A Unidade de fornecimento é a da linha quando as compras do item a usam; senão, a mais usada nelas; sem compras, a da
  linha, se estiver na lista do PDM, ou a única do PDM. Assim ficam as apresentações do mesmo item, como as 4 seringas
  de paliperidona (decisão do Prescritor de 06/12/2026). No empate das compras, fica a da linha (a gentamicina e o guaco
  BR0395728-3).
- O conteúdo só fica quando o CATMAT o informa: o golimumabe e a coriogonadotropina alfa perdem os 0,5 ml da linha, e a
  triptorrelina 3,75 mg/ml ganha a seringa de 1 ml da descrição do item.
- O princípio ativo leva o sal quando o CATMAT o dá ("LEUPRORRELINA ACETATO", "PALIPERIDONA, NA FORMA PALMITATO"); o
  glatirâmer fica sem ele, como no CATMAT.
- Quando o CATMAT só diz "INJETÁVEL", a forma fica "Solução injetável", como na hidroxocobalamina.
- As 2 metilceluloses foram corrigidas, mas a forma do CATMAT, "Solução intra-ocular", não está na tabela de Unidades de
  dose: continuam recusadas, agora pela forma.

| Código | Antes | Depois |
|---|---|---|
| BR0355786-1 | Acetilcisteína · 40 mg/ml · Xarope · "frasco 120", sem conteúdo | Acetilcisteína · 40 mg/ml · Xarope · "frasco", 120 "ml" |
| BR3933803 | Ácido Fólico, 5 % · 5 · Solução oral · "frasco 10", sem conteúdo | sai (decisão 3): cópia de BR0393803 |
| BR0268296 | Ácido Nalidíxico, 50 Mg/ml · 50 · Suspensão oral · "frasco 100", sem conteúdo | sai (decisão 4): corrigida, é cópia de BR0268296-1 |
| BR0294774 | Alfaepoetina · 40000 UI seringa 1 ml · Solução injetável · "seringa com sistema de aplicação", sem conteúdo | Alfaepoetina · 40.000 UI · Solução injetável · "seringa", sem conteúdo |
| BR0266762-1 | Alfainterferona 2a · 3.000.000 UI · Solução injetável · "seringa preenchida com sistema de aplicação", 0,5 "ml" | Alfainterferona 2a · 3.000.000 UI · Solução injetável · "seringa", 0,5 "ml" |
| BR0271660-2 | Cloridrato de ambroxol · 3 mg/ml · Xarope · "frasco 120", sem conteúdo | Cloridrato de ambroxol · 3 mg/ml · Xarope · "frasco", 120 "ml" |
| BR0394310 | Betainterferona 1a · 22 mcg · Solução injetável com sistema de aplicação · "seringa preenchida", sem conteúdo | Betainterferona 1a · 22 mcg · Solução injetável · "seringa", sem conteúdo |
| BR0266699-2 | Budesonida · 50 mcg/dose · Aer bucal (fr de 200 doses) · "frasco de", 200 "doses" | Budesonida · 50 mcg/dose · Aerossol bucal · "frasco", 200 "doses" |
| BR0266701-2 | Budesonida, 50 Mcg · 50 · Aerossol nasal · "frasco 200", sem conteúdo | Budesonida · 50 mcg/dose · Aerossol nasal · "frasco", 200 "doses" |
| BR0421663 | Butoconazol · 5 mg/g · Creme vaginal · "unidade aplicador preenchido", 5 "g" | Butoconazol · 20 mg/g · Creme vaginal · "bisnaga", 5 "g" |
| BR0305428-2 | Carboximetilcelulose Sódica, 5 Mg/ml · 5 · Solução oftálmica · "frasco 15", sem conteúdo | sai (decisão 4): corrigida, é cópia de BR0305428 |
| BR0268415 | Ceftriaxona sódica · 1 g · Pó para solução injetável · "frasco-ampola im", sem conteúdo | Ceftriaxona sódica · 1 g · Pó para solução injetável im · "frasco-ampola", sem conteúdo · só a via 14 |
| BR0268414 | Ceftriaxona sódica · 1 g · Pó para solução injetável · "frasco-ampola iv", sem conteúdo | Ceftriaxona sódica · 1 g · Pó para solução injetável ev · "frasco-ampola", sem conteúdo · só a via 17 |
| BR0294097 | Ceftriaxona sódica · 250 mg · Pó para solução injetável · "frasco-ampola im", sem conteúdo | Ceftriaxona sódica · 250 mg · Pó para solução injetável im · "frasco-ampola", sem conteúdo · só a via 14 |
| BR0294096 | Ceftriaxona sódica · 250 mg · Pó para solução injetável · "frasco-ampola iv", sem conteúdo | Ceftriaxona sódica · 250 mg · Pó para solução injetável ev · "frasco-ampola", sem conteúdo · só a via 17 |
| BR0268417 | Ceftriaxona sódica · 500 mg · Pó para solução injetável · "frasco-ampola im", sem conteúdo | Ceftriaxona sódica · 500 mg · Pó para solução injetável im · "frasco-ampola", sem conteúdo · só a via 14 |
| BR0268416 | Ceftriaxona sódica · 500 mg · Pó para solução injetável · "frasco-ampola iv", sem conteúdo | Ceftriaxona sódica · 500 mg · Pó para solução injetável ev · "frasco-ampola", sem conteúdo · só a via 17 |
| BR0302942 | Ciclosporina · 100 mg/ml · Solução oral · "mililitro", 50 "ml" | Ciclosporina · 100 mg/ml · Solução oral · "frasco", 50 "ml" |
| BR0421223 | Denosumabe · 60 mg/ml · Solução injetável · "seringa preenchida", 1 "ml" | Denosumabe · 60 mg/ml · Solução injetável · "seringa", 1 "ml" |
| BR0271004 | Diclofenaco sódico · 75 mg/ml · Solução injetável · "ampola", 3 "ml" | sai (decisão 3): a ampola de 3 ml teria 225 mg; fica a de 25 mg/ml, BR0271003 |
| BR0334712 | Fulvestranto · 50 mg/ml · Solução injetável · "seringa preenchida", 5 "ml" | Fulvestranto · 50 mg/ml · Solução injetável · "seringa", 5 "ml" |
| BR0342666 | Sulfato de gentamicina · 3 mg/g · Pomada · "bisnaga oftálmica", 3 "g" | Sulfato de gentamicina · 3 mg/g · Pomada oftálmica · "bisnaga", 3 "g" |
| BR0342746 | Acetato de glatirâmer · 20 mg · Solução injetável com sistema de aplicação · "seringa preenchida", sem conteúdo | Glatirâmer · 20 mg · Pó liófilo para injetável · "seringa", sem conteúdo |
| BR0414431 | Golimumabe · 50 mg · Solução injetável · "seringa preenchida", 0,5 "ml" | Golimumabe · 50 mg · Solução injetável · "seringa", sem conteúdo |
| BR0275651 | Gonadotropina, Coriônica Alfa Hcg Recombinante, Coriogonadotropina Alfa · 250 mcg · Solução injetável com sistema de aplicação · "seringa preenchida", 0,5 "ml" | Coriogonadotropina alfa · 250 mcg · Solução injetável · "seringa", sem conteúdo |
| BR0274467-2 | Hialuronato de sódio · 1 % · Solução injetável com sistema de aplicação · "seringa preenchida", 2,5 "ml" | sai (decisão 4): corrigida, é cópia de BR0274467-1 |
| BR0435285 | Hialuronato de sódio · 1,6 % · Solução oftálmica · "seringa preenchida", 0,8 "ml" | Hialuronato de sódio · 16 mg/ml · Solução para injeção intra-ocular · "seringa", 0,8 "ml" |
| BR0271651 | Hidroxocobalamina, Cloridrato, 5.000 Mcg · 5.000 · Solução injetável · "ampola 2", sem conteúdo | Cloridrato de hidroxocobalamina · 2,5 mg/ml · Solução injetável · "ampola", 2 "ml" |
| BR0383688-1 | Insulina asparte + asparte protamina · 30 % + 70 % 100 UI/ml · Solução injetável · "seringa preenchida", 3 "com" | Insulina asparte + asparte protamina · 30 % + 70 % 100 UI/ml · Solução injetável · "seringa", 3 "ml" |
| BR0305260 | Leuprorrelina · 11,25 mg · Pó liof inj (ser preenc) · "seringa preenchida", sem conteúdo | Acetato de leuprorrelina · 11,25 mg · Pó liófilo para injetável · "frasco-ampola", sem conteúdo |
| BR0288785 | Cloridrato de levobupivacaina · 0,75 % · Solução injetável · "ampola 20", sem conteúdo | Cloridrato de levobupivacaína · 0,75 % · Solução injetável · "frasco", 20 "ml" |
| BR0432742 | Malgadrato + dimeticona · malgadrato + dimeticona 80 mg/ml + 10 mg/ml · Sol oral (fr) · "mililitro", 240 "ml" | Magaldrato + dimeticona · 80 mg/ml + 10 mg/ml · Suspensão oral · "frasco", 240 "ml" |
| BR0273430 | Manitol, 20 % · 20 · Solução injetável · "frasco 250", sem conteúdo | sai (decisão 3): cópia de BR0299675 |
| BR0273694 | Metilcelulose · 2 % · Sol inj (ser preenc) · "seringa preenchida", 1,5 "ml" | Metilcelulose · 2 % · Solução intra-ocular · "seringa", 1,5 "ml" |
| BR0273694-1 | Metilcelulose · 2 % · Solução oftálmica · "seringa preenchida", 2 "ml" | Metilcelulose · 2 % · Solução intra-ocular · "seringa", 2 "ml" |
| BR0267310 | Metoclopramida, Cloridrato, 5 Mg/ml · 5 · Solução injetável · "ampola 2", sem conteúdo | sai (decisão 3): cópia de BR0267310-2 |
| BR0395728-3 | Mikania Glomerata (Guaco), 0,1 Mg/ml · 0,1 · Xarope · "frasco 120", sem conteúdo | sai (decisão 4): corrigida, é cópia de BR0395728-2 |
| BR337457-2 | Mometasona, Furoato, 50 Mcg · 50 · Suspensão nasal · "frasco 120", sem conteúdo | sai (decisão 3): cópia de BR0337457-1 |
| BR337457-1 | Mometasona, Furoato, 50 Mcg · 50 · Suspensão nasal · "frasco 60", sem conteúdo | sai (decisão 3): cópia de BR0337457 |
| BR0411397-4 | Paliperidona · 100 mg/ml · Suspensão injetável · "seringa preenchida", 0,5 "ml" | Palmitato de paliperidona · 100 mg/ml · Suspensão injetável de liberação prolongada · "seringa", 0,5 "ml" |
| BR0411397-3 | Paliperidona · 100 mg/ml · Suspensão injetável · "seringa preenchida", 0,75 "ml" | Palmitato de paliperidona · 100 mg/ml · Suspensão injetável de liberação prolongada · "seringa", 0,75 "ml" |
| BR0411397-2 | Paliperidona · 100 mg/ml · Suspensão injetável · "seringa preenchida", 1,5 "ml" | Palmitato de paliperidona · 100 mg/ml · Suspensão injetável de liberação prolongada · "seringa", 1,5 "ml" |
| BR0411397-1 | Paliperidona · 100 mg/ml · Suspensão injetável · "seringa preenchida", 1 "ml" | Palmitato de paliperidona · 100 mg/ml · Suspensão injetável de liberação prolongada · "seringa", 1 "ml" |
| BR0411397 | Paliperidona, 100 Mg/ml · 100 · Suspensão injetável · "seringa preenchida 0,75", sem conteúdo | sai (decisão 3): cópia de BR0411397-3 |
| BR0333446 | Palivizumabe · 100 mg · Pó liof inj (fr-amp) · "miligramas", 1 "ml" | Palivizumabe · 100 mg · Pó liófilo para injetável · "frasco-ampola", sem conteúdo |
| BR0426668 | Palivizumabe · 50 mg · Pó liof inj (fr-amp) · "miligramas", 1 "ml" | Palivizumabe · 50 mg · Pó liófilo para injetável · "frasco-ampola", sem conteúdo |
| BR0271877 | Ringer Lactato Sódico, · (vazia) · Solução injetável · "frasco 500", sem conteúdo | sai (decisão 3): cópia de BR0303292-2 |
| BR0342682 | Acetato de triptorrelina · 3,75 mg · Sol inj (amp) · "seringa preenchida", sem conteúdo | Acetato de triptorrelina · 3,75 mg/ml · Solução injetável · "seringa", 1 "ml" |
| BR0363056 | Vacina Adsorvida Difteria, Tétano e Pertussis (Acelular) · (vazia) · Suspensão injetável · "seringa preenchida", 0,5 "ml" | Vacina adsorvida difteria, tétano e pertussis (acelular) · mín. 30 UI + mín. 40 UI + 10 mcg/dose · Suspensão injetável · "seringa", 0,5 "ml" |
| BR0433975 | Xarope de chambá especialmente manipulado · 5 % · Xarope · "mililitro", 100 "ml" | Justicia pectoralis (chambá) · 50 mg/ml · Xarope · "frasco", 100 "ml" |
| BR0308890 | Zidovudina, 10 Mg/ml · 10 · Xarope · "frasco 200", sem conteúdo | sai (decisão 3): cópia de BR0268360 |
| BR0433249 | Sulfato de zinco · 4 mg/ml · Xarope · "mililitro", 100 "ml" | Sulfato de zinco · 4 mg/ml · Solução oral · "frasco", 100 "ml" |

Não se confirmaram, e continuam recusadas:

| Código | Produto | Por quê |
|---|---|---|
| BR0268377 | Albumina humana 20 % | O PDM não tem frasco-ampola (tem frasco e bolsa de 50 ml), e não há compras. |
| BR0276823 | Anfotericina B 100 mg | O PDM não tem frasco-ampola de 20 ml (tem FRASCO-AMPOLA, sem capacidade, e FRASCO 20 ML), e não há compras. |
| BR0340320, BR0340319 | Ioversol 320 e 350 mg de iodo/ml | O item diz seringa de 125 ml, que o PDM não tem, e não há compras. |
| BR0392762 | Propionato de fluticasona 250 mcg | O PDM não tem frasco, e a Unidade de fornecimento dele em doses é "EMBALAGEM", que a Receita não escreve. |
| BR0368779 | Guaco | O item é "EXTRATO FLUIDO", sem concentração. |
| BR0272568-1 | Retinol + colecalciferol | O CATMAT diz gotas, e a linha, ampola. |
| BR0339979 | Somatropina 5 mg | O PDM não tem seringa, e o "sistema aplicador c/ 1,5 ml" do item pode ser o frasco ou o tubete de 1,5 ml. |
| BR0342680 | Acetato de triptorrelina 11,25 mg | O PDM não tem seringa de 2 ml (tem frasco-ampola, seringa e seringa de 1 ml), e não há compras. |
