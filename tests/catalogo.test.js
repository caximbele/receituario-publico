// As linhas do catálogo que a Montagem recusava pela Unidade de fornecimento, corrigidas por script e conferidas no
// CATMAT (ADR 0014).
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
const montar = (item) => montarReceita(entrada([item])).itens[0];
const produto = (codigo) => catalogo.find((p) => p.codigo === codigo);
const INTRAMUSCULAR = 14;
const INTRAVENOSA = 17;

test('os códigos do catálogo são únicos', () => {
  assert.equal(new Set(catalogo.map((p) => p.codigo)).size, catalogo.length);
});

// As cópias da decisão 3 do plano, com o diclofenaco 75 mg/ml, e as que a correção revelou (decisão 4).
const TIRADOS = [
  'BR0267310', 'BR0411397', 'BR3933803', 'BR337457-1', 'BR337457-2', 'BR0273430', 'BR0271877', 'BR0308890', 'BR0271004',
  'BR0268296', 'BR0305428-2', 'BR0274467-2', 'BR0395728-3',
];
test('as linhas da decisão 3 saíram do catálogo', () => {
  assert.deepEqual(catalogo.filter((p) => TIRADOS.includes(p.codigo)).map((p) => p.codigo), []);
});

// As linhas que a pesquisa no CATMAT não confirmou, na ordem do catálogo: continuam recusadas (ADR 0014).
const NAO_CONFIRMADOS = [
  'BR0268377', 'BR0276823', 'BR0340320', 'BR0340319', 'BR0392762', 'BR0368779', 'BR0272568-1', 'BR0339979', 'BR0342680',
];
test('nenhum Produto é recusado pela Unidade de fornecimento, salvo os não confirmados', () => {
  const recusados = catalogo.filter((p) => montar({
    produto: p.codigo, dose: { valor: '1', unidade: unidadesDeDose(p)[0] ?? 'ml' }, viaAdministracao: 0, posologia: { tipo: 'dose_unica' },
  }).erros.some((e) => e.campo === 'produto' && e.mensagem.includes('Unidade de fornecimento')));
  assert.deepEqual(recusados.map((p) => p.codigo), NAO_CONFIRMADOS);
});

// A IM e a EV têm o mesmo princípio ativo e a mesma concentração: a forma as separa na Frase, e a Renovação devolve
// cada uma na sua via.
function conferirCeftriaxonas(concentracoes, via, outraVia, naForma, naFrase) {
  for (const [codigo, concentracao] of Object.entries(concentracoes)) {
    assert.deepEqual(produto(codigo).viasAdministracao, [via], codigo);
    const item = { produto: codigo, dose: { valor: '1', unidade: 'frasco-ampola' }, viaAdministracao: via, posologia: { tipo: 'dose_unica' } };
    const montada = montarReceita(entrada([item]));
    const { erros, frase, tipoDeReceita } = montada.itens[0];
    assert.deepEqual(erros, [], codigo);
    assert.equal(frase, `Ceftriaxona sódica ${concentracao} — pó para solução injetável ${naForma}. Aplicar 01 frasco-ampola `
      + `por via ${naFrase}, dose única. Quantidade: 01 frasco-ampola.`);
    assert.equal(tipoDeReceita, 'Receituário de antimicrobiano', codigo);
    const renovado = renovar(textoParaColar(montada), entrada([])).itens[0];
    assert.equal(renovado.produto, codigo);
    assert.equal(montar(renovado).frase, frase, codigo);
    assert.deepEqual(montar({ ...item, viaAdministracao: outraVia }).erros,
      [{ campo: 'viaAdministracao', mensagem: 'Via de administração não permitida para este Produto.' }], codigo);
  }
}

test('ceftriaxona IM só pela via intramuscular', () => {
  conferirCeftriaxonas({ BR0294097: '250 mg', BR0268417: '500 mg', BR0268415: '1 g' }, INTRAMUSCULAR, INTRAVENOSA, 'im', 'intramuscular');
});

test('ceftriaxona EV só pela via intravenosa', () => {
  conferirCeftriaxonas({ BR0294096: '250 mg', BR0268416: '500 mg', BR0268414: '1 g' }, INTRAVENOSA, INTRAMUSCULAR, 'ev', 'intravenosa');
});

test('hidroxocobalamina 2,5 mg/ml em ampola de 2 ml', () => {
  const { erros, frase } = montar({
    produto: 'BR0271651', dose: { valor: '1', unidade: 'ampola' }, viaAdministracao: INTRAMUSCULAR, posologia: { tipo: 'dose_unica' },
  });
  assert.deepEqual(erros, []);
  assert.equal(frase, 'Cloridrato de hidroxocobalamina 2,5 mg/ml — solução injetável. Aplicar 01 ampola por via intramuscular, '
    + 'dose única. Quantidade: 01 ampola de 2 ml.');
});

// As apresentações do mesmo item do CATMAT ficam, cada uma com a sua Unidade de fornecimento, quando as compras do item
// a usam (decisão do Prescritor de 06/12/2026): as 4 seringas de paliperidona, e a Renovação devolve a da Receita.
test('paliperidona nas 4 seringas', () => {
  const seringas = { 'BR0411397-1': 1, 'BR0411397-2': 1.5, 'BR0411397-3': 0.75, 'BR0411397-4': 0.5 };
  for (const [codigo, ml] of Object.entries(seringas)) {
    assert.deepEqual(produto(codigo).fornecimento, { tipo: 'seringa', conteudo: ml, unidade: 'ml' }, codigo);
  }
  const item = { produto: 'BR0411397-3', dose: { valor: '1', unidade: 'seringa' }, viaAdministracao: INTRAMUSCULAR, posologia: { tipo: 'dose_unica' } };
  const montada = montarReceita(entrada([item]));
  assert.equal(montada.itens[0].frase, 'Palmitato de paliperidona 100 mg/ml — suspensão injetável de liberação prolongada. '
    + 'Aplicar 01 seringa por via intramuscular, dose única. Quantidade: 01 (uma) seringa de 0,75 ml.');
  assert.equal(renovar(textoParaColar(montada), entrada([])).itens[0].produto, 'BR0411397-3');
});
