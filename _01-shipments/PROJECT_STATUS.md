# Logistics Domain - Project Status

> **Last updated:** 2026-02-17
> **Project:** `edp_logistics` (dbt Cloud Project ID: 15000)
> **Platform:** dbt Cloud on Databricks

---

## Overall Progress

| Layer | Count | Status |
|-------|-------|--------|
| Bronze Sources | 16 SAP ECC tables | Done |
| Silver Models | 16 SAP ECC + 1 custom (seed) | Done |
| Gold Models | 11 (8 dims + 3 facts) | Done |

---

## Bronze Layer

**File:** `models/bronze/sapecc.yml`

All 16 tables are loaded into `edp_dev.bronze` via Fivetran connectors managed by upstream projects. Logistics defines its own SOURCE references to access them. Silver models in upstream projects are either `access: protected` (edp_supplychain) or don't cover logistics-specific transformations (edp_masterdata), requiring independent silver pipelines.

### Master Data (6 tables) — Fivetran connector: edp_masterdata

| Source | SAP Table | DB Identifier | Silver Alias | Note |
|--------|-----------|--------------|-------------|------|
| `lfa1` | LFA1 | `md_sapecc_lfa1` | `logistics_sapecc_vendormaster_v1` | **Own silver required** — logistics-specific vendor/transporter fields |
| `tvstt` | TVSTT | `md_sapecc_tvstt` | `logistics_sapecc_shippingpointdesc_v1` | **Logistics-only table — Added to bronze during project in Fivetran HVR connector** |
| `tvro` | TVRO | `md_sapecc_tvro` | `logistics_sapecc_routemaster_v1` | **Logistics-only table — Added to bronze during project in Fivetran HVR connector** |
| `adrc` | ADRC | `md_sapecc_adrc` | `logistics_sapecc_address_v1` | **Own silver required** — edp_masterdata's `s_sapecc_address` lacks PostalCode (POST_CODE1) |
| `tvswz` | TVSWZ | `md_sapecc_tvswz` | `logistics_sapecc_shippingpointplant_v1` | **Logistics-only table — Added to bronze during project in Fivetran HVR connector** |
| `t001w` | T001W | `md_sapecc_t001w` | `logistics_sapecc_plantmaster_v1` | **Own silver required** — logistics needs AddressKey for location chain |

### Transactional (10 tables) — Fivetran connector: edp_supplychain

| Source | SAP Table | DB Identifier | Silver Alias | Note |
|--------|-----------|--------------|-------------|------|
| `vttk` | VTTK | `supplychain_sapecc_vttk` | `logistics_sapecc_shipmentheader_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `vtts` | VTTS | `supplychain_sapecc_vtts` | `logistics_sapecc_shipmentstage_v1` | **Logistics-only table — Not modeled in edp_supplychain** (VTTK and VTTP are in edp_supplychain, VTTS is not — added to Fivetran HVR connector specifically for logistics stage/leg analysis) |
| `vttp` | VTTP | `supplychain_sapecc_vttp` | `logistics_sapecc_shipmentitem_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `likp` | LIKP | `supplychain_sapecc_likp` | `logistics_sapecc_deliveryheader_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `lips` | LIPS | `supplychain_sapecc_lips` | `logistics_sapecc_deliveryitem_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `vbak` | VBAK | `supplychain_sapecc_vbak` | `logistics_sapecc_salesorder_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `vbap` | VBAP | `supplychain_sapecc_vbap` | `logistics_sapecc_salesorderitem_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `vbep` | VBEP | `supplychain_sapecc_vbep` | `logistics_sapecc_salesorderscheduleline_v1` | **Own silver required** — edp_supplychain silver is `protected` |
| `vbpa` | VBPA | `supplychain_sapecc_vbpa` | `logistics_sapecc_salesorderparties_v1` | **Logistics-only table — Added to bronze during project in Fivetran HVR connector** |
| `vbuk` | VBUK | `supplychain_sapecc_vbuk` | `logistics_sapecc_salesorderstatus_v1` | **Own silver required** — edp_supplychain silver is `protected` |

---

## Silver Layer (17 models)

