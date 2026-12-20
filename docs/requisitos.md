# Requisitos

- **Status:** Pronto
- **Versão:** 2.0
- **Última atualização:** 19-12-2026

O que o sistema deve fazer (RF) e as qualidades que deve ter (RNF). Os termos
estão no [glossário](glossario.md); as fórmulas e restrições, em
[regras](regras.md).

- **Prioridade:** `Must`, `Should` e `Could` entram no MVP. `Won't` fica para
  depois do MVP (ver [visão](visao.md)).

- **Formato:** `O sistema deve {verbo} {objeto} {condição}`. Um requisito é uma
  verificação possível.

- **Numeração:** os IDs seguem a ordem das seções. Quando um requisito novo for
  criado, ele recebe o próximo número livre e fica na seção a que pertence,
  mesmo que o número fique fora de ordem.

---

## Requisitos funcionais

### Contas

#### RF-001

- **Prioridade:** Must

O sistema deve permitir cadastrar, editar, inativar e excluir contas.

#### RF-002

- **Prioridade:** Must

O sistema deve exigir, ao cadastrar uma conta, o saldo inicial e a data de
início do rastreamento.

**Exemplos**

- Cadastrar conta com saldo inicial de 1.500,00 e data de início 09/10/2026: o
  saldo atual é 1.500,00 e o resultado de outubro continua 0,00.
- Conta com saldo inicial de 1.500,00 e uma despesa Realizada: alterar o saldo
  inicial é rejeitado.

### Categorias

#### RF-003

- **Prioridade:** Must

O sistema deve permitir cadastrar, editar, inativar e excluir categorias de
receita e de despesa.

#### RF-004

- **Prioridade:** Must

O sistema deve atribuir a categoria padrão do tipo do lançamento a lançamentos
criados sem categoria.

**Exemplo**

- Registrar uma despesa de 50,00 sem informar a categoria: ela é criada na
  categoria padrão "Outros" de despesa.

### Lançamentos

#### RF-005

- **Prioridade:** Must

O sistema deve permitir registrar lançamentos (receitas e despesas) como
Previstos ou Realizados.

#### RF-006

- **Prioridade:** Must

O sistema deve registrar, em cada lançamento, a data prevista e o valor previsto
e, quando Realizado, a data realizada e o valor realizado.

#### RF-007

- **Prioridade:** Must

O sistema deve permitir informar, em um lançamento, um mês de competência igual
ou anterior ao mês da data prevista, assumindo por padrão o mês da data
prevista.

#### RF-008

- **Prioridade:** Must

O sistema deve permitir confirmar um lançamento Previsto, informando a data
realizada e o valor realizado.

#### RF-009

- **Prioridade:** Must

O sistema deve manter o mês de competência de um lançamento ao confirmá-lo,
mesmo que o pagamento ocorra em outro mês.

#### RF-010

- **Prioridade:** Must

O sistema deve permitir editar e cancelar lançamentos Previstos.

#### RF-011

- **Prioridade:** Should

O sistema deve permitir estornar um lançamento Realizado, registrando a data do
estorno no próprio lançamento, que permanece visível.

#### RF-012

- **Prioridade:** Should

O sistema deve indicar, em cada lançamento, o estado e a pontualidade: Previsto,
Vencido, Realizado em dia, Realizado adiantado ou Realizado atrasado.

#### RF-013

- **Prioridade:** Should

O sistema deve exibir a variação de valor, absoluta e percentual, dos
lançamentos Realizados.

#### RF-014

- **Prioridade:** Must

O sistema deve listar os lançamentos, com filtro por período, conta, categoria e
estado.

**Exemplos**

- Conta de luz Prevista de 120,00 para 10/10, confirmada com 118,50 em 08/10: o
  lançamento fica Realizado, adiantado em 2 dias, com variação de valor de 1,50
  a favor do usuário.
- Registrar uma despesa já Realizada de 85,00 em 10/10: o valor previsto é 85,00
  e a data prevista é 10/10. O lançamento aparece como em dia.
- Lançamento Previsto com data prevista 05/10, consultado em 09/10: aparece como
  Vencido.
- Despesa Prevista de 400,00 com data prevista 02/10 e mês de competência
  09/2026: entra no planejado de setembro, não no de outubro. Confirmada em
  03/10, continua em setembro.
- Despesa Realizada de 120,00 em 08/10: alterar o valor realizado é rejeitado.
  Estornada em 09/10, o original continua com 120,00 em 08/10, e o efeito é
  anulado a partir de 09/10.
- Despesa Prevista cancelada: o estado passa a Cancelado e ela deixa de entrar
  no saldo projetado.
- Despesa Prevista de 400,00 com data prevista 02/10 e mês de competência
  09/2026: entra no planejado de setembro, não no de outubro. Confirmada em
  03/10, continua em setembro. Confirmada em 28/08, passa a contar em agosto nas
  visões mensal e anual, e o mês de competência continua 09/2026.

### Parcelamento

#### RF-015

- **Prioridade:** Must

O sistema deve permitir criar um parcelamento, gerando automaticamente as
parcelas mensais vinculadas.

#### RF-016

- **Prioridade:** Must

O sistema deve permitir confirmar uma parcela sem afetar as demais parcelas do
mesmo parcelamento.

#### RF-017

- **Prioridade:** Should

O sistema deve permitir, ao criar um parcelamento, aplicar a todas as parcelas o
mês de competência anterior ao mês da data prevista.

