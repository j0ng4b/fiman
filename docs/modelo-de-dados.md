# Modelo de dados

- **Status:** Pronto
- **Versão:** 3.1
- **Última atualização:** 19-12-2026
- **SGBD:** PostgreSQL

Entidades, tabelas, colunas e restrições do banco. O schema Drizzle é a
definição física: este documento descreve a estrutura sem repetir SQL. Os termos
estão no [glossário](glossario.md) e as regras de comportamento, em
[regras](regras.md).

---

## Convenções

- **Chaves:** inteiro gerado pelo banco (identity). Toda tabela tem `id`. A
  exceção é `transactions.installment_group_id`, um UUID gerado pela aplicação
  (ver [ADR-0006](adr/parcelamento-sem-tabela.md)).
- **Dinheiro:** inteiro em centavos, até R$ 21.474.836,47 por valor.
- **Datas:** dia civil, sem horário e sem fuso (`date`). No código, trafegam
  como texto `AAAA-MM-DD`, nunca como objeto de data, para não sofrerem
  conversão de fuso.
- **Mês de competência:** `date` sempre no dia 01 do mês.
- **`type` e `status`:** enums nativos do PostgreSQL (`pgEnum` no Drizzle), um
  para o tipo e outro para o estado.
- **`user_id`:** todas as tabelas, exceto `users`, têm `user_id` obrigatório,
  com padrão 1 (usuário padrão).
- **Colunas técnicas:** `created_at` em todas as tabelas e `updated_at` em
  `transactions`, em UTC (`timestamptz`). Não aparecem na lista de colunas
  abaixo.
