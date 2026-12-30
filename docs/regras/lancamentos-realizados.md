# Regras: lançamentos realizados

## RN-REA-001

Quando a data realizada não é informada, ela recebe como padrão hoje.

## RN-REA-002

A data realizada de um lançamento não pode ser posterior a hoje.

## RN-REA-003

Um lançamento criado diretamente como realizado tem valor previsto igual ao
valor realizado e data prevista igual à data realizada.

**Exemplo:** registrar uma despesa já realizada de R$ 85,00 em 10/10: o valor
previsto é R$ 85,00 e a data prevista é 10/10. O lançamento aparece como em dia.

## RN-REA-004

Só um lançamento previsto pode ser confirmado.

## RN-REA-005

A confirmação não altera o valor previsto, a data prevista, a conta nem o mês de
competência.

**Exemplo:** despesa prevista de R$ 400,00 com data prevista 02/10 e competência
09/2026, confirmada em 28/08: a competência continua 09/2026.

## RN-REA-006

Um lançamento realizado só permite alterar a descrição e a categoria.

## RN-REA-007

Só um lançamento realizado pode ser estornado.

**Exemplo:** despesa realizada de R$ 120,00 em 08/10, estornada em 09/10: o
lançamento continua com R$ 120,00 em 08/10 e passa a ter a data do estorno
09/10.

## RN-REA-008

Quando a data do estorno não é informada, ela recebe como padrão hoje.

## RN-REA-009

A data do estorno não pode ser anterior à data realizada.

## RN-REA-010

A data do estorno não pode ser futura (posterior a hoje).

## RN-REA-011

Um lançamento só pode ser estornado uma vez.

## RN-REA-012

O estorno de um lançamento não pode ser desfeito.

## RN-REA-013

**Variação de data** = `data realizada` - `data prevista`, em dias.

- <0: adiantado.
- =0: em dia.
- \>0: atrasado.

## RN-REA-014

**Variação de valor**, a favor do usuário:

- despesa = `valor previsto` - `valor realizado`
- receita = `valor realizado` - `valor previsto`

A variação quando positiva é favorável.

**Exemplo (despesa):** valor previsto de R$ 50,00 - valor realizado de R$ 45,00
resulta em R$ 5,00 de diferença, que significa que o usuário pagou menos do que
previa e isso é bom.

## RN-REA-015

**Variação percentual** = `variação de valor` / `valor previsto` * 100.

**Exemplo (variações):** conta de luz prevista em R$ 120,00 para 10/10, paga com
R$ 118,50 em 08/10: adiantada em 2 dias, variação de valor de R$ 1,50 a favor do
usuário (1,25%).
