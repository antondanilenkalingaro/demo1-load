# Supply Chain Logistics KPIs — Other / Extended KPIs

> Research date: 2026-02-23
> Scope: KPIs from `LOGISTICS_KPIS.md` **not** flagged as Wella in-scope (`wella_kpis.csv` / `all_sc_kpis.csv`)
> Names aligned to `all_sc_kpis.csv` canonical taxonomy where a match exists

---

## Contents

- [Transportation](#transportation)
  - [IF (In-Full)](#if-in-full)
  - [Transit Time Reliability](#transit-time-reliability)
  - [Transportation Cost per Shipment / Unit](#transportation-cost-per-shipment--unit)
  - [Freight Budget vs Actual](#freight-budget-vs-actual)
  - [Truck Turnaround Time](#truck-turnaround-time)
- [Warehousing and Storage](#warehousing-and-storage)
  - [Order Cycle Time](#order-cycle-time)
- [Inventory Management](#inventory-management)
  - [Backorder Level](#backorder-level)
  - [Inventory Accuracy (%)](#inventory-accuracy-)
  - [Stock Availability (%)](#stock-availability-)
- [Extended KPIs (outside standard 46-KPI taxonomy)](#extended-kpis-outside-standard-46-kpi-taxonomy)
  - [DIFOT — Delivery In Full, On Time](#difot--delivery-in-full-on-time)
  - [Perfect Order Rate](#perfect-order-rate)
  - [Order Fill Rate (Line Fill Rate)](#order-fill-rate-line-fill-rate)
  - [Cash-to-Cash (C2C) Cycle Time](#cash-to-cash-c2c-cycle-time)
- [Gap Summary — Other / Extended KPIs](#gap-summary--other--extended-kpis)
  - [Potential New Bronze Sources Required](#potential-new-bronze-sources-required)
  - [Silver Promotions Needed](#silver-promotions-needed)

---

## Transportation

### IF (In-Full)

**Formula:** Units delivered ÷ Units ordered × 100
**Model coverage:** `fDeliveryDetails.ItemLevelIF`, `fDeliveryDetails.OrderedQty` / `ActualDeliveredQty`

| Available in model | What is missing |
|--------------------|-----------------|
| `OrderedQty`, `ScheduledQty`, `ActualDeliveredQty` at item level | No reason why short-delivery occurred (backorder, cancellation, stock-out, partial pick) |
| `ItemLevelIF` flag (0/1) | `RejectionReason` exists in `s_sapecc_salesorderitem.RejectionReason` (Silver) but **not promoted to Gold** |
| `SOInFullIndicator` at order level | No split-delivery tracking — if order fulfilled across multiple deliveries, only last delivery is checked |

> **Gap:** Root cause of short deliveries is invisible. A delivery may score IF=0 due to customer cancellation (acceptable) or stock-out (problem) — the model cannot distinguish.

**Potential sources:**
- `s_sapecc_salesorderitem.RejectionReason` (VBAP.ABGRU) — already in Silver, promote to Gold
- `VBFA` (document flow) — links original order to subsequent/partial deliveries
- `VBEP` schedule lines — ConfirmedQty vs OrderedQty gap signals backorder at line level

---

### Transit Time Reliability

_Also known as: On-Time Final Delivery / Carrier Performance_

**Formula:** Carrier on-time arrivals ÷ Total scheduled × 100
**Benchmark:** ≥98%
**Model coverage:** Partially — `fShipments.ActualShipmentEndDate` vs `TripStartDate` gives duration, not OTD

| Available in model | What is missing |
|--------------------|-----------------|
| `ActualShipmentEndDate`, `TripStartDate` in `fShipments` | No **carrier-committed arrival date** at shipment level — `dShipment` has no promised date field |
| VendorAccountKey → `dTransporter` linkage for carrier attribution | `s_sapecc_shipmentstage` has `PlannedArrivalDate` / `ActualArrivalDate` per leg but **not promoted to Gold** |
| Transporter dimension for carrier-level grouping | No carrier SLA / contract target in the model — cannot flag "late vs. carrier standard" |

> **Gap:** True carrier on-time performance requires leg-level planned vs. actual arrival dates from shipment stages, which exist in Silver but are dropped at Gold.

**Potential sources:**
- `s_sapecc_shipmentstage.PlannedArrivalDate` / `ActualArrivalDate` — already in Silver (`VTTS`); promote to a new Gold fact or add to `fShipments`
- `VTTK` carrier booking date fields (project-specific SAP configuration)
- External carrier EDI data (carrier track-and-trace, if available)

---

### Transportation Cost per Shipment / Unit

**Formula:** Total transport cost ÷ Units shipped
**Model coverage:** Not in model

| Available in model | What is missing |
|--------------------|-----------------|
| Unit counts available via `ActualDeliveredQty` | **No freight cost data** — no cost fields in any Silver or Gold model |
| Transporter and route dimensions available for cost allocation | `NetPrice` in `s_sapecc_salesorderitem` is customer sales price, not transport cost |

> **Gap:** Freight cost is entirely absent from the current ingestion scope. Requires SAP LE-TRA or FI/CO sources.

**Potential sources:**
- SAP LE-TRA: `FKKO` (freight cost document header), `FKPS` (freight cost document items) — new Bronze sources required
- SAP MM: `EKPO` (purchase order items for freight POs), `EKBE` (PO history for settled amounts)
- SAP FI: `BSAK` (cleared vendor items) filtered to transporter vendors — net transport spend per period

---

### Freight Budget vs Actual

_Also known as: Freight Cost as % of Revenue_

**Formula:** Freight cost ÷ Revenue × 100
**Model coverage:** Not in model

| Available in model | What is missing |
|--------------------|-----------------|
| _(nothing relevant)_ | No freight cost (see Transportation Cost per Shipment / Unit above) |
| | No revenue — `NetPrice` in Silver is item list price, not billed revenue |

> **Gap:** Requires both SAP LE-TRA (freight costs) and SAP SD billing (VBRK/VBRP revenue) — two separate new Bronze source sets.

**Potential sources:**
- SAP SD: `VBRK` (billing document header), `VBRP` (billing document items) — net billed revenue per delivery
- SAP LE-TRA: `FKKO`/`FKPS` — freight cost settlement documents

---

### Truck Turnaround Time

**Formula:** Time from dock entry to dock exit
**Model coverage:** Not in model

| Available in model | What is missing |
|--------------------|-----------------|
| `TripStartDate` / `ActualShipmentEndDate` give overall shipment window | No dock check-in / check-out timestamps — SAP standard does not capture gate times |
| `PlannedDepartureDate` / `ActualDepartureDate` in `s_sapecc_shipmentstage` (Silver only) | Stage dates are planning-level, not dock-level scan events |

> **Gap:** Dock-level timestamps are not a standard SAP ECC field. Requires yard management system (YMS) or warehouse management data.

**Potential sources:**
- SAP EWM/WM: `LEIN` (handling unit scans), `LGPLA` (storage bin movements) — if EWM is used
- External YMS data (yard management system) — non-SAP integration required
- SAP LE-TRA stage actual departure (`VTTS.ABGZS`) — available in Silver, not Gold

---

## Warehousing and Storage

### Order Cycle Time

**Formula:** Delivery date − Sales order date
**Model coverage:** Both dates available — `dSalesOrder.SalesOrderDate` and `fDeliveryDetails.ActualGoodsMovementDate`

| Available in model | What is missing |
|--------------------|-----------------|
| `SalesOrderDate` in `dSalesOrder` | No explicit lead time metric computed in Gold — must be derived by joining `fSalesOrders` → `dSalesOrder` → `fDeliveryDetails` |
| `ActualGoodsMovementDate` in `fDeliveryDetails` | Sub-component breakdown missing: order processing time, picking time, loading time, transit time are not individually surfaced in Gold |
| `RequestedDeliveryDate` for promised lead time | `PickingDate`, `LoadingDate` exist in Bronze `LIKP` and Silver `s_sapecc_deliveryheader` but **not promoted to Gold** |

> **Gap:** End-to-end lead time is computable but sub-component breakdown (order processing / warehouse / transit) is not exposed in Gold.

**Potential sources:**
- `s_sapecc_deliveryheader` already contains `PickingDate`, `LoadingDate` — promote to `fDeliveryDetails`
- `s_sapecc_shipmentstage.PlannedDepartureDate` / `ActualDepartureDate` — transit start signal

---

## Inventory Management

### Backorder Level

_Also known as: Backorder Rate_

**Formula:** Backordered order lines ÷ Total order lines × 100
**Model coverage:** Not explicitly modeled

| Available in model | What is missing |
|--------------------|-----------------|
| `ConfirmedQty` < `OrderedQty` gap in Silver items signals potential backorder | No backorder flag or status field in Gold |
| `s_sapecc_salesorderscheduleline` has ConfirmedQty per schedule line | No "partial delivery allowed" flag from VBAK.AUTLF (complete delivery indicator) promoted to Gold |

> **Gap:** Backorder status must be inferred from quantity gaps; no explicit flag exists. Complete vs. partial delivery tolerance is not exposed.

**Potential sources:**
- `VBAK.AUTLF` (complete delivery indicator, Bronze `supplychain_sapecc_vbak`) — promote to `dSalesOrder`
- `VBEP` schedule lines — multiple lines per item indicate split/backordered delivery
- `VBFA` (document flow) — identify whether a follow-on delivery was created for an order line

---

### Inventory Accuracy (%)

**Formula:** Correct stock records ÷ Total stock records × 100
**Model coverage:** Not in model

> **Gap:** Requires physical inventory count vs. system count comparison. No WM/EWM data ingested.

**Potential sources:**
- SAP WM/EWM: `LINV` (physical inventory documents), `LQUA` (storage bin quants)
- SAP MM: `ISEG` (physical inventory count items)

---

### Stock Availability (%)

_Also known as: Availability Rate / Service Level (stock)_

**Formula:** SKUs in stock at point of order ÷ Total SKUs ordered × 100
**Model coverage:** Not in model

> **Gap:** No real-time or snapshot stock level data. `ConfirmedQty` < `OrderedQty` in sales order items is an indirect proxy only.

**Potential sources:**
- SAP MM: `MARD` (unrestricted stock per plant/storage location) — new Bronze source
- `VBEP.BMENG` (confirmed qty) vs `VBEP.WMENG` (ordered qty) in existing Bronze as an availability proxy

---

## Extended KPIs _(outside standard 46-KPI taxonomy)_

### DIFOT — Delivery In Full, On Time

**Formula:** DIF × DOQ × DOT
**Model coverage:** Not in model (DOQ — Delivered On Quality — component is missing entirely)

| Available in model | What is missing |
|--------------------|-----------------|
| DIF component: `ItemLevelIF` | **DOQ (Delivered On Quality)** — no quality/condition data exists anywhere in Bronze or Silver |
| DOT component: `ItemLevelOTD` | No returns, complaints, or damage notifications modeled |

> **Gap:** The quality dimension of DIFOT requires SAP QM (Quality Management) data which is not currently ingested via Fivetran HVR.

**Potential sources:**
- SAP QM: `QMEL` (quality notifications / complaints) — new Bronze source required
- SAP SD: return deliveries (`LIKP.LFART = RE`) — Bronze `supplychain_sapecc_likp` exists but return type filtering not implemented
- SAP SD: `VBRK`/`VBRP` credit memos — billing document types RE/G2 for goods returns

---

### Perfect Order Rate

**Formula:** Orders correct on time + correct qty + correct condition + correct documentation ÷ Total × 100
**Model coverage:** Not in model as a composite KPI

| Available in model | What is missing |
|--------------------|-----------------|
| On-time component: `ItemLevelOTD` | **Condition component** — no damage, wrong-item, or return reason data |
| In-full component: `ItemLevelIF` | **Documentation component** — no invoice accuracy, billing error, or paperwork tracking |

> **Gap:** Perfect Order Rate requires all 4 pillars. The model covers 2 of 4 (time + quantity). Condition and documentation require QM and Finance data.

**Potential sources:**
- SAP QM: `QMEL` notifications (condition failures) — new Bronze source
- SAP SD: `VBRK` billing header, `VBRP` billing items — invoice accuracy tracking
- SAP SD: `VBFA` document flow — detect credit memos issued against a delivery

---

### Order Fill Rate (Line Fill Rate)

**Formula:** Orders fully fulfilled on first shipment ÷ Total
**Model coverage:** Computable from `fDeliveryDetails` (OrderedQty vs ActualDeliveredQty), but not explicitly flagged as "first shipment"

| Available in model | What is missing |
|--------------------|-----------------|
| `OrderedQty` and `ActualDeliveredQty` at item level | No "first delivery attempt" flag — the model does not distinguish first vs. subsequent deliveries for the same order line |
| `ItemLevelIF` covers full-quantity check | No cumulative fill rate tracking — split deliveries across multiple dates not aggregated |

> **Gap:** First-shipment fill rate (true order fill rate) cannot be calculated without document flow linking order → delivery → subsequent delivery.

**Potential sources:**
- `VBFA` (document flow) — identifies whether a delivery is a follow-up/partial for an existing order
- `VBEP.ETEIN` (schedule line number) — tracks multiple confirmed delivery dates per order line

---

### Cash-to-Cash (C2C) Cycle Time

**Formula:** DIO + DSO − DPO (days inventory + days receivable − days payable)
**Model coverage:** Not in model

> **Gap:** All three components require FI data: customer open items (DSO), vendor open items (DPO), and inventory valuation (DIO).

**Potential sources:**
- SAP FI: `BSID`/`BSAD` (customer open/cleared items — DSO) — new Bronze source
- SAP FI: `BSIK`/`BSAK` (vendor open/cleared items — DPO) — new Bronze source
- SAP MM: `MARD`/`MBEW` (inventory for DIO) — new Bronze source

---

## Gap Summary — Other / Extended KPIs

| KPI | Has a Model | Completeness | Root Gap | SAP Source to Add |
|-----|-------------|--------------|----------|-------------------|
| IF (In-Full) | Yes | Partial | No rejection reason; no split-delivery tracking | `VBAP.ABGRU` → Gold; `VBFA` |
| Transit Time Reliability | Partial | Partial | Stage planned/actual dates not in Gold | `s_sapecc_shipmentstage` → Gold |
| Transportation Cost per Shipment / Unit | No | — | No freight cost data | SAP LE-TRA: `FKKO`/`FKPS`; SAP MM: `EKPO` |
| Freight Budget vs Actual | No | — | No freight cost AND no revenue | SAP LE-TRA + SAP SD: `VBRK`/`VBRP` |
| Truck Turnaround Time | No | — | No dock-level timestamps in SAP ECC | YMS / SAP EWM |
| Order Cycle Time | Partial | Partial | Sub-components (pick/load/transit) not in Gold | `s_sapecc_deliveryheader.PickingDate`/`LoadingDate` → Gold |
| Backorder Level | No | — | No backorder flag in Gold | `VBAK.AUTLF`; `VBFA` |
| Inventory Accuracy (%) | No | — | No WM/EWM data ingested | SAP WM: `LINV`, `LQUA` |
| Stock Availability (%) | No | — | No stock snapshot data | SAP MM: `MARD` |
| DIFOT | No | — | Missing quality (DOQ) component | SAP QM: `QMEL`; returns `LIKP.LFART=RE` |
| Perfect Order Rate | No | — | Missing condition + documentation pillars | SAP QM `QMEL`; SAP FI `VBRK` credit memos |
| Order Fill Rate | Partial | Partial | No first-shipment vs. cumulative distinction | `VBFA` document flow |
| Cash-to-Cash Cycle | No | — | No FI data ingested | SAP FI: `BSID`, `BSAD`, `BSIK`, `BSAK` |

---

### Potential New Bronze Sources Required

| SAP Table | Module | Enables |
|-----------|--------|---------|
| `VBFA` | SD | Document flow (split deliveries, follow-ons, returns linkage) |
| `VBRK` / `VBRP` | SD Billing | Revenue, invoice accuracy, Perfect Order documentation pillar |
| `FKKO` / `FKPS` | LE-TRA | Freight cost settlement |
| `EKPO` / `EKBE` | MM Purchasing | Freight purchase orders and goods receipts |
| `QMEL` | QM | Quality notifications and complaints |
| `BSID` / `BSAD` | FI-AR | Customer open/cleared items (DSO) |
| `BSIK` / `BSAK` | FI-AP | Vendor open/cleared items (DPO) |
| `LINV` / `LQUA` | WM/EWM | Physical inventory and storage quants |

### Silver Promotions Needed

| Silver field | Source table | Enables |
|-------------|-------------|---------|
| `s_sapecc_shipmentstage.PlannedArrivalDate` / `ActualArrivalDate` | VTTS | Transit Time Reliability; leg-level OTD |
| `s_sapecc_deliveryheader.PickingDate` / `LoadingDate` | LIKP | Order Cycle Time sub-components |
| `s_sapecc_salesorderitem.RejectionReason` | VBAP.ABGRU | IF root cause; backorder classification |
| `VBAK.AUTLF` (complete delivery indicator) | VBAK | Backorder Level; partial delivery tolerance |
