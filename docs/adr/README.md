# Registros de decisão de arquitetura (ADR)

Um ADR por decisão técnica relevante: o que foi decidido e por quê, para não
precisar reconstruir o raciocínio depois.

## Como usar

- Um arquivo por decisão, nomeado `titulo.md`. O ID (`ADR-NNNN`) fica no título
  do documento, segue a ordem de criação e nunca é reutilizado.
- Para criar um novo, copie [`template.md`](template.md).
- Um ADR aceito não é editado. Se a decisão mudar, cria-se outro ADR que o
  substitui, e o antigo passa a `Substituído por ADR-xxxx`.
- Datas no formato `DD-MM-AAAA`.
- **Status:** `Proposto`, `Aceito`, `Substituído por ADR-xxxx` ou `Rejeitado`.

## Decisões

- [ADR-0001](monorepo.md) - Monorepo (`Aceito`, 17-10-2026)
- [ADR-0002](banco-de-dados.md) - Banco de dados: PostgreSQL (`Aceito`,
  17-10-2026)
- [ADR-0003](usuario-padrao-sem-autenticacao.md) - `user_id` em todas as
  entidades, sem autenticação no MVP (`Aceito`, 05-11-2026)
- [ADR-0004](0004-eixos-de-tempo.md) - Dois eixos de tempo: data do dinheiro e
  mês de competência (`Substituído por ADR-0005`, 05-11-2026)
- [ADR-0005](0005-mes-de-apuracao.md) - Mês de apuração: o mês em que o dinheiro
  conta nas visões (`Aceito`, 19-12-2026)
- [ADR-0006](parcelamento-sem-tabela.md) - Parcelamento sem tabela própria
  (`Aceito`, 19-12-2026)
