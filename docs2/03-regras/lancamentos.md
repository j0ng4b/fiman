# Regras: lançamentos

## RN-LAN-001

**Tipo:** Cálculo

O tipo do lançamento define o sinal na soma: receitas somam e despesas subtraem.

## RN-LAN-002

**Tipo:** Validação

O valor previsto e o valor realizado de um lançamento devem ser maiores que
zero.

## RN-LAN-003

**Tipo:** Validação

Um lançamento só pode ser criado em uma conta ativa.

## RN-LAN-004

**Tipo:** Validação

Um lançamento só pode receber uma categoria ativa, seja na criação ou na troca
de categoria.

## RN-LAN-005

**Tipo:** Validação

As datas de um lançamento (prevista e realizada) não podem ser anteriores à data
de início da conta, pois o saldo inicial já contém tudo o que aconteceu antes.

## RN-LAN-006

**Tipo:** Restrição

Todo lançamento possui um mês de competência.

## RN-LAN-007

**Tipo:** Cálculo

Quando o mês de competência não é informado, ele recebe como padrão o mês da
data prevista.

## RN-LAN-008

**Tipo:** Validação

O mês de competência de um lançamento não pode ser posterior ao mês da data
prevista.

## RN-LAN-009

**Tipo:** Validação

O mês de competência de um lançamento não pode ser anterior ao mês da data de
início da conta, pois o saldo inicial já contém tudo o que aconteceu antes.

## RN-LAN-010

**Tipo:** Restrição

O tipo e a conta de um lançamento nunca mudam.

## RN-LAN-011

**Tipo:** Cálculo

Ao editar a data prevista de um Previsto, o mês de competência acompanha a nova
data se era o mês da data prevista; caso contrário, é mantido.

**Exemplo** Despesa Prevista com data prevista 15/10 e competência 10/2026:
mudar a data para 05/11 muda a competência para 11/2026.

**Exemplo (reserva):** Mesma despesa, com competência 09/2026: mudar a data para
05/11 mantém 09/2026, e mudar para 20/08 é rejeitado, porque a competência
ficaria posterior ao mês da data prevista.

## RN-LAN-012

**Tipo:** Restrição

Só um lançamento Previsto pode ser cancelado.

## RN-LAN-013

**Tipo:** Restrição

Cancelar um lançamento muda o seu estado para Cancelado e mantém o registro.

**Exemplo:** Despesa Prevista cancelada: o estado passa a Cancelado e ela deixa
de entrar no saldo projetado.

## RN-LAN-014

**Tipo:** Restrição

Um lançamento Cancelado não pode ser alterado.

## RN-LAN-015

**Tipo:** Cálculo

Um lançamento Previsto é Vencido quando a sua data prevista é anterior a hoje.

**Exemplo:** Lançamento Previsto com data prevista 05/10, consultado em 09/10:
aparece como Vencido.
