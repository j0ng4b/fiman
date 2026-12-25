# Regras: parcelamento

## RN-PAR-001

**Tipo:** Validação

O valor total de um parcelamento deve ser maior que zero.

## RN-PAR-002

**Tipo:** Validação

A quantidade de parcelas de um parcelamento deve ser maior ou igual a 1.

## RN-PAR-003

**Tipo:** Restrição

Todas as parcelas de um parcelamento são geradas como Previstas.

## RN-PAR-004

**Tipo:** Cálculo

Cada parcela é gerada com o tipo, a descrição, a conta e a categoria informados
no parcelamento.

## RN-PAR-005

**Tipo:** Cálculo

Parcelamento de valor V em N parcelas: as parcelas 2 a N valem V / N, truncado
em centavos, e a primeira absorve o resto (V - (N - 1) * valor das demais), de
modo que a soma seja exatamente V.

**Exemplo:** 100,00 em 3 parcelas: 33,34 + 33,33 + 33,33.

## RN-PAR-006

**Tipo:** Cálculo

As datas das parcelas são mensais e mantêm o dia da primeira parcela (último dia
do mês se o dia não existir).

**Exemplo:** Com a primeira parcela em 31/01, as datas são 31/01, 28/02 e
31/03.

## RN-PAR-007

**Tipo:** Cálculo

Ao criar um parcelamento com a opção de competência no mês anterior, cada
parcela recebe como mês de competência o mês anterior ao mês da sua data
prevista (janeiro volta para dezembro do ano anterior).

**Exemplo:** Parcelamento de 3 parcelas de 100,00 com a primeira em 02/10: as
parcelas vencem em 02/10, 02/11 e 02/12, e os meses de competência são 09/2026,
10/2026 e 11/2026.

## RN-PAR-008

**Tipo:** Restrição

As parcelas de um parcelamento são numeradas de 1 a N.

## RN-PAR-009

**Tipo:** Restrição

Depois de gerada, cada parcela é um lançamento comum.

## RN-PAR-010

**Tipo:** Restrição

Alterar uma parcela não altera as outras parcelas do parcelamento.

**Exemplo:** Parcelamento de 203,49 em 3 parcelas de 67,83: confirmar a parcela
1 com 67,80 mantém as parcelas 2 e 3 em 67,83.
