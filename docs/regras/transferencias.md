# Regras: transferências

## RN-TRF-001

O valor de uma transferência deve ser maior que zero.

## RN-TRF-002

A conta de origem de uma transferência deve ser diferente da conta de destino.

## RN-TRF-003

Uma transferência só pode ser feita entre contas ativas.

## RN-TRF-004

Quando a data da transferência não é informada, ela recebe como padrão hoje.

## RN-TRF-005

A data da transferência não pode ser posterior a hoje, pois não existe
planejamento de transferências.

## RN-TRF-006

A data da transferência não pode ser anterior à data de início da conta de
origem nem da conta de destino, pois o saldo inicial já contém tudo o que
aconteceu antes.

## RN-TRF-007

A conta de origem deve ter saldo confirmado maior ou igual ao valor da
transferência no fim do dia da data da transferência e no fim de cada dia
seguinte até hoje.

**Exemplo:**

- "Conta Corrente" com R$ 1.000,00 e "Investimentos" com R$ 500,00.
- Transferir R$ 300,00 da primeira para a segunda: os saldos passam a R$ 700,00
  e R$ 800,00, respectivamente.
- Transferir R$ 1.200,00 da "Conta Corrente" é rejeitado.

**Exemplo (retroativa):**

- Conta sem saldo em 01/10 que recebeu R$ 1.000,00 em 10/10:
    - Uma transferência de R$ 500,00 com data 01/10 é rejeitada, mesmo com
      saldo atual suficiente.

## RN-TRF-008

Após criada, uma transferência só permite alterar a descrição.

## RN-TRF-009

Uma transferência não pode ser excluída.

**Exemplo:** transferência de R$ 300,00 enviada para a conta errada: o erro se
corrige com uma transferência inversa de R$ 300,00.

> [!NOTE]
>
> A transferência inversa segue as mesmas regras de qualquer transferência e
> pode ser rejeitada por falta de saldo ou por conta inativa.
