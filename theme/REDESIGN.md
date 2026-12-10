# Amazing Grace report redesign (Dec 2026)

Goal: bring the FY2025 report up to the SupplyGuard standard. Same data and measures, cleaner and calmer.

Style
- Apply `theme/amazing-grace-2026.json` (View > Themes > Browse for themes).
- Page background #F2F3F5, white cards with a thin #D8DADE border, no shadows, no gradients, no dark navy.
- One accent: #FF4F00, used only for the thing each page wants you to notice (e.g. November, walk-in share, the two weak suppliers). Everything else ink #111214 or grey.
- Page header pattern from SupplyGuard: "AMAZING GRACE / <PAGE NAME>" in caps, one-line subtitle that states the finding, then KPI cards row, then 2 to 3 visuals.
- Sentence-case visual titles that state the point ("November brought in a quarter of the year"), not "Sum of Revenue by Month".

Checks against the data (FactSalesDailySummary)
- FY2025 revenue NGN 413.22M; November NGN 106.04M = 25.7% (not 131.9M / 32%).
- Walk-in (no CustomerID) share of revenue 41.6%.

Deliverables
- Save as a new file `AmazingGrace_FY2025_Redesign.pbix` (keep the original untouched).
- Export one PNG per page to `screenshots/redesign/` at 1600 px wide, report canvas only (no Power BI Desktop ribbon).