- **Valores calculados** não são colunas (ver [abaixo](#valores-calculados)).
- **Acesso:** somente por Drizzle.

Valores de `type`: `I` (receita) ou `E` (despesa).
Valores de `status`: `P` (Previsto), `C` (Realizado) ou `X` (Cancelado).

## DER

```mermaid
erDiagram
    USERS ||--o{ ACCOUNTS : owns
    USERS ||--o{ CATEGORIES : owns
    ACCOUNTS ||--o{ TRANSACTIONS : contains
    CATEGORIES ||--o{ TRANSACTIONS : classifies
    ACCOUNTS ||--o{ TRANSFERS : source
    ACCOUNTS ||--o{ TRANSFERS : destination

    USERS {
        int id PK
        text name
    }
    ACCOUNTS {
        int id PK
        int user_id FK
        text name
        int initial_balance
        date start_date
        bool active
    }
    CATEGORIES {
        int id PK
        int user_id FK
        text name
        enum type
        bool is_system
        bool active
    }
    TRANSACTIONS {
        int id PK
        int user_id FK
        enum type
        enum status
        text description
        int amount
        int paid_amount
        date due_date
        date transaction_date
        date accounting_month
        date reversal_date
        int account_id FK
        int category_id FK
        uuid installment_group_id
        int installment_number
    }
    TRANSFERS {
        int id PK
        int user_id FK
        int from_account_id FK
        int to_account_id FK
        int amount
        date date
        text description
    }
```

Todas as tabelas, exceto `users`, também apontam para `users` por `user_id`. As
setas foram omitidas do diagrama para não poluí-lo.

## Tabelas

### users

Dono dos dados. No MVP existe apenas o usuário padrão (`id = 1`).

- `name` (texto, obrigatório): nome.

### accounts

Onde o dinheiro está (conta corrente, carteira, investimentos). Não há "tipo de
conta": uma conta de investimentos é uma conta comum. Se o tipo for necessário
no futuro, entra como coluna.

- `name` (texto, obrigatório): nome da conta.
- `initial_balance` (inteiro, obrigatório): saldo inicial, em centavos; pode
  ser zero ou negativo.
- `start_date` (data, obrigatório): data de início do rastreamento.
- `active` (booleano, obrigatório): padrão verdadeiro; falso quando inativada.

### categories

Classificação dos lançamentos, sem hierarquia: toda categoria está no mesmo
nível.

- `name` (texto, obrigatório): nome da categoria.
- `type` (`I`/`E`, obrigatório): tipo da categoria.
- `is_system` (booleano, obrigatório): padrão falso; verdadeiro nas categorias
  padrão do sistema.
- `active` (booleano, obrigatório): padrão verdadeiro; falso quando inativada.

### transactions

O lançamento: a tabela central. Previsto e Realizado ficam na mesma linha, então
a variação sai da própria linha, sem junção. Pertence a uma conta e a uma
categoria e, se for parcela, a um parcelamento, identificado por
`installment_group_id`.

- `type` (`I`/`E`, obrigatório): receita ou despesa.
- `status` (`P`/`C`/`X`, obrigatório): estado do lançamento.
- `description` (texto, obrigatório): descrição.
- `amount` (inteiro, obrigatório): valor previsto, em centavos.
- `due_date` (data, obrigatório): data prevista (vencimento).
- `paid_amount` (inteiro, opcional): valor realizado, em centavos. Só em
  Realizado.
- `transaction_date` (data, opcional): data realizada. Só em Realizado.
- `accounting_month` (data, obrigatório): mês de competência.
- `reversal_date` (data, opcional): data do estorno. Só em Realizado estornado.
- `account_id` (chave, obrigatório): conta do lançamento.
- `category_id` (chave, obrigatório): categoria do lançamento.
- `installment_group_id` (uuid, opcional): identificador compartilhado pelas
  parcelas do mesmo parcelamento, gerado pela aplicação. Só em parcela.
- `installment_number` (inteiro, opcional): posição da parcela no parcelamento,
  de 1 a N. Só em parcela.

### transfers

Dinheiro que muda de uma conta para outra, em tabela própria porque não é
receita nem despesa.

- `from_account_id` (chave, obrigatório): conta de origem.
- `to_account_id` (chave, obrigatório): conta de destino.
- `amount` (inteiro, obrigatório): valor, em centavos.
- `date` (data, obrigatório): dia da transferência.
- `description` (texto, opcional): observação.

## Valores calculados

Não são colunas: são calculados na consulta, nunca armazenados. A conta, em
particular, não guarda saldo: os saldos saem sempre dos movimentos.

- **Saldo atual, saldo projetado:** `accounts`, `transactions` e `transfers`.
- **Saldo acumulado, resultado:** `transactions` e `transfers`, por período.
- **Vencido:** `status`, `due_date` e hoje.
- **Variação de data e de valor:** `due_date`, `transaction_date`, `amount`,
  `paid_amount`.
- **Estornado:** `reversal_date` preenchida.
- **Mês de apuração:** `status`, `accounting_month` e `transaction_date`.
- **Total, quantidade e parcelas pendentes de um parcelamento:** `amount`,
  `status` e `installment_number`, agrupados por `installment_group_id`.

## Restrições

O banco garante a estrutura. As regras de comportamento (imutabilidade do
Realizado, estorno uma só vez, travas do saldo inicial) ficam no domínio, com
testes.

**Propriedade dos dados:** conta e categoria referenciadas por um registro
pertencem ao mesmo usuário dele. Cada referência é uma chave composta com
`user_id`, e as tabelas referenciadas têm o único correspondente como alvo. O
parcelamento não é tabela, então a mesma garantia fica no domínio (ver
[ADR-0006](adr/parcelamento-sem-tabela.md)).

**accounts**

- Único `(id, user_id)`, alvo das referências.

**categories**

- Único `(user_id, type, name)`.
- Único `(id, user_id, type)`, alvo das referências.
- Categoria do sistema é sempre ativa.

**transactions**

- `amount` maior que zero; `paid_amount`, quando existe, também.
- Realizado tem `transaction_date` e `paid_amount`; Previsto e Cancelado não
  têm.
- `reversal_date` só existe em Realizado e é igual ou posterior a
  `transaction_date`.
- `accounting_month` é o dia 01 de um mês e não é posterior a `due_date`.
- `installment_group_id` e `installment_number` existem juntos ou nenhum dos
  dois, e `(user_id, installment_group_id, installment_number)` é único.
- `installment_number`, quando existe, é maior ou igual a 1.
- A conta é do mesmo usuário: `(account_id, user_id)` referencia
  `accounts (id, user_id)`.
- A categoria é do mesmo usuário e tem o mesmo tipo:
  `(category_id, user_id, type)` referencia `categories (id, user_id, type)`.

**transfers**

- `amount` maior que zero.
- Origem diferente do destino.
- Origem e destino são do mesmo usuário da transferência:
  `(from_account_id, user_id)` e `(to_account_id, user_id)` referenciam
  `accounts (id, user_id)`.

**Em todas:** nenhuma exclusão em cascata.

## Índices

Para sustentar as visões diária, mensal e anual em `transactions`:

- `(account_id, due_date)`
- `(account_id, transaction_date)`
- `(account_id, accounting_month)`

A restrição única de parcelamento, que começa por `user_id` e
`installment_group_id`, já serve de índice para localizar as parcelas de um
parcelamento.

Em `transfers`:

- `(from_account_id, date)`
- `(to_account_id, date)`

## Decisões de modelagem

- **Previsto e Realizado na mesma linha:** a variação sai da própria linha, sem
  junção.
- **Duas datas para o dinheiro e o orçamento:** a data do dinheiro (`due_date`,
  `transaction_date`) e o mês de competência (`accounting_month`) são colunas
  distintas.
- **Mês de apuração calculado, não gravado:** as visões mensal e anual usam o
  menor entre `accounting_month` e o mês de `transaction_date` (Realizado), e
  `accounting_month` para Previsto. Gravar o valor poderia divergir do que as
  duas colunas dizem.
- **Estorno em `reversal_date`:** o lançamento não é duplicado. Assim não existe
  estorno de estorno.
- **Transferência em tabela própria:** não é receita nem despesa.
- **Parcelamento e transferência são gravados em uma única transação de banco:**
  uma falha no meio não deixa dados parciais.
- **Parcelamento sem tabela:** conta, categoria e demais dados informados na
  criação valem só para gerar as parcelas, e cada parcela guarda os seus. O que
  liga as parcelas é `installment_group_id`. Ver
  [ADR-0006](adr/parcelamento-sem-tabela.md).
- **Categoria obrigatória:** `category_id` não nulo; a atribuição da categoria
  padrão do sistema é feita pela aplicação.
- **Enums nativos para tipo e estado:** são valores fixos, então o banco os
  valida e o Drizzle os tipa.
- **Dinheiro em centavos:** o Drizzle devolve tipos decimais como texto, e o
  inteiro evita uma biblioteca decimal.
- **Saldos e demais valores calculados não são guardados:** evita divergência
  entre o saldo salvo e os movimentos.
- **Referências compostas com `user_id`:** o banco garante que um registro nunca
  aponte para conta, categoria ou parcelamento de outro usuário, em vez de
  depender só da camada de acesso a dados. Na categoria, a mesma referência
  garante também o tipo.
