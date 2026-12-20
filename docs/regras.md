# Regras de negócio

- **Status:** Pronto
- **Versão:** 2.5
- **Última atualização:** 19-12-2026

As regras que o sistema sempre cumpre: o que é válido, como se calcula e o que é
proibido. Os termos estão no [glossário](glossario.md); o que o sistema faz, em
[requisitos](requisitos.md).

## Tipos de regra

- **Validação:** diz se um dado informado é aceito. Se não for, a operação é
  rejeitada com mensagem.
- **Cálculo:** diz como um valor é calculado ou derivado de outros.
- **Restrição:** limita o que pode ser feito, conforme o estado do registro ou a
  relação com outros dados.

As regras de comportamento ficam no código, com testes. O banco garante só a
estrutura (ver [modelo-de-dados](modelo-de-dados.md)).

## Como ler

- As regras estão agrupadas pelas mesmas seções dos requisitos.
- Cada regra é atômica: trata de um só assunto e fica em uma só seção. Quando o
  mesmo assunto vale para mais de uma seção, há uma regra em cada seção.
- Uma regra não cita outra: quando depende de um conceito, usa o termo do
  glossário. As obsoletas são a exceção, pois indicam a regra que as substitui.
- Os IDs não mudam e não são reaproveitados. Uma regra nova recebe o próximo
  número livre e fica na seção a que pertence, mesmo que o número fique fora de
  ordem.
