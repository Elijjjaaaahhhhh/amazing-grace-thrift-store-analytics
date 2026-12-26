# Amazing Grace Thrift Store — BI Analytics Project

> **Sample data:** the customers and staff in this project are fictional. Their names, phone numbers and salaries are sample data and do not describe real people.

**Analyst:** Ibeh Chidera Elijah — BI Analyst  
**Tools:** SQL Server 2022 · Power BI · DAX · Power Query · Microsoft Fabric  
**Period:** FY 2025 (January – December 2025)  
**Location:** Lagos, Nigeria  

---

## Project Overview

A full-stack business intelligence solution built for a Lagos-based thrift store. 
The project covers everything from raw database design in SQL Server 2022 to a 
published Power BI report with 8 pages, 30+ DAX measures, and two stakeholder 
dashboards deployed on Power BI Service.

---

## Key Findings

- **₦413.22M** total revenue generated in FY 2025
- **66.8%** gross profit margin — exceptional for Lagos thrift retail
- **98.98%** sell-through rate — near-zero dead stock
- **₦171.8M** (41%) of revenue from anonymous walk-in customers — biggest growth opportunity
- **November alone** generated ₦106.0M, 25.7% of annual revenue and the biggest month by far
- **2 suppliers** below acceptable reliability threshold — procurement risk identified
- **About 2% lower** revenue per open day during sales periods (NGN 1.35M vs 1.37M). The earlier -34% counted closed Sundays as sale days.

---

## Technical Stack

| Layer | Tool |
|---|---|
| Database | SQL Server 2022 |
| Data Modelling | Power BI Desktop — Star Schema |
| Data Cleaning | Power Query (M Language) |
| Calculations | DAX — 30+ measures |
| Visualisation | Power BI Desktop — 8 pages |
| Publishing | Power BI Service |
| Presentation | Microsoft PowerPoint |

---

## Data Model

- 22 tables — 8 fact tables, 7 dimension tables
- 21 active relationships, 1 inactive (activated via USERELATIONSHIP)
- Star schema with FactSalesTransactions as primary fact table
- Custom calculated columns: ExpenseType, DateKey derivations, WalkInPlaceholder

---

## Report Pages

| Page | Description |
|---|---|
| Executive Overview | Revenue, profit, margins, top days |
| Sales & Customer Intelligence | Loyalty tiers, payment methods, top customers |
| Inventory & Product Performance | Sell-through, shrinkage, discounts |
| Operations & Staff | Expenses, cash flow, employee leaderboard |
| Supply Chain & Financial Health | Bells, suppliers, loans, tax compliance |
| Expense Detail | Drill-through page — category breakdown |
| Seasonal & Strategic Insights | Season trends, MoM change, sales period analysis |
| Gross Revenue Breakdown | Decomposition tree — category to size |

---

## Screenshots

### Executive Overview
![Executive Overview](screenshots/01-executive-overview.png)

### Sales & Customer Intelligence
![Sales & Customer Intelligence](screenshots/02-sales-customer.png)

### Inventory & Product Performance
![Inventory](screenshots/03-inventory.png)

### Operations & Staff
![Operations](screenshots/04-operations-staff.png)

### Supply Chain & Financial Health
![Supply Chain](screenshots/05-supply-chain.png)

### Seasonal & Strategic Insights
![Seasonal](screenshots/06-seasonal-insights.png)

### Owner Dashboard
![Owner Dashboard PT1](screenshots/08-owner-dashboard%20PT1.png)
![Owner Dashboard PT2](screenshots/08-owner-dashboard%20PT2.png)

### Investor Dashboard
![Investor Dashboard PT1](screenshots/09-investor-dashboard%20PT1.png)
![Investor Dashboard PT2](screenshots/09-investor-dashboard%20PT2.png)
![Investor Dashboard PT3](screenshots/09-investor-dashboard%20PT3.png)

---

## Files in This Repository

| File | Description |
|---|---|
| `data/AmazingGrace_SQLServer.sql` | Full SQL Server database script |
| `report/AmazingGrace_FY2025_Report.pdf` | Exported Power BI report |
| `presentation/AmazingGrace_FY2025_Report.pptx` | Stakeholder presentation |
| `screenshots/` | Report and dashboard screenshots |

---

## Live Report

🔗 [View Interactive Power BI Report](#) ← replace with your Publish to Web link

---

## Contact

**Ibeh Chidera Elijah**  
BI Analyst · Microsoft Power BI · SQL Server · Microsoft Fabric  
🔗 [LinkedIn](#) ← replace with your LinkedIn URL
