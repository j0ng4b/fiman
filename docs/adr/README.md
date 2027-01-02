# Registros de decisão de arquitetura (ADR)

Um ADR por decisão técnica relevante: o que foi decidido e por quê.

## Formato

- Um arquivo por decisão, nomeado `NNNN-titulo.md`. O número é o ID e nunca é
  reutilizado.
- Um ADR aceito não é editado. Se a decisão mudar, cria-se outro ADR que o
  substitui, e o antigo passa a `Substituído por ADR-xxxx`.
- O status é `Aceito` ou `Substituído por ADR-xxxx`.
- Datas no formato `AAAA-MM-DD`.

## Decisões

- [ADR-0001](0001-monorepo.md): repositório único.
- [ADR-0002](0002-banco-de-dados.md): escolha do banco de dados.
- [ADR-0003](0003-usuario-padrao-sem-autenticacao.md): `user_id` em todas as
  entidades, sem autenticação no MVP.
- [ADR-0004](0004-eixos-de-tempo.md): dois eixos de tempo: data do dinheiro e
  mês de competência.
- [ADR-0005](0005-mes-de-apuracao.md): mês de apuração: o mês em que o dinheiro
  conta nas visões.
- [ADR-0006](0006-parcelamento-sem-tabela.md): parcelamento sem tabela, operado
  como grupo.

## Template

Para criar um novo arquivo de decisão deve set utilizado o template abaixo.

```markdown
# ADR-xxxx - Título

- **Status:** Aceito
- **Data:** AAAA-MM-DD

## Contexto

// Que problema ou força motivou a decisão?

## Decisão

// O que foi decidido.

## Alternativas consideradas

- **Alternativa**
    - **Prós:**
    - **Contras:**

## Consequências

- **Positivas:**
- **Negativas / custos:**
- **Riscos:**
```
