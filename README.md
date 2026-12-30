# Tesla Profit Lab | FY2026

**Agnay Singh · Business analytics portfolio · Forecast dated 30 December 2026**

How much extra freight cost could Tesla absorb before Q4 operating profit reaches zero?

I applied the same approach I use in freight reconciliation to a public-company forecast. Start with a baseline cost per delivery, isolate a rate change, then reconcile its impact through the income statement. All inputs are public figures or stated assumptions.

**Base case:** $107.17B revenue and $3.31B net income, of which $3.25B goes to common shareholders. The first nine months are reported. Q4 is an independent estimate.

![Interactive dashboard showing the profit bridge and Q4 cost controls](preview.png)

## What drives the result?

- **Sales rise while operating profit falls.** Gross profit grows by $3.55B over FY2025, but R&D and administrative spending bring total operating expenses to $17.83B, up $5.09B. Operating margin falls from 4.59% to 2.63%.
- **Freight sensitivity is measurable.** At 481,871 deliveries, another $100 per delivery costs $48.19M, or 6.4% of estimated Q4 operating income. Dividing $756.83M by deliveries gives $1,571 of additional cost per delivery before break-even. This is a stress threshold, not an observed freight charge.
- **The quarter can lose money while the year stays profitable.** The downside case produces a $459M Q4 operating loss. Nine months of reported operating income still leave $1.60B for the full year.

## Scenario comparison

USD billions except deliveries, GWh, percentages and per-delivery amounts. Changes are relative to Q3.

| Driver or outcome | Downside | Base | Upside |
|---|---:|---:|---:|
| Q4 deliveries | 462,201 | 481,871 | 501,541 |
| Q4 storage deployed (GWh) | 15.1 | 16.8 | 18.5 |
| Sales change per delivery | −$1,200 | $0 | +$600 |
| Extra freight per delivery | +$350 | $0 | −$100 |
| Operating expense growth | 8% | 3% | 0% |
| Q4 operating income | −0.46 | 0.76 | 1.51 |
| FY revenue | 105.45 | 107.17 | 108.65 |
| FY gross profit | 19.66 | 20.64 | 21.25 |
| FY operating income | 1.60 | 2.81 | 3.57 |
| FY net income | 2.32 | 3.31 | 3.91 |
| FY income attributable to common shareholders | 2.26 | 3.25 | 3.85 |

## Run the analysis

Open **index.html** in a browser. No installation, server, login or API key is needed. Choose Base and move extra freight to $100 to isolate the rate impact. Export CSV saves the selected inputs and statement. [scenarios.csv](scenarios.csv) contains all three annual cases in USD millions.

To run the checks with Node.js 24, use `node verify.js`. After changing the model, regenerate the scenario table with `node verify.js --export`. Update the narrative and preview separately.

[model.js](model.js) holds the source figures and calculations. [dashboard.js](dashboard.js) renders the controls and profit bridge. [audit.sql](audit.sql) returns discrepancies across eight accounting identities. [verify.js](verify.js) loads seven statements into SQLite, checks that a deliberately introduced $1M cost error is detected, reproduces Q3 operating income and tests each break-even point. The checks validate arithmetic. They cannot establish forecast accuracy.

## Sources and assumptions

1. [Tesla FY2025 Form 10-K](https://www.sec.gov/Archives/edgar/data/1318605/000162828026003952/tsla-20251231.htm) · Consolidated Statements of Operations, 2025 column. The prior year anchors the chart and percentage changes.
2. [Tesla Q3 2026 Form 10-Q](https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm) · Consolidated Statements of Operations, page 5. The nine-month column supplies actuals. The three-month column supplies baseline unit economics and recurring amounts.
3. [Tesla investor relations, Q4 delivery consensus](https://ir.tesla.com/press-release/delivery-consensus-fourth-quarter-2026) · Q3 actuals of 486,532 deliveries and 13.7 GWh anchor the ratios. Base volume uses the analyst mean. Outer cases shift both volumes by one published standard deviation (19,670 vehicles and 1.7 GWh). These joint scenarios have no assigned probability. Tesla compiled the analyst estimates and does not endorse them.

### Calculation notes

- FY2026 equals reported January–September plus modeled October–December for each line. Expenses are positive deductions. Other income carries its accounting sign.
- Multiply Q3 automotive sales and their cost by Q4 deliveries divided by Q3 deliveries. Add the selected dollar changes times deliveries divided by one million to each respective line. Baseline costs already include logistics. The model does not estimate Tesla's underlying freight rate.
- Scale energy revenue and costs by deployed GWh. Hold credits, leasing, services and their associated costs at Q3 levels. Deliveries include leases, and energy includes generation. Mix, timing and fixed costs limit both volume proxies.
- Apply the spending growth assumption to Q3 R&D and SG&A. The base uses a modest 3% sequential increase after Q3 spending of $4.78B exceeded the first-half quarterly average of $4.07B. Price, freight and spending scenarios are analyst judgments. Restructuring stays at zero.
- Hold interest income and expense at $445M and $90M. Assume zero other income to avoid extrapolating volatile gains or losses. Apply the nine-month tax rate of 610 / 3,033 to positive Q4 pretax income only. Deduct $17M for noncontrolling interests.
- When Q4 results are available, compare actual sales and costs per delivery with these frozen assumptions. Investigate volume, mix and cost differences separately before attributing any variance to freight.

Independent educational analysis. This forecast is neither company guidance nor investment advice.
