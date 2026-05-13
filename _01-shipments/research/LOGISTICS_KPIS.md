# Supply Chain Logistics KPIs — Complete Reference with Gap Analysis

> Research date: 2026-02-23
> Sources: Web research + `edp_logistics` dbt model (Gold/Silver schema analysis)

---

## 1. Customer Service / Delivery KPIs

### 1.1 OTD — On-Time Delivery

**Formula:** Orders delivered on/before agreed date ÷ Total orders × 100
**Benchmark:** 95–98%
**Model coverage:** `fDeliveryDetails.ItemLevelOTD`, `fSalesOrders.SOOTDIndicator`

| Available in model | What is missing |
|--------------------|-----------------|
| `ItemLevelOTD` (0/1 flag at item level) | No "carrier-agreed date" — only `RequestedDeliveryDate` (customer wish) and system `DeliveryDate` (SAP planned). If these differ from the contractually agreed date, OTD is calculated against the wrong baseline. |
| `SOOTDIndicator` (0/1 flag at order level) | No reason-for-failure field — cannot distinguish late due to production, transport, or customs |
| `ActualGoodsMovementDate` vs `RequestedDeliveryDate` computable | No stage-level on-time tracking (leg by leg) — `s_sapecc_shipmentstage` has PlannedArrivalDate / ActualArrivalDate but these are not promoted to Gold |

> **Gap:** OTD reason codes and carrier-committed date are absent. Late deliveries cannot be root-caused without additional data.

**Potential sources:**
- `VBEP.EDATU` — confirmed delivery date from schedule lines (Bronze: `supplychain_sapecc_vbep`, already in Silver)
- `s_sapecc_shipmentstage.PlannedArrivalDate` / `ActualArrivalDate` — leg-level OTD (Silver only, not in Gold)
- SAP condition type `ZZLD` or custom delivery commitment date field (project-specific configuration)

---

### 1.2 IF — In Full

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

### 1.3 OTIF — On-Time In Full

**Formula:** Orders meeting BOTH OTD AND IF ÷ Total × 100
**Benchmark:** >95% | Walmart fines 3% for non-compliance
**Model coverage:** `fDeliveryDetails.ItemLevelOTIF`, `fSalesOrders.OTIFIndicator`

| Available in model | What is missing |
|--------------------|-----------------|
| `ItemLevelOTIF` (0/1 at item level) | No breakdown of OTIF failures by root cause (was it OTD or IF that failed, or both?) |
| `OTIFIndicator` (0/1 at order level) | No OTIF segmentation by product hierarchy — MaterialIX exists but no product category/hierarchy in Gold facts |
| Aggregated `ItemsDeliveredOnTime`, `ItemsDeliveredInFull` in `fSalesOrders` | No customer-tier segmentation — CustKey/CustomerIX linked but `edp_masterdata.g_sap_customer` attributes (customer group, trade channel) not joined in Gold facts |

> **Gap:** OTIF can be computed but cannot be sliced by product category or customer segment without joining external dimensions. Penalty/fine calculation requires freight cost data not in the model.

**Potential sources:**
- `edp_masterdata.g_sap_product` — material hierarchy for product-level OTIF slicing
- `edp_masterdata.g_sap_customer` — customer group/trade channel for customer-segment OTIF
- SAP SD penalty condition types (project-specific) for fine calculation

---

### 1.4 DIFOT — Delivery In Full, On Time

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

### 1.5 Perfect Order Rate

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

### 1.6 Order Fill Rate (Line Fill Rate)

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

## 2. Transportation / Shipment KPIs

### 2.1 Truck Fill Rate (Volume, Weight, Vehicle)

**Formula:** Actual cargo ÷ Truck capacity × 100 (three variants: volume, weight, pallets)
**Model coverage:** `fShipments.VolumeFillRate`, `fShipments.WeightFillRate`, `fShipments.VehicleFillRate`

| Available in model | What is missing |
|--------------------|-----------------|
| All three fill rate variants calculated | `TruckTypeKey = T0` (Not Assigned) represents shipments with **unknown truck type** — fill rate is NULL or meaningless for these |
| MaxVolume, MaxWeight, MaxPallets from custom seed `dTruckType` | Pallet count per delivery item not sourced from SAP — `VehicleFillRate` uses seed capacity only, no actual pallet count from `LIPS.ANZPK` |
| TotalVolume, TotalWeight aggregated from delivery items | Volume/weight unit homogeneity assumed — no unit conversion logic if deliveries mix CBM and other units |

> **Gap:** T0-type shipments (no assigned truck) undermine fleet-wide fill rate averages. Actual pallet count per delivery (`LIPS.ANZPK`) is not captured, making `VehicleFillRate` an approximation.

**Potential sources:**
- `LIPS.ANZPK` (number of packages) — Bronze `supplychain_sapecc_lips` exists; field should be promoted to Silver/Gold
- SAP LE-TRA container assignment tables for improved truck type mapping
- Manual truck type assignment workflow (operational process gap, not data gap)

---

### 2.2 On-Time Final Delivery (Carrier Performance)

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

