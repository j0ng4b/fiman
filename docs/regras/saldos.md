# Regras: saldos

## RN-SAL-001

**Saldo atual** de uma conta = `saldo inicial` + `lançamentos realizados` (valor
realizado, com data realizada até hoje) + `transferências`.

> [!NOTE]
>
> - Um lançamento pode ser um receita (+) ou despesa (-).
> - Uma transferência pode ser de entrada (+) ou de saída (-).

**Exemplo:** conta cadastrada com saldo inicial de R$ 1.500,00 e data de início
09/10/2026, sem movimento: o saldo atual é R$ 1.500,00.

## RN-SAL-002

**Saldo projetado** de uma conta na data de consulta = `saldo inicial` +
`lançamentos realizados` com data realizada até a data de consulta +
`lançamentos previstos` com data prevista até a data de consulta +
`transferências` com data até a data de consulta.

> [!NOTE]
>
> - Um lançamento pode ser um receita (+) ou despesa (-).
> - Uma transferência pode ser de entrada (+) ou de saída (-).

**Exemplo:** conta com saldo atual de R$ 1.000,00, receita prevista de R$ 500,00
em 20/10 e despesa prevista de R$ 200,00 em 25/10: o saldo projetado para 31/10
é R$ 1.300,00.

## RN-SAL-003

Um previsto vencido conta no saldo projetado na sua data prevista.

## RN-SAL-004

Nos saldos, um realizado estornado conta normalmente até o dia anterior à data
do estorno e deixa de contar a partir dela. O mesmo corte vale para os saldos
diário, mensal e anual.

**Exemplo:** despesa realizada de R$ 120,00 em 08/10, estornada em 09/10: o
saldo de 08/10 ainda desconta os R$ 120,00, e o de 09/10 volta ao valor
anterior, isto é, sem o desconto da despesa.

**Exemplo:** despesa de R$ 120,00 com competência em setembro, paga em 10/10 e
estornada em 15/10: o saldo acumulado de setembro continua descontando os
R$ 120,00, e o de outubro não desconta mais.

## RN-SAL-005

**Saldo acumulado diário** = `saldo inicial` + `resultados dos dias` até o dia
exibido (pela data realizada nos realizados e pela data prevista nos previstos)
\+ `transferências` até o dia exibido.

> [!NOTE]
>
> - Uma transferência pode ser de entrada (+) ou de saída (-).

## RN-SAL-006

**Saldo acumulado mensal** = `saldo inicial` + `resultados dos meses` até o mês
exibido (pelo mês de apuração) + `transferências` até o fim do mês exibido (pelo
mês da data da transferência).

> [!NOTE]
>
> - Uma transferência pode ser de entrada (+) ou de saída (-).
> - O saldo acumulado mensal pode diferir do saldo diário do último dia do mês:
>   o mensal considera o mês de apuração, e o diário, a data realizada ou
>   prevista.

**Exemplo:** conta com saldo inicial de R$ 1.000,00, resultado de setembro de
+R$ 200,00 e de outubro de -R$ 50,00: o saldo acumulado de outubro é
R$ 1.150,00.

## RN-SAL-007

**Saldo acumulado anual** = `saldo inicial` + `resultados dos anos` até o ano
exibido (pelo ano do mês de apuração) + `transferências` até o fim do ano
exibido (pelo ano da data da transferência).

> [!NOTE]
>
> - Uma transferência pode ser de entrada (+) ou de saída (-).
> - O saldo acumulado anual pode diferir do saldo diário do último dia do ano:
>   o anual considera o mês de apuração, e o diário, a data realizada ou
>   prevista.

## RN-SAL-008

O saldo acumulado existe em duas versões: a confirmada, só com realizados, e a
projetada, com realizados e previstos.

## RN-SAL-009

Um lançamento cancelado não entra em saldos, projeções nem métricas.
