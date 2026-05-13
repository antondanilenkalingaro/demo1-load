# Silver Changes and Gold Layer Requirements

This document summarizes the changes applied to the Silver layer models in the Logistics domain and identifies business logic/filters that have been deferred to the Gold layer.

## Technical Refactoring Summary (Silver Layer)

All Silver models in `models/silver/sapecc/` have been refactored to align with **EDP Standards**:
- **Leading Commas**: Commas placed at the beginning of lines in the `SELECT` statement.
- **CamelCase**: Column names written in CamelCase (e.g., `SalesOrderKey`).
- **No Comments**: Removed all SQL comments (`--` and `/* */`).
- **ELT Columns**: `__CreateTimestamp` and `__UpdateTimestamp` only. `__ArrivedDate` removed (not available in sapecc bronze tables).
- **Silver Integrity**: Removed joins and status filters that would limit data completeness in the Silver layer, ensuring a comprehensive data set for downstream use.

---

## dbt Cloud Validation (2026-02-13)

All 7 Silver models passed `dbt run` on dbt Cloud. Fixes applied during validation:

### 1. s_sapecc_deliveryheader_v1 (LIKP)
- **Removed** `ShipmentKey` column - `TKNUM` does not exist in LIKP table
- Shipment-to-delivery link is through VTTP (shipment items), to be joined in Gold layer

### 2. s_sapecc_deliveryitem_v1 (LIPS)
- **Fixed** `BTGEW` → `BRGEW` - correct gross weight column name in LIPS

### 3. s_sapecc_salesorderscheduleline_v1 (VBEP)
- **Removed** `ETZHR` from `ConfirmedDeliveryDateTime` - column does not exist in VBEP
- Now uses `to_timestamp(vbep.EDATU, 'yyyyMMdd')` (date only)

### 4. All 7 models
- **Removed** `__ArrivedDate` - source bronze tables (sapecc) do not have this column available

### 5. dbt_project.yml
- **Added** `sapecc` section under `silver` with `location_root`, tags (`sap`), and post-hooks (`VACUUM`, `SCHEDULE_TAG`)
- **Updated** gold `location_root` to `Logistics`

---

## Mapping & Deferred Gold Requirements

Based on STTM v5.0 and the latest refactoring, the following business filters have been removed from Silver and **must be implemented in the Gold layer**:

### 1. Sales Orders (VBAK)
- **STTM Ref**: 20.8
- **Silver Model**: `s_sapecc_salesorder_v1`
- **Deferred Filter**: `VBUK.GBSTK = 'C'` (Completed orders)
- **Join Requirement**: Gold model must join `s_sapecc_salesorder_v1` with `bronze.vbuk` (or a Silver version if created).

### 2. Deliveries (LIKP)
- **STTM Ref**: 20.5
- **Silver Model**: `s_sapecc_deliveryheader_v1`
- **Deferred Filter**: `VTTK.STTEN = 'X'` (Completed shipments)
- **Join Requirement**: Gold model must join `s_sapecc_deliveryheader_v1` with `s_sapecc_shipmentheader_v1`.

### 3. Shipments (VTTK)
- **STTM Ref**: 20.3
- **Silver Model**: `s_sapecc_shipmentheader_v1`
- **Deferred Filter**: `STTEN = 'X'` (Shipment execution status - "Completed")

### 4. Delivery-Shipment Link
- **Silver Model**: `s_sapecc_deliveryheader_v1` no longer has `ShipmentKey`
- **Gold Requirement**: Join `s_sapecc_deliveryheader_v1` with `s_sapecc_shipmentitem_v1` on `DeliveryKey` to get `ShipmentKey`

---

## Column Mapping Table (STTM vs Actual Silver)

| Target Table | STTM Column Name | Actual Silver Name | Reason/Standard |
|---|---|---|---|
| ShipmentHeader | `Lane` | `ShipmentRoute` | Consistency with existing project naming and conventions |
| ShipmentHeader | `TruckNo` | `TruckNumber` | Alignment with EDP Dictionary and naming conventions |
| DeliveryHeader | `VolumeUOM` | `VolumeUnit` | Alignment with EDP Attribute Dictionary |
| DeliveryHeader | `WeightUOM` | `WeightUnit` | Alignment with EDP Attribute Dictionary |
| DeliveryHeader | `ActualDeliveryDate` | `ActualDeliveryDateTime` | Combined Date and Time components (WADAT_IST + WAUHR) |
| DeliveryHeader | `ShipmentKey` | _(removed)_ | TKNUM not in LIKP, link via VTTP in Gold |
| SalesOrder | `SalesOrderNo` | `SalesOrderKey` | EDP Standard for Primary Keys |
| SalesOrder | `SORGKey` | `SORGKey` | EDP Standard (Acronyms capitalized) |
| ScheduleLine | `ConfirmedDeliveryDateTime` | `ConfirmedDeliveryDateTime` | EDATU only (ETZHR not in VBEP) |

---

## Silver Models Status

### Batch 1 (PR #4770 - merged)

| Model | Source | Unique Key | Status |
|---|---|---|---|
| `s_sapecc_salesorder_v1` | VBAK | `SalesOrderKey` | PASS |
| `s_sapecc_salesorderitem_v1` | VBAP | `SalesOrderKey`, `SalesOrderItemKey` | PASS |
| `s_sapecc_salesorderscheduleline_v1` | VBEP | `SalesOrderKey`, `SalesOrderItemKey`, `ScheduledLine` | PASS |
| `s_sapecc_deliveryheader_v1` | LIKP | `DeliveryKey` | PASS |
| `s_sapecc_deliveryitem_v1` | LIPS | `DeliveryKey`, `DeliveryItemKey` | PASS |
| `s_sapecc_shipmentheader_v1` | VTTK | `ShipmentKey` | PASS |
| `s_sapecc_shipmentitem_v1` | VTTP | `ShipmentKey`, `ShipmentItemKey` | PASS |

### Batch 2 (branch `feature/silver_master_stage_models` - validated)

| Model | Source | Unique Key | Columns | Status |
|---|---|---|---|---|
| `s_sapecc_vendormaster_v1` | LFA1 | `VendorAccountKey` | 13 + 2 ELT | PASS |
| `s_sapecc_routemaster_v1` | TVRO | `RouteKey` | 9 + 2 ELT | PASS |
| `s_sapecc_shippingpointdesc_v1` | TVSTT | `LanguageKey`, `ShippingPointKey` | 3 + 2 ELT | PASS |
| `s_sapecc_shipmentstage_v1` | VTTS | `ShipmentKey`, `StageKey` | 21 + 2 ELT | PASS |

**Design decisions (Batch 2):**
- LFA1 (~150 cols): Only BRD-relevant columns selected (vendor identity, address, industry)
- TVRO (23 cols): Route definition columns (distances, durations, shipping type, weight limits)
- TVSTT (5 cols): Minimal table - language, shipping point, description
- VTTS (76 cols): Only logistics-relevant columns (dates/times, locations, routes, transport)
- Date/time kept separate in VTTS (not combined to timestamp) - deferred to Gold layer
- Dedup ordering: ERDAT/AEDAT desc where available, `__UpdateTimestamp desc` as fallback (TVRO, TVSTT)