**Exemplos**

- Parcelamento de 100,00 em 3 parcelas: os valores previstos são 33,34, 33,33 e
  33,33.
- Parcelamento de 203,49 em 3 parcelas de 67,83. Confirmar a parcela 1 com
  67,80: as parcelas 2 e 3 continuam com 67,83.
- Parcelamento de 3 parcelas de 100,00 com a primeira em 02/10, com competência
  no mês anterior: as parcelas vencem em 02/10, 02/11 e 02/12, e os meses de
  competência são 09/2026, 10/2026 e 11/2026.

### Transferências

#### RF-018

- **Prioridade:** Must

O sistema deve permitir registrar transferências entre contas do usuário.

**Exemplos**

- "Conta Corrente" com 1.000,00 e "Investimentos" com 500,00. Transferir 300,00
  da primeira para a segunda: os saldos passam a 700,00 e 800,00.
- Em outubro, receita Realizada de 500,00, despesa Realizada de 200,00 e
  transferência de 300,00 para outra conta: a visão mensal mostra resultado de
  300,00 e transferências enviadas de 300,00.

### Visões e saldos

#### RF-019

- **Prioridade:** Must

O sistema deve exibir o saldo atual de cada conta.

#### RF-020

- **Prioridade:** Must

O sistema deve exibir o saldo projetado de uma conta para uma data de consulta,
considerando os lançamentos Previstos.

#### RF-021

- **Prioridade:** Must

O sistema deve calcular a visão diária pela data realizada (Realizados) e pela
data prevista (Previstos), ignorando o mês de competência.

#### RF-022

- **Prioridade:** Must

O sistema deve calcular as visões mensal e anual, previstas e realizadas, pelo
mês de apuração do lançamento: o mês de competência ou, para um Realizado pago
antes dele, o mês da data realizada.

#### RF-023

- **Prioridade:** Must

O sistema deve exibir, nas visões diária, mensal e anual, as receitas, as
despesas, as transferências, o resultado e o saldo acumulado de cada conta.

**Exemplos**

- Conta com saldo atual de 1.000,00, receita Prevista de 500,00 em 20/10 e
  despesa Prevista de 200,00 em 25/10: o saldo projetado para 31/10 é 1.300,00.
- Despesa com data prevista 01/01/2027 e mês de competência 12/2026: entra na
  visão anual de 2026, e não na de 2027. Paga em 03/01/2027, continua em 2026.
- Despesa de 400,00 com data prevista 02/10 e competência 09/2026: a visão
  diária mostra a despesa em 02/10, e a visão mensal, em setembro. Paga em
  28/08, aparece em 28/08 na visão diária e em agosto na mensal.

### Depois do MVP

Descrição completa de cada item na [visão](visao.md).

#### RF-024

- **Prioridade:** Won't

O sistema deve permitir exportar os lançamentos filtrados para arquivos no
formato CSV.

#### RF-025

- **Prioridade:** Won't

O sistema deve permitir importar lançamentos de receitas e despesas a partir de
um arquivo CSV estruturado.

#### RF-026

- **Prioridade:** Won't

O sistema deve ajustar para o primeiro dia útil seguinte a data prevista das
parcelas geradas que caírem em fim de semana ou feriado nacional, permitindo ao
usuário alterá-la manualmente.

---

## Requisitos não funcionais

### RNF-001

- **Categoria:** Desempenho
- **Prioridade:** Should
- **Critério:** Resposta < 300 ms com até 10.000 lançamentos.

Listagem de lançamentos filtrada por período.

### RNF-002

- **Categoria:** Usabilidade
- **Prioridade:** Should
- **Critério:** No máximo 3 cliques ou toques a partir do Dashboard.

Inclusão rápida de novos lançamentos a partir da tela inicial.

### RNF-003

- **Categoria:** Arquitetura
- **Prioridade:** Must
- **Critério:** Todas as entidades de negócio têm o campo `user_id`, mesmo no
  MVP com um só usuário.

Preparação do modelo de dados para múltiplos usuários.

### RNF-004

- **Categoria:** Compatibilidade
- **Prioridade:** Should
- **Critério:** Funcional em telas de desktop e de celular.

Interface web responsiva, projetada primeiro para celular (mobile-first).

### RNF-005

- **Categoria:** Integridade
- **Prioridade:** Must
- **Critério:** Uma falha no meio da operação não deixa dados parciais.

Operações que alteram mais de um registro (transferência e parcelamento) são
atômicas.

### RNF-006

- **Categoria:** Manutenibilidade
- **Prioridade:** Could
- **Critério:** Cobertura ≥ 80% da camada de regras de negócio.

Testes automatizados das regras de negócio.

### RNF-007

- **Categoria:** Desempenho
- **Prioridade:** Should
- **Critério:** Resposta < 1 s com até 10.000 lançamentos.

Exibição das visões diária, mensal e anual e do saldo projetado.

### RNF-008

- **Categoria:** Segurança
- **Prioridade:** Should
- **Critério:** Escuta apenas em `localhost` ou rede privada.

Enquanto não houver autenticação, a API não é acessível publicamente.

### RNF-009

- **Categoria:** Integridade
- **Prioridade:** Must
- **Critério:** A soma das parcelas é sempre igual ao valor total; nenhuma
  operação gera diferença de centavos.

Valores monetários sem erro de arredondamento.
