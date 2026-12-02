---
title: "Como o Reinvisto nasceu de dois sistemas que eu já usava"
description: "Eu aportava pelo Diagrama do Cerrado e acompanhava a carteira no Investidor10. Conto como juntei os dois no Reinvisto, do cálculo aos proventos."
date: "2026-12-01"
tags: [reinvisto, investimentos, nuxt, typescript]
image: "/images/reinvisto/capa.jpg"
imageAlt: "Capa do post: o título ao lado do resumo de uma carteira fictícia no Reinvisto"
---

::alert{type="success" title="TL;DR"}
- Acredito em Buy and Hold: aportar todo mês e quase nunca vender. Sobra uma pergunta por mês, que é onde pôr o próximo aporte.
- O Diagrama do Cerrado, da AUVP, responde isso com um cálculo em que confio, mas não acompanha a carteira.
- O Investidor10 acompanha muito bem, só que com outra cópia dos mesmos dados.
- O Reinvisto junta os dois: um lançamento só alimenta o aporte, o preço médio, a rentabilidade e as metas.
- Os proventos entram sozinhos, e nenhuma fonte que encontrei tem o histórico inteiro deles.
- A reserva de emergência, que faltava nos dois e ficava numa planilha, também entrou.
::

## Aportar todo mês e quase nunca vender

Acredito em Buy and Hold. Compro para carregar por muitos anos, aporto todo mês, e vender é exceção.

Nessa estratégia, o trabalho do mês cabe numa pergunta: tenho este valor, onde ponho? Com cinco ativos dá para responder no olho. Com ações, fundos imobiliários, Tesouro e exterior na mesma carteira, o olho começa a escolher o que está na moda, e não o que ficou para trás.

Fui procurar um sistema que fizesse essa conta por mim. Esperava encontrar vários. Não achei nenhum que fosse gratuito, funcionasse direito e rebalanceasse só com o dinheiro novo, sem mandar vender nada.

## O cálculo em que eu confio

