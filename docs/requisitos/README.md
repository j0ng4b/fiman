# Requisitos

O que o sistema deve fazer (RF) e com que qualidade (RNF). Quem define o escopo
são os requisitos: o que não está aqui está fora do escopo.

Cada funcionalidade tem o seu arquivo, e o prefixo dela aparece nos IDs:

- [contas](contas.md) (`CTA`)
- [categorias](categorias.md) (`CAT`)
- [lançamentos](lancamentos.md) (`LAN`)
- [parcelamento](parcelamento.md) (`PAR`)
- [transferências](transferencias.md) (`TRF`)
- [visões e saldos](visoes-e-saldos.md) (`VIS`)
- [qualidade](qualidade.md) (requisitos não funcionais)

## Definição

Requisito é o que o usuário vê ou aciona, com um verbo só: cadastrar, editar,
listar, confirmar, estornar, exibir. Tem que ser possível verificar se o sistema
cumpre.

Nos RNF a frase traz a medida, como "em menos de 1s, com até 10.000
lançamentos".

## Formato

Um requisito por `##`, com o ID no título e uma frase no formato:

    O sistema deve {verbo} {objeto} {condição}

Os IDs são `RF-{prefixo}-{número}` e `RNF-{número}`. A numeração começa em 001
em cada arquivo.

Exemplos:

- `RF-CTA-001`
- `RNF-001`

## Manutenção

- Alteração na redação do requisito: mantém o ID.
- Alteração na capacidade: apaga o requisito e cria outro com o próximo ID
  disponível.
