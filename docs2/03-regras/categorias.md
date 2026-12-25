# Regras: categorias

## RN-CAT-001

**Tipo:** Validação

A categoria de um lançamento deve ter o mesmo tipo (receita ou despesa) que ele.

## RN-CAT-002

**Tipo:** Restrição

O tipo de uma categoria não pode ser alterado depois que ela tiver lançamentos.

## RN-CAT-003

**Tipo:** Restrição

Todo lançamento tem uma categoria.

## RN-CAT-004

**Tipo:** Cálculo

Um lançamento criado sem categoria recebe a categoria padrão do seu tipo.

**Exemplo:** Registrar uma despesa de 50,00 sem informar a categoria: ela é
criada na categoria padrão "Outros" de despesa.

## RN-CAT-005

**Tipo:** Restrição

As categorias padrão do sistema não podem ser inativadas, excluídas nem ter o
nome ou o tipo alterados.

## RN-CAT-006

**Tipo:** Restrição

Uma categoria só pode ser excluída se não tiver lançamentos. Caso contrário, só
pode ser inativada.

## RN-CAT-007

**Tipo:** Restrição

Uma categoria inativa permanece no histórico, e os lançamentos já existentes com
essa categoria não são afetados.
