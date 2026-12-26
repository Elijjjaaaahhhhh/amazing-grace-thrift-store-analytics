# Amazing Grace report redesign (Dec 2026, editorial)

Goal: rebuild the FY2025 report so it reads like a data-journalism story, matching the portfolio site. Each page makes one point, states it in the title, and the chart proves it.

## Style
- Apply `theme/amazing-grace-2026.json` (View > Themes > Browse for themes).
- Page background #F3F1EC (paper). Visuals on white with no borders, shadows or gradients. Separate sections with thin #DCD9D2 rules, not boxes.
- Type: Georgia for page titles, visual titles and big numbers; Segoe UI for labels and axes. No all-caps titles.
- Colour: ink #121212 and greys for everything. One accent, #FF3B1F (#C92A12 for small text), only on the thing each page wants you to notice (November, the walk-in share, the two weak suppliers, December's cash gap).
- Page pattern: small uppercase kicker in accent ("AMAZING GRACE · FY2025"), a headline that states the finding in a full sentence, a one-line standfirst, then 2 to 3 visuals with sentence titles. A short source line at the bottom: "Source: Amazing Grace sample dataset (fictional customers and staff)."
- Light gridlines on value axes only, direct labels where possible, no legends when colour carries one meaning.

## Pages
1. Overview and seasonality. Headline: "November brought in a quarter of the year." Monthly revenue columns, November in accent; KPI row: revenue NGN 413.22M, November NGN 106.04M (25.7%), walk-in share 41.6%.
2. Customers and payments. Headline: "Shoppers with no customer record spend more per visit." Walk-in vs registered average basket (NGN 82.6K vs about 75.6K), revenue share by customer type, payment mix.
3. Stock and suppliers. Headline: "Every supplier ships 7 to 8% unsellable stock, so reliability is the real gap." Defect rate by supplier, reliability rating, share of bale spend (the two 3/5 suppliers took 23.1%).
4. Cash, loans and tax. Headline: "December was the only month that spent more cash than it took in." Monthly cash in vs out, loan repayments, tax.
5. Staff and shrinkage. Headline states the biggest finding from the data.

## Checks against the data (FactSalesDailySummary)
- FY2025 revenue NGN 413.22M; November NGN 106.04M = 25.7% (not 131.9M / 32%).
- Walk-in (no CustomerID) share of revenue 41.6%.

## Deliverables
- `AmazingGrace_FY2025_Redesign.pbix` (or .pbip), loaded from the SQL script or CSVs made from it.
- One PNG per page in `screenshots/redesign/`, at least 1600 px wide, report canvas only.
