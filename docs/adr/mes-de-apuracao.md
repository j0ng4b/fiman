# ADR-0005 - Mês de apuração: o mês em que o dinheiro conta nas visões

- **Status:** Aceito
- **Data:** 19-12-2026

---

## Contexto

O ADR-0004 agrupava as visões mensal e anual pelo mês de competência, que não
muda quando o lançamento é pago. Uma despesa reservada para o mês seguinte e
paga antes dele aparecia no mês seguinte, embora o dinheiro tivesse saído no
mês atual. A visão não mostrava o fluxo real do dinheiro.

## Decisão

Mantém do ADR-0004:

1. **Data do dinheiro (visão diária):** o lançamento aparece em
   `transaction_date` (Realizado) ou em `due_date` (Previsto).
2. **Mês de competência:** `accounting_month` continua gravado, sempre no dia 01
   de um mês, com padrão no mês de `due_date`, igual ou anterior ao mês de
   `due_date` (`CHECK`), e não muda quando o lançamento é pago.

Muda o agrupamento das visões mensal e anual, que passa a ser o **mês de
apuração**, calculado e nunca gravado:

- Previsto: o mês de competência.
- Realizado: o menor entre o mês de competência e o mês da data realizada.

Pagar antes do mês de competência traz o lançamento para o mês do pagamento.
Pagar no mês de competência ou depois mantém a reserva.

## Alternativas consideradas

- **Manter o ADR-0004 (apuração igual à competência)**
    - **Prós:** simples; a competência é o único eixo.
    - **Contras:** pagamento antecipado aparece no mês seguinte, e a visão
      deixa de refletir o fluxo real.
- **Alterar `accounting_month` ao pagar antes**
    - **Prós:** nenhuma regra de cálculo nova.
    - **Contras:** perde a competência original, contradiz a imutabilidade do
      Realizado e não tem como desfazer.
- **Gravar o mês de apuração em coluna**
    - **Prós:** consulta mais simples.
    - **Contras:** valor redundante que pode divergir das colunas de origem.

## Consequências

- **Positivas:** as visões mensal e anual mostram quando o dinheiro de fato
  saiu, sem perder a competência original e sem coluna nova.
- **Negativas / custos:** confirmar um Previsto pode mudar o mês em que ele
  aparece nas visões mensal e anual; a consulta é mais complexa. O saldo
  acumulado mensal ainda pode diferir do saldo da conta na mesma data, e a
  interface deve rotular isso.
- **Riscos:** confusão entre data do dinheiro, competência e apuração.
  Mitigado por nomes claros nas telas e por testes em que o pagamento cai antes,
  dentro e depois do mês de competência, inclusive cruzando o ano.