O que mais combinou com o que eu acredito foi o Diagrama do Cerrado, da [AUVP](https://form.auvp.com.br/to/DSo4JgH8?indicacao=Y29udmVyc2Vjb21pY2Fyb0BnbWFpbC5jb20=)[^1]. Você diz quanto cada classe deve pesar na carteira e responde sim ou não a uma lista de perguntas sobre cada ativo. Cada sim soma um ponto, cada não tira um. O aporte vai para as classes abaixo da meta e, dentro delas, para os ativos com mais nota e menos peso.

Gosto dele porque não tenta adivinhar preço. Se uma empresa piora, as respostas mudam, a nota cai e o dinheiro novo para de ir para lá.

Só que ele termina aí. Não tem acompanhamento da carteira, e eu entendo o motivo: a visão da AUVP é aportar sempre e não olhar preço, porque é a consistência que constrói o resultado. Concordo com a tese. Mesmo assim, gosto de acompanhar. Quero saber quando chego nas minhas metas, quanto a carteira inteira rendeu e qual é o preço médio de cada ativo, com todas as compras e vendas num lugar só.

::cta{title="Quer conhecer a AUVP?" button="Conhecer a AUVP" to="https://form.auvp.com.br/to/DSo4JgH8?indicacao=Y29udmVyc2Vjb21pY2Fyb0BnbWFpbC5jb20=" variant="light" sponsored note="Se você se cadastrar por este link, eu ganho um presentinho."}
O Diagrama do Cerrado é uma das ferramentas deles.
::

## O acompanhamento de que eu gosto

Para essa parte, eu usava o [Investidor10](https://investidor10.com.br)[^2]. O layout me agrada, os relatórios são bons, e os gráficos e as ferramentas dele cobrem o que eu quero ver.

Então eu ficava com os dois abertos, e cada compra era lançada duas vezes:

```mermaid
flowchart TB
  accTitle: Como era antes
  accDescr: Cada compra era lançada no Diagrama do Cerrado e de novo no Investidor10. Um dizia onde aportar e o outro mostrava o acompanhamento.
  C([Compra na corretora]) --> D[Cerrado]
  C --> I[Investidor10]
  D --> A([Onde aportar])
  I --> P([Acompanhar])
```

Eram duas cópias da mesma carteira, e nenhuma sabia da outra. Foi daí que saiu o objetivo do projeto: ficar com o melhor dos dois e :mark[lançar uma vez só].

```mermaid
flowchart TB
  accTitle: Como ficou no Reinvisto
  accDescr: Cada compra é lançada uma vez no Reinvisto, e dela saem o próximo aporte e o acompanhamento.
  C([Compra na corretora]) --> R[Reinvisto]
  R --> A([Onde aportar])
  R --> P([Acompanhar])
```

| O que eu queria | Cerrado | Investidor10 | Reinvisto |
| --- | :---: | :---: | :---: |
| Aporte por metas e notas do Cerrado | Sim | Não | Sim |
| Compras e vendas num lugar só | Não | Sim | Sim |
| Preço médio e rentabilidade | Não | Sim | Sim |
| Tudo sobre os mesmos lançamentos | Não | Não | Sim |
| Reserva de emergência separada | Não | Não | Sim |

## Primeiro, uma planilha

Antes de escrever código, reconstruí todas as minhas operações desde 2022 a partir dos extratos e montei uma planilha com o método do Cerrado. Queria ter certeza de que tinha entendido a conta.

Comparei a sugestão da planilha com a da AUVP em quatro valores de aporte. Em três, a diferença foi de centavos, por causa do arredondamento de um ativo do exterior. No menor valor, esse mesmo ativo saiu uns R$ 17 diferente, e não descobri por quê.

Com o método conferido, dava para virar código.

## O motor não sabe que existe um banco

Separei o cálculo do resto logo no começo. Ele fica numa pasta que não conhece banco, sessão nem tela: recebe dados e devolve números.

```text
reinvisto/
├── shared/      # o motor: posição, rentabilidade, aporte e eventos
├── server/      # API, login, cotações e consolidação
├── app/         # o painel, em Nuxt 4
└── tests/
    ├── unit/    # o motor, sem subir nada
    ├── db/      # isolamento entre clientes
    └── e2e/     # o navegador de verdade
```

A nota é a parte mais simples. Esta é a função, um pouco resumida:

```ts [shared/rebalance.ts]
export function scoreOf(
  criteria: { id: string }[],
  answers: Record<string, boolean>,
): number | null {
  // Com pergunta sem resposta, o ativo ainda não tem nota
  const pending = criteria.some((c) => typeof answers[c.id] !== "boolean");
  if (!criteria.length || pending) return null;

  return criteria.reduce((sum, c) => sum + (answers[c.id] ? 1 : -1), 0);
}
```

Na tela, as perguntas já vêm prontas, e cada pessoa edita as suas.

![Nota para o aporte: perguntas de sim ou não sobre lucro, crescimento, retorno e dívida, com a nota 4 no topo](/images/reinvisto/notas.webp)

## Dividindo o aporte

O cálculo passa duas vezes pela carteira. A segunda passada existe por causa da sobra: ninguém compra 8,57 cotas de um fundo imobiliário.

```mermaid
flowchart TB
  accTitle: Como o aporte é dividido
  accDescr: O valor vai para as classes abaixo da meta, depois para os ativos com nota positiva, é arredondado para baixo, e a sobra passa mais uma vez pelo mesmo caminho.
  V([Aporte do mês]) --> C[O que falta na classe]
  C --> N[Nota e peso]
  N --> R[Arredonda para baixo]
  R -->|a sobra, uma vez| C
  R --> L([Lista de compras])
```

Conferi um caso à mão, que depois virou teste. Uma carteira de R$ 1.000 com meta de 50% em ações e 50% em FIIs, e um aporte de mais R$ 1.000:

| Ativo | Nota | Tem hoje | Compra |
| --- | ---: | ---: | ---: |
| X, ação | 3 | R$ 300 | 40 × R$ 10 |
| Y, ação | 1 | R$ 300 | nada |
| F, FII | 5 | R$ 400 | 8 × R$ 70 |

O Y não recebe nada porque já tem mais do que a nota dele pede. Dos R$ 1.000, vão R$ 400 para o X e R$ 560 para o F. Sobram R$ 40, que não compram uma cota de R$ 70, e o sistema diz isso em vez de esconder.

Um caso só não prova muito. Por isso outro teste sorteia 400 carteiras e cobra o que nunca pode acontecer: vender, gastar mais do que o aporte ou sugerir meia cota de algo que não se vende em pedaços.

![Simulação de um aporte de R$ 3.000: o que comprar de cada ativo, a quantidade e a sobra do arredondamento](/images/reinvisto/aporte.webp)

::alert{type="info" title="Sobre os prints"}
As imagens são de uma carteira fictícia. O Reinvisto organiza e calcula, não recomenda investimentos, e este post também não.
::

## A parte que eu pegava do Investidor10

Com o aporte funcionando, fui para o acompanhamento: patrimônio, preço médio, proventos, metas e relatório anual.

![Resumo da carteira: patrimônio, ganho total, taxa de retorno, proventos, evolução do patrimônio e divisão por classe](/images/reinvisto/resumo.webp)

O preço médio segue o custo médio, o método da Receita[^3], com as taxas dentro da conta. Parece simples até aparecerem bonificação, desdobramento e amortização, e cada um mexe na conta de um jeito.

![Tabela de ações com quantidade, preço médio, preço atual, valor, resultado e peso na carteira](/images/reinvisto/carteira.webp)

A rentabilidade tem uma armadilha. Quem aporta todo mês vê o patrimônio subir até nos meses em que rendeu mal, porque o dinheiro novo esconde a queda. A saída foi calcular por cota, como um fundo faz:

```ts
interface Dia {
  anterior: number; // valor da carteira no dia anterior
  compras: number; // dinheiro novo, entra no começo do dia
  recebido: number; // vendas e proventos do dia
  valor: number; // valor da carteira no fim do dia
}

// A cota só anda com o mercado e com os proventos, nunca com o aporte
function cota(dias: Dia[]): number {
  return dias.reduce((atual, dia) => {
    const base = dia.anterior + dia.compras;
    return base > 0 ? atual * ((dia.valor + dia.recebido) / base) : atual;
  }, 100);
}
```

Ao lado da cota fica a TIR, que leva em conta a data de cada aporte. São duas perguntas diferentes: como a carteira foi, e como o meu dinheiro foi.

![Rentabilidade da carteira em verde, comparada com o CDI em laranja, o IPCA em azul e a bolsa em rosa](/images/reinvisto/rentabilidade.webp)

O CDI, o IPCA e o dólar vêm do Banco Central[^4], o preço dos títulos públicos vem do Tesouro[^5], e o fechamento da bolsa vem da B3[^6].

As metas usam o meu ritmo. O sistema olha o dinheiro novo dos últimos seis meses, desconta vendas e proventos e projeta em que mês eu chego, com e sem rendimento. Dá para ter meta de patrimônio, de uma classe, de um ativo só e de proventos.

## Os proventos que se lançam sozinhos

Eu esperava buscar uma lista de dividendos e multiplicar pela quantidade. Foi aí que vi que nenhuma fonte tinha tudo.

A B3 publica o valor oficial, mas a data de pagamento só aparece nos últimos 12 meses. O Yahoo[^7] tem o histórico antigo, só que divide os valores pelos desdobramentos que vieram depois, então foi preciso desfazer essa conta para voltar ao valor da época. E resposta vazia nem sempre quer dizer que não houve provento. Às vezes a fonte só falhou.

```mermaid
sequenceDiagram
  accTitle: Como um provento entra sozinho
  accDescr: A pessoa lança uma compra, a resposta volta na hora, e os eventos são buscados em segundo plano. Quando terminam, a tela é avisada.
  participant P as Pessoa
  participant R as Reinvisto
  participant F as B3 e Yahoo
  P->>R: Lança uma compra
  R-->>P: Salvo
  R->>F: Busca os eventos do ativo
  F-->>R: Proventos e desdobramentos
  Note over R: Quantidade na data-com
  R-->>P: Aviso em tempo real
  P->>R: Busca a tela de novo
```

Cada uma dessas descobertas virou uma regra. Sem a data de pagamento, o sistema estima pela demora típica daquele ativo e escreve "pagamento estimado" no lançamento. Se a fonte responde vazio ou muito menos do que já estava guardado, vale o guardado.

A regra mais importante é outra. Se a pessoa lançou, editou ou apagou um provento, a decisão dela manda, e o que ela apagou não volta no dia seguinte.

> O automático completa o que a pessoa lançou. Nunca corrige.

![Proventos mês a mês, separados em dividendos, JCP e rendimentos](/images/reinvisto/proventos.webp)

## A reserva que ficava numa planilha

Uma coisa faltava nos dois. Nem o Diagrama do Cerrado nem o Investidor10 separam a reserva de emergência, então a minha ficava numa planilha: o custo do mês, o valor ideal, quantos meses ela cobria e uma tabela para cada investimento, com o aporte e o acumulado mês a mês.

Funcionava, mas era mais uma cópia da carteira. Cada aporte na reserva era digitado de novo, e o rendimento era uma taxa que eu estimava.

Havia também um problema que a planilha não resolvia: a reserva e os investimentos usam os mesmos títulos. Um pedaço do CDB é reserva e o resto é investimento, mas na carteira aparece tudo como renda fixa. Com isso, uma classe pode parecer completa por causa de um dinheiro que nem era para investir.

No Reinvisto, cada título guarda quanto dele é reserva:

```mermaid
flowchart TB
  accTitle: Um título dividido entre reserva e investimento
  accDescr: De um CDB de 10 mil reais, 3 mil são reserva e contam nos meses protegidos, e 7 mil são investimento e contam nas metas e no aporte.
  C([CDB de R$ 10.000]) --> R[Reserva: R$ 3.000]
  C --> I[Investimento: R$ 7.000]
  R --> M([Meses protegidos])
  I --> A([Metas e aporte])
```

O patrimônio continua sendo a soma. Só o cálculo do aporte deixa de ver o que é reserva. A compra já pode entrar marcada, e a venda marcada sai da reserva. Sem marcar, a venda tira primeiro do que está fora dela, porque a reserva deve ser a última a ser mexida.

Para o valor ideal, segui a regra da [calculadora do Investidor Sardinha](https://investidorsardinha.r7.com/calculadoras/reserva-emergencia/)[^8], que é o custo fixo vezes um número de meses:

| Como a pessoa trabalha | Meses | Com R$ 3.000 por mês |
| --- | ---: | ---: |
| Funcionário público | 3 | R$ 9.000 |
| CLT | 6 | R$ 18.000 |
| MEI, autônomo ou empreendedor | 12 | R$ 36.000 |

Quem prefere outro número de meses escolhe o seu. A tela mostra quantos meses a reserva já paga, o que falta e quando completa.

![Reserva de emergência: valor de hoje, valor ideal, meses protegidos, evolução com previsão e os investimentos que fazem parte dela](/images/reinvisto/reserva.webp)

## Como terminou

Importei o meu histórico no Reinvisto e todas as posições bateram com as que eu tinha. Num extrato real da B3, a consolidação encontrou mais de 90% dos proventos. O resto são datas de pagamento antigas, que a B3 não informa, ou frações.

Da lista que eu tinha quando comecei:

- [x] Saber quanto comprar de cada ativo com o aporte do mês
- [x] Ter preço médio, rentabilidade e proventos no mesmo lugar
- [x] Saber em que mês chego em cada meta
- [x] Lançar uma vez só
- [x] Aposentar a planilha da reserva de emergência
- [ ] Calcular o imposto no relatório anual
- [ ] Mostrar a renda fixa já descontada de imposto

Os dois últimos são os próximos. Se você também aporta todo mês, quero saber [o que faltou para você](/#contact-me).

::cta{title="Onde vai o seu próximo aporte?" button="Abrir o Reinvisto" to="https://reinvisto.imrocha.dev" image="/images/reinvisto/logo.png" button-color="#1f5c3f" button-text="#f6f0e1" button-hover="#b7d77a" button-hover-text="#16261c" button-click="#17472f"}
Lance ou importe seus investimentos e veja a conta pronta, com a carteira inteira num lugar só.
::

[^1]: [AUVP](https://form.auvp.com.br/to/DSo4JgH8?indicacao=Y29udmVyc2Vjb21pY2Fyb0BnbWFpbC5jb20=), dona do Diagrama do Cerrado. O Reinvisto é um projeto meu, sem vínculo com ela nem com os outros serviços citados aqui. O link é de indicação: se você se cadastrar por ele, eu ganho um presentinho.
[^2]: [Investidor10](https://investidor10.com.br), onde eu acompanhava a carteira.
[^3]: [Instrução Normativa RFB nº 1.585, de 2015](https://www.normaslegais.com.br/legislacao/instrucao-normativa-1585-2015.htm), que pede a média ponderada dos custos por unidade.
[^4]: [Sistema de séries temporais do Banco Central](https://www3.bcb.gov.br/sgspub/), para o CDI e o IPCA, e a [cotação PTAX](https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios), para o dólar.
[^5]: [Taxas e preços do Tesouro Direto](https://www.tesourotransparente.gov.br/ckan/dataset/taxas-dos-titulos-ofertados-pelo-tesouro-direto), no Tesouro Transparente.
[^6]: [Séries históricas da B3](https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/mercado-a-vista/series-historicas/), os arquivos com o fechamento de cada dia. Os proventos vêm da área de empresas listadas, também da B3.
[^7]: [Yahoo Finance](https://finance.yahoo.com), usado para o histórico de proventos e para os ativos dos Estados Unidos. Não é uma API oficial.
[^8]: [Calculadora de reserva de emergência](https://investidorsardinha.r7.com/calculadoras/reserva-emergencia/), do Investidor Sardinha.
