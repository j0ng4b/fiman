# Regras

O que o sistema sempre cumpre: o que é válido, como se calcula e o que é
proibido. Algumas regras podem ter exemplos para ilustrar melhor a sua
definição.

Cada funcionalidade tem o seu arquivo, e o prefixo dela aparece nos IDs:

- [contas](contas.md) (`CTA`)
- [categorias](categorias.md) (`CAT`)
- [lançamentos](lancamentos.md) (`LAN`)
- [lançamentos realizados](lancamentos-realizados.md) (`REA`)
- [parcelamento](parcelamento.md) (`PAR`)
- [transferências](transferencias.md) (`TRF`)
- [visões](visoes.md) (`VIS`)
- [saldos](saldos.md) (`SAL`)

## Definição

Uma regra descreve um comportamento que se confirma com um verbo (calcula,
rejeita, bloqueia, etc.).

Cada regra é atômica: descreve um único comportamento, testável isoladamente. Se
uma parte pode falhar ou mudar sem a outra, são duas regras. Uma fórmula com
várias parcelas é um comportamento só.

## Formato

- Uma regra por `##`, com o ID no título e o texto da regra.
- Os IDs são `RN-{prefixo}-{número}`.
- A numeração começa em 001 em cada arquivo.

Exemplo:

    ## RN-CTA-001

    O sistema rejeita categorias com nomes duplicados por tipo.

## Manutenção

- Uma regra não deve citar outra.
- Alteração na redação ou no critério, mantendo o mesmo comportamento: edita no
  lugar e mantém o ID.
- Alterações que mudam o comportamento da regra: apaga a regra e cria outra com
  o próximo ID livre, sem reaproveitar o apagado.
