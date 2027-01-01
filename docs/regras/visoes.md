# Regras: visões

## RN-VIS-001

O **mês de apuração** de um lançamento previsto é o seu mês de competência. O de
um realizado é o menor entre o mês de competência e o mês da data realizada.

**Exemplo:**

- Fatura de R$ 400,00 com data prevista 05/11/2026 e competência 11/2026:
    - Prevista, apura em novembro.
    - Paga em 28/10, apura em outubro.
    - Paga em 03/11 ou depois, apura em novembro.

**Exemplo (reserva):**

- A mesma fatura, com competência 10/2026:
    - Prevista, apura em outubro.
    - Paga em 28/09, apura em setembro.
    - Paga em 03/11, apura em outubro.

## RN-VIS-002

Em todas as visões, um lançamento realizado entra com o valor realizado e um
previsto, com o valor previsto.

## RN-VIS-003

Na visão diária, um lançamento realizado aparece no dia da data realizada.

## RN-VIS-004

Na visão diária, um lançamento previsto aparece no dia da data prevista mesmo
quando atrasado.

## RN-VIS-005

Na visão mensal, os lançamentos são agrupados pelo mês e ano do mês de apuração.

**Exemplo:**

- Despesa de R$ 400,00 com data prevista 02/10 e competência 09/2026:
    - A visão diária mostra a despesa em 02/10.
    - A visão mensal, em setembro.
    - Paga em 28/08, aparece em 28/08 na diária e em agosto na mensal.

## RN-VIS-006

Na visão anual, os lançamentos são agrupados pelo ano do mês de apuração.

**Exemplo:**

- Despesa com data prevista 01/01/2027 e competência 12/2026:
    - Entra na visão anual de 2026, e não na de 2027.
    - Paga em 03/01/2027, continua em 2026.

**Exemplo (antecipação):**

- Fatura de R$ 400,00 com data prevista 05/01/2027 e competência 01/2027:
    - Prevista, aparece em 2027.
    - Paga em 28/12/2026, em 2026.
    - Paga em 03/01/2027, em 2027.

## RN-VIS-007

As transferências aparecem, por conta, no dia, no mês e no ano da data da
transferência, em colunas próprias (recebidas e enviadas).

## RN-VIS-008

O estorno de um lançamento é exibido no dia, no mês e no ano da data do estorno,
como um lançamento de ajuste que anula o impacto no período em que o dinheiro
retornou, sem alterar a exibição do período original.

**Exemplo:**

- Despesa realizada de 120,00 em 08/10, estornada em 09/10:
    - O dia 08/10 continua com a despesa de 120,00 e
    - O dia 09/10 mostra o ajuste do estorno.

## RN-VIS-009

O resultado de um período é a soma das receitas menos a das despesas.

## RN-VIS-010

O resultado de um período não inclui transferências.

**Exemplo:** em outubro, receita realizada de R$ 500,00, despesa realizada de
R$ 200,00 e transferência de R$ 300,00 para outra conta: o resultado é
R$ 300,00.

## RN-VIS-011

O resultado de um período não inclui o saldo inicial.

## RN-VIS-012

O ajuste de estorno entra no resultado com o sinal oposto ao do lançamento
estornado.
