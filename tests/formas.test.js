// As formas que entraram no motor para os Padrões da UPA: loção, xampu, solução tópica, solução e o envelope. E a
// seringa, Unidade de dose dos injetáveis (ADR 0014).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import catalogo from '../dados/catalogo.js';
import demonstracao from '../dados/demonstracao.js';
import { montarReceita, unidadesDeDose } from '../src/montagem.js';
import { textoParaColar } from '../src/texto-para-colar.js';
import { renovar } from '../src/renovacao.js';

const entrada = (itens) => ({
  paciente: demonstracao.pacientes[0],
  prescritor: demonstracao.prescritor,
  unidade: demonstracao.unidade,
  demonstracao: true,
  emissao: '2026-11-26',
  catalogo,
  configuracao: {},
  itens,
});

const CASOS = [
  { codigo: 'BR0363597-1', nome: 'Permetrina 5% loção', unidades: ['aplicação'], via: 6 },
  { codigo: 'BR0271103-1', nome: 'Cetoconazol 2% xampu', unidades: ['aplicação'], via: 5 },
  { codigo: 'BR0271140', nome: 'Rifamicina solução tópica', unidades: ['aplicação'], via: 6 },
  { codigo: 'BR0371273-3', nome: 'Cloreto de sódio 0,9% solução', unidades: ['ml'], via: 19 },
  { codigo: 'BR0378055', nome: 'Fosfomicina granulado em envelope', unidades: ['envelope'], via: 0 },
  { codigo: 'BR0274806', nome: 'Acetilcisteína granulado em envelope', unidades: ['envelope'], via: 0 },
  { codigo: 'BR0268390', nome: 'Sais para reidratação oral em envelope', unidades: ['envelope'], via: 0 },
];

for (const { codigo, nome, unidades, via } of CASOS) {
  test(nome, () => {
    const produto = catalogo.find((p) => p.codigo === codigo);
    assert.deepEqual(unidadesDeDose(produto), unidades);
    const item = {
      produto: codigo,
      dose: { valor: '1', unidade: unidades[0] },
      viaAdministracao: via,
      posologia: { tipo: 'dose_unica' },
      quantidadeDispensar: unidades[0] === 'aplicação' ? 1 : undefined,
    };
    const montada = montarReceita(entrada([item]));
    assert.deepEqual(montada.itens[0].erros, []);
    const renovado = renovar(textoParaColar(montada), entrada([])).itens[0];
    assert.equal(montarReceita(entrada([renovado])).itens[0].frase, montada.itens[0].frase);
  });
}

test('linha de envelope fora do catálogo volta em texto livre', () => {
  const texto = 'Receituário simples\n1. Remedio inexistente 3 g. Tomar 01 envelope por via oral, dose única. Quantidade: 01 envelope.';
  const { itens } = renovar(texto, entrada([]));
  assert.equal(itens.length, 1);
  assert.equal(itens[0].textoLivre, 'Remedio inexistente 3 g');
});

test('envelope sai como envelope', () => {
  const item = { produto: 'BR0378055', dose: { valor: '1', unidade: 'envelope' }, viaAdministracao: 0, posologia: { tipo: 'dose_unica' } };
  assert.match(montarReceita(entrada([item])).itens[0].frase, /Tomar 01 envelope por via oral, dose única\. Quantidade: 01 envelope/);
});

test('o soro em ml se converte em frascos de 250 ml', () => {
  const item = {
    produto: 'BR0371273-3', dose: { valor: '40', unidade: 'ml' }, viaAdministracao: 19,
    posologia: { tipo: 'vezes_ao_dia', vezes: 4 }, duracao: { valor: 7, unidade: 'dia' },
  };
  assert.match(montarReceita(entrada([item])).itens[0].frase, /Quantidade: 05 frascos de 250 ml/);
});

const ENOXAPARINA_40 = 'BR0272645';

test('enoxaparina em seringa', () => {
  const item = {
    produto: ENOXAPARINA_40, dose: { valor: '1', unidade: 'seringa' }, viaAdministracao: 23,
    posologia: { tipo: 'vezes_ao_dia', vezes: 1 }, duracao: { valor: 10, unidade: 'dia' },
  };
  const montada = montarReceita(entrada([item]));
  assert.equal(montada.itens[0].frase, 'Enoxaparina sódica 40 mg — solução injetável. Aplicar 01 seringa por via subcutânea, '
    + '1 vez ao dia, por 10 dias. Quantidade: 10 seringas de 0,4 ml.');
  const renovado = renovar(textoParaColar(montada), entrada([])).itens[0];
  assert.equal(montarReceita(entrada([renovado])).itens[0].frase, montada.itens[0].frase);
});

