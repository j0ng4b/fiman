# Glossário

- **Status:** Pronto
- **Versão:** 2.1
- **Última atualização:** 19-12-2026

Vocabulário do sistema. Os docs usam o termo em português; o código e o banco
usam o nome da coluna **Em código**. O que é "calculado" não é salvo no banco.

## Lançamentos

### Lançamento

Uma receita ou despesa. É a unidade central do sistema.

**Em código:** tabela `transactions`.

### Receita / Despesa

Entrada / saída de dinheiro.

**Em código:** `type` = `I` / `E`.

### Previsto

Lançamento planejado, que ainda não aconteceu.

**Em código:** `status` = `P`.

### Realizado

Lançamento que já aconteceu.

**Em código:** `status` = `C`.

### Cancelado

Lançamento previsto que foi descartado (fica só no histórico).

**Em código:** `status` = `X`.

### Data prevista

Vencimento: quando deveria pagar ou receber.

**Em código:** `due_date`.

### Valor previsto

Valor planejado.

**Em código:** `amount`.

### Data realizada

Dia em que pagou ou recebeu de fato. Só existe em Realizado.

**Em código:** `transaction_date`.

### Valor realizado

Valor pago ou recebido de fato. Só existe em Realizado.

**Em código:** `paid_amount`.

### Confirmar

Passar de Previsto para Realizado, informando data e valor realizados.

**Em código:** `status` de `P` para `C`.

### Vencido

Previsto cuja data prevista é anterior a hoje.

**Em código:** `overdue`, calculado.

### Variação

Diferença entre previsto e realizado, em dias (data) e em valor.

**Em código:** `date_variation`, `value_variation`, calculados.

### Estorno

Anula um lançamento realizado a partir de uma data, sem apagá-lo.

**Em código:** `reversal_date`.

### Mês de competência

Mês do orçamento a que o lançamento pertence. Pode ser anterior ao mês do
vencimento (assim se reserva em um mês uma despesa que vence no seguinte). Não
muda quando o lançamento é pago.

**Em código:** `accounting_month`.

### Mês de apuração

Mês em que um lançamento conta nas visões mensal e anual e no saldo acumulado.

**Em código:** `effective_month`, calculado.

### Categoria

Classificação do lançamento (Moradia, Salário...). Tem tipo receita ou despesa.

**Em código:** tabela `categories`.

### Categoria padrão

"Outros": uma por tipo, usada quando nenhuma categoria é informada.

**Em código:** `categories.is_system = true`.

## Contas e movimentações

### Conta

Onde o dinheiro está (conta corrente, carteira, investimentos).

**Em código:** tabela `accounts`.

### Saldo inicial

Quanto a conta tinha quando começou a ser rastreada. Não é receita.

**Em código:** `initial_balance`.

### Data de início

Dia a partir do qual a conta é rastreada.

**Em código:** `start_date`.

### Transferência

Dinheiro que muda de uma conta sua para outra. Não é receita nem despesa.

**Em código:** tabela `transfers`.

### Parcelamento

Divide uma operação em parcelas mensais, geradas automaticamente.

**Em código:** `transactions.installment_group_id`, compartilhado pelas
parcelas. Não há tabela.

### Parcela

Lançamento gerado por um parcelamento, com valor e data próprios.

**Em código:** `transactions.installment_group_id` e `installment_number`.

### Inativar

Impedir novo uso de uma conta ou categoria sem apagar o histórico.

**Em código:** `active = false`.

## Saldos e visões

### Hoje

Data atual do sistema.

**Em código:** `today`.

### Data de consulta

Data para a qual se consulta o saldo projetado (é parâmetro, não é salva).

**Em código:** `as_of`.

### Saldo atual

Dinheiro que está na conta hoje (só realizados).

**Em código:** `current_balance`, calculado.

### Saldo projetado

Saldo estimado na data de consulta, incluindo os previstos.

**Em código:** `projected_balance`, calculado.

### Resultado

Receitas menos despesas de um período (sem transferências nem saldo inicial).

**Em código:** `result`, calculado.

### Saldo acumulado

Saldo inicial somado, período a período, ao resultado e às transferências.

**Em código:** `cumulative_balance`, calculado.

### Visão diária

Dia a dia, pela **data do dinheiro** (data realizada ou data prevista).

**Em código:** `daily`.

### Visão mensal e anual

Por período, pelo **mês de apuração**.

**Em código:** `monthly`, `yearly`.

## Data do dinheiro, competência e apuração

A visão diária mostra quando o dinheiro se move. A mensal e a anual mostram o
mês de apuração: o mês do orçamento (competência), antecipado para o mês do
pagamento quando o dinheiro saiu antes dele.

Exemplo: uma fatura que vence em 02/10 tem mês de competência 09/2026.

- Prevista, conta em setembro: o valor já entra no planejado, mas o dinheiro só
  sai em outubro.
- Paga em 28/09 ou em 03/10, continua em setembro (o orçamento reservado).
- Paga em 28/08, conta em agosto, quando o dinheiro de fato saiu.
