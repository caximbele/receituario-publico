// O modo sem o iSaúde (ADR 0016): o paciente digitado sai no formato do lido pelo Favorito, e só os dados do Prescritor
// e da unidade vão para o navegador e voltam dele.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pacienteDigitado, paraGuardar, lerGuardado } from '../src/sem-o-isaude.js';
import demonstracao from '../dados/demonstracao.js';

const campos = (mais = {}) => ({ nome: '', nascimento: '', sexo: '', cns: '', cpf: '', endereco: '', contato: '', ...mais });

test('paciente digitado no formato do Favorito', () => {
  assert.deepEqual(pacienteDigitado(campos({
    nome: ' Ana Exemplo ', nascimento: '1960-05-10', sexo: 'Feminino', cns: '000000000000000', cpf: '000.000.000-00',
    endereco: 'Rua Imaginária, 200',
  })), {
    nome: 'Ana Exemplo', nascimento: '1960-05-10', sexo: 'Feminino', cns: '000 0000 0000 0000', cpf: '000.000.000-00',
    endereco: 'Rua Imaginária, 200', contato: '',
  });
});

test('data que não existe fica em branco', () => {
  assert.equal(pacienteDigitado(campos({ nascimento: '2026-02-30' })).nascimento, '');
  assert.equal(pacienteDigitado(campos()).nascimento, '');
  assert.equal(pacienteDigitado(campos({ nascimento: '2099-01-01' })).nascimento, '2099-01-01');
});

test('ida e volta do guardado', () => {
  assert.deepEqual(lerGuardado(paraGuardar(demonstracao)),
    { prescritor: demonstracao.prescritor, unidade: demonstracao.unidade });
});

test('nada do paciente é guardado', () => {
  const guardado = JSON.parse(paraGuardar({ ...demonstracao, paciente: demonstracao.pacientes[0] }));
  assert.deepEqual(Object.keys(guardado), ['prescritor', 'unidade']);
  const comExtra = paraGuardar({ prescritor: demonstracao.prescritor, unidade: { ...demonstracao.unidade, extra: 'x' } });
  assert.equal('extra' in lerGuardado(comExtra).unidade, false);
});

test('guardado estragado é ignorado', () => {
  const valido = JSON.parse(paraGuardar(demonstracao));
  const estragado = (mudar) => JSON.stringify(mudar(structuredClone(valido)));
  for (const texto of [null, '{', '[]', '{"prescritor":{}}',
    estragado((g) => { g.unidade.cabecalho = 'texto'; return g; }),
    estragado((g) => { g.prescritor.numero = 5; return g; })]) {
    assert.equal(lerGuardado(texto), null, String(texto));
  }
});
