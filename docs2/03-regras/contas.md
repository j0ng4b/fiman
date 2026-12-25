# Regras: contas

## RN-CTA-001

**Tipo:** Validação

O saldo inicial da conta pode ser positivo, zero ou negativo.

## RN-CTA-002

**Tipo:** Cálculo

Quando a data de início da conta não é informada, ela recebe como padrão hoje.

## RN-CTA-003

**Tipo:** Validação

A data de início da conta não pode ser futura.

## RN-CTA-004

**Tipo:** Restrição

O saldo inicial e a data de início só podem ser alterados enquanto a conta não
tiver nenhum lançamento nem transferência.

## RN-CTA-005

**Tipo:** Restrição

Uma conta só pode ser excluída se não tiver lançamentos nem transferências. Caso
contrário, só pode ser inativada.

## RN-CTA-006

**Tipo:** Restrição

Uma conta inativa permanece no histórico, e os lançamentos e as transferências
já existentes dela não são afetados.
