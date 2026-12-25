// O modo sem o iSaúde (ADR 0016): com o iSaúde fora do ar, o Prescritor digita o paciente, e os dados dele e da unidade
// ficam guardados no navegador. O paciente nunca é guardado: paraGuardar só leva o Prescritor e a unidade.
import { dataExiste } from './datas.js';
import { CHAVES, soTextos, soAs, mascararCns } from './mensagem.js';

export const CHAVE_GUARDADA = 'receituario.semOIsaude';

// O paciente no formato de pacienteDoLido. A data chega do <input type="date">, em AAAA-MM-DD.
export function pacienteDigitado(campos) {
  const [nome, nascimento, sexo, cns, cpf, endereco, contato] = ['nome', 'nascimento', 'sexo', 'cns', 'cpf', 'endereco', 'contato']
    .map((k) => campos[k].trim());
  return {
    nome,
    nascimento: /^\d{4}-\d{2}-\d{2}$/.test(nascimento) && dataExiste(nascimento) ? nascimento : '',
    sexo,
    cns: mascararCns(cns),
    cpf,
    endereco,
    contato,
  };
}

const soOConhecido = ({ prescritor, unidade }) => ({
  prescritor: soAs(prescritor, CHAVES.prescritor),
  unidade: { ...soAs(unidade, CHAVES.unidade), cabecalho: [...unidade.cabecalho] },
});

export const paraGuardar = (dados) => JSON.stringify(soOConhecido(dados));

// O que está no navegador é dado de fora: passa pela conferência da mensagem do Favorito, e o que não confere é null.
export function lerGuardado(texto) {
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    return null;
  }
  const { prescritor, unidade } = dados ?? {};
  const confere = soTextos(prescritor, CHAVES.prescritor) && soTextos(unidade, CHAVES.unidade)
    && Array.isArray(unidade.cabecalho) && unidade.cabecalho.every((linha) => typeof linha === 'string');
  return confere ? soOConhecido(dados) : null;
}
