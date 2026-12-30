# Regras: lançamentos

## RN-LAN-001

O tipo do lançamento define o sinal na soma: receitas somam e despesas subtraem.

## RN-LAN-002

O valor previsto e o valor realizado de um lançamento devem ser maiores que
zero.

## RN-LAN-003

Um lançamento só pode ser criado em uma conta ativa.

## RN-LAN-004

Um lançamento só pode receber uma categoria ativa, seja na criação ou na troca
de categoria.

## RN-LAN-005

As datas de um lançamento (prevista e realizada) não podem ser anteriores à data
de início da conta, pois o saldo inicial já contém tudo o que aconteceu antes.

## RN-LAN-006

Todo lançamento possui um mês de competência.

## RN-LAN-007

Quando o mês de competência não é informado, ele recebe como padrão o mês da
data prevista.

## RN-LAN-008

O mês de competência de um lançamento não pode ser posterior ao mês da data
prevista.

## RN-LAN-009

O mês de competência de um lançamento não pode ser anterior ao mês da data de
início da conta, pois o saldo inicial já contém tudo o que aconteceu antes.

## RN-LAN-010

O tipo e a conta de um lançamento nunca mudam.

## RN-LAN-011

Ao editar a data prevista de um previsto, o mês de competência acompanha a nova
data se era o mês da data prevista; caso contrário, é mantido.

**Exemplo:** despesa prevista com data prevista 15/10 e competência 10/2026 ao
mudar a data para 05/11 muda a competência para 11/2026.

**Exemplo (reserva):** mesma despesa, com competência 09/2026 ao mudar a data
para 05/11 mantém 09/2026, e mudar para 20/08 é rejeitado, porque a competência
ficaria posterior ao mês da data prevista.

## RN-LAN-012

Só um lançamento previsto pode ser cancelado.

## RN-LAN-013

Cancelar um lançamento muda o seu estado para cancelado e mantém o registro.

**Exemplo:** despesa prevista cancelada: o estado passa a cancelado e ela deixa
de entrar no saldo projetado.

## RN-LAN-015

Um lançamento previsto é vencido quando a sua data prevista é anterior a hoje.

**Exemplo:** lançamento previsto com data prevista 05/10, consultado em 09/10:
aparece como vencido.

## RN-LAN-016

Um lançamento cancelado não pode ser alterado, exceto a descrição e a categoria
de uma parcela, que acompanham as demais parcelas do parcelamento.
