# Regras: visões

## RN-VIS-001

**Tipo:** Cálculo

O **mês de apuração** de um lançamento Previsto é o seu mês de competência. O de
um Realizado é o menor entre o mês de competência e o mês da data realizada.

**Exemplo:** Fatura de 400,00 com data prevista 05/11/2026 e competência
11/2026: Prevista, apura em novembro; paga em 28/10, apura em outubro; paga em
03/11 ou depois, apura em novembro.

**Exemplo (reserva):** A mesma fatura, com competência 10/2026: Prevista, apura
em outubro; paga em 28/09, apura em setembro; paga em 03/11, apura em outubro.

## RN-VIS-002

**Tipo:** Cálculo

Em todas as visões, um lançamento Realizado entra com o valor realizado e um
Previsto, com o valor previsto.

## RN-VIS-003

**Tipo:** Cálculo

Na visão diária, um lançamento Realizado aparece no dia da data realizada.

## RN-VIS-004

**Tipo:** Cálculo

Na visão diária, um lançamento Previsto aparece no dia da data prevista.

## RN-VIS-005

**Tipo:** Cálculo

Na visão mensal, os lançamentos são agrupados pelo mês e ano do mês de
apuração.

**Exemplo:** Despesa de 400,00 com data prevista 02/10 e competência 09/2026: a
visão diária mostra a despesa em 02/10, e a visão mensal, em setembro. Paga em
28/08, aparece em 28/08 na diária e em agosto na mensal.

## RN-VIS-006

**Tipo:** Cálculo

Na visão anual, os lançamentos são agrupados pelo ano do mês de apuração.

**Exemplo:** Despesa com data prevista 01/01/2027 e competência 12/2026: entra
na visão anual de 2026, e não na de 2027. Paga em 03/01/2027, continua em 2026.

**Exemplo (antecipação):** Fatura de 400,00 com data prevista 05/01/2027 e
competência 01/2027: Prevista, aparece em 2027; paga em 28/12/2026, em 2026;
paga em 03/01/2027, em 2027.

## RN-VIS-007

**Tipo:** Cálculo

As transferências aparecem, por conta, no dia, no mês e no ano da data da
transferência, em colunas próprias (recebidas e enviadas).

## RN-VIS-008

**Tipo:** Cálculo

O estorno de um lançamento é exibido no dia, no mês e no ano da data do estorno,
como um lançamento de ajuste que anula o impacto no período em que o dinheiro
retornou, sem alterar a exibição do período original.

**Exemplo:** Despesa Realizada de 120,00 em 08/10, estornada em 09/10: o dia
08/10 continua com a despesa de 120,00, e o dia 09/10 mostra o ajuste do
estorno.

## RN-VIS-009

**Tipo:** Cálculo

O **resultado** de um período é a soma das receitas menos a das despesas, sem
transferências nem saldo inicial.

**Exemplo:** Em outubro, receita Realizada de 500,00, despesa Realizada de
200,00 e transferência de 300,00 para outra conta: a visão mensal mostra
resultado de 300,00 e transferências enviadas de 300,00.
