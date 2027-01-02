# ADR-0001 - Monorepo

- **Status:** Aceito
- **Data:** 2026-10-17

## Contexto

O projeto tem `api`, `web` e `docs`, é desenvolvido por uma pessoa e serve
também como portfólio.

## Decisão

Usar um único repositório (monorepo).

## Alternativas consideradas

- **Repositório por pasta**
    - **Prós:** isolamento, CI independente.
    - **Contras:** difícil rastrear a ligação entre docs e código, tipos
      duplicados.
- **Monorepo com Nx/Turborepo**
    - **Prós:** cache de build, orquestração.
    - **Contras:** complexidade desnecessária para o tamanho atual.

## Consequências

- **Positivas:** commits atômicos entre front, back e docs.
- **Negativas / custos:** a CI precisa filtrar por pasta.
- **Riscos:** nenhum relevante no tamanho atual.
