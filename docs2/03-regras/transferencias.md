# Regras: transferências

## RN-TRF-001

**Tipo:** Validação

O valor de uma transferência deve ser maior que zero.

## RN-TRF-002

**Tipo:** Validação

A conta de origem de uma transferência deve ser diferente da conta de destino.

## RN-TRF-003

**Tipo:** Validação

Uma transferência só pode ser feita entre contas ativas.

## RN-TRF-004

**Tipo:** Cálculo

Quando a data da transferência não é informada, ela recebe como padrão hoje.

## RN-TRF-005

**Tipo:** Validação

A data da transferência não pode ser posterior a hoje, pois não existe
planejamento de transferências.

## RN-TRF-006

**Tipo:** Validação

A data da transferência não pode ser anterior à data de início da conta de
origem nem da conta de destino, pois o saldo inicial já contém tudo o que
aconteceu antes.

## RN-TRF-007

**Tipo:** Validação

A conta de origem deve ter saldo atual maior ou igual ao valor da transferência.

**Exemplo:** "Conta Corrente" com 1.000,00 e "Investimentos" com 500,00.
Transferir 300,00 da primeira para a segunda: os saldos passam a 700,00 e
800,00. Transferir 1.200,00 da "Conta Corrente" é rejeitado.

## RN-TRF-008

**Tipo:** Restrição

Após criada, uma transferência só permite alterar a descrição.

## RN-TRF-009

**Tipo:** Restrição

Uma transferência não pode ser excluída.

**Exemplo:** Transferência de 300,00 enviada para a conta errada: o erro se
corrige com uma transferência inversa de 300,00.