**Location:** `models/silver/sapecc/` | **Schema:** `s_sapecc.yml`
All models: `incremental` + `merge`, contracts enforced.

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

### Silver — Custom (seed-based)

**Location:** `models/silver/custom/` | **Schema:** `s_custom.yml`

| Alias | Model | Source | Unique Key |
|-------|-------|--------|------------|
| `logistics_custom_trucktype_v1` | `s_custom_trucktype` | `trucktype` seed | `TruckTypeKey` |

### Seeds

**Location:** `seeds/` | **Schema:** `seeds.yml`

| Alias | Seed | Schema | Rows |
|-------|------|--------|------|
| `logistics_custom_trucktype` | `trucktype` | bronze | 8 (T0-T7) |

---

## Gold Layer (11 models)

**Location:** `models/gold/sap/` | **Schema:** `g_sap.yml`

### Dimensions (8)

| Alias | Model | Unique Key | Silver Sources | Cross-Project Refs |
|-------|-------|------------|----------------|-------------------|
| `Logistics_dTransporter_v1` | `g_sap_transporter` | `TransporterId` | `s_sapecc_vendormaster` | - |
| `Logistics_dRoute_v1` | `g_sap_route` | `RouteId` | `s_sapecc_routemaster` | - |
| `Logistics_dShipment_v1` | `g_sap_shipment` | `ShipmentId` | `s_sapecc_shipmentheader` | - |
| `Logistics_dSalesOrder_v1` | `g_sap_salesorder` | `SalesOrderId` | `s_sapecc_salesorder`, `s_sapecc_salesorderstatus` | `edp_masterdata.g_sap_customer` (CustomerIX) |
| `Logistics_dShipmentLocation_v1` | `g_sap_shipmentlocation` | `LocationId` | `s_sapecc_shippingpointdesc`, `s_sapecc_shippingpointplant`, `s_sapecc_plantmaster`, `s_sapecc_address` | `edp_masterdata.g_md_country` (Country, SubHub, Hub, Region, SuperRegion) |
| `Logistics_dSalesOrderLocation_v1` | `g_sap_salesorderlocation` | `SalesOrderLocationId` | `s_sapecc_salesorderparties` (WE), `s_sapecc_address` | `edp_masterdata.g_md_country` (Country, SubHub, Hub, Region, SuperRegion) |
| `Logistics_dDestinationAddress_v1` | `g_sap_destinationaddress` | `DestinationAddressId` | `s_sapecc_shipmentstage` (ADRNZ), `s_sapecc_address` | `edp_masterdata.g_md_country` (Country, SubHub, Hub, Region, SuperRegion) |
| `Logistics_dTruckType_v1` | `g_sap_trucktype` | `TruckTypeId` | `s_custom_trucktype` (seed) | - |

### Facts (3)

| Alias | Model | Unique Key | Silver/Gold Sources | Cross-Project Refs |
|-------|-------|------------|---------------------|-------------------|
| `Logistics_fDeliveryDetails_v1` | `g_sap_deliverydetails` | `DeliveryDetailId` | `s_sapecc_deliveryitem`, `s_sapecc_deliveryheader`, `s_sapecc_salesorderitem`, `s_sapecc_salesorderscheduleline` | `edp_masterdata.g_sap_product` (MaterialIX), `edp_masterdata.g_sap_customer` (SoldToCustomerKey, ShipToCustomerKey) |
| `Logistics_fShipments_v1` | `g_sap_shipments` | `ShipmentFactId` | `s_sapecc_shipmentheader`, `s_sapecc_shipmentitem`, `s_sapecc_deliveryheader`, `s_sapecc_shipmentstage` | `g_sap_trucktype` (TruckTypeKey via VSART CASE) |
| `Logistics_fSalesOrders_v1` | `g_sap_salesorders` | `SalesOrderFactId` | `g_sap_salesorder`, `g_sap_deliverydetails`, `s_sapecc_salesorderparties` (WE) | `edp_masterdata.g_md_date` (OrderDateKey), `g_sap_salesorderlocation` (ShipToAddressKey) |

### Cross-Project References

