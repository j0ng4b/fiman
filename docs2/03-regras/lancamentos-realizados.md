# Regras: lançamentos realizados

## RN-REA-001

**Tipo:** Cálculo

Quando a data realizada não é informada, ela recebe como padrão hoje.

## RN-REA-002

**Tipo:** Validação

A data realizada de um lançamento não pode ser posterior a hoje.

## RN-REA-003

**Tipo:** Cálculo

Um lançamento criado diretamente como Realizado tem valor previsto igual ao
valor realizado e data prevista igual à data realizada.

**Exemplo:** Registrar uma despesa já Realizada de 85,00 em 10/10: o valor
previsto é 85,00 e a data prevista é 10/10. O lançamento aparece como em dia.

## RN-REA-004

**Tipo:** Restrição

Só um lançamento Previsto pode ser confirmado.

## RN-REA-005

**Tipo:** Restrição

A confirmação não altera o valor previsto, a data prevista, a conta nem o mês de
competência.

**Exemplo:** Despesa Prevista de 400,00 com data prevista 02/10 e competência
09/2026, confirmada em 28/08: a competência continua 09/2026.

## RN-REA-006

**Tipo:** Restrição

Um lançamento Realizado só permite alterar a descrição e a categoria.

## RN-REA-007

**Tipo:** Restrição

Só um lançamento Realizado pode ser estornado.

**Exemplo:** Despesa Realizada de 120,00 em 08/10, estornada em 09/10: o
lançamento continua com 120,00 em 08/10 e passa a ter a data do estorno 09/10.

## RN-REA-008

**Tipo:** Cálculo

Quando a data do estorno não é informada, ela recebe como padrão hoje.

## RN-REA-009

**Tipo:** Validação

A data do estorno não pode ser anterior à data realizada.

## RN-REA-010

**Tipo:** Validação

A data do estorno não pode ser futura (posterior a hoje).

## RN-REA-011

**Tipo:** Restrição

Um lançamento só pode ser estornado uma vez.

## RN-REA-012

**Tipo:** Restrição

O estorno de um lançamento não pode ser desfeito.

## RN-REA-013

**Tipo:** Cálculo

**Variação de data** = data realizada - data prevista, em dias. Maior que 0:
atrasado; menor que 0: adiantado; igual a 0: em dia.

## RN-REA-014

**Tipo:** Cálculo

**Variação de valor**, a favor do usuário: despesa = valor previsto - valor
realizado; receita = valor realizado - valor previsto. Positiva é favorável.

## RN-REA-015

**Tipo:** Cálculo

**Variação percentual** = variação de valor / valor previsto * 100.

**Exemplo (variações):** Conta de luz prevista em 120,00 para 10/10, paga com
118,50 em 08/10: adiantada em 2 dias, variação de valor de 1,50 a favor do
usuário (1,25%).
