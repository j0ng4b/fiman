# Documentação - Fiman

Documentação do projeto, escrita de forma incremental: cada documento tem o
mínimo necessário para começar a construir. O que ainda não existe é criado
junto da fatia de código que o exigir.

## Documentos

- [Glossário](glossario.md) - o que cada termo significa e como se chama no
  código.
- [Visão](visao.md) - problema, objetivo e escopo.
- [Requisitos](requisitos.md) - o que o sistema deve fazer (RF) e qualidades
  (RNF).
- [Regras](regras.md) - regras de negócio e fórmulas de cálculo (RN).
- [Modelo de dados](modelo-de-dados.md) - tabelas, colunas e restrições do
  banco.
- [Decisões técnicas](adr/README.md) - decisões técnicas, um arquivo por
  decisão.
- [Casos de uso](casos-de-uso/README.md) - casos de uso do sistema (criado sob
  demanda).
- [Protótipos](prototipos/README.md) - protótipos do sistema (criado sob
  demanda).

## Convenções

- **IDs** (nunca reutilizar um ID removido):
    - `RF-001` - requisito funcional.
    - `RNF-001` - requisito não funcional.
    - `RN-001` - regra de negócio.
    - `UC-001` - caso de uso.
    - `ADR-0001` - decisão técnica.
- **Status** (no cabeçalho de cada documento):
    - `Rascunho`: em escrita, pode mudar.
    - `Pronto`: revisado e consistente com os outros; pode implementar.
- **Prioridade:** `Must`, `Should` e `Could` entram no MVP; `Won't` fica para
  depois.
- **Diagramas:** Mermaid em blocos ` ```mermaid `, que o GitHub renderiza.
- **Formatação:** texto quebrado em 80 colunas e sem tabelas Markdown
  (metadados em `- **Campo:** valor` e itens em listas ou seções `### ID`).

## Princípios

- **Um nome por conceito.** O termo do glossário é o que se usa nos docs, e o
  nome da coluna é o que se usa no código.
- **Cada fato mora em um só lugar.** Fórmulas ficam em `regras`, estrutura do
  banco em `modelo-de-dados`. Os outros docs apontam para lá em vez de copiar.
- **Regra curta e testável.** Se não dá para escrever um teste para ela, ela
  está vaga.

## Fluxo de trabalho

Documentar > implementar uma fatia (tela, API e banco) > voltar e atualizar o
que a prática mostrou. Se o escopo mudar, atualizar `requisitos` e `regras`
antes de codar.
