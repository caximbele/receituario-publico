// A tela do Receituário, em JavaScript puro (spec da Fase 2, seção 2). Ela guarda a lista de itens e as linhas coladas
// que não voltaram, chama a Montagem da Receita a cada mudança e redesenha o formulário, a lista e a barra. Nenhuma
// regra de cálculo, Frase ou separação fica aqui: elas estão em src/. Nada do paciente sai da memória: sem armazenamento do navegador, sem URL e sem arquivo.
// Só o modo sem o iSaúde guarda no navegador, e só os dados do Prescritor e da unidade (ADR 0016).
import {
  montarReceita, dadosQueFaltam, unidadesQueServem, unidadeEmBranco, viasPermitidas, viaPrincipal, temDuracao, notificacao, CONDICOES_SE_NECESSARIO, TODAS_AS_VIAS,
  UNIDADES_DE_DOSE_DO_TEXTO_LIVRE, UNIDADES_DE_FORNECIMENTO_DO_TEXTO_LIVRE, NOMES_DOS_TIPOS_DE_RECEITA,
} from './src/montagem.js';
import { VIAS_DE_ADMINISTRACAO } from './src/produto.js';
import { buscarProdutos, descreverProduto, buscarPadroes } from './src/busca.js';
import { idade } from './src/datas.js';
import { textoParaColar } from './src/texto-para-colar.js';
import { renovar } from './src/renovacao.js';
import { folhasDoImpresso } from './impresso.js';
import { nomeDosItens } from './src/texto.js';
import { ORIGEM_DO_ISAUDE, doIsaude, lerMensagem } from './src/mensagem.js';
import { quadroDosPadroes } from './src/padroes.js';
import { CHAVE_GUARDADA, paraGuardar, lerGuardado, pacienteDigitado } from './src/sem-o-isaude.js';
import catalogo from './dados/catalogo.js';
import configuracao from './dados/configuracao.js';
import demonstracao from './dados/demonstracao.js';
import padroes from './dados/padroes.js';
import viasPrincipais from './dados/vias-principais.js';

const $ = (id) => document.getElementById(id);
const form = $('item');
const campoProduto = $('produto');
const listaDeProdutos = $('lista-produtos');

function hoje() {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

function paragrafo(classe, texto) {
  const p = document.createElement('p');
  p.className = classe;
  p.textContent = texto;
  return p;
}

// Os botões de uma linha da lista, como "editar" e "tirar": [ação, rótulo para o leitor de tela].
function acoes(posicao, ...botoes) {
  const p = document.createElement('p');
  p.className = 'acoes';
  for (const [acao, rotulo] of botoes) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'botao';
    botao.dataset.acao = acao;
    botao.dataset.posicao = String(posicao);
    botao.textContent = acao;
    botao.setAttribute('aria-label', rotulo);
    p.append(botao, ' ');
  }
  return p;
}

const contagem = (n, um, varios) => (n === 1 ? `1 ${um}` : `${n} ${varios}`);
// "Bloqueio (itens 2 e 3): Receituário de Controle Especial exige CPF."
const textoDoBloqueio = ({ itens: posicoes, mensagem }) => `Bloqueio (${nomeDosItens(posicoes)}): ${mensagem}`;

// O que o Favorito mandou, já conferido por lerMensagem: { paciente, prescritor, unidade, lidoEm }, ou null.
let recebido = null;
// O modo sem o iSaúde (ADR 0016): o Prescritor e a unidade guardados neste navegador, ou null. O localStorage pode estar
// bloqueado ou cheio: aí os dados valem só na memória da página, até ela fechar.
let guardado = null;
// O quadro dos dados do Prescritor aberto por "Trocar seus dados", com dados já guardados.
let trocandoMeusDados = false;

// O modo sem o iSaúde (ADR 0016): só com a página aberta direto, nunca pelo Favorito.
const semOIsaude = () => !recebido && $('modo').value === 'sem-o-isaude';
const CAMPOS_DO_PACIENTE = ['nome', 'nascimento', 'sexo', 'cns', 'cpf', 'endereco', 'contato'];

// O único lugar de onde vêm o paciente, o Prescritor e a unidade: do Favorito, pelo postMessage, ou, com a página
// aberta direto, do modo sem o iSaúde, com o paciente digitado e os dados guardados, ou da demonstração, com o
// paciente fictício escolhido no topo.
function atendimento() {
  if (recebido) return { ...recebido, demonstracao: false };
  if (semOIsaude()) {
    return {
      paciente: pacienteDigitado(Object.fromEntries(CAMPOS_DO_PACIENTE.map((k) => [k, $(`digitado.${k}`).value]))),
      prescritor: guardado?.prescritor ?? {},
      unidade: guardado?.unidade ?? { cabecalho: [] },
      demonstracao: false,
    };
  }
  const paciente = demonstracao.pacientes.find((p) => p.id === $('paciente-ficticio').value) ?? {};
  return { paciente, prescritor: demonstracao.prescritor, unidade: demonstracao.unidade, demonstracao: true };
}

// A lista de itens, no formato da entrada da montarReceita: a única coisa que a tela guarda.
const itens = [];
let editando = null; // a posição do item que está no formulário, ou null para um item novo
let escolhido = null; // o Produto escolhido na busca
// O Produto das opções em tela e a Via que ele tinha, para reescolher o mesmo Produto, ou marcar e desmarcar "Fora do
// catálogo", não trocar a Via (revisão de código de 07/12/2026).
let opcoesDe = null;
let viaGuardada = { produto: null, valor: '' };
// O formulário veio de um Padrão ou de um item da lista: trocar o Produto deixa a Via em "Escolha", como antes da Via
// principal, para a Via deles não mudar sem o Prescritor ver (revisão de código de 07/12/2026).
let doPadraoOuItem = false;
// O erro de um campo só aparece depois que ele muda, ou depois que se tenta acrescentar o item.
const tocados = new Set();
let tentou = false;
// As linhas coladas em Renovar que não voltaram, { texto, motivo }, até o Prescritor descartá-las.
const naoReconhecidas = [];
// O último texto copiado: o "Copiado" sai quando o Texto para colar da lista deixa de ser ele.
let copiado = null;
// Os itens desmarcados na lista: ficam fora da prévia, do impresso e do Texto para colar, para a Receita sair em partes.
const foraDaImpressao = new WeakSet();
// As posições dos itens desmarcados, a partir de 0.
const desmarcados = () => itens.flatMap((item, i) => (foraDaImpressao.has(item) ? [i] : []));

const montar = (lista) => montarReceita({ ...atendimento(), itens: lista, emissao: hoje(), catalogo, configuracao });

// A Montagem só dos itens marcados para sair, com as posições de volta às da lista inteira, para os bloqueios e os
// avisos falarem do "item 3" que a lista mostra. Cada Receita numera os seus itens a partir de 1, como sempre.
// comErro traz as posições dos itens marcados que estão com erro: a Montagem os deixa fora das Receitas, e o impresso
// não pode sair sem eles sem o Prescritor saber. todos é a Montagem da lista inteira, quando quem chama já a tem: sem
// item desmarcado, ela é a do que sai, e não se monta de novo.
function montarOQueSai(todos = null) {
  const posicoes = itens.flatMap((item, i) => (foraDaImpressao.has(item) ? [] : [i]));
  const resultado = todos && posicoes.length === itens.length ? todos : montar(posicoes.map((i) => itens[i]));
  const naLista = (x) => ({ ...x, itens: x.itens.map((i) => posicoes[i]) });
  return {
    ...resultado,
    comErro: posicoes.filter((_, k) => resultado.itens[k].erros.length),
    alertas: resultado.alertas.map(naLista),
    bloqueios: resultado.bloqueios.map(naLista),
    receitas: resultado.receitas.map((r) => ({ ...r, itens: r.itens.map((i) => ({ ...i, item: posicoes[i.item] })) })),
  };
}

