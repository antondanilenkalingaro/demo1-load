# Supply Chain Logistics KPIs — Wella In-Scope

> Research date: 2026-02-23
> KPI selection: `wella_kpis.csv` + `all_sc_kpis.csv` (wella = 1)
> Names aligned to `all_sc_kpis.csv` canonical taxonomy

---

## Contents

- [Transportation](#transportation)
  - [OTD (On-Time Delivery)](#otd-on-time-delivery)
  - [OTIF (On-Time In-Full)](#otif-on-time-in-full)
  - [Vehicle Fill Rate (VFR)](#vehicle-fill-rate-vfr-volumeweightvehicle)
  - [Parcel Fill Rate (PFR)](#parcel-fill-rate-pfr)
- [Warehousing and Storage](#warehousing-and-storage)
  - [Throughput (pallets/cases per day)](#throughput-palletscases-per-day)
  - [Picking Accuracy](#picking-accuracy)
  - [Space Utilization (%)](#space-utilization-)
- [Inventory Management](#inventory-management)
  - [Inventory Turnover (Ops view)](#inventory-turnover-ops-view)
  - [Inventory Value](#inventory-value)
  - [Days / Weeks of Supply (Coverage)](#days--weeks-of-supply-coverage)
- [Gap Summary — Wella KPIs](#gap-summary--wella-kpis)
  - [Silver Promotions Needed](#silver-promotions-needed)
  - [New Bronze Sources Required](#new-bronze-sources-required)

---

## Transportation

### OTD (On-Time Delivery)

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

### OTIF (On-Time In-Full)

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

### Vehicle Fill Rate (VFR: volume/weight/vehicle)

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

### Parcel Fill Rate (PFR)

**Formula:** Actual parcel content ÷ Parcel capacity × 100
**Model coverage:** Not in model

> **Not yet researched.** PFR measures how efficiently the available capacity of a parcel is utilized (source: `wella_kpis.csv`). Source system identified as WMS; no WMS data is currently ingested via Fivetran HVR.

**Potential sources:**
- WMS parcel/carton data — new Bronze source required
- SAP LE-TRA `VEKP` (handling unit header) / `VEPO` (handling unit items) — if packing is done in SAP

---

## Warehousing and Storage

### Throughput (pallets/cases per day)

**Formula:** Number of order lines / pallets / boxes / items processed per period
**Model coverage:** Not in model

> **Not yet researched.** Warehouse Throughput measures warehouse processing volume (source: `wella_kpis.csv`). Requires WMS data not currently ingested.

**Potential sources:**
- WMS goods movement records — new Bronze source required
- SAP WM/EWM: `LQUA` (storage bin quants), transfer order confirmations (`LTBK`/`LTBP`)

---

### Picking Accuracy

_Also known as: Order Picking Accuracy_

**Formula:** Orders picked without errors ÷ Total orders picked × 100
**Model coverage:** Quantity accuracy partially computable via `ItemLevelIF`; item-identity accuracy is not tracked

| Available in model | What is missing |
|--------------------|-----------------|
| `ItemLevelIF` covers quantity correctness | No item substitution tracking — if wrong product shipped, model cannot detect it |
| `MaterialKey` links to product dimension | `RejectionReason` (VBAP.ABGRU) is in Silver but **not in Gold** |
| | No damage or wrong-item returns flag |

> **Gap:** Only the quantity dimension of picking accuracy is measurable. Product identity and condition accuracy require returns/complaints data.

**Potential sources:**
- `s_sapecc_salesorderitem.RejectionReason` — promote to Gold `fDeliveryDetails`
- SAP SD: returns deliveries (`LIKP.LFART = RE`) — already in Bronze, filter not applied
- SAP QM: `QMEL` quality notifications

---

### Space Utilization (%)

**Formula:** Used storage capacity ÷ Total storage capacity × 100
**Model coverage:** Not in model

> **Not yet researched.** Warehouse Space Utilization measures usage of storage capacity (source: `wella_kpis.csv`). Requires WMS data not currently ingested.

**Potential sources:**
- WMS storage bin occupancy data — new Bronze source required
- SAP WM/EWM: `LGPLA` (storage bin master), `LQUA` (quants per bin)

---

## Inventory Management

### Inventory Turnover (Ops view)

**Formula:** COGS ÷ Average inventory value
**Model coverage:** Not in model — no stock or inventory data ingested

> **Gap:** Entire MM/IM domain is outside current project scope. No plant stock, material valuation, or COGS data. Identified as in-scope for Wella with D4i score 100 (source: `wella_kpis.csv`; data source: supply chain planning system).

**Potential sources:**
- SAP MM: `MARD` (plant/storage-location stock quantities) — new Bronze source
- SAP MM: `MBEW` (material valuation — standard price / moving average price) — new Bronze source
- SAP CO: cost of goods sold settlement postings (`BSEG` with cost element)

---

### Inventory Value

**Formula:** Total inventory value (by plant, DC, material, category)
**Model coverage:** Not in model

> **Not yet researched.** Identified as in-scope for Wella (source: `wella_kpis.csv`). Not present in the standard 46-KPI taxonomy (`all_sc_kpis.csv`).

**Potential sources:**
- SAP MM: `MARD` (stock quantities) × `MBEW` (valuation price) — new Bronze sources
- Supply chain planning system (identified source in `wella_kpis.csv`)

---

### Days / Weeks of Supply (Coverage)

_Also known as: Days on Hand (DoH)_

**Formula:** Current inventory ÷ Average daily demand
**Model coverage:** Not in model

> **Not yet researched.** Identified as in-scope for Wella with D4i score 100 (source: `wella_kpis.csv`; data source: supply chain planning system).

**Potential sources:**
- Supply chain planning system data — new Bronze source
- SAP MM: `MARD` (stock) + SAP SD sales history for demand baseline

---

## Gap Summary — Wella KPIs

| KPI | Has a Model | Completeness | Root Gap | SAP Source to Add |
|-----|-------------|--------------|----------|-------------------|
| OTD | Yes | Partial | No carrier-agreed date; no failure reason; no leg-level OTD | `s_sapecc_shipmentstage` → Gold; `VBEP.EDATU` |
| OTIF | Yes | Good | No product/customer hierarchy slicing; no penalty calc | `g_sap_product`, `g_sap_customer` from `edp_masterdata` |
| Vehicle Fill Rate (VFR) | Yes | Good | T0 unassigned shipments; pallet count from SAP missing | `LIPS.ANZPK` → Silver/Gold |
| Parcel Fill Rate (PFR) | No | — | No WMS/parcel data ingested | SAP LE-TRA `VEKP`/`VEPO`; WMS |
| Throughput | No | — | No WMS data ingested | SAP EWM `LTBK`/`LTBP`; WMS |
| Picking Accuracy | Partial | Partial | No rejection reason or substitution tracking | `VBAP.ABGRU` → Gold; returns deliveries |
| Space Utilization (%) | No | — | No WMS data ingested | SAP WM `LGPLA`/`LQUA`; WMS |
| Inventory Turnover (Ops view) | No | — | No MM/IM data ingested | SAP MM: `MARD`, `MBEW` |
| Inventory Value | No | — | No MM/IM data ingested | SAP MM: `MARD` × `MBEW` |
| Days / Weeks of Supply | No | — | No MM/IM or planning data ingested | Supply chain planning system; SAP MM `MARD` |

---

### Silver Promotions Needed

| Silver field | Source table | Enables |
|-------------|-------------|---------|
| `s_sapecc_shipmentstage.PlannedArrivalDate` / `ActualArrivalDate` | VTTS | Leg-level OTD |
| `s_sapecc_salesorderitem.RejectionReason` | VBAP.ABGRU | Picking accuracy root cause |
| `LIPS.ANZPK` (number of packages) | LIPS | Actual pallet count for VehicleFillRate accuracy |

### New Bronze Sources Required

| SAP Table | Module | Enables |
|-----------|--------|---------|
| `VEKP` / `VEPO` | LE-TRA | Parcel/handling unit capacity for PFR |
| `MARD` | MM-IM | Stock quantities for Inventory Turnover, Inventory Value, DoH |
| `MBEW` | MM-IM | Valuation price for Inventory Value, Inventory Turnover |
| WMS integration | WMS | Throughput, Space Utilization, Picking Accuracy (condition) |
