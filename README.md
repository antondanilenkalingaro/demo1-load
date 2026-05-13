# EDP Databricks - Mesh Logistics

**Project:** `edp_logistics`
**Domain:** Logistics (Transportation & Distribution)
**Platform:** dbt Cloud on Databricks
**Profile:** `edp_default`
**dbt Cloud Project ID:** 15000

---

## Domain Overview

The Logistics domain covers the full lifecycle of goods transportation and distribution:

- **Shipment Management** - planning, execution, and tracking of transports
- **Delivery Management** - delivery documents, item-level OTD/IF/OTIF analytics
- **Route Management** - transportation route definitions
- **Transporter/Carrier Management** - carrier master data
- **Shipment Location Management** - shipping point address hierarchy with geo enrichment
- **Sales Order Management** - linking orders with deliveries and shipments, customer enrichment
- **Sales Order OTD/OTIF Analytics** - order-level on-time delivery and in-full indicators

**Source System:** SAP ECC

---

## Background & PoC Context

### D4I CPG Supply Chain

The Logistics domain is built on the **D4I CPG Supply Chain** analytics framework developed by the **d4i team at Lingaro** (reference: `Lingaro/d4i-cpg_supply_chain`). D4I CPG Supply Chain is an analytics accelerator for the FMCG/CPG industry covering Inventory Management and Logistics — providing canonical data models, KPIs, STTM templates, and synthetic data specifications as a baseline for client-specific implementations.

### Project Documents

| Document | Description |
|----------|-------------|
| `01-shipments/BRD_Logistics_Shipments_v0.1.docx` | Business Requirements Document — defines functional requirements for the Wella Logistics domain: target data model (Bronze→Silver→Gold), KPIs in scope (Fill Rate, OTD, IF, OTIF), Gold layer model specifications (8 dims + 3 facts), and SAP ECC source table list. Authored by the d4i team as a Wella-specific adaptation of the D4I CPG Supply Chain canonical model. |
| `01-shipments/STTM_Logistics_v2.0.docx` | Source-to-Target Mapping — field-level transformation specification from SAP ECC bronze tables through Silver to Gold. Maps SAP field names (e.g., `TKNUM`, `VSART`) to CamelCase column names, defines data types, transformation logic (date/time merges, unit normalization, OTD/OTIF calculations), and grain definitions per target table. Based on `LogisticsModel_STTM 5.0.xlsx` from the D4I repository. |
| `01-shipments/PROJECT_STATUS.md` | Implementation tracker — full Bronze/Silver/Gold model inventory with aliases and unique keys, BRD coverage table (requirement → model → status), design decisions (31 documented), and remaining work. |

### Business Objective

Wella operates an FMCG supply chain across Europe (UK, France, Germany, Italy). Transportation and distribution data is recorded in SAP ECC but not yet available in a structured analytical layer. The PoC goal is to implement a functioning Bronze→Silver→Gold pipeline on Wella's EDP Databricks Lakehouse, validating that the D4I CPG Supply Chain canonical model can be adapted to Wella's SAP ECC data, EDP medallion architecture, and dbt mesh constraints.

**Target output:** Star-schema Gold layer consumed by Power BI dashboards covering:
- Transport performance: Fill Rate by transporter, route, truck type
- Delivery performance: OTD/OTIF by customer, region, material
- Geographic breakdown: country → SubHub → Hub → Region → SuperRegion hierarchy

### KPIs in Scope

| KPI | Level | Formula |
|-----|-------|---------|
| Vehicle Fill Rate | Shipment | `MAX(VolumeFillRate, WeightFillRate)` |
| VFR - Volume Fill Rate | Shipment | `TotalVolume / TruckType.MaxVolume` |
| VFR - Weight Fill Rate | Shipment | `TotalWeight / TruckType.MaxWeight` |
| OTIF — On-Time In-Full | Item + Order | `OTD = 1 AND IF = 1` |
| OTD — On-Time Delivery | Item + Order | `1` if `ActualDeliveryDate <= ScheduledDeliveryDate` |
| IF — In-Full | Item + Order | `1` if `ActualDeliveredQty >= ScheduledQty` |

### Tools & Data Dependencies