test('seringa acima de 2 por Tomada', () => {
  const item = { produto: ENOXAPARINA_40, dose: { valor: '3', unidade: 'seringa' }, viaAdministracao: 23, posologia: { tipo: 'dose_unica' } };
  const { erros, alertas } = montarReceita(entrada([item])).itens[0];
  assert.deepEqual(erros, []);
  assert.deepEqual(alertas.map((a) => a.mensagem), ['A Dose de 3 seringas passa de 2 por Tomada: confira.']);
});

// A insulina tem o teto de 100 UI por Tomada também na Dose em seringa, frasco-ampola ou ml, contado em UI (revisão de
// código de 07/12/2026): a caneta de 3 ml a 100 UI/ml (BR0383688-1) e o frasco-ampola de 10 ml da regular (BR0271154-1).
test('insulina acima de 100 UI por Tomada, em qualquer Unidade de dose', () => {
  const alertas = (produto, valor, unidade) => montarReceita(entrada([{
    produto, dose: { valor, unidade }, viaAdministracao: 23,
    posologia: { tipo: 'vezes_ao_dia', vezes: 1 }, duracao: { valor: 30, unidade: 'dia' },
  }])).itens[0].alertas.map((a) => a.mensagem);
  assert.deepEqual(alertas('BR0383688-1', '1', 'seringa'), ['A Dose de 1 seringa, 300 UI, passa de 100 UI por Tomada: confira.']);
  assert.deepEqual(alertas('BR0271154-1', '1', 'frasco-ampola'), ['A Dose de 1 frasco-ampola, 1.000 UI, passa de 100 UI por Tomada: confira.']);
  assert.deepEqual(alertas('BR0271154-1', '2', 'ml'), ['A Dose de 2 ml, 200 UI, passa de 100 UI por Tomada: confira.']);
  assert.deepEqual(alertas('BR0271154-1', '0,5', 'ml'), []);
  assert.deepEqual(alertas('BR0271154-1', '300', 'UI'), ['A Dose de 300 UI passa de 100 por Tomada: confira.']);
});

test('texto livre em seringa', () => {
  const item = {
    textoLivre: 'Remedio inexistente 10 mg', unidadeFornecimento: 'seringa', dose: { valor: '1', unidade: 'seringa' },
    viaAdministracao: 14, posologia: { tipo: 'dose_unica' }, quantidadeDispensar: '1',
  };
  const { erros, frase } = montarReceita(entrada([item])).itens[0];
  assert.deepEqual(erros, []);
  assert.match(frase, /Aplicar 01 seringa por via intramuscular, dose única\. Quantidade: 01 seringa\.$/);
});

// Adalimumabe, betainterferona 1a, gosserrelina 10,8 e 3,6 mg e lanreotida: saíam em ml ou UI, com a Quantidade a
// dispensar informada, e agora só saem em seringa, como a ampola sem conteúdo (ADR 0014).
const SERINGAS_SEM_CONTEUDO = ['BR0290058', 'BR0394311', 'BR0268108', 'BR0268109', 'BR0404606'];

test('seringa sem conteúdo só sai em seringa', () => {
  for (const codigo of SERINGAS_SEM_CONTEUDO) {
    const montar = (unidade) => montarReceita(entrada([
      { produto: codigo, dose: { valor: '1', unidade }, viaAdministracao: 23, posologia: { tipo: 'dose_unica' } },
    ])).itens[0];
    const seringa = montar('seringa');
    assert.deepEqual(seringa.erros, [], codigo);
    assert.match(seringa.frase, /Quantidade: 01 seringa\.$/, codigo);
    for (const unidade of ['ml', 'UI']) {
      const mensagem = `Este Produto não se calcula em ${unidade}: escolha outra Unidade de dose.`;
      assert.deepEqual(montar(unidade).erros, [{ campo: 'unidade', mensagem }], `${codigo} em ${unidade}`);
    }
  }
});
