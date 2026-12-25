# Glossário

Os termos do sistema e como cada um se chama no código. Os docs usam o termo em
português, e o código e o banco usam o nome em "Em código". O que é "calculado"
não é salvo no banco.

## Cancelado

Lançamento Previsto que foi descartado e fica só no histórico.

**Em código:** `status` = `X`.

## Categoria

Classificação do lançamento (Moradia, Salário...). Tem tipo receita ou despesa.

**Em código:** tabela `categories`.

## Categoria padrão

"Outros": uma por tipo, usada quando nenhuma categoria é informada.

**Em código:** `categories.is_system = true`.

## Confirmar

Passar um lançamento de Previsto para Realizado, informando data e valor
realizados.

**Em código:** `status` de `P` para `C`.

## Conta

Onde o dinheiro está (conta corrente, carteira, investimentos).

**Em código:** tabela `accounts`.

## Data de consulta

Data para a qual se consulta o saldo projetado. É um parâmetro, não é salva.

**Em código:** `as_of`.

## Data de início

Dia a partir do qual a conta é rastreada.

**Em código:** `start_date`.

## Data do dinheiro

Dia em que o dinheiro se move: a data realizada, no Realizado, ou a data
prevista, no Previsto.

**Em código:** `transaction_date` ou `due_date`.

## Data prevista

Vencimento: quando o pagamento ou o recebimento deveria acontecer.

**Em código:** `due_date`.

## Data realizada

Dia em que o pagamento ou o recebimento aconteceu de fato. Só existe em
Realizado.

**Em código:** `transaction_date`.

## Estorno

Anula um lançamento Realizado a partir de uma data (a data do estorno), sem
apagá-lo.

**Em código:** `reversal_date`.

## Hoje

Data atual do sistema.

**Em código:** `today`.

## Inativar

Impedir o novo uso de uma conta ou categoria, sem apagar o histórico.

**Em código:** `active = false`.

## Lançamento

Uma receita ou despesa. É a unidade central do sistema.

**Em código:** tabela `transactions`.

## Mês de apuração

Mês em que o lançamento conta nas visões mensal e anual e nos saldos
acumulados. Parte do mês de competência, mas pode ser antecipado pelo
pagamento.

**Em código:** `effective_month`, calculado.

## Mês de competência

Mês do orçamento a que o lançamento pertence. Pode ser anterior ao mês do
vencimento. Não muda quando o lançamento é pago.

**Em código:** `accounting_month`.

## Parcela

Lançamento gerado por um parcelamento, com valor e data próprios.

**Em código:** `transactions.installment_group_id` e `installment_number`.

## Parcelamento

Divide uma operação em parcelas mensais, geradas automaticamente.

**Em código:** `transactions.installment_group_id`, compartilhado pelas
parcelas. Não há tabela.

## Previsto

Lançamento planejado, que ainda não aconteceu.

**Em código:** `status` = `P`.

## Realizado

Lançamento que já aconteceu.

**Em código:** `status` = `C`.

## Receita e despesa

Entrada e saída de dinheiro.

**Em código:** `type` = `I` e `type` = `E`.

## Reserva

Lançamento com mês de competência anterior ao mês da data prevista: o valor é
separado em um mês para ser pago nos seguintes.

**Em código:** `accounting_month` anterior ao mês de `due_date`.

## Resultado

Quanto as receitas superaram as despesas em um período.

**Em código:** `result`, calculado.

## Saldo acumulado

Saldo da conta ao fim de um período, somando tudo o que aconteceu desde o
início.

**Em código:** `cumulative_balance`, calculado.

## Saldo atual

Dinheiro que está na conta hoje, considerando só o que já aconteceu.

**Em código:** `current_balance`, calculado.

## Saldo inicial

Quanto a conta tinha quando começou a ser rastreada. Não é receita.

**Em código:** `initial_balance`.

## Saldo projetado

Saldo estimado na data de consulta, incluindo os lançamentos Previstos.

**Em código:** `projected_balance`, calculado.

## Transferência

Dinheiro que muda de uma conta do usuário para outra. Não é receita nem
despesa.

**Em código:** tabela `transfers`.

## Valor previsto

Valor planejado.

**Em código:** `amount`.

## Valor realizado

Valor pago ou recebido de fato. Só existe em Realizado.

**Em código:** `paid_amount`.

## Variação

Diferença entre o previsto e o realizado, em dias (data) e em valor.

**Em código:** `date_variation` e `value_variation`, calculadas.

## Vencido

Previsto cuja data prevista é anterior a hoje.

**Em código:** `overdue`, calculado.

## Visão anual

O dinheiro ano a ano.

**Em código:** `yearly`.

## Visão diária

O dinheiro dia a dia.

**Em código:** `daily`.

## Visão mensal

O orçamento mês a mês.

**Em código:** `monthly`.
