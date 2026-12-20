# ADR-0006 - Parcelamento sem tabela própria

- **Status:** Aceito
- **Data:** 19-12-2026

---

## Contexto

Depois de gerada, cada parcela é um lançamento comum, com a sua conta,
categoria, descrição e valor. A tabela `installments` guardava os dados usados
para gerar as parcelas e não tem estado.

Nenhuma das colunas é lida depois da criação. Tipo, descrição, conta e categoria
já foram copiados para cada parcela e podem divergir. Total, quantidade e data
da primeira parcela saem das próprias parcelas. O que resta é a identidade do
grupo, para localizar as parcelas de um mesmo parcelamento.

## Decisão

Remover a tabela `installments`. Em `transactions`:

- `installment_group_id`: UUID gerado pela aplicação, compartilhado pelas
  parcelas do mesmo parcelamento, sem chave estrangeira.
- `installment_number`: posição da parcela, de 1 a N.

As parcelas de um parcelamento são gravadas em uma única transação de banco, com
o mesmo identificador e o mesmo `user_id`. Operações em conjunto localizam as
parcelas por `installment_group_id`. Total, quantidade e parcelas pendentes são
calculados por agrupamento.

Complementa o ADR-0003: o parcelamento deixa de ser entidade com `user_id`
próprio; as parcelas continuam com o seu.

## Alternativas consideradas

- **Manter a tabela `installments`**
    - **Prós:** guarda os parâmetros originais; a chave composta garante o mesmo
      usuário.
    - **Contras:** os dados nunca são lidos depois da criação e duplicam o que
      as parcelas já têm.
- **Identificador inteiro igual ao `id` da primeira parcela**
    - **Prós:** segue a convenção de chaves inteiras.
    - **Contras:** acopla o grupo a uma parcela e exige gravar e depois
      atualizar.
- **Sequência do PostgreSQL**
    - **Prós:** inteiro, sem tabela.
    - **Contras:** objeto extra no schema, sem ganho sobre o UUID.

## Consequências

- **Positivas:** uma tabela a menos e nenhum dado redundante; operações em
  conjunto por `installment_group_id`; coerente com a parcela ser um lançamento
  comum.
- **Negativas / custos:** o total, a quantidade e a data da primeira parcela
  originais deixam de existir como dado; se o usuário editar uma parcela
  Prevista, o total calculado muda. O identificador é a exceção às chaves
  inteiras.
- **Riscos:** sem chave estrangeira, o banco não impede parcelas do mesmo grupo
  com `user_id` diferentes. Mitigado por gerar o id e gravar todas as parcelas
  no mesmo comando, com o `user_id` do contexto, por consultas sempre filtradas
  por `user_id` (ADR-0003) e por teste.
