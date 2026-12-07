# A Via principal já vem escolhida

Escolhido o Produto, a Via de administração ficava em "Escolha" sempre que o catálogo não a restringia, e o Prescritor
escolhia entre as 28 em quase todo item. Decidimos, a pedido do Prescritor em 07/12/2026, que a Via principal do Produto,
a que a bula registrada na ANVISA dá como única ou principal, já vem escolhida. O Prescritor a confere e pode trocá-la, e
as 28 continuam na lista.

## Consequences

- A Via principal sai da forma, pelo Vocabulário Controlado da ANVISA (2011): comprimido, cápsula e líquido oral são
  orais, colírio é oftálmico, creme e pomada são dermatológicos, e o injetável vai pela veia. Onde a forma não basta, ela
  vem do Produto, em `dados/vias-principais.js`: o injetável intramuscular, subcutâneo ou de outra via, a cápsula de pó
  para inalar, o misoprostol vaginal e as formas de via variável, como a solução e o pó. A pesquisa, com as fontes e os
  casos ambíguos, está em `docs/pesquisa/via-principal-pela-bula.md`.
- Quando a bula dá mais de uma via, vale a mais usada numa Receita de alta de adulto na USF e na UPA, em geral a que se
  faz fora do hospital. Os casos ambíguos ficam na pesquisa, para o Prescritor decidir.
- As Vias permitidas pelo catálogo mandam: o salbutamol aerossol vem com a inalatória, a única que o catálogo deixa, e não
  com a inalatória oral da bula.
- A tabela pode deixar um Produto sem Via principal (null), em "Escolha": a água destilada, cuja via é a do remédio que
  ela dilui, e o soro fisiológico em frasco, por decisão do Prescritor de 07/12/2026. Para voltar à via da forma,
  apaga-se a linha.
- O Prescritor decidiu as vias que a pesquisa e a revisão de código deixaram para ele, em 07/12/2026: os antibióticos
  injetáveis de várias doses por dia vão pela veia, e as outras propostas ficaram (`docs/estado-do-projeto.md`).
- O Padrão e o item da lista trazem a Via deles, e o texto livre continua em "Escolha". Reescolher o mesmo Produto, ou
  marcar e desmarcar "Fora do catálogo", mantém a Via; trocar o Produto de um Padrão ou de um item deixa a Via em
  "Escolha", como antes, para a Via deles não mudar sem o Prescritor ver.
- A Montagem não escolhe a Via. A revisão de código de 07/12/2026 mudou a Frase em três casos raros, que agora vêm
  escolhidos: "por outra via" e "em irrigação", no lugar de "por via outros" e "por via irrigação", e "Aplicar", no lugar
  de "Pingar", quando a Unidade de dose não é a gota, como na seringa do intravítreo. A Renovação lê as Frases novas; uma
  Receita antiga com as Frases velhas não volta.
