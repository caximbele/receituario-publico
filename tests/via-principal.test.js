// A Via principal, que a tela já deixa escolhida (ADR 0015): a da bula, pela regra da forma ou pela tabela dos Produtos
// em que a forma não basta. A tabela pode deixar um Produto sem Via principal (null), como a água destilada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import catalogo from '../dados/catalogo.js';
import demonstracao from '../dados/demonstracao.js';
import padroes from '../dados/padroes.js';
import viasPrincipais from '../dados/vias-principais.js';
import { montarReceita, viaPrincipal, viasPermitidas } from '../src/montagem.js';
import { textoParaColar } from '../src/texto-para-colar.js';
import { renovar } from '../src/renovacao.js';

const produto = (codigo) => catalogo.find((p) => p.codigo === codigo);
const via = (codigo) => viaPrincipal(produto(codigo), viasPrincipais);

test('todo Produto tem uma Via principal, permitida a ele, salvo os que a tabela deixa sem', () => {
  for (const p of catalogo) {
    if (viasPrincipais[p.codigo] === null) assert.equal(viaPrincipal(p, viasPrincipais), null, p.codigo);
    else assert.ok(viasPermitidas(p).includes(viaPrincipal(p, viasPrincipais)), p.codigo);
  }
});

// O null é a decisão de deixar o Produto sem Via principal, e fica na tabela mesmo quando a forma também não daria
// nenhuma, como no soro fisiológico.
test('a tabela só traz o que a regra da forma não dá', () => {
  for (const [codigo, v] of Object.entries(viasPrincipais)) {
    assert.ok(produto(codigo), codigo);
    if (v === null) continue;
    assert.ok(viasPermitidas(produto(codigo)).includes(v), codigo);
    assert.notEqual(viaPrincipal(produto(codigo), {}), v, codigo);
  }
});

// Uma forma de cada regra da forma, com a Via que ela dá; sem regra, a lista fica em "Escolha".
const FORMAS = [
  ['Solução injetável', 17], ['Amp', 17], ['Solução otológica', 21], ['Solução oto-oftálmica', 21], ['Pomada oftálmica', 20],
  ['Sol oft (fr)', 20], ['Creme vaginal', 27], ['Óvulo', 27], ['Spray nasal', 19], ['Comprimido sublingual', 24],
  ['Pomada retal', 22], ['Enema', 22], ['Adesivo transdérmico', 25], ['Gel percutâneo', 25], ['Sistema intrauterino', 16],
  ['Xampu', 5], ['Orabase', 4], ['Pó para inalação oral', 10], ['Aerossol oral', 10], ['Solução para nebulização', 8],
  ['Comprimido', 0], ['Cápsula', 0], ['Xpe (fr)', 0], ['Solução oral', 0], ['Pó para suspensão', 0], ['Creme', 6],
  ['Gel', 6], ['Solução tópica', 6], ['Solução', null],
];
test('a Via de cada regra da forma', () => {
  for (const [forma, esperada] of FORMAS) assert.equal(viaPrincipal({ codigo: 'X', forma }, {}), esperada, forma);
});

// As linhas da tabela em que a via da forma seria perigosa ficam fixadas aqui.
const CASOS = [
  ['comprimido', 'BR0267203', 0],
  ['cápsula de pó para inalar', 'BR0342526', 10],
  ['budesonida em cápsula de pó para inalar', 'BR0352394', 10],
  ['misoprostol, vaginal', 'BR0358753', 27],
  ['misoprostol 100 mcg, vaginal', 'BR0358754', 27],
  ['propatilnitrato, sublingual', 'BR0273135', 24],
  ['permanganato de potássio, que não se engole', 'BR0327699-1', 6],
  ['beclometasona da rede, cadastrada como solução oral, é bombinha', 'BR0267581', 10],
  ['Purisole, de irrigação uretral, que não vai na veia', 'BR0273434', 26],
  ['glucagon', 'BR0305106', 23],
  ['benzatina', 'BR0270612', 14],
  ['enoxaparina', 'BR0272645', 23],
  ['insulina NPH', 'BR0271157-1', 23],
  ['vancomicina, pela veia como todo injetável sem exceção', 'BR0268541', 17],
  ['cefazolina, de várias doses por dia, pela veia (decisão do Prescritor de 07/12/2026)', 'BR0268405', 17],
  ['soro fisiológico em frasco, sem Via principal (decisão do Prescritor de 07/12/2026)', 'BR0371273-5', null],
  ['ceftriaxona IM, que o catálogo só deixa sair pela intramuscular', 'BR0268415', 14],
  ['água destilada, sem Via principal: a via é a do remédio que ela dilui', 'BR0276839-4', null],
  ['colírio', 'BR0271581', 20],
  ['creme vaginal', 'BR0268162-2', 27],
  ['gel vaginal de metronidazol', 'BR0372335', 27],
  ['aroeira de 10 g, que não é a bisnaga vaginal', 'BR0395716-1', 6],
  ['xampu', 'BR0271103-1', 5],
  ['suspensão nasal', 'BR0266706', 19],
  ['salbutamol aerossol: a bula dá a inalatória oral, e o catálogo só deixa a inalatória', 'BR0294887', 8],
  ['pomada retal', 'BR0313595', 22],
  ['vacina rotavírus, oral apesar do carpule', 'BR0318725', 0],
];
for (const [nome, codigo, esperada] of CASOS) test(nome, () => assert.equal(via(codigo), esperada));

// O Padrão traz a Via que o Prescritor escolheu, e ela continua valendo. Só dois fogem da principal: o xampu da
// pitiríase versicolor, aplicado na pele do corpo, e não no couro cabeludo, e o soro fisiológico da lavagem nasal, que
// o Prescritor deixou sem Via principal (07/12/2026).
test('a Via principal concorda com a dos Padrões', () => {
  const diferentes = padroes.filter(({ item }) => via(item.produto) !== item.viaAdministracao).map(({ nome }) => nome);
  assert.deepEqual(diferentes.sort(), ['Cetoconazol xampu 2% (pitiríase versicolor)', 'Soro fisiológico 0,9% (lavagem nasal)']);
});

const entrada = (itens) => ({
  paciente: demonstracao.pacientes[0],
  prescritor: demonstracao.prescritor,
  unidade: demonstracao.unidade,
  demonstracao: true,
  emissao: '2026-12-07',
  catalogo,
  configuracao: {},
  itens,
});

// "Outros" e "Irrigação" vão na Frase pelo uso, e não como "por via outros"; a seringa do intravítreo não se pinga. A
// Renovação lê as Frases de volta (revisão de código de 07/12/2026).
const FRASES = [
  ['BR0343304-1', 'ml', 'Usar 01 ml por outra via, dose única.'],
  ['BR0394675-1', 'ml', 'Usar 01 ml em irrigação, dose única.'],
  ['BR0358123', 'seringa', 'Aplicar 01 seringa por via oftálmica, dose única.'],
];
for (const [codigo, unidade, trecho] of FRASES) {
  test(`a Frase de ${codigo} e a volta pela Renovação`, () => {
    const item = { produto: codigo, dose: { valor: '1', unidade }, viaAdministracao: via(codigo), posologia: { tipo: 'dose_unica' } };
    const montada = montarReceita(entrada([item]));
    const { erros, frase } = montada.itens[0];
    assert.deepEqual(erros, []);
    assert.ok(frase.includes(trecho), frase);
    assert.equal(renovar(textoParaColar(montada), entrada([])).itens[0]?.viaAdministracao, item.viaAdministracao);
  });
}