- Correção de redação, ou conteúdo alheio movido para outra regra, mantém o ID.
  Regra dividida ou com o sentido alterado vira obsoleta: vai para a seção
  [Regras obsoletas](#regras-obsoletas), com a(s) regra(s) que a substitui(em),
  e as novas recebem IDs novos.

---

## Contas

### RN-050

**Tipo:** Validação

O saldo inicial da conta pode ser positivo, zero ou negativo.

### RN-051

**Tipo:** Validação

A data de início da conta tem como padrão hoje e não pode ser futura.

### RN-006

**Tipo:** Restrição

O saldo inicial e a data de início só podem ser alterados enquanto a conta não
tiver nenhum lançamento nem transferência.

### RN-046

**Tipo:** Restrição

Uma conta que já tem lançamentos ou transferências não pode ser excluída, apenas
inativada. Sem movimentação, pode ser excluída permanentemente.

### RN-048

**Tipo:** Restrição

Uma conta inativa não pode ser usada em novos lançamentos nem em novas
transferências e permanece no histórico. Os lançamentos e as transferências já
existentes dessa conta não são afetados.

## Categorias

### RN-007

**Tipo:** Validação

A categoria de um lançamento deve ter o mesmo tipo (receita ou despesa) que ele.

### RN-008

**Tipo:** Restrição

O tipo de uma categoria não pode ser alterado depois que ela tiver lançamentos.

### RN-009

**Tipo:** Restrição

Todo lançamento tem uma categoria. Se nenhuma for informada, ele recebe a
categoria padrão do seu tipo.

### RN-010

**Tipo:** Restrição

As categorias padrão do sistema não podem ser inativadas, excluídas nem ter o
nome ou o tipo alterados.

### RN-047

**Tipo:** Restrição

Uma categoria que já tem lançamentos não pode ser excluída, apenas inativada.
Sem lançamentos, pode ser excluída permanentemente.

### RN-049

**Tipo:** Restrição

Uma categoria inativa não pode ser usada em novos lançamentos nem na troca de
categoria de um lançamento e permanece no histórico. Os lançamentos já
existentes com essa categoria não são afetados.

## Lançamentos

### RN-011

**Tipo:** Cálculo

O tipo do lançamento define o sinal na soma: receitas somam e despesas subtraem.

### RN-055

**Tipo:** Restrição

Um lançamento pode ser criado como Previsto, com valor previsto e data prevista.

### RN-056

**Tipo:** Restrição

Um lançamento pode ser criado diretamente como Realizado, com valor realizado e
data realizada (padrão: hoje), que não pode ser posterior a hoje.

### RN-014

**Tipo:** Cálculo

Um lançamento criado diretamente como Realizado tem valor previsto igual ao
valor realizado e data prevista igual à data realizada.

### RN-043

**Tipo:** Validação

O valor previsto e o valor realizado de um lançamento devem ser maiores que
zero.

### RN-052

**Tipo:** Validação

As datas de um lançamento (prevista e realizada) não podem ser anteriores à data
de início da conta, pois o saldo inicial já contém tudo o que aconteceu antes.

### RN-057

**Tipo:** Cálculo

Todo lançamento possui um mês de competência. Quando não informado, recebe como
padrão o mês da data prevista.

### RN-058

**Tipo:** Validação

O mês de competência de um lançamento não pode ser posterior ao mês da data
prevista.

### RN-053

**Tipo:** Validação

O mês de competência de um lançamento não pode ser anterior ao mês da data de
início da conta, pois o saldo inicial já contém tudo o que aconteceu antes.

### RN-016

**Tipo:** Restrição

Enquanto Previsto, ao editar a data prevista: se o mês de competência é o mês da
data prevista, ele passa a ser o mês da nova data; caso contrário, é mantido, e
a edição é rejeitada se ele ficar posterior ao mês da nova data prevista.

### RN-013

**Tipo:** Restrição

Só um Previsto pode ser confirmado. A confirmação acrescenta a data realizada
(padrão: hoje, não posterior a hoje) e o valor realizado, sem alterar o valor
previsto, a data prevista, a conta nem o mês de competência.

### RN-017

**Tipo:** Restrição

Lançamentos Previstos podem ser editados até a confirmação, exceto o tipo e a
conta, que nunca mudam.

### RN-018

**Tipo:** Restrição

Um lançamento Realizado é imutável nos campos financeiros (tipo, conta, valor
previsto, data prevista, valor realizado, data realizada e mês de competência).
Somente descrição e categoria podem ser alteradas, pois não afetam saldos.

### RN-019

**Tipo:** Restrição

Só lançamentos Previstos podem ser cancelados. O estado passa a Cancelado e o
registro é mantido. Lançamentos Realizados não podem ser cancelados.

### RN-059

**Tipo:** Restrição

Um lançamento Cancelado não pode ser alterado.

### RN-021

**Tipo:** Restrição

Um Realizado só é corrigido por estorno: recebe a data do estorno (padrão: hoje,
igual ou posterior à data realizada) e, a partir dela, o seu efeito é anulado.
É a única alteração permitida além de descrição e categoria, só ocorre uma vez e
não pode ser desfeita.

### RN-022

**Tipo:** Cálculo

Um lançamento Previsto é Vencido quando a sua data prevista é anterior a hoje.

### RN-023

**Tipo:** Cálculo

**Variação de data** = data realizada - data prevista, em dias. Maior que 0:
atrasado; menor que 0: adiantado; igual a 0: em dia.

### RN-061

**Tipo:** Cálculo

**Variação de valor**, a favor do usuário: despesa = valor previsto - valor
realizado; receita = valor realizado - valor previsto. Positiva é favorável.

### RN-062

**Tipo:** Cálculo

**Variação percentual** = variação de valor ÷ valor previsto × 100.

**Exemplo (variação).** Conta de luz prevista em 120,00 para 10/10, paga com
118,50 em 08/10: adiantada em 2 dias, variação de valor de 1,50 a favor do
usuário (1,25%).

## Parcelamento

### RN-045

**Tipo:** Validação

O total informado ao criar um parcelamento deve ser maior que zero.

### RN-087

**Tipo:** Validação

A quantidade de parcelas de um parcelamento deve ser maior ou igual a 1.

### RN-025

**Tipo:** Cálculo

Parcelamento de valor V em N parcelas: as parcelas 2 a N valem V ÷ N, truncado
em centavos, e a primeira absorve o resto (V - (N - 1) × valor das demais), de
modo que a soma seja exatamente V.

### RN-026

**Tipo:** Cálculo

As datas das parcelas são mensais e mantêm o dia da primeira parcela (último dia
do mês se o dia não existir).

**Exemplo (valores e datas).** 100,00 em 3 parcelas: 33,34 + 33,33 + 33,33. Com
a primeira parcela em 31/01, as datas são 31/01, 28/02 e 31/03.

### RN-029

**Tipo:** Cálculo

Ao criar um parcelamento com a opção de competência no mês anterior, cada
parcela recebe como mês de competência o mês anterior ao mês da sua data
prevista (janeiro volta para dezembro do ano anterior).

### RN-063

**Tipo:** Restrição

As parcelas de um parcelamento são numeradas de 1 a N.

### RN-064

**Tipo:** Restrição

Depois de gerada, cada parcela é um lançamento comum: pode ser confirmada (com
valor realizado e data realizada próprios), cancelada ou estornada
individualmente, sem alterar as outras parcelas.

### RN-028

**Tipo:** Restrição

Cancelar o parcelamento cancela só as parcelas Previstas; as Realizadas
permanecem.

## Transferências

### RN-044

**Tipo:** Validação

O valor de uma transferência deve ser maior que zero.

### RN-065

**Tipo:** Validação

A conta de origem de uma transferência deve ser diferente da conta de destino.

### RN-066

**Tipo:** Cálculo

Quando a data da transferência não é informada, ela recebe como padrão hoje.

### RN-042

**Tipo:** Validação

Não existe planejamento de transferências: a data da transferência não pode ser
posterior a hoje.

### RN-054

**Tipo:** Validação

A data da transferência não pode ser anterior à data de início da conta de
origem nem da conta de destino, pois o saldo inicial já contém tudo o que
aconteceu antes.

### RN-032

**Tipo:** Validação

A conta de saída deve ter o saldo atual maior ou igual ao valor da transferência
para que a operação seja concluída.

### RN-041

**Tipo:** Restrição

Após criada, uma transferência é imutável nos campos financeiros. Somente a
descrição pode ser alterada.

### RN-031

**Tipo:** Restrição

Uma transferência errada é corrigida com uma transferência inversa.

## Visões e saldos

### RN-036

**Tipo:** Cálculo

**Visão diária:** realizados no dia da data realizada, com o valor realizado;
previstos no dia da data prevista, com o valor previsto.

### RN-071

**Tipo:** Cálculo

Na visão diária, as transferências aparecem no dia da data da transferência, por
conta, em colunas próprias (recebidas e enviadas), pois não têm mês de
competência.

### RN-085

**Tipo:** Cálculo

Na visão diária, o estorno de um lançamento é exibido no dia da data do estorno,
como um lançamento de ajuste que anula o impacto a partir desse dia, sem alterar
retroativamente a exibição do dia da data realizada original.

### RN-078

**Tipo:** Cálculo

**Visão mensal:** lançamentos agrupados pelo mês de apuração (mês e ano),
Realizados com o valor realizado e Previstos com o valor previsto.

**Exemplo (visão mensal).** Fatura de 400,00, data prevista 05/11/2026, mês de
competência 11/2026.

- **Antes do pagamento**
    - Visão diária: 05/11 - despesa prevista de 400.
    - Visão mensal: novembro - despesa prevista de 400.
- **Paga em 28/10 (antes do mês de competência)**
    - Visão diária: 28/10 - despesa realizada de 400.
    - Visão mensal: outubro - despesa realizada de 400.
- **Paga em 03/11 ou depois (a partir do mês de competência)**
    - Visão diária: no dia do pagamento - despesa realizada de 400.
    - Visão mensal: novembro - despesa realizada de 400.

**Exemplo (com reserva).** A mesma fatura, com mês de competência 10/2026.

- **Antes do pagamento:** outubro - despesa prevista de 400.
- **Paga em 28/09:** setembro - despesa realizada de 400.
- **Paga em 03/11:** outubro - despesa realizada de 400.

### RN-086

**Tipo:** Cálculo

O **mês de apuração** de um lançamento Previsto é o seu mês de competência. O de
um Realizado é o menor entre o mês de competência e o mês da data realizada.

### RN-072

**Tipo:** Cálculo

Na visão mensal, as transferências aparecem no mês da data da transferência, por
conta, em colunas próprias (recebidas e enviadas), pois não têm mês de
competência.

### RN-082

**Tipo:** Cálculo

Na visão mensal, o estorno de um lançamento é exibido no mês e ano da data do
estorno, como um lançamento de ajuste que anula o impacto no período em que o
dinheiro retornou, sem alterar retroativamente a exibição do mês de apuração
original.

### RN-079

**Tipo:** Cálculo

**Visão anual:** lançamentos agrupados pelo ano do mês de apuração, Realizados
com o valor realizado e Previstos com o valor previsto.

**Exemplo (visão anual).** Fatura de 400,00, data prevista 05/01/2027, mês de
competência 01/2027.

- **Antes do pagamento**
    - Visão diária: 05/01/2027 - despesa prevista de 400.
    - Visão anual: 2027 - despesa prevista de 400.
- **Paga em 28/12/2026 (antes do mês de competência)**
    - Visão diária: 28/12/2026 - despesa realizada de 400.
    - Visão anual: 2026 - despesa realizada de 400.
- **Paga em 03/01/2027 ou depois (a partir do mês de competência)**
    - Visão diária: no dia do pagamento - despesa realizada de 400.
    - Visão anual: 2027 - despesa realizada de 400.

**Exemplo (com reserva).** A mesma fatura, com mês de competência 12/2026.

- **Antes do pagamento:** 2026 - despesa prevista de 400.
- **Paga em 03/01/2027:** 2026 - despesa realizada de 400.

### RN-073

**Tipo:** Cálculo

Na visão anual, as transferências aparecem no ano da data da transferência, por
conta, em colunas próprias (recebidas e enviadas), pois não têm mês de
competência.

### RN-083

**Tipo:** Cálculo

Na visão anual, o estorno de um lançamento é exibido no ano da data do estorno,
como um lançamento de ajuste que anula o impacto no período em que o dinheiro
retornou, sem alterar retroativamente a exibição do ano de apuração original.

### RN-033

**Tipo:** Cálculo

**Saldo atual** de uma conta = saldo inicial + receitas Realizadas - despesas
Realizadas (valor realizado, com data realizada até hoje) + transferências
recebidas - transferências enviadas.

### RN-034

**Tipo:** Cálculo

**Saldo projetado** de uma conta na data de consulta = saldo inicial +
lançamentos Realizados com data realizada até a data de consulta + lançamentos
Previstos com data prevista até a data de consulta (receitas +, despesas -) +
transferências com data até a data de consulta. Um Previsto Vencido permanece na
sua data prevista.

### RN-067

**Tipo:** Cálculo

Nos saldos (atual e projetado), um Realizado estornado conta normalmente até o
dia anterior à data do estorno e deixa de contar a partir dela.

### RN-080

**Tipo:** Cálculo

**Saldo acumulado mensal** = saldo inicial + resultados dos meses até o mês
exibido (pelo mês de apuração) + transferências recebidas - enviadas até o fim
do mês exibido (pelo mês da data da transferência). Existe a versão confirmada
(só Realizados) e a projetada (Realizados e Previstos).

### RN-081

**Tipo:** Cálculo

**Saldo acumulado anual** = saldo inicial + resultados dos anos até o ano exibido
(pelo ano do mês de apuração) + transferências recebidas - enviadas até o fim do
ano exibido (pelo ano da data da transferência). Existe a versão confirmada (só
Realizados) e a projetada (Realizados e Previstos).

### RN-084

**Tipo:** Cálculo

**Saldo acumulado diário** = saldo inicial + resultados dos dias até o dia
exibido (pela data realizada nos Realizados e pela data prevista nos Previstos) +
transferências recebidas - enviadas até o dia exibido. Existe a versão
confirmada (só Realizados) e a projetada (Realizados e Previstos).

### RN-060

**Tipo:** Cálculo

Um lançamento Cancelado não entra em saldos, projeções nem métricas.

## Depois do MVP

Decisões já tomadas, registradas aqui para não se perderem. Viram regras
numeradas quando os requisitos correspondentes entrarem no escopo.

- **Importação CSV:** categoria informada que não existe para o tipo do
  lançamento, ou que está inativa, rejeita a linha, que é listada; nenhuma
  categoria é atribuída automaticamente. Linhas com data anterior à data de
  início também são rejeitadas.

- **Ajuste para dia útil:** a data de cada parcela parte do dia da primeira
  parcela, sem encadear ajustes. Se cair em sábado, domingo ou feriado nacional,
  a data prevista vai para o primeiro dia útil seguinte. O mês de competência
  padrão e o "mês anterior" usam a data antes do ajuste. Datas alteradas pelo
  usuário não são reajustadas.

## Regras obsoletas

Regras que deixaram de valer. Cada uma indica a regra que a substitui.

- **RN-001**
    - [RN-043](#rn-043) (lançamento)
    - [RN-044](#rn-044) (transferência)
    - [RN-045](#rn-045) (parcelamento)
    - A exceção do saldo inicial está em [RN-050](#rn-050).
- **RN-002**
    - [RN-046](#rn-046) (conta)
    - [RN-047](#rn-047) (categoria)
- **RN-003**
    - [RN-048](#rn-048) (conta)
    - [RN-049](#rn-049) (categoria)
- **RN-004**
    - [RN-050](#rn-050) (saldo inicial)
    - [RN-051](#rn-051) (data de início)
- **RN-005**
    - [RN-052](#rn-052) e [RN-053](#rn-053) (lançamento)
    - [RN-054](#rn-054) (transferência)
- **RN-012**
    - [RN-055](#rn-055) (Previsto)
    - [RN-056](#rn-056) (Realizado)
- **RN-015**
    - [RN-057](#rn-057) (padrão)
    - [RN-058](#rn-058) (limite)
    - O efeito nas visões está em [RN-078](#rn-078) e [RN-079](#rn-079).
- **RN-020**
    - [RN-059](#rn-059) (alteração)
    - [RN-060](#rn-060) (saldos e métricas)
- **RN-024**
    - [RN-061](#rn-061) (valor)
    - [RN-062](#rn-062) (percentual)
- **RN-027**
    - [RN-063](#rn-063) (numeração)
    - [RN-064](#rn-064) (parcela como lançamento comum)
- **RN-030**
    - [RN-065](#rn-065) (origem diferente)
    - [RN-066](#rn-066) (data padrão)
    - O efeito no saldo está em [RN-033](#rn-033) e [RN-034](#rn-034).
- **RN-035**
    - [RN-067](#rn-067) (saldos)
    - [RN-085](#rn-085) (visão diária)
- **RN-037**
    - [RN-078](#rn-078) (visão mensal)
    - [RN-079](#rn-079) (visão anual)
- **RN-038**
    - [RN-071](#rn-071) (visão diária)
    - [RN-072](#rn-072) (visão mensal)
    - [RN-073](#rn-073) (visão anual)
- **RN-039**
    - [RN-080](#rn-080) (mensal)
    - [RN-081](#rn-081) (anual)
- **RN-040**
    - [RN-082](#rn-082) (visão mensal)
    - [RN-083](#rn-083) (visão anual)
- **RN-069**
    - [RN-078](#rn-078) (visão mensal)
- **RN-070**
    - [RN-079](#rn-079) (visão anual)
- **RN-074**
    - [RN-080](#rn-080) (saldo acumulado mensal)
- **RN-075**
    - [RN-081](#rn-081) (saldo acumulado anual)
- **RN-076**
    - [RN-082](#rn-082) (visão mensal)
- **RN-077**
    - [RN-083](#rn-083) (visão anual)
- **RN-068**
    - [RN-085](#rn-085) (visão diária)