### 2.3 Transportation Cost per Unit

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

### 2.4 Freight Cost as % of Revenue

**Formula:** Freight cost ÷ Revenue × 100
**Model coverage:** Not in model

| Available in model | What is missing |
|--------------------|-----------------|
| _(nothing relevant)_ | No freight cost (see 2.3 above) |
| | No revenue — `NetPrice` in Silver is item list price, not billed revenue |

> **Gap:** Requires both SAP LE-TRA (freight costs) and SAP SD billing (VBRK/VBRP revenue) — two separate new Bronze source sets.

**Potential sources:**
- SAP SD: `VBRK` (billing document header), `VBRP` (billing document items) — net billed revenue per delivery
- SAP LE-TRA: `FKKO`/`FKPS` — freight cost settlement documents

---

### 2.5 Truck Turnaround Time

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

## 3. Order Management KPIs

### 3.1 Order Cycle Time / Lead Time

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

### 3.2 Order Accuracy Rate

**Formula:** Orders with correct item, qty, and condition ÷ Total × 100
**Model coverage:** Quantity accuracy computable via `ItemLevelIF`; item-identity accuracy is not tracked

| Available in model | What is missing |
|--------------------|-----------------|
| `ItemLevelIF` covers quantity correctness | No item substitution tracking — if wrong product shipped, model cannot detect it |
| `MaterialKey` links to product dimension | `RejectionReason` (VBAP.ABGRU) is in Silver but **not in Gold** |
| | No damage or wrong-item returns flag |

> **Gap:** Only the quantity dimension of order accuracy is measurable. Product identity and condition accuracy require returns/complaints data.

**Potential sources:**
- `s_sapecc_salesorderitem.RejectionReason` — promote to Gold `fDeliveryDetails`
- SAP SD: returns deliveries (LIKP.LFART = RE) — already in Bronze, filter not applied
- SAP QM: `QMEL` quality notifications

---

### 3.3 Backorder Rate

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

## 4. Inventory / Warehouse KPIs _(not in current model scope)_

### 4.1 Inventory Turnover Rate

**Formula:** COGS ÷ Average inventory value
**Model coverage:** Not in model — no stock or inventory data ingested

> **Gap:** Entire MM/IM domain is outside current project scope. No plant stock, material valuation, or COGS data.

**Potential sources:**
- SAP MM: `MARD` (plant/storage-location stock quantities) — new Bronze source
- SAP MM: `MBEW` (material valuation — standard price / moving average price) — new Bronze source
- SAP CO: cost of goods sold settlement postings (`BSEG` with cost element)

---

### 4.2 Inventory Accuracy

**Formula:** Correct stock records ÷ Total stock records × 100
**Model coverage:** Not in model

> **Gap:** Requires physical inventory count vs. system count comparison. No WM/EWM data ingested.

**Potential sources:**
- SAP WM/EWM: `LINV` (physical inventory documents), `LQUA` (storage bin quants)
- SAP MM: `ISEG` (physical inventory count items)

---

### 4.3 Availability Rate / Service Level (stock)

**Formula:** SKUs in stock at point of order ÷ Total SKUs ordered × 100
**Model coverage:** Not in model

> **Gap:** No real-time or snapshot stock level data. `ConfirmedQty` < `OrderedQty` in sales order items is an indirect proxy only.

**Potential sources:**
- SAP MM: `MARD` (unrestricted stock per plant/storage location) — new Bronze source
- `VBEP.BMENG` (confirmed qty) vs `VBEP.WMENG` (ordered qty) in existing Bronze as an availability proxy

---

## 5. Financial / Efficiency KPIs _(not in current model scope)_

### 5.1 Cash-to-Cash (C2C) Cycle Time

**Formula:** DIO + DSO − DPO (days inventory + days receivable − days payable)
**Model coverage:** Not in model

> **Gap:** All three components require FI data: customer open items (DSO), vendor open items (DPO), and inventory valuation (DIO).

**Potential sources:**
- SAP FI: `BSID`/`BSAD` (customer open/cleared items — DSO) — new Bronze source
- SAP FI: `BSIK`/`BSAK` (vendor open/cleared items — DPO) — new Bronze source
- SAP MM: `MARD`/`MBEW` (inventory for DIO) — new Bronze source

---

### 5.2 Transportation Cost per Unit / Freight Cost as % of Revenue

*(See also 2.3 and 2.4)*
**Model coverage:** Not in model

> **Gap:** No freight cost or revenue data. Dual new source sets required.

**Potential sources:**
- SAP LE-TRA: `FKKO` (freight cost header), `FKPS` (freight cost items) — new Bronze sources
- SAP SD billing: `VBRK`/`VBRP` — billed revenue per delivery line — new Bronze sources

---

## Gap Summary

