# O modo sem o iSaúde guarda os dados do Prescritor e da unidade

Quando o iSaúde sai do ar, o Favorito não tem de onde ler o paciente, e o Prescritor fica sem o Receituário. Nessas
horas, a internet da unidade costuma continuar funcionando. Decidimos, a pedido do Prescritor em 25/12/2026, que a página
publicada, aberta direto, ganha o modo "Sem o iSaúde". Nele, o Prescritor digita o paciente, e os dados dele e da unidade
ficam guardados no navegador do computador. É a primeira vez que a página guarda alguma coisa.

## Consequences

- O topo da página aberta direto tem a escolha entre "Demonstração" e "Sem o iSaúde". Com os dados guardados, ela abre em
  "Sem o iSaúde"; sem eles, na demonstração, como antes. Aberta pelo Favorito, nada disso aparece, e o `localStorage`
  não é lido.
- O que se guarda, no `localStorage`, numa chave só (`receituario.semOIsaude`), são os campos que a mensagem do Favorito
  leva: do Prescritor, o nome, o conselho, o número, a UF e o cargo; da unidade, o nome, o CNES, o endereço, o telefone,
  o município, a UF e o cabeçalho. O botão "Apagar deste computador" os tira. O que se lê de volta passa pela conferência
  da mensagem do Favorito, e o que não confere é ignorado.
- Nada do paciente é guardado: ele vive só na memória da página, como o lido pelo Favorito. O botão "Novo paciente"
  apaga o paciente, os Itens e o texto colado em Renovar, para o próximo atendimento não herdar a Receita do anterior. A
  política `connect-src 'none'` continua.
- Com o navegador sem deixar guardar, os dados valem até a página fechar, e o quadro avisa.
- A Montagem, os Padrões, a Renovação e o Texto para colar funcionam como com o Favorito. O impresso sai sem a marca
  d'água, sem o selo e sem o rodapé (o nome do paciente e "Folha {n} de {m}"), por decisão do Prescritor.
- Num computador compartilhado, a Receita sai com os dados guardados por quem os guardou: o topo os mostra, com "Trocar
  seus dados". Fica guardada uma unidade só por navegador.
- Ficaram de fora: abrir a página sem internet, porque a internet costuma ficar e os módulos não carregam em `file://`, e
  uma página separada, que duplicaria a tela. O desenho está em
  `docs/superpowers/specs/2026-12-25-receituario-sem-o-isaude-design.md`.
- O `favorito.js` não mudou, e o Favorito não precisa ser recriado.
