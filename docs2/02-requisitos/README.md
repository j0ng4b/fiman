# Requisitos

Este documento responde: **o que o sistema deve fazer** (RF) e **com que
qualidade** (RNF). Quem define o escopo são os requisitos: o que não está aqui
está fora do escopo.

## Arquivos

Um arquivo por funcionalidade, com o prefixo usado nos IDs:

- [`contas.md`](contas.md) (`CTA`)
- [`categorias.md`](categorias.md) (`CAT`)
- [`lancamentos.md`](lancamentos.md) (`LAN`)
- [`parcelamento.md`](parcelamento.md) (`PAR`)
- [`transferencias.md`](transferencias.md) (`TRF`)
- [`visoes-e-saldos.md`](visoes-e-saldos.md) (`VIS`)
- [`qualidade.md`](qualidade.md) (requisitos não funcionais, sem prefixo de
  funcionalidade)

Uma funcionalidade nova ganha um arquivo e um prefixo de três letras.

## Formato

- Título `#` com o nome da funcionalidade (`# Requisitos: contas`).
- Um requisito por `##`, com o ID no título, seguido de uma única frase.
- A frase segue `O sistema deve {verbo} {objeto} {condição}`.
- IDs: `RF-CTA-001` (funcional) e `RNF-001` (não funcional). A numeração começa
  em 001 em cada arquivo.

## O que é requisito

Um requisito é uma **capacidade visível ao usuário**, com **um só verbo**:
cadastrar, editar, listar, confirmar, estornar, exibir.

O teste para decidir:

- Se o usuário vê ou aciona, é requisito.
- Se só calcula, valida ou restringe, é regra, e não se repete aqui.
- Um requisito deve ser verificável: dá para dizer se o sistema o cumpre ou não.

Nos requisitos não funcionais, a frase traz o critério medido (tempo, volume,
limite), como em "em menos de 1 s, com até 10.000 lançamentos".

## Manutenção

- Mesma capacidade, redação nova: edita no lugar e mantém o ID.
- Outra capacidade: apaga o requisito e cria um novo com o próximo ID livre. O
  ID apagado não é reaproveitado.
- Nada fica marcado como obsoleto: o histórico é o git.
- Capacidade fora do escopo atual não entra aqui: vai para uma issue.