// Os parâmetros de cada tipo de Posologia: o nome na Montagem → o id do campo. Cada tipo tem os seus campos, escondidos
// quando o tipo é outro, e por isso o Tab só passa pelos campos do tipo escolhido. A fracionada é a Posologia por Turno
// sem o Turno escolhido, com a Dose de cada Turno.
const PARAMETROS = {
  vezes_ao_dia: { vezes: 'vezes' },
  intervalo_horas: { horas: 'horas' },
  por_turno: { turno: 'turno' },
  fracionada: { manha: 'dose-manha', tarde: 'dose-tarde', noite: 'dose-noite' },
  vezes_por_semana: { vezes: 'vezes-semana' },
  vezes_por_mes: { vezes: 'vezes-mes' },
  dias_alternados: { aCadaDias: 'aCadaDias' },
  se_necessario: { sintoma: 'sintoma', horas: 'horas-minimas', maximoPorDia: 'maximoPorDia' },
  dose_unica: {},
  etapas: {},
};
// O número de cada Posologia da Etapa vai num campo só, "etapas[i].numero": o nome dele na Montagem e o rótulo.
const NUMERO_DA_ETAPA = {
  vezes_ao_dia: ['vezes', 'Vezes ao dia'],
  intervalo_horas: ['horas', 'A cada quantas horas'],
  vezes_por_semana: ['vezes', 'Vezes por semana'],
  vezes_por_mes: ['vezes', 'Vezes por mês'],
  dias_alternados: ['aCadaDias', 'A cada quantos dias'],
};
// shortcut: o item com mais Etapas, que só a Renovação traria, perde as de depois da 6ª ao ser editado; aumentar aqui.
const MAXIMO_DE_ETAPAS = 6;
const idDoCampo = (campo) => PARAMETROS[$('posologia').value][campo] ?? campo.replace(/\.(vezes|horas|aCadaDias)$/, '.numero');
const etapa = (i, campo) => $(`etapas[${i}].${campo}`);
const quantasEtapas = () => Number($('numero-de-etapas').value);
const foraDoCatalogo = () => $('foraDoCatalogo').checked;
// O Medicamento é a busca, ou o texto, fora do catálogo.
const focarMedicamento = () => (foraDoCatalogo() ? $('textoLivre') : campoProduto).focus();

