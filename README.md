# Amazing Grace Thrift Store: Retail and Supply Chain Analytics

> **Sample data:** the customers and staff in this project are fictional. Their names, phone numbers and salaries are sample data and do not describe real people.

A full BI build for a Lagos thrift store's 2025 financial year: a SQL Server database designed from scratch, a star-schema Power BI model with 30+ DAX measures, a five-page report, and separate owner and investor dashboards. It turns a year of sales, inventory, supplier, expense and loan records into specific decisions about customers, stock and suppliers.

**Role focus:** BI, Data Analysis | **Stack:** SQL Server 2022, Power BI, DAX, Power Query (M), PowerPoint

![Seasonality page of the five-page report](screenshots/redesign/01-seasonality.png)

## Key results

| What | Result |
|---|---|
| Scale | 5,275 sales transactions, NGN 413.2M revenue, 22-table model (8 fact, 7 dimension) |
| Customer opportunity | **41.6%** of revenue (NGN 171.8M) came from anonymous walk-in customers who cannot be marketed to |
| Seasonality | **November alone was NGN 106.0M, 25.7% of annual revenue**; September added another 14.0% |
| Margin and stock | 66.8% gross margin and a 98.98% sell-through rate |
| Supplier risk | 2 bale suppliers below the acceptable reliability threshold |
| Promotions | Per open day, sales periods brought about 2% less revenue (NGN 1.35M vs 1.37M); the earlier -34% counted closed Sundays as sale days |
| Delivery | Five-page report (rebuilt from an earlier eight-page version), owner and investor dashboards, stakeholder deck |

Revenue, walk-in and monthly figures are recomputed directly from the SQL data in this repository.

## The problem

The owner had a busy year and a lot of records but no clear view of where the money came from, which stock and suppliers were worth backing, or where risk was building up. The questions were practical: who are our customers, what sells, which suppliers let us down, when do we earn, and is the business healthy enough for an investor to look at?

## Data model

- 22 tables in SQL Server: 8 fact tables (sales transactions and line items, items, bales, expenses, loans and repayments, shrinkage, inventory counts, supplier payments, cash movements and daily summaries) and 7 dimensions (date, categories, subcategories, sizes, suppliers, customers, employees).
- Star schema in Power BI with `FactSalesTransactions` at the centre, 21 active relationships and 1 inactive relationship switched on with `USERELATIONSHIP` where needed.
- Power Query handles typing and cleanup; calculated columns add expense types, date-key derivations and a walk-in placeholder for sales without a customer ID.

## Report

| Page | What it covers |
|---|---|
| Overview | Seasonality and monthly revenue |
| Customers | Walk-in and registered shoppers, and how they pay |
| Suppliers | Stock quality, reliability and share of spend |
| Cash | Cash in and out, loans and tax |
| Staff | Staff performance and stock losses |

![Customers page](screenshots/redesign/02-customers.png)

![Suppliers page](screenshots/redesign/03-suppliers.png)

### Earlier eight-page version

| Page | What it answers |
|---|---|
| Executive Overview | How much did we sell and earn, and on which days? |
| Sales & Customer Intelligence | Who buys, how they pay, how loyalty tiers behave |
| Inventory & Product Performance | Sell-through, shrinkage and discount impact |
| Operations & Staff | Expenses, cash flow and staff performance |
| Supply Chain & Financial Health | Bale suppliers, loans and tax compliance |
| Expense Detail | Drill-through by expense category |
| Seasonal & Strategic Insights | Season trends, month-on-month change, sales-period effect |
| Gross Revenue Breakdown | Decomposition from category down to size |

![Sales and customer intelligence](screenshots/02-sales-customer.png)

![Supply chain and financial health](screenshots/05-supply-chain.png)

## Recommendations

1. **Capture walk-in customers.** A simple phone-number or loyalty sign-up at checkout would make 41.6% of revenue reachable.
2. **Plan stock and staff around Q4.** November is a quarter of the year's revenue; buying and cash planning should start in September.
3. **Review the two weakest suppliers.** Move volume toward suppliers that deliver on time and on quality.
4. **Rethink promotions.** Sales periods reduced revenue rather than lifting it; targeted offers to known customers are a better test.

More screenshots, including the owner and investor dashboards, are in [`screenshots/`](screenshots/).

## How to run

1. Run `data/AmazingGrace_SQLServer.sql` in SSMS against a SQL Server 2022 instance. It creates the database tables and loads the data.
2. Open [`report/AmazingGrace_FY2025_Redesign.pbix`](report/AmazingGrace_FY2025_Redesign.pbix) in Power BI Desktop for the five-page report. The earlier eight-page version is a PDF in [`report/Amazing Grace Report.pdf`](report/Amazing%20Grace%20Report.pdf), and the stakeholder deck is in [`presentation/`](presentation/).

## Project structure

```text
amazing-grace-thrift-store-analytics/
|-- data/AmazingGrace_SQLServer.sql    # schema and data for all 22 tables
|-- report/                            # five-page Power BI report, and the earlier version as a PDF
|-- presentation/                      # stakeholder deck
`-- screenshots/                       # report and dashboard pages
```

## Limitations

- One financial year of data, so the seasonality findings cannot yet be confirmed year on year.
- The Power BI file for the earlier eight-page version is not in the repository; its PDF and screenshots are.
- Walk-in sales have no customer ID, so customer-level analysis covers only the identified 58% of revenue.

## About the author

Built by **Chidera Elijah Ibeh**, a Business Intelligence Analyst in Lagos working across SQL, Python, Power BI and Microsoft Fabric.

| Certification | Earned | Credential |
|---|---|---|
| Microsoft Certified: Fabric Data Engineer Associate (DP-700) | December 2026 | [Verify](https://learn.microsoft.com/en-us/users/elijahibeh-1354/credentials/certification/fabric-data-engineer-associate?tab=credentials-tab) |
| Microsoft Certified: Fabric Analytics Engineer Associate (DP-600) | November 2026 | [Verify](https://learn.microsoft.com/en-us/users/elijahibeh-1354/credentials/certification/fabric-analytics-engineer-associate?tab=credentials-tab) |
| Microsoft Certified: Machine Learning Operations Engineer Associate (AI-300) | October 2026 | [Verify](https://learn.microsoft.com/en-us/users/elijahibeh-1354/credentials/certification/operationalizing-machine-learning-and-generative-ai-solutions?tab=credentials-tab) |

[Portfolio](https://chidera-portfolio-rose.vercel.app/) | [LinkedIn](https://www.linkedin.com/in/elijah-ibeh) | [GitHub](https://github.com/Elijjjaaaahhhhh)