| Component | Role | Notes |
|-----------|------|-------|
| **dbt Cloud** | Transformation & orchestration | Profile: `edp_default`, Databricks target |
| **Databricks** | Lakehouse compute & storage | Delta Lake, Spark SQL |
| **Fivetran HVR** (`edp_masterdata` connector) | SAP ECC master data ingestion | LFA1, ADRC, T001W + TVSTT, TVRO, TVSWZ (added during PoC) |
| **Fivetran HVR** (`edp_supplychain` connector) | SAP ECC transactional data ingestion | VTTK, VTTP, LIKP, LIPS, VBAK, VBAP, VBEP, VBUK + VTTS, VBPA (added during PoC) |
| **`edp_masterdata.g_sap_customer`** | Cross-project ref | CustomerIX enrichment in `dSalesOrder`, `fDeliveryDetails` |
| **`edp_masterdata.g_sap_product`** | Cross-project ref | MaterialIX enrichment in `fDeliveryDetails` |
| **`edp_masterdata.g_md_country`** | Cross-project ref | Geo hierarchy (SubHub/Hub/Region/SuperRegion) in all 3 location dims |
| **`edp_masterdata.g_md_date`** | Cross-project ref | OrderDateKey FK validation in `fSalesOrders` |
| **Power BI** | BI consumption layer | Connects to Gold schema via Databricks SQL endpoint |
| **Azure DevOps** | Git & CI/CD | Feature branches → develop → release → master |

---

## Architecture

### Cross-Project Dependencies

```yaml
dependencies:
  - edp_masterdata    # g_sap_customer (CustomerIX), g_sap_product (MaterialIX), g_md_country (geo hierarchy), g_md_date (OrderDateKey)
  - edp_supplychain   # Bronze tables shared, no model refs
```

### Packages

| Package | Version | Purpose |
|---------|---------|---------|
| `dbt_utils` | 1.3.0 | Surrogate keys, date spine, utilities |
| `edp_core` | v7.2.2 | EDP hooks, macros, UDFs |

---

## Project Structure

```
models/
  bronze/
    sapecc.yml                              # SAP ECC source definitions (16 tables)
  silver/
    sapecc/
      s_sapecc.yml                          # Model properties (16 contracts)
      s_sapecc_address_v1.sql               # ADRC - Address Master
      s_sapecc_deliveryheader_v1.sql        # LIKP - Delivery Header
      s_sapecc_deliveryitem_v1.sql          # LIPS - Delivery Items
      s_sapecc_plantmaster_v1.sql           # T001W - Plant Master
      s_sapecc_routemaster_v1.sql           # TVRO - Route Master
      s_sapecc_salesorder_v1.sql            # VBAK - Sales Order Header
      s_sapecc_salesorderitem_v1.sql        # VBAP - Sales Order Items
      s_sapecc_salesorderparties_v1.sql     # VBPA - Sales Document Partners
      s_sapecc_salesorderscheduleline_v1.sql # VBEP - Schedule Lines
      s_sapecc_salesorderstatus_v1.sql      # VBUK - Sales Document Status
      s_sapecc_shipmentheader_v1.sql        # VTTK - Shipment Header
      s_sapecc_shipmentitem_v1.sql          # VTTP - Shipment Items
      s_sapecc_shipmentstage_v1.sql         # VTTS - Shipment Stages
      s_sapecc_shippingpointdesc_v1.sql     # TVSTT - Shipping Point Descriptions
      s_sapecc_shippingpointplant_v1.sql    # TVSWZ - Shipping Point to Plant
      s_sapecc_vendormaster_v1.sql          # LFA1 - Vendor/Transporter Master
    custom/
      s_custom.yml                          # Model properties (1 contract)
      s_custom_trucktype_v1.sql             # Truck type reference data from seed
  gold/
    sap/
      g_sap.yml                            # Model properties (11 contracts)
      g_sap_transporter_v1.sql             # dTransporter
      g_sap_route_v1.sql                   # dRoute
      g_sap_shipment_v1.sql                # dShipment
      g_sap_salesorder_v1.sql              # dSalesOrder
      g_sap_shipmentlocation_v1.sql        # dShipmentLocation
      g_sap_salesorderlocation_v1.sql      # dSalesOrderLocation
      g_sap_destinationaddress_v1.sql      # dDestinationAddress
      g_sap_trucktype_v1.sql               # dTruckType
      g_sap_deliverydetails_v1.sql         # fDeliveryDetails
      g_sap_shipments_v1.sql               # fShipments
      g_sap_salesorders_v1.sql              # fSalesOrders
seeds/
  trucktype.csv                            # Truck type reference data
  seeds.yml                                # Seed config
macros/
  generate_schema_name.sql                  # Schema routing
  fetch_column_masks.sql                    # Column masking
```

