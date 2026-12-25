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

## Formato

Uma regra por `##`, com o ID no título, a linha `**Tipo:**` e o texto. Os IDs
são formados por `RN-{prefixo}-{número}`, a numeração começa a partir de 001 em
cada arquivo.

- **Validação:** aceita ou rejeita um dado informado.
- **Cálculo:** diz como um valor é calculado ou derivado.
- **Restrição:** limita o que pode ser feito, conforme o estado do registro ou a
  relação com outros dados.

Uma regra descreve um comportamento que se confirma com um verbo (calcula,
rejeita, bloqueia, etc). Uma regra não deve citar outra: quando depende de um
conceito, usa o termo do glossário.

## Manutenção

- Alteração na redação ou o critério, mantendo o mesmo comportamento: edita no
  lugar e mantém o ID.
- Alterações que mudam o comportamento da regra: apaga a regra e cria outra com
  o próximo ID livre, sem reaproveitar o apagado.
