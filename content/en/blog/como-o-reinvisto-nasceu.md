---
title: "How Reinvisto grew out of two tools I already used"
description: "I planned my monthly investments with one tool and tracked my portfolio in another. This is how I merged them into Reinvisto, from the math to the dividends."
date: "2026-12-01"
tags: [reinvisto, investimentos, nuxt, typescript]
image: "/images/reinvisto/capa-en.jpg"
imageAlt: "Cover of the post: the title next to the overview of a fictional portfolio in Reinvisto"
---

::alert{type="success" title="TL;DR"}
- I believe in buy and hold: invest every month and almost never sell. That leaves one question a month, which is where the next deposit goes.
- Diagrama do Cerrado, from AUVP, answers that with math I trust, but it does not track the portfolio.
- Investidor10 tracks it very well, but with a second copy of the same data.
- Reinvisto joins the two: one entry feeds the next deposit, the average price, the returns and the goals.
- Dividends come in on their own, and no source I found has their whole history.
- The emergency fund, which neither of them had and lived in a spreadsheet, came in too.
::

::alert{type="info" title="About the names"}
Reinvisto, its screens and most of the links in this post are in Portuguese, because they are about investing in Brazil. Real (R$) is the currency, B3 is the Brazilian stock exchange, and CDI is the interest rate fixed income is measured against.
::

## Invest every month, almost never sell

I believe in buy and hold. I buy to keep for many years, I invest every month, and selling is the exception.

With that strategy, the work of the month fits in one question: I have this amount, where does it go? With five assets you can answer by eye. With stocks, real estate funds, government bonds and foreign assets in the same portfolio, the eye starts picking what is in fashion, not what fell behind.

I went looking for a tool to do this math for me. I expected to find several. I found none that was free, worked well and rebalanced only with new money, without telling me to sell anything.

## The math I trust