// Duas linhas: de quem é a Receita e, depois, quando foi lida, quem prescreve e em que unidade.
function mostrarTopo() {
  const { paciente, prescritor, unidade, lidoEm, demonstracao: demo } = atendimento();
  const { nome, conselho, numero, uf } = prescritor;
  const hora = lidoEm && new Date(lidoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const linha = (partes) => partes.filter(Boolean).join(' · ');
  $('topo-paciente').textContent = linha([paciente.nome || 'Paciente sem nome', idade(paciente.nascimento, hoje()), paciente.cns && `CNS ${paciente.cns}`]);
  $('topo-atendimento').textContent = linha([
    hora && `Lido do iSaúde às ${hora}`,
    [nome, conselho && numero && uf && `${conselho}-${uf} ${numero}`].filter(Boolean).join(', '),
    unidade.nome,
  ]);
  $('selo').hidden = !demo;
  $('bloco-paciente-ficticio').hidden = !demo;
  $('bloco-modo').hidden = Boolean(recebido);
  $('quadro-paciente').hidden = !semOIsaude();
  // O quadro dos dados do Prescritor abre sem nada guardado, ou com "Trocar seus dados".
  $('quadro-meus-dados').hidden = !semOIsaude() || (Boolean(guardado) && !trocandoMeusDados);
  $('trocar-meus-dados').hidden = !semOIsaude() || !$('quadro-meus-dados').hidden;
  const { mostrar, alerta } = quadroDosPadroes(paciente.nascimento, hoje());
  $('quadro-padroes').hidden = !mostrar;
  $('alerta-padroes').textContent = alerta ?? '';
}

// Um quadro por Grupo, na ordem de dados/padroes.js, com um botão por Padrão.
function montarPadroes() {
  const grupos = new Map();
  padroes.forEach(({ grupo, nome }, i) => {
    if (!grupos.has(grupo)) {
      const quadro = document.createElement('fieldset');
      const legenda = document.createElement('legend');
      const botoes = document.createElement('div');
      legenda.textContent = grupo;
      botoes.className = 'atalhos';
      quadro.append(legenda, botoes);
      $('grupos-padroes').append(quadro);
      grupos.set(grupo, botoes);
    }
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.dataset.padrao = String(i);
    botao.textContent = nome;
    grupos.get(grupo).append(botao);
  });
}

// O Padrão entra como item novo, como depois do Esc: a edição em curso fica sem gravar. A cópia impede que mexer no
// formulário mude a lista de Padrões. O foco vai para a Dose, ou para a Posologia quando a Dose é por Etapa, e o Enter
// acrescenta o item.
function usarPadrao(indice) {
  editando = null;
  tentou = false;
  tocados.clear();
  fecharBusca();
  preencher(structuredClone(padroes[indice].item));
  atualizar();
  ($('bloco-dose').hidden ? $('posologia') : $('dose')).focus();
}

// Escolhido o Produto, a Unidade de dose e a Via de administração vêm preenchidas quando há uma só opção, salvo com
// emBranco. Com mais de uma, ficam em branco: uma Unidade de dose errada, como gota no lugar de ml, é uma Dose errada.
// A Via principal da bula, depois, é escolhida em opcoesDoProduto.
function preencherOpcoes(select, opcoes, emBranco = false) {
  const branco = opcoes.length === 1 && !emBranco ? [] : [new Option('Escolha', '')];
  select.replaceChildren(...branco, ...opcoes.map(([valor, texto]) => new Option(texto, valor)));
}

// Do Produto, só as Unidades de dose que servem a ele (decisão do Prescritor de 04/12/2026); fora do catálogo, todas as
// Unidades de dose e Vias de administração.
function opcoesDoProduto() {
  const livre = foraDoCatalogo();
  if (opcoesDe) viaGuardada = { produto: opcoesDe, valor: $('viaAdministracao').value };
  const unidades = livre ? UNIDADES_DE_DOSE_DO_TEXTO_LIVRE : escolhido ? unidadesQueServem(escolhido) : [];
  const vias = livre ? TODAS_AS_VIAS : escolhido ? viasPermitidas(escolhido) : [];
  // O ml do líquido oral fora da lista curada de gotas e o da insulina não vêm escolhidos, mesmo sozinhos: a Dose pensada
  // em gotas ou em UI sairia em ml (decisões do Prescritor de 06 e 07/12/2026).
  preencherOpcoes($('unidade'), unidades.map((u) => [u, u]), escolhido && unidadeEmBranco(escolhido, viasPrincipais));
  preencherOpcoes($('viaAdministracao'), vias.map((v) => [v, VIAS_DE_ADMINISTRACAO[v].nome]));
  // A Via principal da bula já vem escolhida, e o Prescritor a confere (ADR 0015). O mesmo Produto mantém a Via que
  // tinha, e o Produto trocado num Padrão ou num item fica em "Escolha". O item e o Padrão trazem a deles, que
  // preencher() põe depois.
  opcoesDe = livre ? null : escolhido;
  if (!opcoesDe) return;
  if (opcoesDe === viaGuardada.produto && viaGuardada.valor !== '') $('viaAdministracao').value = viaGuardada.valor;
  else if (!doPadraoOuItem) {
    const principal = viaPrincipal(opcoesDe, viasPrincipais);
    if (principal !== null) $('viaAdministracao').value = String(principal);
  }
}

// Mostra só os campos do tipo de Posologia escolhido e das Etapas em uso. A dose única não tem duração nem Uso
// contínuo, e o Uso contínuo troca a duração pelo Período de dispensação. Na fracionada e nas Etapas, a Dose do item
// não entra, e nas Etapas, nem a Quantidade a dispensar do item.
function mostrarCampos() {
  const tipo = $('posologia').value;
  const continuo = $('usoContinuo').checked;
  const comDuracao = temDuracao(tipo);
  const livre = foraDoCatalogo();
  for (const el of form.querySelectorAll('[data-posologia]')) el.hidden = el.dataset.posologia !== tipo;
  for (const opcao of $('posologia').options) opcao.disabled = continuo && !temDuracao(opcao.value);
  $('bloco-uso-continuo').hidden = !comDuracao;
  $('atalhos-duracao').hidden = !comDuracao;
  $('bloco-duracao').hidden = !comDuracao || continuo;
  $('bloco-periodo').hidden = !comDuracao || !continuo;
  $('bloco-dose').hidden = tipo === 'fracionada' || tipo === 'etapas';
  $('bloco-quantidade').hidden = tipo === 'etapas';
  $('bloco-produto').hidden = livre;
  $('bloco-texto-livre').hidden = !livre;
  $('bloco-fornecimento').hidden = !livre;
  $('bloco-tipo-de-receita').hidden = !livre;
  [...$('etapas').children].forEach((el, i) => {
    el.hidden = i >= quantasEtapas();
    el.querySelector('label[for$=".numero"]').textContent = NUMERO_DA_ETAPA[etapa(i, 'posologia').value][1];
  });
}

// As Etapas em uso, no formato da Montagem.
function etapasDigitadas() {
  return Array.from({ length: quantasEtapas() }, (_, i) => {
    const valor = (campo) => etapa(i, campo).value;
    const tipo = valor('posologia');
    return {
      dose: valor('dose'),
      posologia: { tipo, [NUMERO_DA_ETAPA[tipo][0]]: valor('numero') },
      duracao: { valor: valor('duracao'), unidade: valor('duracao-unidade') },
      quantidadeDispensar: valor('quantidadeDispensar'),
    };
  });
}

// O item do formulário, no formato da entrada da montarReceita. O Período de dispensação e a Quantidade a dispensar
// em branco valem o padrão e a sugerida; o número digitado é o Ajuste manual.
function rascunho() {
  const tipo = $('posologia').value;
  return {
    ...(foraDoCatalogo()
      ? { textoLivre: $('textoLivre').value, unidadeFornecimento: $('unidadeFornecimento').value, tipoDeReceita: $('tipoDeReceita').value }
      : { produto: escolhido?.codigo ?? '' }),
    dose: { valor: $('dose').value, unidade: $('unidade').value },
    viaAdministracao: $('viaAdministracao').value === '' ? null : Number($('viaAdministracao').value),
    posologia: {
      tipo: tipo === 'fracionada' ? 'por_turno' : tipo,
      ...Object.fromEntries(Object.entries(PARAMETROS[tipo]).map(([campo, id]) => [campo, $(id).value])),
      ...(tipo === 'etapas' ? { etapas: etapasDigitadas() } : {}),
    },
    usoContinuo: $('usoContinuo').checked,
    duracao: { valor: $('duracao').value, unidade: $('duracao-unidade').value },
    periodoDispensacao: $('periodoDispensacao').value,
    quantidadeDispensar: $('quantidadeDispensar').value,
    recomendacoes: $('recomendacoes').value,
    inicio: $('inicio').value,
    justificativa: $('justificativa').value,
  };
}

// Põe no formulário um item da lista, para editá-lo.
function preencher(item) {
  doPadraoOuItem = true;
  form.reset();
  const valor = (v) => (v === undefined || v === null ? '' : String(v));
  $('foraDoCatalogo').checked = item.textoLivre !== undefined && item.textoLivre !== null;
  $('textoLivre').value = valor(item.textoLivre);
  $('unidadeFornecimento').value = valor(item.unidadeFornecimento);
  // O item sem a escolha é da Receita simples, a 1ª opção.
  $('tipoDeReceita').value = item.tipoDeReceita ?? NOMES_DOS_TIPOS_DE_RECEITA[0];
  escolhido = catalogo.find((p) => p.codigo === item.produto) ?? null;
  campoProduto.value = escolhido ? descreverProduto(escolhido).rotulo : '';
  opcoesDoProduto();
  $('dose').value = valor(item.dose?.valor);
  $('unidade').value = valor(item.dose?.unidade);
  $('viaAdministracao').value = valor(item.viaAdministracao);
  const { posologia } = item;
  const tipo = posologia.tipo === 'por_turno' && !Object.hasOwn(posologia, 'turno') ? 'fracionada' : posologia.tipo;
  $('posologia').value = tipo;
  for (const [campo, id] of Object.entries(PARAMETROS[tipo] ?? {})) $(id).value = valor(posologia[campo]);
  const etapas = (posologia.etapas ?? []).slice(0, MAXIMO_DE_ETAPAS);
  if (etapas.length >= 2) $('numero-de-etapas').value = String(etapas.length);
  etapas.forEach((e, i) => {
    etapa(i, 'dose').value = valor(e.dose);
    etapa(i, 'posologia').value = e.posologia.tipo;
    etapa(i, 'numero').value = valor(e.posologia[NUMERO_DA_ETAPA[e.posologia.tipo][0]]);
    etapa(i, 'duracao').value = valor(e.duracao?.valor);
    etapa(i, 'duracao-unidade').value = e.duracao?.unidade ?? 'dia';
    etapa(i, 'quantidadeDispensar').value = valor(e.quantidadeDispensar);
  });
  $('usoContinuo').checked = Boolean(item.usoContinuo);
  $('duracao').value = valor(item.duracao?.valor);
  $('duracao-unidade').value = item.duracao?.unidade ?? 'dia';
  for (const id of ['periodoDispensacao', 'quantidadeDispensar', 'recomendacoes', 'inicio', 'justificativa']) $(id).value = valor(item[id]);
}

// As mensagens do item, cada uma no campo dela: os erros (só dos campos tocados), a interpretação da Dose, os alertas
// e os bloqueios. O que não é de nenhum campo vai embaixo do formulário.
function mostrarMensagens(item, gerais, bloqueios) {
  const porCaixa = new Map([...form.querySelectorAll('.msgs')].map((el) => [el, []]));
  // O bloqueio sem campo é o da Notificação de Receita, que é do Produto.
  const caixa = (campo) => $(`msgs-${idDoCampo(campo ?? 'produto')}`) ?? $('msgs-geral');
  const por = (campo, classe, texto) => porCaixa.get(caixa(campo)).push([classe, texto]);
  for (const e of item.erros) if (tentou || tocados.has(idDoCampo(e.campo))) por(e.campo, 'erro', `Erro: ${e.mensagem}`);
  // Na fracionada e nas Etapas, a Dose do item está escondida, e a interpretação das Doses vai na Posologia.
  if (item.dose) por($('bloco-dose').hidden ? 'posologia' : 'dose', 'ajuda', `Interpretação: ${item.dose.interpretacao}`);
  for (const a of item.alertas) por(a.campo, 'alerta', `Alerta: ${a.mensagem}`);
  for (const a of gerais) porCaixa.get($('msgs-geral')).push(['alerta', `Alerta: ${a.mensagem}`]);
  for (const b of bloqueios) por(b.campo, 'erro', `Bloqueio: ${b.mensagem}`);
  for (const [el, mensagens] of porCaixa) {
    el.replaceChildren(...mensagens.map(([classe, texto]) => paragrafo(classe, texto)));
    $(el.id.replace('msgs-', ''))?.setAttribute('aria-invalid', String(mensagens.some(([classe]) => classe === 'erro')));
  }
}

// As Frases numeradas, na ordem de entrada, cada uma com o alerta e o bloqueio dela, em texto, e os botões.
function mostrarLista({ itens: montados, alertas, bloqueios }) {
  $('itens').replaceChildren(...montados.map((item, i) => {
    const doItem = (lista) => lista.filter((x) => x.itens.includes(i));
    const sai = !foraDaImpressao.has(itens[i]);
    const li = document.createElement('li');
    li.classList.toggle('em-edicao', i === editando);
    li.classList.toggle('fora-da-impressao', !sai);
    li.append(
      paragrafo('frase', `${item.frase ?? 'Item incompleto: use editar para corrigi-lo.'}${i === editando ? ' (em edição no formulário)' : ''}${sai ? '' : ' (fora desta impressão)'}`),
      ...item.erros.map((e) => paragrafo('erro', `Erro: ${e.mensagem}`)),
      ...[...item.alertas, ...doItem(alertas)].map((a) => paragrafo('alerta', `Alerta: ${a.mensagem}`)),
      ...doItem(bloqueios).map((b) => paragrafo('erro', `Bloqueio: ${b.mensagem}`)),
    );
    // A caixa que põe o item nesta impressão, ou o deixa para outra.
    const caixa = Object.assign(document.createElement('input'), { type: 'checkbox', checked: sai });
    caixa.dataset.posicao = String(i);
    caixa.setAttribute('aria-label', `Imprimir o item ${i + 1}`);
    const rotulo = document.createElement('label');
    rotulo.append(caixa, 'imprimir');
    const botoes = acoes(i, ['editar', `Editar o item ${i + 1}`], ['tirar', `Tirar o item ${i + 1}`]);
    botoes.prepend(rotulo, ' ');
    li.append(botoes);
    return li;
  }));
  $('sem-itens').hidden = montados.length > 0;
  // A caixa de todos: marcada com todos os itens marcados, e no meio-termo com só uma parte deles.
  const marcados = itens.filter((item) => !foraDaImpressao.has(item)).length;
  $('bloco-todos').hidden = !itens.length;
  $('imprimir-todos').checked = marcados === itens.length;
  $('imprimir-todos').indeterminate = marcados > 0 && marcados < itens.length;
}

// Por que Imprimir e Copiar texto estão desligados, ou '' quando não estão. Com um bloqueio, não há impresso nem texto.
// O item marcado com erro também desliga: a Montagem o tiraria da Receita, e ela sairia sem ele. Um item salvo ganha erro,
// por exemplo, quando o início digitado fica antes da emissão, com a página aberta de um dia para o outro.
function desligados({ receitas, bloqueios, comErro }) {
  if (comErro.length) {
    return `Imprimir e Copiar texto ficam desligados: ${nomeDosItens(comErro)} ${comErro.length > 1 ? 'estão' : 'está'} com erro. Corrija, tire ou desmarque.`;
  }
  if (bloqueios.length) return 'Imprimir e Copiar texto ficam desligados enquanto houver bloqueio num item marcado para imprimir.';
  if (receitas.length) return '';
  return itens.length
    ? 'Imprimir e Copiar texto ficam desligados: nenhum item está marcado para imprimir.'
    : 'Imprimir e Copiar texto ficam desligados: não há item na lista.';
}

// A barra: as Receitas que vão sair, com os itens marcados, os alertas da lista inteira, os bloqueios dos itens
// marcados, e os botões.
function mostrarBarra(resultado) {
  const { receitas, alertas, bloqueios } = resultado;
  // Com 2 Vias por folha, o Receituário de uma Via só sai em duas vias iguais (impresso.js), e a barra o diz.
  const emDuasVias = (r) => (r.vias.length === 1 && viasPorFolha() === 2 ? ', em 2 vias' : '');
  const saem = receitas.length
    ? `Saem: ${receitas.map((r) => `${r.tipo}, ${contagem(r.itens.length, 'item', 'itens')}${emDuasVias(r)}`).join(' · ')}.`
    : 'Nenhum Receituário sai.';
  const ficam = desmarcados();
  $('receitas-que-saem').textContent = ficam.length ? `${saem} Fora desta impressão: ${nomeDosItens(ficam)}.` : saem;
  $('avisos-da-barra').replaceChildren(
    ...alertas.map((a) => paragrafo('alerta', `Alerta: ${a.mensagem}`)),
    ...bloqueios.map((b) => paragrafo('erro', textoDoBloqueio(b))),
  );
  const motivo = desligados(resultado);
  $('imprimir').disabled = Boolean(motivo);
  $('copiar').disabled = Boolean(motivo);
  $('motivo-desligado').textContent = motivo;
  if (copiado !== null && textoParaColar(resultado) !== copiado) {
    copiado = null;
    $('copiado').textContent = '';
  }
}

// As linhas coladas que não voltaram, cada uma com o motivo, o texto e "descartar".
function mostrarNaoReconhecidas() {
  $('nao-reconhecidas').replaceChildren(...naoReconhecidas.map(({ texto, motivo }, i) => {
    const li = document.createElement('li');
    li.append(paragrafo('alerta', `Não voltou: ${motivo}.`), paragrafo('', texto), acoes(i, ['descartar', `Descartar a linha ${i + 1} que não voltou`]));
    return li;
  }));
}

const viasPorFolha = () => Number($('vias-por-folha').value);

function atualizar() {
  mostrarCampos();
  // O item do formulário vai no lugar dele na lista, porque o alerta de princípio ativo repetido depende dos outros.
  const posicao = editando ?? itens.length;
  const comOItem = montar(itens.toSpliced(posicao, editando === null ? 0 : 1, rascunho()));
  const item = comOItem.itens[posicao];
  const doItem = (lista) => lista.filter((x) => x.itens.includes(posicao));
  mostrarMensagens(item, doItem(comOItem.alertas), doItem(comOItem.bloqueios));
  $('bloco-justificativa').hidden = !item.alertas.some((a) => a.campo === 'justificativa');
  $('periodoDispensacao').placeholder = item.periodoDispensacaoPadrao ?? '';
  // A sugerida de cada Quantidade a dispensar, a do item ou a de cada Etapa, vai no campo dela.
  for (const el of form.querySelectorAll('[id$="quantidadeDispensar"]')) el.placeholder = '';
  for (const q of item.quantidadesSugeridas ?? []) $(q.campo).placeholder = q.sugerida ?? '';
  const ajuda = [item.conta && `Conta: ${item.conta}`, item.notaDaQuantidade, item.outraApresentacao?.texto].filter(Boolean).join(' · ');
  $('ajuda-quantidade').textContent = ajuda;
  $('conta-etapas').textContent = ajuda;
  // Só muda quando a Frase muda, para o leitor de tela não a repetir a cada tecla.
  const frase = item.frase ?? '';
  if ($('frase').textContent !== frase) $('frase').textContent = frase;
  $('titulo-item').textContent = editando === null ? 'Novo item' : `Editando o item ${editando + 1}`;
  $('salvar').textContent = editando === null ? 'Adicionar (Enter)' : 'Gravar (Enter)';
  $('limpar').textContent = editando === null ? 'Limpar (Esc)' : 'Cancelar (Esc)';
  // A lista mostra todos os itens, e o princípio ativo repetido conta também o item desmarcado. A barra é do que sai.
  const resultado = montar(itens);
  mostrarLista(resultado);
  mostrarBarra({ ...montarOQueSai(resultado), alertas: resultado.alertas });
  // A barra pode ter mudado de altura, e o foco costuma andar logo depois.
  medirFolga();
}

// Limpa o formulário para um item novo; na edição, o item da lista fica como estava. O cursor volta ao Medicamento.
function limpar() {
  editando = null;
  tentou = false;
  tocados.clear();
  doPadraoOuItem = false;
  form.reset();
  escolhido = null;
  fecharBusca();
  opcoesDoProduto();
  atualizar();
  focarMedicamento();
}

// O que mudou na lista, só para o leitor de tela (WCAG 4.1.3): o foco volta ao Medicamento, e o item bloqueado não muda
// o resumo da barra. Vai depois do foco, com o resumo e o motivo de Imprimir desligado, como a barra os mostra.
// ponytail: a mesma frase duas vezes seguidas, como gravar de novo o mesmo item, pode não ser relida.
function anunciarLista(acao) {
  $('anuncio-da-lista').textContent = [acao, $('receitas-que-saem').textContent, $('motivo-desligado').textContent].filter(Boolean).join(' ');
}

// Acrescenta o item ou grava a edição. O item com erro não entra: os erros aparecem, e o foco vai para o primeiro. O
// bloqueio não impede: ele aparece na linha do item.
function salvar() {
  const entrada = rascunho();
  const [{ erros }] = montar([entrada]).itens;
  if (erros.length) {
    tentou = true;
    atualizar();
    ($(idDoCampo(erros[0].campo)) ?? campoProduto).focus();
    return;
  }
  const acao = editando === null ? `Item ${itens.length + 1} acrescentado à lista.` : `Item ${editando + 1} gravado.`;
  if (editando === null) itens.push(entrada);
  else {
    // O item editado continua fora da impressão, se estava.
    if (foraDaImpressao.delete(itens[editando])) foraDaImpressao.add(entrada);
    itens[editando] = entrada;
  }
  limpar();
  anunciarLista(acao);
}

function editar(posicao) {
  editando = posicao;
  tentou = false;
  tocados.clear();
  preencher(itens[posicao]);
  atualizar();
  focarMedicamento();
}

// Tirar o item em edição deixa o formulário com ele, como um item novo, que pode ser acrescentado de volta.
function tirar(posicao) {
  itens.splice(posicao, 1);
  if (editando === posicao) editando = null;
  else if (editando !== null && posicao < editando) editando -= 1;
  atualizar();
  focarMedicamento();
  anunciarLista(`Item ${posicao + 1} tirado da lista.`);
}

// O atalho preenche os campos, que continuam editáveis, e põe o cursor no campo preenchido. O "se necessário" só
// escolhe o tipo: a condição fica com o Prescritor.
function usarAtalho({ posologiaAtalho, campo, valor }) {
  if (posologiaAtalho) $('posologia').value = posologiaAtalho;
  if (campo === 'usoContinuo') $('usoContinuo').checked = true;
  else if (valor !== undefined) $(campo).value = valor;
  if (campo === 'duracao') {
    $('duracao-unidade').value = 'dia';
    $('usoContinuo').checked = false;
  }
  atualizar();
  $(campo).focus();
}

// A busca do Medicamento, no padrão ARIA de combobox: a lista abre a partir de 3 letras, com até 15 Produtos, os
// disponíveis na rede primeiro. As setas percorrem a lista, Enter escolhe, Esc fecha, e o clique também escolhe. O
// foco fica no campo, e o Produto em foco é o aria-activedescendant. Mexer no texto desfaz a escolha, para que o texto
// nunca fique diferente do Produto do item.
const MINIMO_DE_LETRAS = 3;
const MAXIMO_DE_RESULTADOS = 15;
let mostrados = [];
let ativo = -1;

function opcao(texto) {
  const li = document.createElement('li');
  li.setAttribute('role', 'option');
  li.append(texto);
  return li;
}

// Escolhida a opção pelo clique, a lista some na hora, e o 2º clique de um clique duplo cairia no que ela cobria (a
// caixa "Fora do catálogo", um botão de Padrão): o mousedown e o clique seguintes são engolidos se forem desse 2º clique.
function engolirCliqueDuplo() {
  for (const tipo of ['mousedown', 'click']) {
    document.addEventListener(tipo, (evento) => {
      if (evento.detail < 2) return;
      evento.preventDefault();
      evento.stopPropagation();
    }, { capture: true, once: true });
  }
}

function abrirBusca() {
  const consulta = campoProduto.value.trim();
  if (consulta.length < MINIMO_DE_LETRAS) {
    fecharBusca();
    return;
  }
  const achados = buscarProdutos(catalogo, consulta);
  mostrados = achados.slice(0, MAXIMO_DE_RESULTADOS);
  const opcoes = mostrados.map((produto, i) => {
    const { rotulo, descricao } = descreverProduto(produto);
    const exige = notificacao(produto);
    const li = opcao(rotulo);
    li.id = `opcao-produto-${i}`;
    li.dataset.indice = String(i);
    li.setAttribute('aria-selected', 'false');
    li.append(paragrafo('descricao', [descricao, exige && `exige ${exige}`].filter(Boolean).join(' · ')));
    return li;
  });
  const produtos = (n) => (n === 1 ? '1 Produto' : `${n.toLocaleString('pt-BR')} Produtos`);
  const restantes = achados.length - mostrados.length;
  // A linha de aviso, que não se escolhe, e a contagem do leitor de tela.
  let aviso = null;
  let resumo = `${produtos(achados.length)} ${achados.length === 1 ? 'encontrado' : 'encontrados'}`;
  if (!achados.length) {
    aviso = 'Nenhum Produto encontrado';
    resumo = aviso;
  } else if (restantes) {
    aviso = `Mais ${produtos(restantes)}; digite mais do nome`;
    resumo = `${mostrados.length} de ${produtos(achados.length)}`;
  }
  if (aviso) {
    const li = opcao(aviso);
    li.className = 'sem-escolha';
    li.setAttribute('aria-disabled', 'true');
    opcoes.push(li);
  }
  listaDeProdutos.replaceChildren(...opcoes);
  listaDeProdutos.hidden = false;
  campoProduto.setAttribute('aria-expanded', 'true');
  ativar(-1);
  $('resumo-busca').textContent = resumo;
}

function fecharBusca() {
  listaDeProdutos.hidden = true;
  listaDeProdutos.replaceChildren();
  campoProduto.setAttribute('aria-expanded', 'false');
  campoProduto.removeAttribute('aria-activedescendant');
  $('resumo-busca').textContent = '';
  mostrados = [];
  ativo = -1;
}

// -1 é nenhum Produto em foco. Pelo mouse, a opção já está à vista e não se rola: a página rolaria sob o ponteiro
// parado, e o foco pularia para outra opção.
function ativar(indice, rolar = true) {
  ativo = indice;
  for (const li of listaDeProdutos.querySelectorAll('[data-indice]')) {
    const este = Number(li.dataset.indice) === indice;
    li.setAttribute('aria-selected', String(este));
    if (este && rolar) li.scrollIntoView({ block: 'nearest' });
  }
  if (indice < 0) campoProduto.removeAttribute('aria-activedescendant');
  else campoProduto.setAttribute('aria-activedescendant', `opcao-produto-${indice}`);
}

function escolherProduto(produto) {
  escolhido = produto;
  campoProduto.value = descreverProduto(produto).rotulo;
  fecharBusca();
  opcoesDoProduto();
  atualizar();
}

campoProduto.addEventListener('input', () => {
  if (escolhido) {
    escolhido = null;
    opcoesDoProduto();
  }
  abrirBusca();
});

// As setas vão do campo, sem Produto em foco, até o último e voltam ao campo. Com a lista aberta, Enter e Esc são dela;
// o formulário só os recebe com ela fechada.
campoProduto.addEventListener('keydown', (evento) => {
  const aberta = !listaDeProdutos.hidden;
  const ultimo = mostrados.length - 1;
  switch (evento.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      evento.preventDefault();
      if (!aberta) abrirBusca();
      else if (mostrados.length && evento.key === 'ArrowDown') ativar(ativo === ultimo ? -1 : ativo + 1);
      else if (mostrados.length) ativar(ativo === -1 ? ultimo : ativo - 1);
      break;
    case 'Enter':
      if (!aberta) break;
      evento.preventDefault();
      if (ativo >= 0) escolherProduto(mostrados[ativo]);
      break;
    case 'Tab':
      if (aberta && ativo >= 0) escolherProduto(mostrados[ativo]);
      break;
    case 'Escape':
      if (!aberta) break;
      evento.preventDefault();
      fecharBusca();
      break;
    default:
  }
});
campoProduto.addEventListener('blur', fecharBusca);
// O clique na lista não tira o foco do campo, para o blur não a fechar antes do clique.
listaDeProdutos.addEventListener('mousedown', (evento) => evento.preventDefault());
// Só o mouse que se mexe põe um Produto em foco: o mouseover também vem quando a lista se refaz sob o ponteiro parado.
listaDeProdutos.addEventListener('mousemove', ({ target }) => {
  const li = target.closest('[data-indice]');
  if (li) ativar(Number(li.dataset.indice), false);
});
listaDeProdutos.addEventListener('click', ({ target }) => {
  const li = target.closest('[data-indice]');
  if (!li) return;
  engolirCliqueDuplo();
  escolherProduto(mostrados[Number(li.dataset.indice)]);
});

// A busca dos Padrões, no mesmo padrão da busca do Medicamento, mas desde a 1ª letra e com o 1º Padrão achado já em foco,
// para o Enter escolhê-lo: o Padrão só preenche o Novo item, e é o Enter de lá que o acrescenta (ADR 0011). Os achados
// flutuam por cima da tela, e a lista por Grupo fica como está (ADR 0013). Escolhido o Padrão, o campo fica em branco.
const campoPadrao = $('buscar-padrao');
const listaDePadroes = $('lista-padroes');
let padroesAchados = []; // as posições dos achados em dados/padroes.js
let padraoAtivo = -1;

function ativarPadrao(indice, rolar = true) {
  padraoAtivo = indice;
  for (const li of listaDePadroes.querySelectorAll('[data-indice]')) {
    const este = Number(li.dataset.indice) === indice;
    li.setAttribute('aria-selected', String(este));
    if (este && rolar) li.scrollIntoView({ block: 'nearest' });
  }
  if (indice < 0) campoPadrao.removeAttribute('aria-activedescendant');
  else campoPadrao.setAttribute('aria-activedescendant', `opcao-padrao-${indice}`);
}

function fecharPadroes() {
  listaDePadroes.hidden = true;
  listaDePadroes.replaceChildren();
  campoPadrao.setAttribute('aria-expanded', 'false');
  $('resumo-padroes').textContent = '';
  padroesAchados = [];
  ativarPadrao(-1);
}

function abrirPadroes() {
  if (!campoPadrao.value.trim()) {
    fecharPadroes();
    return;
  }
  padroesAchados = buscarPadroes(padroes, campoPadrao.value);
  const opcoes = padroesAchados.map((posicao, i) => {
    const li = opcao(padroes[posicao].nome);
    li.id = `opcao-padrao-${i}`;
    li.dataset.indice = String(i);
    return li;
  });
  if (!opcoes.length) {
    const li = opcao('Nenhum Padrão encontrado');
    li.className = 'sem-escolha';
    li.setAttribute('aria-disabled', 'true');
    opcoes.push(li);
  }
  listaDePadroes.replaceChildren(...opcoes);
  listaDePadroes.hidden = false;
  campoPadrao.setAttribute('aria-expanded', 'true');
  ativarPadrao(padroesAchados.length ? 0 : -1);
  $('resumo-padroes').textContent = padroesAchados.length
    ? contagem(padroesAchados.length, 'Padrão encontrado', 'Padrões encontrados') : 'Nenhum Padrão encontrado';
}

function escolherPadrao(indice) {
  const posicao = padroesAchados[indice];
  campoPadrao.value = '';
  fecharPadroes();
  usarPadrao(posicao);
}

campoPadrao.addEventListener('input', abrirPadroes);
// As setas vão do 1º achado ao último e voltam ao campo, como na busca do Medicamento. Esc fecha a lista e, com ela já
// fechada, limpa o campo.
campoPadrao.addEventListener('keydown', (evento) => {
  const aberta = !listaDePadroes.hidden;
  const ultimo = padroesAchados.length - 1;
  switch (evento.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      evento.preventDefault();
      if (!aberta) abrirPadroes();
      else if (padroesAchados.length && evento.key === 'ArrowDown') ativarPadrao(padraoAtivo === ultimo ? -1 : padraoAtivo + 1);
      else if (padroesAchados.length) ativarPadrao(padraoAtivo === -1 ? ultimo : padraoAtivo - 1);
      break;
    case 'Enter':
      evento.preventDefault();
      if (aberta && padraoAtivo >= 0) escolherPadrao(padraoAtivo);
      break;
    case 'Escape':
      evento.preventDefault();
      if (aberta) fecharPadroes();
      else campoPadrao.value = '';
      break;
    default:
  }
});
campoPadrao.addEventListener('blur', fecharPadroes);
// O clique na lista não tira o foco do campo, para o blur não a fechar antes do clique.
listaDePadroes.addEventListener('mousedown', (evento) => evento.preventDefault());
// Como no Medicamento: só o mouse que se mexe tira o foco do 1º achado, sem rolar a página.
listaDePadroes.addEventListener('mousemove', ({ target }) => {
  const li = target.closest('[data-indice]');
  if (li) ativarPadrao(Number(li.dataset.indice), false);
});
listaDePadroes.addEventListener('click', ({ target }) => {
  const li = target.closest('[data-indice]');
  if (!li) return;
  engolirCliqueDuplo();
  escolherPadrao(Number(li.dataset.indice));
});

form.addEventListener('submit', (evento) => evento.preventDefault());
form.addEventListener('input', atualizar);
form.addEventListener('change', ({ target }) => {
  // O erro do Medicamento só aparece ao tentar acrescentar: enquanto o Prescritor busca, o campo fica sem Produto.
  if (target !== campoProduto) tocados.add(target.id);
  atualizar();
});
// Enter adiciona o item, ou grava a edição; Esc limpa o formulário, ou cancela a edição. Num botão, Enter é dele. A
// tecla segurada não conta: o Enter segurado que escolheu um Padrão o acrescentaria sem a revisão (ADR 0011).
form.addEventListener('keydown', (evento) => {
  if (evento.defaultPrevented || evento.isComposing || evento.repeat) return;
  if (evento.key === 'Enter' && !(evento.target instanceof HTMLButtonElement)) {
    evento.preventDefault();
    salvar();
  } else if (evento.key === 'Escape') {
    evento.preventDefault();
    limpar();
  }
});
for (const botao of form.querySelectorAll('.atalhos button')) botao.addEventListener('click', () => usarAtalho(botao.dataset));
montarPadroes();
// O título abre e fecha a lista dos Padrões, que começa fechada (ADR 0013).
$('abrir-padroes').addEventListener('click', () => {
  const abrir = $('grupos-padroes').hidden;
  $('grupos-padroes').hidden = !abrir;
  $('abrir-padroes').setAttribute('aria-expanded', String(abrir));
});
$('grupos-padroes').addEventListener('click', ({ target }) => {
  if (target.dataset.padrao !== undefined) usarPadrao(Number(target.dataset.padrao));
});
$('salvar').addEventListener('click', salvar);
$('limpar').addEventListener('click', limpar);
$('itens').addEventListener('click', ({ target }) => {
  const botao = target.closest('button[data-acao]');
  if (botao?.dataset.acao === 'editar') editar(Number(botao.dataset.posicao));
  if (botao?.dataset.acao === 'tirar') tirar(Number(botao.dataset.posicao));
});
// A caixa "imprimir" de um item. A lista é redesenhada, e o foco volta à caixa.
$('itens').addEventListener('change', ({ target }) => {
  if (target.type !== 'checkbox') return;
  const { posicao } = target.dataset;
  if (target.checked) foraDaImpressao.delete(itens[posicao]);
  else foraDaImpressao.add(itens[posicao]);
  atualizar();
  $('itens').querySelector(`input[data-posicao="${posicao}"]`).focus();
});
// A caixa "imprimir todos": marca ou desmarca todos os itens de uma vez.
$('imprimir-todos').addEventListener('change', ({ target }) => {
  for (const item of itens) {
    if (target.checked) foraDaImpressao.delete(item);
    else foraDaImpressao.add(item);
  }
  atualizar();
});
const CAMPOS_DOS_MEUS_DADOS = { prescritor: ['nome', 'conselho', 'numero', 'uf', 'cargo'], unidade: ['nome', 'cnes', 'endereco', 'telefone', 'municipio', 'uf'] };
const NAO_GUARDA = 'Este navegador não deixa guardar: os dados valem só até fechar a página.';

function lerMeusDados() {
  const ler = (dono) => Object.fromEntries(CAMPOS_DOS_MEUS_DADOS[dono].map((k) => [k, $(`meus.${dono}.${k}`).value.trim()]));
  const unidade = ler('unidade');
  unidade.cabecalho = $('meus.unidade.cabecalho').value.split('\n').map((linha) => linha.trim()).filter(Boolean);
  return { prescritor: ler('prescritor'), unidade };
}

function mostrarMeusDados(dados) {
  for (const [dono, chaves] of Object.entries(CAMPOS_DOS_MEUS_DADOS)) {
    for (const k of chaves) $(`meus.${dono}.${k}`).value = dados?.[dono][k] ?? '';
  }
  $('meus.unidade.cabecalho').value = dados?.unidade.cabecalho.join('\n') ?? '';
}

// Guarda só com nada faltando, pela mesma conferência da Montagem e de "Criar o favorito"; o foco vai ao 1º que falta.
function guardarMeusDados() {
  const dados = lerMeusDados();
  // demonstracao: true deixa de fora o nome do paciente, que não é deste quadro.
  const faltam = dadosQueFaltam({ ...dados, paciente: {}, demonstracao: true });
  if (faltam.length) {
    $('resultado-meus-dados').textContent = faltam.map(({ mensagem }) => mensagem).join(' ');
    $(`meus.${faltam[0].campo}`).focus();
    return;
  }
  guardado = dados;
  try {
    localStorage.setItem(CHAVE_GUARDADA, paraGuardar(dados));
    // Guardado, o quadro fecha, e o foco vai ao paciente; o anúncio diz o que aconteceu ao leitor de tela.
    trocandoMeusDados = false;
    $('resultado-meus-dados').textContent = '';
  } catch {
    // Sem guardar, o quadro fica aberto com o aviso.
    trocandoMeusDados = true;
    $('resultado-meus-dados').textContent = NAO_GUARDA;
  }
  mostrarTopo();
  atualizar();
  if (!trocandoMeusDados) {
    $('digitado.nome').focus();
    anunciarLista('Seus dados foram guardados neste computador.');
  }
}

function apagarMeusDados() {
  guardado = null;
  try {
    localStorage.removeItem(CHAVE_GUARDADA);
  } catch {
    // Sem acesso ao localStorage, nada foi guardado nele.
  }
  mostrarMeusDados(null);
  $('resultado-meus-dados').textContent = 'Apagado deste computador.';
  mostrarTopo();
  atualizar();
}

// O próximo atendimento começa sem o paciente, os Itens e as linhas coladas do anterior.
function novoPaciente() {
  for (const k of CAMPOS_DO_PACIENTE) $(`digitado.${k}`).value = '';
  itens.length = 0;
  naoReconhecidas.length = 0;
  $('texto-renovar').value = '';
  $('resultado-renovar').textContent = '';
  mostrarNaoReconhecidas();
  mostrarTopo();
  limpar();
  $('digitado.nome').focus();
  anunciarLista('Paciente e itens apagados.');
}

$('guardar-meus-dados').addEventListener('click', guardarMeusDados);
$('apagar-meus-dados').addEventListener('click', apagarMeusDados);
$('trocar-meus-dados').addEventListener('click', () => {
  trocandoMeusDados = true;
  mostrarTopo();
  $('meus.prescritor.nome').focus();
});
$('novo-paciente').addEventListener('click', novoPaciente);
// O paciente digitado muda o topo, o quadro Padrões e a Receita a cada tecla, como a troca do paciente fictício.
for (const evento of ['input', 'change']) {
  $('quadro-paciente').addEventListener(evento, () => {
    mostrarTopo();
    atualizar();
  });
}
$('modo').addEventListener('change', () => {
  mostrarTopo();
  atualizar();
});
$('paciente-ficticio').addEventListener('change', () => {
  mostrarTopo();
  atualizar();
});
// A caixa troca a busca pelo texto livre, e as opções de Unidade de dose e de Via de administração com ela.
$('foraDoCatalogo').addEventListener('change', () => {
  opcoesDoProduto();
  atualizar();
  focarMedicamento();
});

// Renovar: os itens reconhecidos entram no fim da lista, e as linhas que não voltaram ficam no bloco, com o motivo. O
// campo é limpo depois de lido, para o mesmo texto não entrar duas vezes sem querer.
$('renovar').addEventListener('click', () => {
  const lido = renovar($('texto-renovar').value, { ...atendimento(), emissao: hoje(), catalogo, configuracao });
  itens.push(...lido.itens);
  naoReconhecidas.push(...lido.naoReconhecidas);
  $('texto-renovar').value = '';
  const entraram = lido.itens.length ? `${contagem(lido.itens.length, 'item entrou', 'itens entraram')} na lista.` : '';
  const ficaram = lido.naoReconhecidas.length ? `${contagem(lido.naoReconhecidas.length, 'linha não voltou', 'linhas não voltaram')}: veja abaixo.` : '';
  // A linha sem Produto no catálogo volta em texto livre, no Tipo de receita do título dela: o aviso manda conferi-lo.
  const livres = lido.itens.filter((item) => item.textoLivre !== undefined && item.textoLivre !== null).length;
  const emTextoLivre = livres ? `${contagem(livres, 'voltou', 'voltaram')} em texto livre, fora do catálogo: confira o Tipo de receituário.` : '';
  $('resultado-renovar').textContent = [entraram, emTextoLivre, ficaram].filter(Boolean).join(' ') || 'Nenhuma linha de item no texto colado.';
  mostrarNaoReconhecidas();
  atualizar();
});
// Descartada a linha, o foco vai para o "descartar" da linha seguinte, ou para o campo, se não sobrar nenhuma.
$('nao-reconhecidas').addEventListener('click', ({ target }) => {
  const botao = target.closest('button[data-acao="descartar"]');
  if (!botao) return;
  const posicao = Number(botao.dataset.posicao);
  naoReconhecidas.splice(posicao, 1);
  mostrarNaoReconhecidas();
  const botoes = $('nao-reconhecidas').querySelectorAll('button');
  (botoes[Math.min(posicao, botoes.length - 1)] ?? $('texto-renovar')).focus();
});

$('ver-previa').addEventListener('click', () => {
  const resultado = montarOQueSai();
  const { folhas, avisos } = folhasDoImpresso(resultado.receitas, viasPorFolha(), { rodape: !semOIsaude() });
  $('avisos-previa').replaceChildren(
    ...(resultado.comErro.length ? [paragrafo('erro', `Erro (${nomeDosItens(resultado.comErro)}): o item com erro não sai, e Imprimir fica desligado até ele ser corrigido, tirado ou desmarcado.`)] : []),
    ...resultado.bloqueios.map((b) => paragrafo('erro', textoDoBloqueio(b))),
    ...avisos.map((a) => paragrafo('alerta', a)),
  );
  $('folhas-previa').replaceChildren(...(folhas.length ? folhas : [paragrafo('vazio', 'Nenhum Receituário sai.')]));
  $('previa').showModal();
});
$('fechar-previa').addEventListener('click', () => $('previa').close());
// A barra diz quando o Receituário simples sai em duas vias, o que depende das Vias por folha.
$('vias-por-folha').addEventListener('change', atualizar);
$('imprimir').addEventListener('click', () => window.print());
// O papel leva as folhas da prévia, postas antes de imprimir, também no Ctrl+P. Com um bloqueio, não leva nenhuma.
window.addEventListener('beforeprint', () => {
  const resultado = montarOQueSai();
  $('impressao').replaceChildren(...(desligados(resultado) ? [] : folhasDoImpresso(resultado.receitas, viasPorFolha(), { rodape: !semOIsaude() }).folhas));
});
$('copiar').addEventListener('click', async () => {
  const texto = textoParaColar(montarOQueSai());
  try {
    await navigator.clipboard.writeText(texto);
    copiado = texto;
    // O texto só leva os itens marcados. Com item desmarcado, o aviso diz quais ficaram de fora, para a evolução não
    // guardar a Receita pela metade sem o Prescritor saber: a Renovação só devolve o que está no texto.
    const ficam = desmarcados();
    $('copiado').className = ficam.length ? 'alerta' : '';
    $('copiado').textContent = ficam.length
      ? `Copiado só com os itens marcados: cole na Receita manual do iSaúde. Alerta: ${nomeDosItens(ficam)} ${ficam.length > 1 ? 'ficaram' : 'ficou'} fora do texto; para o texto da Receita inteira, marque todos e copie de novo.`
      : 'Copiado: cole na Receita manual do iSaúde.';
  } catch {
    $('copiado').className = '';
    copiado = null;
    $('copiado').textContent = 'Não foi possível copiar: o navegador não deixou usar a área de transferência.';
  }
});
// Nada é gravado: com itens na lista, fechar a página os perde, e o navegador pergunta antes.
window.addEventListener('beforeunload', (evento) => {
  if (itens.length) evento.preventDefault();
});

$('etapas').innerHTML = Array.from({ length: MAXIMO_DE_ETAPAS }, (_, i) => $('modelo-etapa').innerHTML
  .replaceAll('{i}', String(i)).replaceAll('{n}', String(i + 1))).join('');
preencherOpcoes($('sintoma'), Object.entries(CONDICOES_SE_NECESSARIO));
preencherOpcoes($('unidadeFornecimento'), UNIDADES_DE_FORNECIMENTO_DO_TEXTO_LIVRE.map((u) => [u, u]));
// Sem a opção em branco: o Tipo de receita do texto livre começa na Receita simples, a 1ª, como antes de haver a escolha.
$('tipoDeReceita').replaceChildren(...NOMES_DOS_TIPOS_DE_RECEITA.map((t) => new Option(t, t)));
$('paciente-ficticio').replaceChildren(...demonstracao.pacientes.map((p) => new Option(p.nome, p.id)));
// A data de início em branco é a de emissão, e o calendário não oferece datas anteriores à de hoje.
$('inicio').min = hoje();
// A folga de rolagem do foco é a altura do topo e da barra, fixos no alto e no pé da tela, mais 45 px para uma ou duas
// linhas de mensagem do campo (WCAG 2.4.11). Ela se mede quando eles mudam de altura e no fim de cada atualizar(), antes
// de o foco andar, porque o ResizeObserver só avisa no quadro seguinte. Na janela baixa, eles rolam com a página
// (estilo.css), e não há o que descontar.
function medirFolga() {
  const folga = (el) => (getComputedStyle(el).position === 'sticky' ? `${el.offsetHeight + 45}px` : '0px');
  document.documentElement.style.scrollPaddingTop = folga(document.querySelector('.topo'));
  document.documentElement.style.scrollPaddingBottom = folga($('barra'));
}
const observarFolga = new ResizeObserver(medirFolga);
observarFolga.observe(document.querySelector('.topo'));
observarFolga.observe($('barra'));

// Aberta direto, sem window.opener, a página é a demonstração. Aberta pelo Favorito, ela pede os dados à tela do
// iSaúde e espera; sem eles, vai para o erro e nunca cai na demonstração. O formulário e a barra só aparecem com os
// dados.
const PRAZO = 30000;
const NAO_CHEGARAM = 'Os dados do iSaúde não chegaram. Clique de novo no favorito.';
// O F5 apaga tudo, e a página não pede os dados de novo: a tela do iSaúde pode já estar em outro paciente.
const RECARREGADA = 'A página foi recarregada e apagou os dados. Clique de novo no favorito.';

function mostrarEstado(texto, erro = false) {
  $('estado').textContent = texto;
  $('estado').classList.toggle('erro', erro);
}

function comecar() {
  mostrarEstado('');
  $('principal').hidden = false;
  $('barra').hidden = false;
  mostrarTopo();
  opcoesDoProduto();
  atualizar();
  focarMedicamento();
}

// Só a 1ª mensagem da janela que abriu a página e da origem do iSaúde conta. Depois dela, ou do prazo, nenhuma.
function esperar() {
  mostrarEstado('Esperando os dados do iSaúde…');
  const parar = (lido) => {
    clearTimeout(prazo);
    window.removeEventListener('message', receber);
    if (lido.erro) mostrarEstado(lido.erro, true);
    else {
      recebido = lido;
      comecar();
    }
  };
  const receber = (evento) => {
    if (doIsaude(evento, window.opener)) parar(lerMensagem(evento.data));
  };
  const prazo = setTimeout(parar, PRAZO, { erro: NAO_CHEGARAM });
  window.addEventListener('message', receber);
  window.opener.postMessage({ tipo: 'pronto' }, ORIGEM_DO_ISAUDE);
}

if (!window.opener) {
  try {
    guardado = lerGuardado(localStorage.getItem(CHAVE_GUARDADA));
  } catch {
    guardado = null;
  }
  mostrarMeusDados(guardado);
  // Com os dados guardados, o computador já é usado sem o iSaúde; sem eles, a página abre na demonstração, como antes.
  $('modo').value = guardado ? 'sem-o-isaude' : 'demonstracao';
  comecar();
  // Sem o iSaúde, o atendimento começa pelo paciente, e não pelo Medicamento, que fica abaixo dos quadros.
  if (semOIsaude()) $('digitado.nome').focus();
}
else if (performance.getEntriesByType('navigation')[0]?.type === 'reload') mostrarEstado(RECARREGADA, true);
else esperar();