---

## Bronze Layer - SAP ECC Sources

Source: `sapecc` | Schema: `bronze` | Loader: Fivetran

### Master Data Tables (6)

| Source Table | Identifier | Description |
|-------------|-----------|-------------|
| `lfa1` | `md_sapecc_lfa1` | Vendor/Transporter Master |
| `tvstt` | `md_sapecc_tvstt` | Shipping Point Descriptions |
| `tvro` | `md_sapecc_tvro` | Route Master |
| `adrc` | `md_sapecc_adrc` | Address Master |
| `tvswz` | `md_sapecc_tvswz` | Shipping Point to Plant Mapping |
| `t001w` | `md_sapecc_t001w` | Plant Master |

### Transactional Tables (10)

| Source Table | Identifier | Description |
|-------------|-----------|-------------|
| `vttk` | `supplychain_sapecc_vttk` | Shipment Header |
| `vtts` | `supplychain_sapecc_vtts` | Shipment Stages |
| `vttp` | `supplychain_sapecc_vttp` | Shipment Items |
| `likp` | `supplychain_sapecc_likp` | Delivery Header |
| `lips` | `supplychain_sapecc_lips` | Delivery Items |
| `vbak` | `supplychain_sapecc_vbak` | Sales Order Header |
| `vbap` | `supplychain_sapecc_vbap` | Sales Order Items |
| `vbep` | `supplychain_sapecc_vbep` | Sales Order Schedule Lines |
| `vbpa` | `supplychain_sapecc_vbpa` | Sales Document Partners |
| `vbuk` | `supplychain_sapecc_vbuk` | Sales Document Status Header |

---

## Silver Layer - Validated Models (17)

All models: `incremental` + `merge` strategy, contracts enforced.

| Alias | Model | SAP Table | Unique Key |
|-------|-------|-----------|------------|
| `logistics_sapecc_address_v1` | `s_sapecc_address` | ADRC | `AddressKey`, `ValidFromDate`, `VersionIDForInternationalAddresses`, `ValidToDate` |
| `logistics_sapecc_deliveryheader_v1` | `s_sapecc_deliveryheader` | LIKP | `DeliveryKey` |
| `logistics_sapecc_deliveryitem_v1` | `s_sapecc_deliveryitem` | LIPS | `DeliveryKey`, `DeliveryItemKey` |
| `logistics_sapecc_plantmaster_v1` | `s_sapecc_plantmaster` | T001W | `PlantKey` |
| `logistics_sapecc_routemaster_v1` | `s_sapecc_routemaster` | TVRO | `RouteKey` |
| `logistics_sapecc_salesorder_v1` | `s_sapecc_salesorder` | VBAK | `SalesOrderKey` |
| `logistics_sapecc_salesorderitem_v1` | `s_sapecc_salesorderitem` | VBAP | `SalesOrderKey`, `SalesOrderItemKey` |
| `logistics_sapecc_salesorderparties_v1` | `s_sapecc_salesorderparties` | VBPA | `SalesOrderKey`, `PartnerFunction` |
| `logistics_sapecc_salesorderscheduleline_v1` | `s_sapecc_salesorderscheduleline` | VBEP | `SalesOrderKey`, `SalesOrderItemKey`, `ScheduledLine` |
| `logistics_sapecc_salesorderstatus_v1` | `s_sapecc_salesorderstatus` | VBUK | `SalesDocumentKey` |
| `logistics_sapecc_shipmentheader_v1` | `s_sapecc_shipmentheader` | VTTK | `ShipmentKey` |
| `logistics_sapecc_shipmentitem_v1` | `s_sapecc_shipmentitem` | VTTP | `ShipmentKey`, `ShipmentItemKey` |
| `logistics_sapecc_shipmentstage_v1` | `s_sapecc_shipmentstage` | VTTS | `ShipmentKey`, `StageKey` |
| `logistics_sapecc_shippingpointdesc_v1` | `s_sapecc_shippingpointdesc` | TVSTT | `LanguageKey`, `ShippingPointKey` |
| `logistics_sapecc_shippingpointplant_v1` | `s_sapecc_shippingpointplant` | TVSWZ | `ShippingPointKey`, `PlantKey` |
| `logistics_sapecc_vendormaster_v1` | `s_sapecc_vendormaster` | LFA1 | `VendorAccountKey` |
| `logistics_custom_trucktype_v1` | `s_custom_trucktype` | Seed | `TruckTypeKey` |