| KPI | Has a Model | Completeness | Root Gap | SAP Source to Add |
|-----|-------------|--------------|----------|-------------------|
| OTD | Yes | Partial | No carrier-agreed date; no failure reason; no leg-level OTD | `s_sapecc_shipmentstage` → Gold; `VBEP.EDATU` |
| IF (In Full) | Yes | Partial | No rejection reason; no split-delivery tracking | `VBAP.ABGRU` → Gold; `VBFA` |
| OTIF | Yes | Good | No product/customer hierarchy slicing; no penalty calc | `g_sap_product`, `g_sap_customer` from `edp_masterdata` |
| DIFOT | No | — | Missing quality (DOQ) component | SAP QM: `QMEL`; returns `LIKP.LFART=RE` |
| Perfect Order Rate | No | — | Missing condition + documentation pillars | SAP QM `QMEL`; SAP FI `VBRK` credit memos |
| Order Fill Rate | Partial | Partial | No first-shipment vs. cumulative distinction | `VBFA` document flow |
| Truck Fill Rate (Vol/Wt/Vehicle) | Yes | Good | T0 unassigned shipments; pallet count from SAP missing | `LIPS.ANZPK` → Silver/Gold |
| Carrier On-Time | Partial | Partial | Stage planned/actual dates not in Gold | `s_sapecc_shipmentstage` → Gold |
| Transport Cost per Unit | No | — | No freight cost data | SAP LE-TRA: `FKKO`/`FKPS`; SAP MM: `EKPO` |
| Freight Cost % Revenue | No | — | No freight cost AND no revenue | SAP LE-TRA + SAP SD: `VBRK`/`VBRP` |
| Truck Turnaround Time | No | — | No dock-level timestamps in SAP ECC | YMS / SAP EWM |
| Order Cycle Time | Partial | Partial | Sub-components (pick/load/transit) not in Gold | `s_sapecc_deliveryheader.PickingDate`/`LoadingDate` → Gold |
| Order Accuracy Rate | Partial | Partial | No rejection reason or substitution tracking | `VBAP.ABGRU` → Gold; returns deliveries |
| Backorder Rate | No | — | No backorder flag in Gold | `VBAK.AUTLF`; `VBFA` |
| Inventory Turnover | No | — | No MM/IM data ingested | SAP MM: `MARD`, `MBEW` |
| Inventory Accuracy | No | — | No WM/EWM data ingested | SAP WM: `LINV`, `LQUA` |
| Availability Rate | No | — | No stock snapshot data | SAP MM: `MARD` |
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
| `MARD` | MM-IM | Plant-level unrestricted stock |
| `MBEW` | MM-IM | Material valuation (standard/MAP price) |
| `BSID` / `BSAD` | FI-AR | Customer open/cleared items (DSO) |
| `BSIK` / `BSAK` | FI-AP | Vendor open/cleared items (DPO) |
| `LINV` / `LQUA` | WM/EWM | Physical inventory and storage quants |

### Silver Promotions Needed (data already in Bronze/Silver, not yet in Gold)

| Silver field | Source table | Enables |
|-------------|-------------|---------|
| `s_sapecc_shipmentstage.PlannedArrivalDate` / `ActualArrivalDate` | VTTS | Carrier on-time KPI; leg-level OTD |
| `s_sapecc_deliveryheader.PickingDate` / `LoadingDate` | LIKP | Order cycle time sub-components |
| `s_sapecc_salesorderitem.RejectionReason` | VBAP.ABGRU | IF/OTIF root cause; backorder classification |
| `VBAK.AUTLF` (complete delivery indicator) | VBAK | Backorder rate; partial delivery tolerance |
| `LIPS.ANZPK` (number of packages) | LIPS | Actual pallet count for VehicleFillRate accuracy |

---

## Sources

- [OTIF - DIFOT - Fill Rate: Calculation & Formulas](https://abcsupplychain.com/otif-fill-rate-difot/)
- [OTIF: On-Time In-Full — Ultimate Guide (ShipStage)](https://shipstage.com/en/blog/otif-on-time-in-full-the-ultimate-guide-to-mastering-your-supply-chain-kpi)
- [20 Logistics KPIs and Metrics to Track in 2026 (GoRamp)](https://www.goramp.com/blog/logistics-kpis)
- [Essential Logistics KPIs & Metrics (NetSuite)](https://www.netsuite.com/portal/resource/articles/inventory-management/logistics-kpis-metrics.shtml)
- [A Comprehensive Guide to Supply Chain Metrics & KPIs (NetSuite)](https://www.netsuite.com/portal/resource/articles/erp/supply-chain-kpis-metrics.shtml)
- [Use Angles for SAP to Measure OTIF (insightsoftware)](https://insightsoftware.com/blog/use-angles-for-sap-to-measure-analyze-and-improve-your-otif/)
- [Top 10 KPIs for Logistics Performance 2026 (Katalyst)](https://katalysttech.com/blog/what-are-the-top-10-kpis-for-measuring-logistics-performance-in-2026/)
- [10 Critical Supply Chain KPIs (GoRamp)](https://www.goramp.com/blog/supply-chain-kpis)
- [SAP OTIF Report and KPI (SAP Blogs)](https://blogs.sap.com/2018/08/20/get-more-insights-in-delivery-performance-upload-the-on-time-in-full-deliery-otif-report-and-kpi/)