| Source Project | Model | Used In | Join Key(s) | Column(s) Enriched |
|---------------|-------|---------|-------------|-------------------|
| edp_masterdata | `g_sap_customer` | `g_sap_salesorder` | `CustKey` + `SORGKey` | `CustomerIX` |
| edp_masterdata | `g_sap_product` | `g_sap_deliverydetails` | `MaterialKey` | `MaterialIX` |
| edp_masterdata | `g_md_country` | `g_sap_shipmentlocation`, `g_sap_salesorderlocation`, `g_sap_destinationaddress` | `CountryKey` = `CountryCodeISO2` | `Country`, `SubHub`, `Hub`, `Region`, `SuperRegion` |
| edp_masterdata | `g_sap_customer` | `g_sap_deliverydetails` | `SoldToCustomerKey`, `ShipToCustomerKey` | FK to `CustKey` (warn) |
| edp_masterdata | `g_md_date` | `g_sap_salesorders` | `OrderDateKey` = `DateKey` | relationships test only (no JOIN) |

---

## Data Model — Gold Layer Relationships

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        edp_masterdata (cross-ref)                       │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │ g_sap_customer│  │ g_sap_product│  │ g_md_country │  │ g_md_date │ │
│  │ PK: CustKey + │  │ PK:MaterialKey│  │PK:CountryCode│  │PK:DateKey │ │
│  │     SORGKey   │  │   MaterialIX │  │   ISO2       │  │           │ │
│  │   CustomerIX  │  │              │  │              │  │           │ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └─────┬─────┘ │
└─────────┼──────────────────┼──────────────────┼───────────────┼───────┘
          │                  │                  │               │
          │ CustKey+SORGKey  │ MaterialKey      │ CountryKey    │ OrderDateKey
          ▼                  │                  ▼               │
┌──────────────────┐         │         ┌──────────────────┐    │
│  dSalesOrder     │         │         │ dShipmentLocation │    │
│  PK: SalesOrderId│         │         │ PK: LocationId   │    │
│  ────────────────│         │         │ ─────────────────│    │
│  SalesOrderKey   │         │         │ LocationKey       │    │
│  CustKey ────────┤→g_sap_  │         │ CountryKey ───────┤→g_md_
│  CustomerIX      │ customer│         │ Country,SubHub    │ country
│  SORGKey         │         │         │ Hub,Region        │
│  SalesOrderDate  │         │         │ SuperRegion       │
│  RequestedDeliv. │         │         └────────┬─────────┘
│  Date            │         │                  │
└────────┬─────────┘         │                  │ LocationKey
         │ SalesOrderKey     │                  │
         │                   │                  │
┌──────────────────┐         │         ┌──────────────────┐
│ dSalesOrderLoc.  │         │         │ dDestinAddress    │
│ PK: SOLocationId │         │         │ PK: DestAddrId    │
│ ─────────────────│         │         │ ─────────────────│
│ AddressKey       │         │         │ AddressKey (ADRNZ)│
│ Name, City       │         │         │ Name, City        │
│ PostalCode,State │         │         │ PostalCode        │
│ CountryKey ──────┤→g_md_   │         │ CountryKey ───────┤→g_md_
│ Country,SubHub   │ country │         │ Country,SubHub    │ country
│ Hub,Region       │         │         │ Hub,Region        │
│ SuperRegion      │         │         │ SuperRegion       │
└────────┬─────────┘         │         └────────┬─────────┘
         │ AddressKey        │                  │ AddressKey
         │                   │                  │