The one closest to what I believe was Diagrama do Cerrado, from [AUVP](https://form.auvp.com.br/to/DSo4JgH8?indicacao=Y29udmVyc2Vjb21pY2Fyb0BnbWFpbC5jb20=)[^1]. You say how much each asset class should weigh in the portfolio and answer yes or no to a list of questions about each asset. Each yes adds a point, each no takes one away. The deposit goes to the classes below their target and, inside them, to the assets with the highest score and the lowest weight.

I like it because it does not try to guess prices. If a company gets worse, the answers change, the score drops and new money stops going there.

But that is where it ends. It does not track the portfolio, and I understand why: AUVP's view is to always invest and not look at prices, because consistency is what builds the result. I agree with the thesis. Still, I like to keep track. I want to know when I reach my goals, how much the whole portfolio returned and what the average price of each asset is, with every buy and sell in one place.

::cta{title="Want to know AUVP?" button="Visit AUVP" to="https://form.auvp.com.br/to/DSo4JgH8?indicacao=Y29udmVyc2Vjb21pY2Fyb0BnbWFpbC5jb20=" variant="light" sponsored note="If you sign up through this link, I get a small gift."}
Diagrama do Cerrado is one of their tools. The site is in Portuguese.
::

## The tracking I like

For that part I used [Investidor10](https://investidor10.com.br)[^2]. I like the layout, the reports are good, and its charts and tools cover what I want to see.

So I kept both open, and every purchase was entered twice:

```mermaid
flowchart TB
  accTitle: How it was before
  accDescr: Each purchase was entered in Diagrama do Cerrado and again in Investidor10. One said where to invest and the other showed the tracking.
  C([Purchase at the broker]) --> D[Cerrado]
  C --> I[Investidor10]
  D --> A([Where to invest])
  I --> P([Tracking])
```

Two copies of the same portfolio, and neither knew about the other. That is where the goal of the project came from: keep the best of both and :mark[enter things only once].

```mermaid
flowchart TB
  accTitle: How it is in Reinvisto
  accDescr: Each purchase is entered once in Reinvisto, and both the next deposit and the tracking come out of it.
  C([Purchase at the broker]) --> R[Reinvisto]
  R --> A([Where to invest])
  R --> P([Tracking])
```

| What I wanted | Cerrado | Investidor10 | Reinvisto |
| --- | :---: | :---: | :---: |
| Deposit split by targets and scores | Yes | No | Yes |
| Buys and sells in one place | No | Yes | Yes |
| Average price and returns | No | Yes | Yes |
| All of it on the same entries | No | No | Yes |
| A separate emergency fund | No | No | Yes |

## First, a spreadsheet

Before writing code, I rebuilt all my trades since 2022 from the statements and set up a spreadsheet with the Cerrado method. I wanted to be sure I had understood the math.

I compared the spreadsheet's suggestion with AUVP's for four deposit amounts. In three, the difference was a few cents, because of the rounding of a foreign asset. At the smallest amount, that same asset came out about R$ 17 off, and I never found out why.

With the method checked, it could become code.

## The engine does not know there is a database

I split the math from the rest right at the start. It lives in a folder that knows nothing about the database, the session or the screens: it takes data and returns numbers.

```text
reinvisto/
├── shared/      # the engine: positions, returns, deposit and events
├── server/      # API, login, prices and consolidation
├── app/         # the dashboard, in Nuxt 4
└── tests/
    ├── unit/    # the engine, without starting anything
    ├── db/      # isolation between customers
    └── e2e/     # a real browser
```

The score is the simplest part. This is the function, slightly trimmed:

```ts [shared/rebalance.ts]
export function scoreOf(
  criteria: { id: string }[],
  answers: Record<string, boolean>,
): number | null {
  // With an unanswered question, the asset has no score yet
  const pending = criteria.some((c) => typeof answers[c.id] !== "boolean");
  if (!criteria.length || pending) return null;

  return criteria.reduce((sum, c) => sum + (answers[c.id] ? 1 : -1), 0);
}
```

On the screen the questions come ready, and each person edits their own.

![Score for the deposit: yes or no questions about profit, growth, return and debt, with a score of 4 at the top](/images/reinvisto/notas.webp)

## Splitting the deposit

The math goes over the portfolio twice. The second pass exists because of the leftover: nobody buys 8.57 shares of a real estate fund.

```mermaid
flowchart TB
  accTitle: How the deposit is split
  accDescr: The amount goes to the classes below their target, then to the assets with a positive score, is rounded down, and the leftover goes through the same path once more.
  V([Monthly deposit]) --> C[Gap in the class]
  C --> N[Score and weight]
  N --> R[Round down]
  R -->|the leftover, once| C
  R --> L([Shopping list])
```

I checked one case by hand, and it became a test. A R$ 1,000 portfolio with a target of 50% in stocks and 50% in real estate funds, and a new deposit of R$ 1,000:

| Asset | Score | Has today | Buys |
| --- | ---: | ---: | ---: |
| X, stock | 3 | R$ 300 | 40 × R$ 10 |
| Y, stock | 1 | R$ 300 | nothing |
| F, fund | 5 | R$ 400 | 8 × R$ 70 |

Y gets nothing because it already has more than its score asks for. Of the R$ 1,000, R$ 400 goes to X and R$ 560 to F. R$ 40 is left, which does not buy a R$ 70 share, and the system says so instead of hiding it.

One case does not prove much. So another test draws 400 random portfolios and checks what must never happen: selling, spending more than the deposit or suggesting half a share of something that cannot be split.

![Simulation of a R$ 3,000 deposit: what to buy of each asset, the quantity and the rounding leftover](/images/reinvisto/aporte.webp)

::alert{type="info" title="About the screenshots"}
The images are from a fictional portfolio. Reinvisto organizes and calculates. It does not recommend investments, and neither does this post.
::

## The part I took from Investidor10

With the deposit working, I moved to tracking: net worth, average price, dividends, goals and the yearly tax report.

![Portfolio overview: net worth, total gain, rate of return, dividends, net worth over time and split by class](/images/reinvisto/resumo.webp)

The average price follows the average cost method required by the Brazilian tax authority[^3], with fees included. It looks simple until bonus shares, splits and amortizations show up, and each one changes the math in its own way.

![Stocks table with quantity, average price, current price, value, result and weight in the portfolio](/images/reinvisto/carteira.webp)

Returns have a trap. Whoever invests every month sees net worth go up even in months with poor returns, because the new money hides the fall. The way out was to measure by quota, the way a fund does:

```ts
interface Day {
  previous: number; // portfolio value on the day before
  bought: number; // new money, comes in at the start of the day
  received: number; // sales and dividends of the day
  value: number; // portfolio value at the end of the day
}

// The quota only moves with the market and the dividends, never with deposits
function quota(days: Day[]): number {
  return days.reduce((current, day) => {
    const base = day.previous + day.bought;
    return base > 0 ? current * ((day.value + day.received) / base) : current;
  }, 100);
}
```

Next to the quota sits the internal rate of return, which takes the date of each deposit into account. They answer two different questions: how did the portfolio do, and how did my money do.

![Portfolio returns in green, compared with the CDI in orange, inflation in blue and the stock market in pink](/images/reinvisto/rentabilidade.webp)

CDI, inflation and the dollar come from the Central Bank of Brazil[^4], government bond prices from the Treasury[^5], and stock closing prices from B3[^6].

Goals use my own pace. The system looks at the new money of the last six months, takes out sales and dividends and projects the month I get there, with and without returns. There are goals for net worth, for one asset class, for a single asset and for dividends.

## Dividends that come in on their own

I expected to fetch a list of dividends and multiply by the quantity. That is when I saw that no source had everything.

B3 publishes the official amount, but the payment date only shows for the last 12 months. Yahoo[^7] has the old history, but it divides the amounts by the splits that came later, so I had to undo that math to get back to the amount at the time. And an empty answer does not always mean there was no dividend. Sometimes the source just failed.

```mermaid
sequenceDiagram
  accTitle: How a dividend comes in on its own
  accDescr: The person enters a purchase, the answer comes back right away, and the events are fetched in the background. When they finish, the screen is told.
  participant P as Person
  participant R as Reinvisto
  participant F as B3 and Yahoo
  P->>R: Enters a purchase
  R-->>P: Saved
  R->>F: Fetches the asset's events
  F-->>R: Dividends and splits
  Note over R: Quantity on the record date
  R-->>P: Real-time notice
  P->>R: Loads the screen again
```

Each of those findings became a rule. Without a payment date, the system estimates it from the usual delay of that asset and writes "estimated payment" on the entry. If the source answers empty or with much less than what was already stored, the stored data wins.

The most important rule is another one. If the person entered, edited or deleted a dividend, their decision wins, and what they deleted does not come back the next day.

> The automatic part fills in what the person entered. It never corrects it.

![Dividends month by month, split into dividends, interest on equity and fund income](/images/reinvisto/proventos.webp)

## The emergency fund that lived in a spreadsheet

Both tools were missing one thing. Neither Diagrama do Cerrado nor Investidor10 keeps the emergency fund apart, so mine lived in a spreadsheet: the monthly cost, the ideal amount, how many months it covered and a table for each investment, with the deposit and the running total month by month.

It worked, but it was one more copy of the portfolio. Every deposit into the fund was typed again, and the return was a rate I guessed.

There was also a problem the spreadsheet could not solve: the fund and the investments use the same securities. Part of a bank deposit is the emergency fund and the rest is an investment, but the portfolio shows it all as fixed income. So an asset class can look complete because of money that was never meant to be invested.

In Reinvisto, each security keeps how much of it is the emergency fund:

```mermaid
flowchart TB
  accTitle: One security split between the fund and the investments
  accDescr: Of a 10 thousand reais bank deposit, 3 thousand are the emergency fund and count in the months covered, and 7 thousand are an investment and count in the targets and the deposit.
  C([R$ 10,000 deposit]) --> R[Fund: R$ 3,000]
  C --> I[Investment: R$ 7,000]
  R --> M([Months covered])
  I --> A([Targets and deposit])
```

Net worth is still the sum. Only the deposit math stops seeing the fund. A purchase can be marked as part of the fund, and a marked sale comes out of it. Without the mark, a sale takes first from what is outside the fund, because the fund should be the last thing touched.

For the ideal amount I followed the rule of the [Investidor Sardinha calculator](https://investidorsardinha.r7.com/calculadoras/reserva-emergencia/)[^8], which is the fixed monthly cost times a number of months:

| How the person works | Months | With R$ 3,000 a month |
| --- | ---: | ---: |
| Civil servant | 3 | R$ 9,000 |
| Formal employment | 6 | R$ 18,000 |
| Self-employed or business owner | 12 | R$ 36,000 |

Whoever prefers another number of months picks their own. The screen shows how many months the fund already covers, what is missing and when it will be complete.

![Emergency fund: today's value, ideal amount, months covered, growth with a forecast and the investments that are part of it](/images/reinvisto/reserva.webp)

## How it ended

I imported my history into Reinvisto and every position matched the ones I had. On a real B3 statement, the consolidation found more than 90% of the dividends. The rest are old payment dates, which B3 does not report, or fractions.

From the list I had when I started:

- [x] Know how much to buy of each asset with the monthly deposit
- [x] Have average price, returns and dividends in the same place
- [x] Know in which month I reach each goal
- [x] Enter things only once
- [x] Retire the emergency fund spreadsheet
- [ ] Calculate the tax in the yearly report
- [ ] Show fixed income net of tax

The last two are next. If you also invest every month, I want to know [what was missing for you](/#contact-me).

::cta{title="Where does your next deposit go?" button="Open Reinvisto" to="https://reinvisto.imrocha.dev" image="/images/reinvisto/logo.png" button-color="#1f5c3f" button-text="#f6f0e1" button-hover="#b7d77a" button-hover-text="#16261c" button-click="#17472f"}
Enter or import your investments and see the math done, with the whole portfolio in one place. The app is in Portuguese.
::

[^1]: [AUVP](https://form.auvp.com.br/to/DSo4JgH8?indicacao=Y29udmVyc2Vjb21pY2Fyb0BnbWFpbC5jb20=), the company behind Diagrama do Cerrado. Reinvisto is my own project, with no ties to it or to the other services mentioned here. The link is a referral: if you sign up through it, I get a small gift.
[^2]: [Investidor10](https://investidor10.com.br), where I used to track my portfolio.
[^3]: [Normative Instruction RFB nº 1,585 of 2015](https://www.normaslegais.com.br/legislacao/instrucao-normativa-1585-2015.htm), which asks for the weighted average of the unit costs. In Portuguese.
[^4]: [Central Bank time series system](https://www3.bcb.gov.br/sgspub/), for the CDI and inflation, and the [PTAX rate](https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios), for the dollar.
[^5]: [Rates and prices of Tesouro Direto](https://www.tesourotransparente.gov.br/ckan/dataset/taxas-dos-titulos-ofertados-pelo-tesouro-direto), at Tesouro Transparente.
[^6]: [B3 historical series](https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/mercado-a-vista/series-historicas/), the files with each day's closing prices. Dividends come from B3's listed companies area too.
[^7]: [Yahoo Finance](https://finance.yahoo.com), used for the dividend history and for assets from the United States. It is not an official API.
[^8]: [Emergency fund calculator](https://investidorsardinha.r7.com/calculadoras/reserva-emergencia/), from Investidor Sardinha. In Portuguese.
