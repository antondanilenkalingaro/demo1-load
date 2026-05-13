# Bronze Layer - Database Availability Check

> **Date:** 2026-02-13
> **Database:** `edp_dev.bronze`
> **Source:** BRD `LOGISTICS_BUSINESS_KNOWLEDGE.md` vs live DB query + MCP manifest inspection

---

## Summary

| Status | Count |
|--------|-------|
| Cross-project ref (MasterData silver, PUBLIC) | 3 (KNA1, MARA, ADRC) |
| Cross-project ref (SupplyChain silver, PROTECTED) | 0 |
| Own bronze source (no silver model in other projects) | 11 (VTTK, VTTP, LIKP, LIPS, VBAK, VBAP, VBEP, LFA1, TVSTT, TVRO, VTTS) |
| NOT found in DB | 2 (VBPA, TruckType) |
| **Total BRD tables** | **16** |

---

## Cross-Project Silver Models Available (MCP Verification)

### edp_masterdata (env 6672, run 33358261)

| BRD Table | Silver Model (unique_id) | Access | Materialization | ref() |
|-----------|--------------------------|--------|-----------------|-------|
| KNA1 | (gold) `edp_masterdata.md_customer` | PUBLIC | - | `{{ ref('edp_masterdata', 'md_customer', v=2) }}` |
| MARA | (gold) `edp_masterdata.md_product` | PUBLIC | - | `{{ ref('edp_masterdata', 'md_product', v=2) }}` |
| ADRC | `edp_masterdata.s_sapecc_address.v1` | PUBLIC | incremental | `{{ ref('edp_masterdata', 's_sapecc_address', v=1) }}` |

### edp_supplychain (env 6704, run 33336402)

No cross-project refs required (own bronze sources).

**SupplyChain Gold models (related, not used):**
- `g_sap_shipmentdelivery.v1` - PROTECTED, joins shipment + delivery silver
- `g_sap_shipmentdeliveryitem.v1` - PROTECTED, incremental
- `g_sap_historicalshipments.v2` - PROTECTED
- `g_sap_customerorders.v2` - PROTECTED, joins sales + schedule lines

---

## Own Bronze Sources Needed (no silver model in other projects)

| BRD Table | SAP Description | DB Table Name | Status |
|-----------|----------------|---------------|--------|
| VTTK | Shipment Header | `supplychain_sapecc_vttk` | ✅ In DB, bronze source for Logistics |
| VTTP | Shipment Items | `supplychain_sapecc_vttp` | ✅ In DB, bronze source for Logistics |
| LIKP | Delivery Header | `supplychain_sapecc_likp` | ✅ In DB, bronze source for Logistics |
| LIPS | Delivery Items | `supplychain_sapecc_lips` | ✅ In DB, bronze source for Logistics |
| VBAK | Sales Order Header | `supplychain_sapecc_vbak` | ✅ In DB, bronze source for Logistics |
| VBAP | Sales Order Items | `supplychain_sapecc_vbap` | ✅ In DB, bronze source for Logistics |
| VBEP | Sales Order Schedule Lines | `supplychain_sapecc_vbep` | ✅ In DB, bronze source for Logistics |
| LFA1 | Vendor Master / Transporter | `md_sapecc_lfa1` | ✅ In DB, bronze source for Logistics |
| TVSTT | Shipping Point Texts | `md_sapecc_tvstt` | ✅ In DB, bronze source for Logistics |
| TVRO | Route Master | `md_sapecc_tvro` | ✅ In DB, bronze source for Logistics |
| VTTS | Shipment Stages | `supplychain_sapecc_vtts` | ✅ In DB, bronze source for Logistics |

These 11 tables must be defined as sources in `models/bronze/sapecc.yml` and modeled in our silver layer.

---

## Missing Tables

### VBPA (Sales Order Partners)
- **Expected prefix:** `supplychain_sapecc_vbpa`
- **Verified:** Full `supplychain_sapecc_vb*` list: vbak, vbap, vbep, vbfa, vbkpf, vbrk, vbuk, vbup - **VBPA is absent**
- **No silver model** in edp_supplychain either
- **Impact:** Feeds `SalesOrderParties` (silver) which provides partner functions for deliveries
- **Action needed:** Request Fivetran ingestion from SupplyChain team, OR check if partner data is embedded in VBAK extraction

### TruckType (Custom Vehicle Types)
- **Expected:** Custom reference table with 8 vehicle types (capacity, max volume/weight/pallets)
- **No match:** Searched `*truck*`, `*logistics*` - nothing found in bronze
- **Impact:** Feeds `DimTruckType` (gold) and `TruckNoLookup` (silver), used in Fill Rate KPI calculations
- **Action needed:** Create as **dbt seed** (CSV) - recommended for 8 static records

