# Regras: parcelamento

## RN-PAR-001

O valor total de um parcelamento deve ser maior que zero.

## RN-PAR-002

A quantidade de parcelas de um parcelamento deve ser maior ou igual a 1.

## RN-PAR-003

Todas as parcelas de um parcelamento são geradas como previstas.

## RN-PAR-004

Cada parcela é gerada com o tipo, a descrição, a conta e a categoria informados
no parcelamento.

## RN-PAR-005

Parcelamento de valor V em N parcelas: as parcelas 2 a N valem V / N, truncado
em centavos, e a primeira absorve o resto (V - (N - 1) * valor das demais), de
modo que a soma seja exatamente V.

**Exemplo:** R$ 100,00 em 3 parcelas: R$ 33,34 + R$ 33,33 + R$ 33,33.

## RN-PAR-006

As datas das parcelas são mensais e mantêm o dia da primeira parcela (último dia
do mês se o dia não existir).

**Exemplo:** com a primeira parcela em 31/01, as datas são 31/01, 28/02 e 31/03.

## RN-PAR-007

Ao criar um parcelamento com a opção de competência no mês anterior, cada
parcela recebe como mês de competência o mês anterior ao mês da sua data
prevista (janeiro volta para dezembro do ano anterior).

**Exemplo:** parcelamento de 3 parcelas de R$ 100,00 com a primeira em 02/10: as
parcelas vencem em 02/10, 02/11 e 02/12, e os meses de competência são 09/2026,
10/2026 e 11/2026.

## RN-PAR-008

As parcelas de um parcelamento são numeradas de 1 a N.

## RN-PAR-011

Uma parcela não permite alterar o valor previsto, a data prevista nem o mês de
competência: a variação só ocorre na confirmação.

**Exemplo:** parcela prevista de R$ 100,00 com data prevista 10/03: alterar o
valor ou a data é rejeitado. Confirmada com R$ 98,00 em 08/03, a variação é de
R$ 2,00 e de 2 dias.

## RN-PAR-012

Alterar a descrição de uma parcela altera a descrição de todas as parcelas do
parcelamento, inclusive as realizadas e as canceladas.

**Exemplo:** parcelamento de 3 parcelas, com a 1 realizada, a 2 prevista e a 3
cancelada: alterar a descrição da parcela 2 muda as três.

## RN-PAR-013

Alterar a categoria de uma parcela altera a categoria de todas as parcelas do
parcelamento, inclusive as realizadas e as canceladas.

## RN-PAR-015

Cancelar uma parcela prevista cancela todas as parcelas Previstas do
parcelamento. As realizadas permanecem, sem serem estornadas.

**Exemplo:** parcelamento de 3 parcelas, com a 1 realizada e as outras
previstas: cancelar a parcela 3 cancela também a parcela 2, e a 1 continua
realizada.

## RN-PAR-016

A confirmação de uma parcela vale só para ela, com valor realizado e data
realizada próprios.

**Exemplo:** parcelamento de R$ 203,49 em 3 parcelas de R$ 67,83: confirmar a
parcela 1 com R$ 67,80 mantém as parcelas 2 e 3 em R$ 67,83.

## RN-PAR-017

O valor total de um parcelamento é a soma dos valores previstos das suas
parcelas.

**Exemplo:** parcelamento de R$ 100,00 em 3 parcelas (R$ 33,34, R$ 33,33 e
R$ 33,33), com a parcela 3 cancelada e a 1 confirmada com R$ 33,00: o valor
total continua R$ 100,00.

## RN-PAR-018

A quantidade de parcelas de um parcelamento inclui as parcelas canceladas.

## RN-PAR-019

O valor total de um parcelamento, em centavos, deve ser maior ou igual à
quantidade de parcelas, para que cada parcela valha ao menos R$ 0,01.

**Exemplo:** R$ 0,01 em 3 parcelas é rejeitado. R$ 0,03 em 3 parcelas gera 3
parcelas de R$ 0,01.

## RN-PAR-020

Estornar uma parcela realizada estorna todas as parcelas realizadas do
parcelamento e cancela todas as previstas.

**Exemplo:** parcelamento de 3 parcelas, com a 1 realizada e as outras
previstas: estornar a parcela 1 estorna a parcela 1 e cancela as parcelas 2 e 3.

**Exemplo (duas pagas):** com as parcelas 1 e 2 realizadas e a 3 prevista:
estornar a parcela 2 estorna as parcelas 1 e 2 e cancela a 3.

## RN-PAR-021

O estorno de um parcelamento usa a mesma data do estorno para todas as parcelas
estornadas.

**Exemplo:** parcelas 1 e 2 realizadas em 10/01 e 10/02: estornar o parcelamento
em 15/02 estorna as duas nessa data. Informar 05/02 é rejeitado, porque a
parcela 2 foi realizada depois dessa data.