┌────────┼───────────────────┼──────────────────┼──────────────────────┐
│        ▼                   ▼                  ▼                      │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              fDeliveryDetails                                  │  │
│  │              PK: DeliveryDetailId                               │  │
│  │  ─────────────────────────────────────────────────────────────│  │
│  │  SalesOrderKey ────→ dSalesOrder.SalesOrderKey                │  │
│  │  MaterialKey ──────→ g_sap_product.MaterialKey (MaterialIX)   │  │
│  │  SoldToCustomerKey ─→ g_sap_customer.CustKey (bigint, warn)   │  │
│  │  ShipToCustomerKey ─→ g_sap_customer.CustKey (bigint, warn)   │  │
│  │  PlantKey                                                      │  │
│  │  OrderedQty, ScheduledQty, ActualDeliveredQty                 │  │
│  │  ItemLevelOTD, ItemLevelIF, ItemLevelOTIF                     │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              fShipments                                        │  │
│  │              PK: ShipmentFactId                                │  │
│  │  ─────────────────────────────────────────────────────────────│  │
│  │  ShipmentKey ──────→ dShipment.ShipmentKey                    │  │
│  │  TruckTypeKey ─────→ dTruckType.TruckTypeKey (VSART CASE)    │  │
│  │  VendorAccountKey ─→ dTransporter.VendorAccountKey (warn)     │  │
│  │  RouteKey ─────────→ dRoute.RouteKey                          │  │
│  │  OriginLocationKey → dShipmentLocation.LocationKey (warn)     │  │
│  │  DestinationAddressKey → dDestinationAddress.AddressKey       │  │
│  │  TripStartDate (~98% NULL), ActualShipmentEndDate (100%)      │  │
│  │  TotalVolume (M3), TotalWeight (KG) — unit normalized         │  │
│  │  VolumeFillRate, WeightFillRate, VehicleFillRate (ratio)      │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              fSalesOrders                                      │  │
│  │              PK: SalesOrderFactId                              │  │
│  │  ─────────────────────────────────────────────────────────────│  │
│  │  SalesOrderKey ────→ dSalesOrder.SalesOrderKey                │  │
│  │  CustKey ──────────→ g_sap_customer.CustKey                   │  │
│  │  CustomerIX                                                    │  │
│  │  OrderDateKey ─────→ g_md_date.DateKey (only date FK)         │  │
│  │  ShipToAddressKey ─→ dSalesOrderLocation.AddressKey           │  │
│  │  TotalItems, ItemsDeliveredOnTime, ItemsDeliveredInFull       │  │
│  │  SOOTDIndicator, SOInFullIndicator, OTIFIndicator             │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                          FACTS                                       │
└──────────────────────────────────────────────────────────────────────┘

         ┌────────────────┐   ┌────────────────┐
         │  dTransporter  │   │    dRoute       │
         │ PK:TransporterId│   │ PK: RouteId    │
         │ ───────────────│   │ ───────────────│
         │ VendorAccountKey│   │ RouteKey       │
         │ VendorName      │   │ RouteDesc      │
         │ CountryKey      │   │ VendorAccountKey─┤→dTransporter
         │                 │   │ Distance       │
         └───────┬─────────┘   │ AllowedWeight  │
                 │              └───────┬────────┘
                 │ VendorAccountKey       │ ShipmentRoute
                 ▼                      ▼
         ┌──────────────────────────────────┐
         │          dShipment               │
         │          PK: ShipmentId          │
         │  ────────────────────────────────│
         │  ShipmentKey                     │
         │  VendorAccountKey ────→ dTransporter│
         │  ShipmentRoute ─────→ dRoute     │
         │  TripStartDate                   │
         │  TripEndDate                     │
         │  TruckNumber                     │
         │  ShipmentType, ShipmentTypeDesc  │
         │  ShippingType, ShippingTypeDesc  │
         └──────────────────────────────────┘

         ┌──────────────────────────────────┐
         │          dTruckType              │
         │          PK: TruckTypeId         │
         │  ────────────────────────────────│
         │  TruckTypeKey (T0-T7)           │
         │  TruckTypeDesc                   │
         │  MaxVolume, VolumeUnit           │
         │  MaxWeight, WeightUnit           │
         │  MaxPallets, MaxPalletsISO       │
         │  (standalone, joined via VSART   │
         │   mapping in fShipment)          │
         └──────────────────────────────────┘
