# Regras: saldos

## RN-SAL-001

**Tipo:** Cálculo

**Saldo atual** de uma conta = saldo inicial + receitas Realizadas - despesas
Realizadas (valor realizado, com data realizada até hoje) + transferências
recebidas - transferências enviadas.

**Exemplo:** Conta cadastrada com saldo inicial de 1.500,00 e data de início
09/10/2026, sem movimento: o saldo atual é 1.500,00 e o resultado de outubro
continua 0,00.

## RN-SAL-002

**Tipo:** Cálculo

**Saldo projetado** de uma conta na data de consulta = saldo inicial +
lançamentos Realizados com data realizada até a data de consulta + lançamentos
Previstos com data prevista até a data de consulta (receitas +, despesas -) +
transferências com data até a data de consulta (recebidas +, enviadas -).

**Exemplo:** Conta com saldo atual de 1.000,00, receita Prevista de 500,00 em
20/10 e despesa Prevista de 200,00 em 25/10: o saldo projetado para 31/10 é
1.300,00.

## RN-SAL-003

**Tipo:** Cálculo

Um Previsto Vencido conta no saldo projetado na sua data prevista.

## RN-SAL-004

**Tipo:** Cálculo

Nos saldos, um Realizado estornado conta normalmente até o dia anterior à data
do estorno e deixa de contar a partir dela.

**Exemplo:** Despesa Realizada de 120,00 em 08/10, estornada em 09/10: o saldo
de 08/10 já desconta os 120,00, e o de 09/10 volta ao valor anterior.

## RN-SAL-005

**Tipo:** Cálculo

**Saldo acumulado diário** = saldo inicial + resultados dos dias até o dia
exibido (pela data realizada nos Realizados e pela data prevista nos Previstos) +
transferências recebidas - enviadas até o dia exibido.

## RN-SAL-006

**Tipo:** Cálculo

**Saldo acumulado mensal** = saldo inicial + resultados dos meses até o mês
exibido (pelo mês de apuração) + transferências recebidas - enviadas até o fim
do mês exibido (pelo mês da data da transferência).

**Exemplo:** Conta com saldo inicial de 1.000,00, resultado de setembro de
+200,00 e de outubro de -50,00: o saldo acumulado de outubro é 1.150,00.

## RN-SAL-007

**Tipo:** Cálculo

**Saldo acumulado anual** = saldo inicial + resultados dos anos até o ano
exibido (pelo ano do mês de apuração) + transferências recebidas - enviadas até
o fim do ano exibido (pelo ano da data da transferência).

## RN-SAL-008

**Tipo:** Cálculo

O saldo acumulado existe em duas versões: a confirmada, só com Realizados, e a
projetada, com Realizados e Previstos.

## RN-SAL-009

**Tipo:** Restrição

Um lançamento Cancelado não entra em saldos, projeções nem métricas.
