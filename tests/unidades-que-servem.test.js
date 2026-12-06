// A lista de Unidade de dose da tela mostra só as Unidades de dose que servem ao Produto: as que a Montagem aceita
// (decisão do Prescritor de 04/12/2026). O texto livre continua com todas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import catalogo from '../dados/catalogo.js';
import padroes from '../dados/padroes.js';
import demonstracao from '../dados/demonstracao.js';
import { montarReceita, unidadesDeDose, unidadesQueServem, foraDaListaDeGotas } from '../src/montagem.js';

const produto = (codigo) => catalogo.find((p) => p.codigo === codigo);

const CASOS = [
  ['benzatina só em frasco-ampola', 'BR0270612', ['frasco-ampola']],
  ['ampola de dipirona em ml e ampola', 'BR0268252', ['ml', 'ampola']],
  ['insulina regular em frasco-ampola', 'BR0271154-1', ['ml', 'frasco-ampola', 'UI']],
  ['enoxaparina em ml e seringa', 'BR0272645', ['ml', 'seringa']],
  ['penicilina potássica sem conversão', 'BR0270616', ['ml', 'UI']],
  ['comprimido', 'BR0267203', ['comprimido']],
  ['Produto recusado pela forma', 'BR0267256', []],
];
for (const [nome, codigo, esperado] of CASOS) {
  test(nome, () => assert.deepEqual(unidadesQueServem(produto(codigo)), esperado));
}

// Na tela, o ml que sobra sozinho do líquido oral fora da lista curada de gotas não vem escolhido (decisão do
// Prescritor de 06/12/2026).
test('sulfato ferroso fora da lista curada de gotas', () => {
  const sulfatoFerroso = produto('BR0292345');
  assert.deepEqual(unidadesQueServem(sulfatoFerroso), ['ml']);
  assert.equal(foraDaListaDeGotas(sulfatoFerroso), true);
  // A dipirona em gotas, da lista curada, o colírio de tobramicina e a benzatina.
  for (const codigo of ['BR0267205-1', 'BR0271581', 'BR0270612']) assert.equal(foraDaListaDeGotas(produto(codigo)), false, codigo);
});

// O clique no Padrão não pode preencher uma Unidade de dose que a lista não tem.
test('a Unidade de dose de cada Padrão está na lista', () => {
  for (const { nome, item } of padroes) assert.ok(unidadesQueServem(produto(item.produto)).includes(item.dose.unidade), nome);
});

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
const montar = (p, unidade) => montarReceita(entrada([
  { produto: p.codigo, dose: { valor: '1', unidade }, viaAdministracao: 0, posologia: { tipo: 'dose_unica' } },
])).itens[0];
const naoRecusados = catalogo.filter((p) => !montar(p, unidadesDeDose(p)[0] ?? 'ml').erros.some((e) => e.campo === 'produto'));

test('todo Produto que a Montagem não recusa tem uma Unidade de dose', () => {
  assert.deepEqual(naoRecusados.filter((p) => !unidadesQueServem(p).length).map((p) => p.codigo), []);
});

// A lista e a Montagem não podem divergir: a Unidade de dose fora da lista dá erro, e a da lista, não.
test('a lista é a das Unidades de dose que a Montagem aceita', () => {
  for (const p of naoRecusados) {
    const aceitas = unidadesDeDose(p).filter((u) => !montar(p, u).erros.some((e) => e.campo === 'unidade'));
    assert.deepEqual(unidadesQueServem(p), aceitas, p.codigo);
  }
});