```

### Relationship Table (all FK links)

| From (Model) | Column | → To (Model) | Join Column | Type | Status |
|-------------|--------|-------------|-------------|------|--------|
| **dShipment** | VendorAccountKey | dTransporter | VendorAccountKey | FK | Active |
| **dShipment** | ShipmentRoute | dRoute | RouteKey | FK | Active |
| **dRoute** | VendorAccountKey | dTransporter | VendorAccountKey | FK | Active (mostly NULL) |
| **dSalesOrder** | CustKey + SORGKey | g_sap_customer | CustKey + SORGKey | FK cross-ref | Active |
| **dShipmentLocation** | CountryKey | g_md_country | CountryCodeISO2 | FK cross-ref | Active |
| **dSalesOrderLocation** | CountryKey | g_md_country | CountryCodeISO2 | FK cross-ref | Active |
| **dDestinationAddress** | CountryKey | g_md_country | CountryCodeISO2 | FK cross-ref | Active |
| **fDeliveryDetails** | SalesOrderKey | dSalesOrder | SalesOrderKey | FK | Active |
| **fDeliveryDetails** | SoldToCustomerKey | g_sap_customer | CustKey | FK cross-ref | Active (warn) |
| **fDeliveryDetails** | ShipToCustomerKey | g_sap_customer | CustKey | FK cross-ref | Active (warn) |
| **fDeliveryDetails** | MaterialKey | g_sap_product | MaterialKey | FK cross-ref | Active |
| **fShipments** | ShipmentKey | dShipment | ShipmentKey | FK | Active |
| **fShipments** | TruckTypeKey | dTruckType | TruckTypeKey | FK (VSART mapping) | Active |
| **fShipments** | VendorAccountKey | dTransporter | VendorAccountKey | FK | Active (warn) |
| **fShipments** | RouteKey | dRoute | RouteKey | FK | Active |
| **fShipments** | OriginLocationKey | dShipmentLocation | LocationKey | FK | Active (warn) |
| **fShipments** | DestinationAddressKey | dDestinationAddress | AddressKey | FK | Active (warn) |
| **fSalesOrders** | SalesOrderKey | dSalesOrder | SalesOrderKey | FK | Active |
| **fSalesOrders** | OrderDateKey | g_md_date | DateKey | FK cross-ref | Active (warn) |
| **fSalesOrders** | ShipToAddressKey | dSalesOrderLocation | AddressKey | FK | Active (warn) |

---

## BRD Coverage

### Silver Layer

| BRD Requirement | SAP Table | Our Model | Status |
|-----------------|-----------|-----------|--------|
| ShipmentHeader | VTTK | `s_sapecc_shipmentheader` | Done |
| ShipmentItem | VTTP | `s_sapecc_shipmentitem` | Done |
| DeliveryHeader | LIKP | `s_sapecc_deliveryheader` | Done |
| DeliveryItems | LIPS | `s_sapecc_deliveryitem` | Done |
| SalesOrder | VBAK | `s_sapecc_salesorder` | Done |
| SalesOrderItems | VBAP | `s_sapecc_salesorderitem` | Done |
| SalesOrderItemScheduleLineData | VBEP | `s_sapecc_salesorderscheduleline` | Done |
| SalesOrderParties | VBPA | `s_sapecc_salesorderparties` | Done |
| DeliveryDetails | LIPS+LIKP+VBEP | `g_sap_deliverydetails` (Gold) | Done (promoted to Gold fact) |
| CustomerMaster | KNA1 | - | Resolved: cross-ref `edp_masterdata.g_sap_customer` |
| ItemMaster | MARA | - | Resolved: cross-ref `edp_masterdata.g_sap_product` |
| TruckNoLookup | Custom | - | Rejected: VTTK.EXTI1 only 0.8% filled, mapping not viable |

### Gold Layer

| BRD Requirement | Our Model | Status |
|-----------------|-----------|--------|
| DimTransporter | `g_sap_transporter` | Done |
| DimLocation — Delivery | `g_sap_shipmentlocation` | Done |
| DimLocation — Sales Order | `g_sap_salesorderlocation` | Done |
| DimRoute | `g_sap_route` | Done |
| DimShipment | `g_sap_shipment` | Done |
| DimTruckType | `g_sap_trucktype` | Done |
| DimSalesOrder | `g_sap_salesorder` | Done |
| DimDate | - | Resolved: cross-ref `edp_masterdata.g_md_date` |
| DimCustomer | - | Resolved: cross-ref `edp_masterdata.g_sap_customer` |
| DimDestinationAddress | `g_sap_destinationaddress` | Done |
| FactShipment | `g_sap_shipments` | Done |
| FactSalesOrder | `g_sap_salesorders` | Done |
| fDeliveryDetails | `g_sap_deliverydetails` | Done |

---

## Design Decisions

1. **Own silver layer for all 16 tables** — edp_supplychain silver models are `access: protected` (EDP mesh policy), preventing cross-project references at silver level. edp_masterdata does not model logistics-specific tables (TVSTT, TVRO, TVSWZ). All 16 silver models built independently within logistics domain to comply with Wella EDP mesh architecture.
2. **ADRC with PostalCode** — edp_masterdata's `s_sapecc_address` omits POST_CODE1. Logistics requires PostalCode for shipment location address hierarchy. Own silver model created with composite key aligned to edp_masterdata schema (AddressKey + ValidFromDate + NATION + ValidToDate).
3. **VBPA requested for bronze** — SAP VBPA (Sales Document Partners) was not initially in the Fivetran connector. Requested specifically for logistics to enable Ship-To (WE) partner address resolution for dSalesOrderLocation and fSalesOrders.ShipToAddressKey.
4. **No business filters in Silver** — Silver models apply only technical filters (MANDT='400', deduplication). Business filters (ShipmentEndStatus='X', ProcessingStatus='C') deferred to gold layer per EDP silver layer guidelines.
5. **Date/time kept separate in silver** — SAP stores dates/times in separate fields. Combined into timestamp columns at gold level.
6. **Referential Integrity with severity: warn** — `relationships` tests between models use `severity: warn` to prevent CI failures for incomplete reference data during development. Aligns with Wella EDP testing standard for DEV environment.
7. **Fact vs Dimension classification** — Following Wella naming convention: tables with measures/KPIs use `f` prefix (plural), descriptive entities use `d` prefix (singular). Three location-type dimensions exist due to different grains (ShippingPoint, Ship-To Address, Destination Address).
8. **dRoute.VendorAccountKey mostly NULL** — TVRO.TDLNR (default carrier) rarely populated in Wella's SAP instance. Real route-to-transporter link goes via dShipment (VTTK.TDLNR + VTTK.ROUTE). Column kept for completeness.
9. **dShipment.TruckNumber ~50% NULL** — VTTK.EXTI1 is optional, filled manually by dispatcher. Missing for 3PL shipments or when vehicle not assigned at creation time.
10. **dSalesOrder.ReferenceDocumentNumber mostly NULL** — VBAK.VGBEL is the preceding document (contract/inquiry). Most Wella sales orders are created directly.
11. **dShipmentLocation plant_mapping dedup** — TVSWZ maps one ShippingPoint to multiple Plants. CTE deprioritizes "DO NOT USE" plants in Wella's SAP via `ORDER BY CASE`, fallback only if no other plant exists. Ensures 1:1 grain.
12. **DeliveryDetails promoted to Gold** — BRD had DeliveryDetails as silver model, but it contains OTD/IF/OTIF KPIs and cross-table joins. Promoted to gold fact (fDeliveryDetails) as the analytics grain per EDP medallion architecture.
13. **dLocation renamed to dShipmentLocation** — edp_supplychain domain has its own `dLocation` (161 DRP network nodes). Renamed to avoid confusion on cross-domain Wella dashboards.
14. **Column names aligned to EDP Attribute Dictionary** — `CustomerKey` renamed to `CustKey`, `OrderQuantity` renamed to `OrderedQty`, types cast to match edp_masterdata contracts (CustKey/SORGKey as bigint). EDP dictionary takes priority over intuitive naming.
15. **Cross-project refs without version pinning** — `{{ ref('edp_masterdata', 'g_sap_customer') }}` without `v=N`. Rely on `latest_version` from upstream per EDP mesh convention.
16. **OrderDateKey as only date FK** — Date columns stored as native `date` type, no integer DateKey FK to `edp_masterdata.g_md_date` — except `fSalesOrders.OrderDateKey` which uses `cast(date_format(SalesOrderDate, 'yyyyMMdd') as int)` with relationships test.
17. **SoldToCustomerKey/ShipToCustomerKey cast to bigint** — LIKP.KUNNR/KUNAG cast from string to bigint at silver to match `CustKey` type in edp_masterdata. Relationship tests with `severity: warn`.
18. **TruckNoLookup rejected** — VTTK.EXTI1 (TruckNumber) filled in only 0.8% of Wella's records. Mapping TruckNumber to TruckTypeID not viable from this SAP data.
19. **VSART → TruckTypeKey mapping in fShipments** — Since TruckNoLookup is not viable, TruckTypeKey derived from VSART (shipping mode): `01` Truck → T3, `04` Sea → T2, Air → T0 (Not Assigned). Fill rate is approximate per transport mode.
20. **T0 Not Assigned in DimTruckType** — Zero capacity (MaxVolume=0, MaxWeight=0). Fill rate division by T0 capacity returns NULL — correct behavior for air/unknown modes.
21. **ShipmentTypeDesc/ShippingTypeDesc CASE columns** — Only values present in Wella's data are mapped (6 SHTYP values, 4 VSART values). SHTYP dominated by Z003 Pre-Paid Shipment (88%), VSART by 01 Truck (97%).
22. **DimTruckType as seed-based dimension** — Custom seed data (not SAP), 8 intermodal container types. Architecture: `seeds/trucktype.csv` → `s_custom_trucktype` (silver) → `g_sap_trucktype` (gold). No incremental — 8 static rows.
23. **DestinationAddressKey via VTTS.ADRNZ** — VTTS.VSTEZ (ArrivalShippingPoint) empty in 99.99% of records. ADRNZ (address number) joined to ADRC — 99.99% filled. Separate dimension because ADRNZ is destination address, different grain than dShipmentLocation.
24. **Unit normalization in fShipments** — SAP stores volume in CDM/L/CCM/MMQ and weight in KG/G/LB. TruckType seed uses M3/KG. Normalization in `shipment_volumes` CTE. Unrecognized units excluded from SUM.
25. **VendorAccountKey naming** — All models use VendorAccountKey (not TransporterKey) to align with SAP field semantics (TDLNR = vendor account number).
26. **Vehicle data not available** — VTTK `/BEV1/` fields (Vehicle, Trailer, Drivers) are 100% empty in Wella's SAP instance. No alternative data source available.
27. **TripStartDate ~98% NULL in fShipments** — VTTK.DATBG contains `00000000` in 98.1% of completed shipments. SAP does not require DATBG for shipment completion — only DATEN (actual end date) is mandatory.
28. **dDestinationAddress temporal ADRC dedup** — One AddressKey can have multiple temporal versions. Dimension picks latest version via `row_number(partition by AddressKey order by ValidFromDate desc) = 1`.
29. **ArrivalAddressKey in silver shipmentstage** — `ltrim('0', VTTS.ADRNZ)` added to `s_sapecc_shipmentstage` matching `AddressKey` format in `s_sapecc_address`. Used by both dDestinationAddress and fShipments.
30. **VBPA header-level filter** — `POSNR = '000000'` filters to header-level partners only (whole sales document). Item-level partners (000010, 000020, ...) excluded at silver level.
31. **ShipToAddressKey in fSalesOrders** — Uses natural key (PartnerAddressKey from VBPA WE) matching dSalesOrderLocation.AddressKey. Consistent with DestinationAddressKey pattern in fShipments.

---

## Remaining Work

- [ ] **Liquid Clustering Audit** — Scan row counts across all silver and gold tables, propose `liquid_clustered_by` on high-cardinality filter/join columns. Surrogate hashes excluded (random distribution).
- [ ] **Business tests** — Add domain-specific data quality tests beyond standard not_null/unique/relationships (e.g., OTD indicators in range 0-1, TotalItems >= 0, fill rate ratios).
- [ ] **Views on top of gold models** — Create `models/views/` layer with consumer-facing views for BI tool consumption (Power BI, Tableau).