---

## Decision Matrix: Source Strategy per BRD Table

| BRD Table | Strategy | Rationale |
|-----------|----------|-----------|
| KNA1 | `ref('edp_masterdata', 'md_customer', v=2)` | PUBLIC gold model, customer master |
| MARA | `ref('edp_masterdata', 'md_product', v=2)` | PUBLIC gold model, material master |
| ADRC | `ref('edp_masterdata', 's_sapecc_address', v=1)` | PUBLIC silver model, addresses |
| LFA1 | `source('sapecc', 'lfa1')` → own silver | Logistics own bronze source |
| TVSTT | `source('sapecc', 'tvstt')` → own silver | No model elsewhere, reference data |
| TVRO | `source('sapecc', 'tvro')` → own silver | No model elsewhere, route definitions |
| VTTK | `source('sapecc', 'vttk')` → own silver | Logistics own bronze source |
| VTTS | `source('sapecc', 'vtts')` → own silver | No model elsewhere |
| VTTP | `source('sapecc', 'vttp')` → own silver | Logistics own bronze source |
| LIKP | `source('sapecc', 'likp')` → own silver | Logistics own bronze source |
| LIPS | `source('sapecc', 'lips')` → own silver | Logistics own bronze source |
| VBAK | `source('sapecc', 'vbak')` → own silver | Logistics own bronze source |
| VBAP | `source('sapecc', 'vbap')` → own silver | Logistics own bronze source |
| VBEP | `source('sapecc', 'vbep')` → own silver | Logistics own bronze source |
| VBPA | **BLOCKED** - not in DB, not in any project | Request ingestion |
| TruckType | **dbt seed** (CSV, 8 records) | Custom table, static data |

---

## Key Decision: SupplyChain Protected Models

Decision: **Option B**. We will define all 7 tables (VTTK, VTTP, LIKP, LIPS, VBAK, VBAP, VBEP) as bronze sources in `models/bronze/sapecc.yml` with `identifier: supplychain_sapecc_*` and build Logistics silver models on top.

---

## dbt Project Implementation Status

| Layer | BRD Requirement | Implemented | Status |
|-------|----------------|-------------|--------|
| **Bronze sources** | 11 tables (SAP ECC) | `models/bronze/sapecc.yml` (11 tables) | Done |
| **Cross-project refs** | 3 MasterData | 0 refs | Not started |
| **Silver models** | 12 tables | 11 SQL models (7 merged + 4 validated) | In progress |
| **Gold models** | 8 dims + 2 facts | 0 SQL models | Not started |
| **Views** | TBD | 0 views | Not started |
| **Group definition** | `logistics` group | `models/logistics.yml` | Done |
| **Seeds** | TruckType (8 records) | 0 seeds | Not started |

---

## Recommended Build Order

### Phase 1: Bronze Sources + Seeds
1. Create `models/bronze/sapecc.yml` - own SAP ECC sources (VTTK, VTTP, LIKP, LIPS, VBAK, VBAP, VBEP, LFA1, TVSTT, TVRO, VTTS)
2. Create `seeds/logistics_trucktype.csv` - TruckType seed (8 records)
3. Resolve VBPA availability with SupplyChain team

### Phase 2: Silver Models
4. Shipment: `s_sapecc_shipmentheader_v1.sql`, `s_sapecc_shipmentitem_v1.sql`
5. Delivery: `s_sapecc_deliveryheader_v1.sql`, `s_sapecc_deliveryitem_v1.sql`, `s_sapecc_deliverydetail_v1.sql`
6. Masters: `s_sapecc_customermaster_v1.sql`, `s_sapecc_itemmaster_v1.sql`, `s_sapecc_trucknolookup_v1.sql`
7. Sales: `s_sapecc_salesorder_v1.sql`, `s_sapecc_salesorderitem_v1.sql`, `s_sapecc_salesorderscheduleline_v1.sql`, `s_sapecc_salesorderparties_v1.sql`

### Phase 3: Gold Models
8. Dimensions: `g_shipment_v1.sql`, `g_truck_type_v1.sql`, `g_transporter_v1.sql`, `g_date_v1.sql`, `g_location_v1.sql`, `g_route_v1.sql`, `g_sales_order_v1.sql`, `g_customer_v1.sql`
9. Facts: `g_shipments_v1.sql`, `g_sales_orders_v1.sql`

Gold alias (in YAML `versions.config.alias`): `Logistics_dShipment_v1`, `Logistics_fShipments_v1` etc.