---

## Gold Layer - Analytical Models (11)

Star schema: 8 dimensions + 3 fact tables.

### Dimensions (8)

| Alias | Model | Unique Key | Description |
|-------|-------|-----------|-------------|
| `Logistics_dTransporter_v1` | `g_sap_transporter` | `TransporterId` | Transporter dimension from vendor master (LFA1) |
| `Logistics_dRoute_v1` | `g_sap_route` | `RouteId` | Route dimension with distances, durations, weight limits |
| `Logistics_dShipment_v1` | `g_sap_shipment` | `ShipmentId` | Shipment dimension for completed shipments (ShipmentEndStatus=X) |
| `Logistics_dSalesOrder_v1` | `g_sap_salesorder` | `SalesOrderId` | Sales order dimension for completed orders (ProcessingStatus=C), enriched with CustomerIX |
| `Logistics_dShipmentLocation_v1` | `g_sap_shipmentlocation` | `LocationId` | Shipment location: TVSTT->TVSWZ->T001W->ADRC->g_md_country |
| `Logistics_dSalesOrderLocation_v1` | `g_sap_salesorderlocation` | `SalesOrderLocationId` | Ship-To address dimension via VBPA (WE) with geo hierarchy |
| `Logistics_dDestinationAddress_v1` | `g_sap_destinationaddress` | `DestinationAddressId` | Shipment destination address dimension from VTTS arrival addresses |
| `Logistics_dTruckType_v1` | `g_sap_trucktype` | `TruckTypeId` | Truck type dimension from seed reference data |

### Facts (3)

| Alias | Model | Unique Key | Description |
|-------|-------|-----------|-------------|
| `Logistics_fDeliveryDetails_v1` | `g_sap_deliverydetails` | `DeliveryDetailId` | Delivery detail fact with quantity pipeline and item-level OTD/IF/OTIF |
| `Logistics_fShipments_v1` | `g_sap_shipments` | `ShipmentFactId` | Shipment fact with volume/weight fill rates and destination addresses |
| `Logistics_fSalesOrders_v1` | `g_sap_salesorders` | `SalesOrderFactId` | Sales order fact with order-level OTD/IF/OTIF aggregated from fDeliveryDetails |

---

## Cross-Project References

| Source Project | Model | Used In | Join Key(s) | Column(s) Enriched |
|---------------|-------|---------|-------------|-------------------|
| edp_masterdata | `g_sap_customer` | `g_sap_salesorder` | `CustKey` + `SORGKey` | `CustomerIX` |
| edp_masterdata | `g_sap_product` | `g_sap_deliverydetails` | `MaterialKey` | `MaterialIX` |
| edp_masterdata | `g_md_country` | `g_sap_shipmentlocation`, `g_sap_salesorderlocation`, `g_sap_destinationaddress` | `CountryKey` = `CountryCodeISO2` | `Country`, `SubHub`, `Hub`, `Region`, `SuperRegion` |
| edp_masterdata | `g_md_date` | `g_sap_salesorders` | `OrderDateKey` = `DateKey` | _(relationships test only)_ |

---

## Branching Strategy

| Branch | Environment | Purpose |
|--------|------------|---------|
| `master` | PROD | Production |
| `develop` | DEV | Development (default target) |
| `release` | UAT | User acceptance testing |
| `feature/*` | DEV | Feature development |

---

## Group Ownership

| Group | Owner | Email |
|-------|-------|-------|
| `logistics` | | |

---

## EDP Mesh Context

This project is part of the **Wella EDP dbt Mesh** (Account ID: 185).

| Project | Relationship |
|---------|-------------|
| `edp_masterdata` | Upstream dependency (customer, product, country, date) |
| `edp_supplychain` | Shared bronze tables (no model refs) |
| `edp_core` | Package dependency (hooks, macros, UDFs) |
