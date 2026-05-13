# Logistics Domain - Complete Business Knowledge

> **Project:** D4I CPG Supply Chain
> **Domain:** Logistics (Transportation & Distribution)
> **Data Model Version:** 5.0 (Data Model), 5.0 (STTM)
> **Document Date:** 2026-02-13
> **Source:** Aggregated from project documentation (KPIs, Data Model, STTM, Synthetic Data specs, PDFs)

---

## Table of Contents

1. [Domain Overview](#1-domain-overview)
2. [Data Architecture - Medallion (Bronze/Silver/Gold)](#2-data-architecture---medallion-bronzesilvergold)
3. [Bronze Layer - SAP ECC Source Tables](#3-bronze-layer---sap-ecc-source-tables)
4. [Silver Layer - Cleansed & Standardized Tables](#4-silver-layer---cleansed--standardized-tables)
5. [Gold Layer - Dimensional Model (Star Schema)](#5-gold-layer---dimensional-model-star-schema)
6. [KPIs and Business Metrics](#6-kpis-and-business-metrics)
7. [Data Flow and Transformations (STTM)](#7-data-flow-and-transformations-sttm)
8. [Geographic Context and Reference Data](#8-geographic-context-and-reference-data)
9. [Client-Specific Implementations](#9-client-specific-implementations)
10. [Reporting and Visualization](#10-reporting-and-visualization)
11. [Naming Conventions](#11-naming-conventions)
12. [Source File Inventory](#12-source-file-inventory)

---

## 1. Domain Overview

The **Logistics** domain within the project covers the full lifecycle of goods transportation and distribution in the FMCG/CPG (Consumer Packaged Goods) industry. The main business areas are:

- **Shipment Management** - planning, execution, and tracking of transports
- **Delivery Management** - delivery documents, status tracking
- **Route Management** - transportation route definitions
- **Transporter/Carrier Management** - carrier master data
- **Transportation Performance Analytics** - KPIs such as Fill Rate, OTD, OTIF
- **Sales Order Management** - linking orders with deliveries and shipments

**Source System:** SAP ECC (ERP Central Component)
**Operating Region:** Europe (UK, France, Germany, Italy)
**ETL Technology:** PySpark + Delta Lake
**Data Catalog:** `supply_chain`
**Schemas:** `kinaxis_bronze`, `d4i_silver`, `d4i_gold_load_from_pipeline`

---

## 2. Data Architecture - Medallion (Bronze/Silver/Gold)

The project uses a Medallion Architecture with three layers:

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   BRONZE LAYER  │────>│  SILVER LAYER   │────>│   GOLD LAYER    │
│                 │     │                 │     │                 │
│  Raw SAP ECC    │     │  Cleansed,      │     │  Dimensional    │
│  tables         │     │  standardized   │     │  model (Star)   │
│  16 tables      │     │  12 tables      │     │  8 dim + 2 fact │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### Bronze Layer
- Raw data from SAP ECC without transformations
- 16 source tables (KNA1, MARA, LFA1, ADRC, TVSTT, TVRO, VTTK, VTTS, VTTP, LIKP, LIPS, TruckType, VBAK, VBAP, VBEP, VBPA)
- Format: 1:1 copy of SAP structures

### Silver Layer
- Cleansed, standardized data with business-friendly column names
- 12 tables (ShipmentHeader, ShipmentItems, DeliveryHeader, DeliveryItems, DeliveryDetails, CustomerMaster, ItemMaster, TruckNoLookup, SalesOrder, SalesOrderItem, SalesOrderItemScheduleLineData, SalesOrderParties)
- Contains computed item-level indicators (ItemLevelOTD, ItemLevelIF, ItemLevelOTIF)

### Gold Layer
- Dimensional model (Star Schema) ready for reporting
- 8 dimension tables + 2 fact tables
- Surrogate Keys, SCD Type 1 logic

---

## 3. Bronze Layer - SAP ECC Source Tables

### 3.1 Master Data Tables

#### KNA1 - Customer Master
- **Synthetic record count:** 100
- **Primary Key:** `KUNNR` (Customer Number)
- **KUNNR format:** CUST000001 - CUST000100
- **Key columns:** KUNNR, NAME1, STRAS, PSTLZ, ORT01, LAND1, REGIO, TELF1, SMTP_ADDR, ERDAT
- **Countries:** UK (GB), France (FR), Germany (DE), Italy (IT)
- **Business description:** Customer data - companies involved in distribution and sales of consumer goods
- **Relationships:** Referenced by LIKP (Delivery Header), VBAK (Sales Document)

#### LFA1 - Vendor Master / Transporter
- **Synthetic record count:** 20
- **Primary Key:** `LIFNR` (Vendor Account Number)
- **LIFNR format:** T000000001 - T000000020
- **Account group (KTOKK):** 'TRPT' (Transporter Account Group)
- **Key columns:** LIFNR, KTOKK, NAME1, ORT01, STRAS, PSTLZ, LAND1, SPRAS, BRSCH, DLGRP
- **Service types (DLGRP):** ROAD, RAIL, AIR
- **Business description:** Transportation and logistics companies operating in Europe
- **Relationships:** Referenced by VTTK (Shipment Header) as forwarding agent

#### MARA - Material Master
- **Synthetic record count:** 200
- **Primary Key:** `MATNR` (Material Number)
- **MATNR format:** MAT000000000001 - MAT000000000200
- **Type distribution (MTART):** 70% FERT (Finished Product), 30% HALB (Semi-finished)
- **Industry sector (MBRSH):** 'C' (Consumer Goods)
- **Key columns:** MATNR, MTART, MBRSH, MEINS, MAKTX, MATKL, ERDAT, LAENG, BREIT, HOEHE, BRGEW, NTGEW, VOLUM
- **Business description:** Finished and semi-finished products from the FMCG industry, including dimensional and weight data

#### ADRC - Business Addresses
- **Synthetic record count:** 40 (10 per country)
- **Primary Key:** `ADDRNUMBER` + `DATE_FROM` + `NATION`
- **ADDRNUMBER format:** 0000000001 - 0000000040
- **Geographic distribution:** 10 UK, 10 France, 10 Germany, 10 Italy
- **Key columns:** ADDRNUMBER, NAME1, CITY1, POST_CODE1, STREET, HOUSE_NUM1, COUNTRY, LANGU, REGION, TEL_NUMBER
- **Business description:** Business addresses for companies and logistics locations

#### TVRO - Route Master
- **Synthetic record count:** 8 (2 per country)
- **Primary Key:** `MANDT` + `ROUTE`
- **ROUTE format:** RA01 - RA08
- **Key columns:** ROUTE, TRAZTD (transit duration), DISTZ (distance), ROUTID (route description), FAHZTD (travel duration), VSART (shipping type), ALLOWED_TWGT (max weight)
- **Business description:** Intra-country routes connecting major European cities
- **Rule:** Each route connects two cities within the same country (e.g., "Route: London - Birmingham")
- **Transport mode:** Default '1' (Road Transport)
- **Units:** Distance in KM, weight in KG

#### TVSTT - Shipping Point Texts
- **Synthetic record count:** 20
- **Primary Key:** `SPRAS` + `VSTEL`
- **VSTEL format:** SH01 - SH20
- **Key columns:** SPRAS, VSTEL, VTEXT (shipping point description)
- **Business description:** Descriptions of shipping point locations (warehouses, distribution centers)

#### TruckType - Vehicle Types (Custom Table)
- **Synthetic record count:** 8
- **Business description:** Vehicle type dictionary with capacity parameters

### 3.2 Transactional Data Tables

#### LIKP - Delivery Header
- **Synthetic record count:** 500
- **Primary Key:** `VBELN` (Delivery Document Number)
- **VBELN format:** 0000000001 - 0000000100 (100 unique documents, each appearing at least once, 500 records total)
- **Key columns:**
  - `VBELN` - Delivery document number
  - `VSTEL` - Shipping point (SP01, SP02, SP03)
  - `KUNNR` - Customer number (CUST000001-CUST000100)
  - `LFART` - Delivery type: LF (Outbound), NL (Replenishment), LO (Without Order)
  - `WADAT` - Planned goods issue date
  - `WADAT_IST` - Actual goods issue date
  - `LFSTK` - Delivery status: A (Not processed), B (Partially), C (Completely)
  - `KOSTK` - Picking/putaway status
  - `PKSTK` - Packing status
  - `FKSAK` - Billing status
  - `VOLUM` - Delivery volume (m3)
  - `BTGEW` - Delivery weight (kg)
  - `ROUTE` - Route (R00001-R00003)
  - `TDLNR` - Forwarding agent (FWDAGT0001-FWDAGT0003)
- **Status distribution:** 40% A, 30% B, 30% C
- **Date logic:** If status C -> WADAT_IST = WADAT + 0-2 days; if A/B -> empty
- **Volume/weight logic:** If status A -> 0; if B/C -> Volume: 0.5-500.0 m3, Weight: 100-50000 kg

#### LIPS - Delivery Items
- **Synthetic record count:** 2000
- **Primary Key:** `VBELN` + `POSNR`
- **Distribution:** VBELN 0000000001-0000000500, each with 1-10 items
- **Item numbering (POSNR):** 000010, 000020, ..., 000100 (step 10)
- **Key columns:** VBELN, POSNR, MATNR (MAT000000000001-MAT000000000200), LFIMG (delivered quantity), BRGEW (gross weight), VOLUM (volume), VRKME/MEINS (units)
- **Units:** Weight in KG, volume in M3

#### VTTK - Shipment Header
- **Synthetic record count:** 100
- **Primary Key:** `TKNUM` (Shipment Number)
- **TKNUM format:** 0000000001 - 0000000100
- **Key columns:**
  - `TKNUM` - Shipment number
  - `SHTYP` - Shipment type: ZTR1 (Truck), ZTRN (Train), ZAIR (Air), ZSEF
  - `VSART` - Shipping type: 01 (Road), 02 (Rail), 03 (Air), 04 (Sea)
  - `ROUTE` - Route/Lane: RA01, RA03, RA05, RA07
  - `TDLNR` - Forwarding Agent: T000000001-T000000020
  - `DTANF` / `DTEND` - Planned start/end dates
  - `DATBG` / `DATEN` - Actual start/end dates
  - `UHRAN` / `UHREN` - Planned times
  - `UATBG` / `UATEN` - Actual times
  - `BFK_GES` - Overall transportation status: A/B/C
  - `BFK_PLAN` - Overall planning status: A/B/C
- **Date range:** Year 2024
- **Shipment duration:** 1-5 days (DATEN = DATBG + 1-5 days)
- **All 100 records have status C** (Completely processed)

#### VTTS - Shipment Stages
- **Synthetic record count:** 100
- **Business description:** Shipment execution stages with times and dates

#### VTTP - Shipment Items
- **Primary Key:** `TKNUM` + `VBELN`
- **Distribution:** TKNUM 0000000001-0000000100, each with 1-10 deliveries (VBELN)
- **Key columns:** TKNUM, VBELN (0000000001-0000000500), POSNR, VSTEL, ROUTE, TRAGR (means of transport), MENGE (quantity)
- **Business description:** Links shipments to delivery documents - one shipment can contain multiple deliveries

#### VBAK/VBAP/VBEP/VBPA - Sales Order Tables
- **VBAK** - Sales order headers
- **VBAP** - Sales order items
- **VBEP** - Sales order item schedule lines
- **VBPA** - Sales order partners
- **Business description:** Complete sales order structure, used for OTD/OTIF analytics

---

## 4. Silver Layer - Cleansed & Standardized Tables

The Silver layer contains data transformed from SAP ECC into business-readable structures.

### 4.1 ShipmentHeader
| Column | Data Type | Description |
|--------|-----------|-------------|
| ShipmentNo (PK) | Varchar2(20) | Shipment number |
| TruckNo | Varchar2(20) | Vehicle number |
| Lane | Varchar2(20) | Transportation lane/corridor |
| ShippingType | Varchar2(20) | Shipping type |
| TransporterID | Varchar2(20) | Transporter ID |
| TripStartDate | Date | Trip start date |
| TripEndDate | Date | Trip end date |

### 4.2 ShipmentItems
| Column | Data Type | Description |
|--------|-----------|-------------|
| ShipmentNo (PK) | Varchar2(20) | Shipment number |
| DeliveryDocNo (PK) | Varchar2(20) | Delivery document number |
| ShipmentItem (PK) | Varchar2(20) | Shipment item number |

### 4.3 DeliveryHeader
| Column | Data Type | Description |
|--------|-----------|-------------|
| DeliveryDocNo (PK) | Varchar2(20) | Delivery document number |
| ShipToCustomerNo | Varchar2(20) | Ship-to customer |
| OriginLocation | Varchar2(20) | Origin location |
| TotalVolume | Number | Total volume |
| VolumeUOM | Varchar2(20) | Volume unit of measure |
| TotalWeight | Number | Total weight |
| WeightUOM | Varchar2(20) | Weight unit of measure |
| ScheduledDeliveryDate | Date | Scheduled delivery date |
| ActualDeliveryDate | Date | Actual delivery date |

### 4.4 DeliveryItems
| Column | Data Type | Description |
|--------|-----------|-------------|
| DeliveryDocNo (PK) | Varchar2(20) | Delivery document number |
| DeliveryItemNo (PK) | Number | Delivery item number |
| MaterialNo | Varchar2(20) | Material number |
| GrossWeight / GrossWeightUOM | Number / Varchar2(20) | Gross weight with unit |
| GrossVolume / GrossVolumeUOM | Number / Varchar2(20) | Gross volume with unit |
| DeliveredQty | Number | Delivered quantity |

### 4.5 DeliveryDetails (with OTD/IF/OTIF Calculation)
| Column | Data Type | Description |
|--------|-----------|-------------|
| DeliveryDocNo (PK) | Varchar2(20) | Delivery document number |
| DeliveryItemNo (PK) | Number | Item number |
| SalesOrderNo | Varchar2(20) | Sales order number |
| CustomerNo | Varchar2(20) | Customer number |
| MaterialNo | Varchar2(20) | Material number |
| ScheduledDeliveryDate | Date | Scheduled delivery date |
| ActualDeliveryDate | Date | Actual delivery date |
| ScheduledQty | Number | Scheduled quantity |
| DeliveredQty | Number | Delivered quantity |
| **ItemLevelOTD** | Number | **Item-level On-Time Delivery indicator** |
| **ItemLevelIF** | Number | **Item-level In-Full indicator** |
| **ItemLevelOTIF** | Number | **Item-level On-Time In-Full indicator** |

> **Note:** The DeliveryDetails table is critical for OTD/OTIF analytics - it contains computed indicators at the lowest level of granularity.

### 4.6 CustomerMaster
| Column | Data Type | Description |
|--------|-----------|-------------|
| Customer_ID (PK) | Varchar2(20) | Customer ID |
| Customer_Name | Varchar2(200) | Customer name |
| Country | Varchar2(200) | Country |

### 4.7 ItemMaster
| Column | Data Type | Description |
|--------|-----------|-------------|
| Item_ID (PK) | Varchar2(20) | Material ID |
| Item_Description | Varchar2(200) | Material description |
| Item_Type | Varchar2(200) | Material type |

### 4.8 TruckNoLookup
| Column | Data Type | Description |
|--------|-----------|-------------|
| TruckNo (PK) | Varchar2(20) | Vehicle number |
| TruckTypeID | Varchar2(20) | Vehicle type ID |

### 4.9 SalesOrder / SalesOrderItem / SalesOrderItemScheduleLineData / SalesOrderParties
Sales order tables with full structure: header, items, delivery schedules, partners.

---

## 5. Gold Layer - Dimensional Model (Star Schema)

### 5.1 Dimension Tables

#### DimShipment
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | ShipmentKey | Number | Surrogate key |
| UK | ShipmentNo | Varchar2(20) | Shipment number (Business Key) |
| | TruckNo | Varchar2(20) | Vehicle number |
| | ShipmentType | Varchar2(100) | Shipment type |

- **Records:** 200
- **ShipmentNo format:** XXXX999999 (4 letters + 6 digits)
- **TruckNo format:** XX-XXX-99999 (2 letters, 3 letters, 5 digits)
- **Note:** TruckNo does not need to be unique (same vehicle can be used multiple times)

#### DimTruckType
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | TruckTypeKey | Number | Surrogate key |
| | TruckTypeID | Varchar2(20) | Vehicle type ID |
| | TruckTypeDesc | Varchar2(20) | Vehicle type description |
| | MaxVolume | Number | Maximum volume capacity |
| | VolumeUOM | Varchar2(20) | Volume unit of measure |
| | MaxWeight | Number | Maximum weight capacity |
| | WeightUOM | Varchar2(20) | Weight unit of measure |
| | MaxPallets | Number | Maximum pallet count |

- **Records:** 8

#### DimTransporter
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | TransporterKey | Number | Surrogate key |
| | TransporterID | Varchar2(20) | Transporter ID |
| | TransporterName | Varchar2(200) | Transportation company name |

- **Records:** 50
- **TransporterID format:** XXXX999999 (4 letters + 6 digits)
- **Context:** European transportation companies (e.g., "Nordic Logistics", "Alpine Freight")

#### DimDate
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | DateKey | Number | Surrogate key (auto-increment) |
| | TodaysDate | Date | Calendar date |
| | DayOfTheWeek | Number | Day of week (1=Sunday, 7=Saturday) |
| | DayOfTheWeekName | Varchar2(20) | Day of week name |
| | Month | Number | Month (1-12) |
| | MonthName | Varchar2(20) | Month name |
| | Quarter | Number | Quarter (1-4) |
| | QuarterName | Varchar2(20) | Quarter name |
| | Year | Number | Year |

- **Records:** 1826 (from 2021-01-01 to 2025-12-31, includes leap years)

#### DimLocation
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | LocationKey | Number | Surrogate key |
| | LocationID | Varchar2(20) | Location ID (format: XXXX9999) |
| | LocationName | Varchar2(100) | Location name |
| | City | Varchar2(100) | City |
| | State | Varchar2(100) | State/Province/Region |
| | Country | Varchar2(100) | Country |
| | GlobalRegion | Varchar2(100) | Global region (always "Europe") |
| | PostalCode | Varchar2(20) | Postal code |

- **Records:** 20 (5 cities per country)
- **UK:** London, Manchester, Edinburgh, Cardiff, Belfast
- **France:** Paris, Lyon, Marseille, Nice, Bordeaux
- **Germany:** Berlin, Munich, Hamburg, Frankfurt, Cologne
- **Italy:** Rome, Milan, Naples, Florence, Venice

#### DimRoute
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | RouteKey | Number | Surrogate key |
| | RouteID | Varchar2(50) | Route ID (format: XXXX9999) |
| | RouteDescription | Varchar2(500) | Route description (start, stops, destination) |

- **Records:** 8 (2 routes per country)
- **Description format:** "Starting from [City], via [Stop1], [Stop2] to [Destination]."
- **Rule:** All cities on a route must be from the same country

#### DimSalesOrder
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | SOKey | Number | Surrogate key |
| | SalesOrderNumber | Varchar2(20) | Sales order number |
| | CustomerId | Varchar2(20) | Customer ID |
| | SalesOrderDate | Date | Order date |
| | OrderDescription | Varchar2(200) | Order description |

#### DimCustomer
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | CustomerKey | Number | Surrogate key |
| | Customer_ID | Varchar2(20) | Customer ID (Business Key) |
| | Customer_Name | Varchar2(200) | Customer name |
| | Country | Varchar2(200) | Country |

### 5.2 Fact Tables

#### FactShipment (Transportation Analytics)
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK, FK | ShipmentKey | Number | -> DimShipment |
| FK | TruckTypeKey | Number | -> DimTruckType |
| FK | TransporterKey | Number | -> DimTransporter |
| FK | TripStartDateKey | Number | -> DimDate (start date) |
| FK | ActualShipmentEndDateKey | Number | -> DimDate (end date) |
| FK | OriginLocationKey | Number | -> DimLocation (origin) |
| FK | DestinationLocationKey | Number | -> DimLocation (destination) |
| FK | RouteKey | Number | -> DimRoute |
| | TotalVolume | Number | Total shipment volume |
| | **VolumeFillRate** | Number | **Volume fill rate (50-100%)** |
| | TotalWeight | Number | Total shipment weight |
| | **WeightFillRate** | Number | **Weight fill rate (50-100%)** |
| | **VehicleFillRate** | Number | **Vehicle fill rate = MAX(VolumeFillRate, WeightFillRate)** |

- **Records:** 200
- **Granularity:** One shipment = one record
- **Fill Rate:** Majority of values > 80% (skewed distribution)
- **OriginLocationKey -> RouteKey mapping:**
  - Origin 1 (UK) -> Route 1-2
  - Origin 6 (France) -> Route 3-4
  - Origin 11 (Germany) -> Route 5-6
  - Origin 16 (Italy) -> Route 7-8
- **Shipment duration:** 1-8 days (ActualShipmentEndDateKey = TripStartDateKey + 1-8)

#### FactSalesOrder (OTD/OTIF Analytics)
| Key | Column | Data Type | Description |
|-----|--------|-----------|-------------|
| PK | SOKey | Number | -> DimSalesOrder |
| FK | CustomerKey | Number | -> DimCustomer |
| FK | OrderDateKey | Number | -> DimDate |
| FK | CustomerLocationKey | Number | -> DimLocation |
| | TotalItems | Number | Total number of line items |
| | ItemsDeliveredOnTime | Number | Items delivered on time |
| | ItemsDeliveredInFull | Number | Items delivered in full |
| | **SOOTDIndicator** | Number | **Order-level OTD indicator** |
| | **SOInFullIndicator** | Number | **Order-level In-Full indicator** |
| | **SOOTIFIndicator** | Number | **Order-level OTIF indicator** |

---

## 6. KPIs and Business Metrics

### 6.1 Transportation KPIs

#### Volume Fill Rate
- **Definition:** Ratio of cargo volume to maximum vehicle capacity
- **Formula:** `VolumeFillRate = (TotalVolume / MaxVolume) * 100`
- **Range:** 50-100%
- **Business objective:** Optimize cargo space utilization
- **Expected distribution:** Majority above 80%

#### Weight Fill Rate
- **Definition:** Ratio of cargo weight to maximum vehicle payload
- **Formula:** `WeightFillRate = (TotalWeight / MaxWeight) * 100`
- **Range:** 50-100%
- **Business objective:** Optimize payload utilization

#### Vehicle Fill Rate
- **Definition:** Dominant vehicle utilization indicator
- **Formula:** `VehicleFillRate = MAX(VolumeFillRate, WeightFillRate)`
- **Logic:** Vehicle is constrained by whichever parameter (volume or weight) is more utilized

#### PFR - Perfect Fill Rate
- **Description:** Advanced calculation based on raw data (March 2025)
- **Documentation:** `PFR calculation method based on March 2025 raw data_20250506.xlsx`

### 6.2 Delivery KPIs

#### OTD - On-Time Delivery
- **Definition:** Whether delivery arrived at the customer by the scheduled date
- **Item level (ItemLevelOTD):**
  - `1` if `ActualDeliveryDate <= ScheduledDeliveryDate`
  - `0` otherwise
- **Order level (SOOTDIndicator):**
  - `1` if ALL order items delivered on time
  - `0` if any single item was late

#### IF - In-Full
- **Definition:** Whether the delivered quantity matches the ordered quantity
- **Item level (ItemLevelIF):**
  - `1` if `DeliveredQty >= ScheduledQty`
  - `0` otherwise
- **Order level (SOInFullIndicator):**
  - `1` if ALL items delivered in full quantity

#### OTIF - On-Time In-Full
- **Definition:** Combination of OTD and IF - the most important customer service metric
- **Item level (ItemLevelOTIF):**
  - `1` if `ItemLevelOTD = 1 AND ItemLevelIF = 1`
  - `0` otherwise
- **Order level (SOOTIFIndicator):**
  - `1` if order delivered on time AND in full quantity

### 6.3 KPI Hierarchy

```
                    ┌──────────────────┐
                    │    OTIF           │
                    │ (On-Time In-Full) │
                    └────────┬─────────┘
                             │
                 ┌───────────┴───────────┐
                 │                       │
          ┌──────┴──────┐         ┌──────┴──────┐
          │     OTD     │         │     IF      │
          │ (On-Time    │         │ (In-Full    │
          │  Delivery)  │         │  Delivery)  │
          └─────────────┘         └─────────────┘

     Fill Rate KPIs (Transport):

          ┌─────────────────────────┐
          │    Vehicle Fill Rate    │
          │  MAX(Volume, Weight)    │
          └───────────┬─────────────┘
                      │
          ┌───────────┴───────────┐
          │                       │
    ┌─────┴──────┐        ┌──────┴─────┐
    │  Volume    │        │  Weight    │
    │ Fill Rate  │        │ Fill Rate  │
    └────────────┘        └────────────┘
```

---

## 7. Data Flow and Transformations (STTM)

### 7.1 Source-to-Target Mapping Overview

The STTM (Source-To-Target Mapping) file defines data transformations from Bronze to Silver and Gold layers. Current version: **LogisticsModel_STTM 5.0.xlsx**.

### 7.2 Key Bronze -> Silver Transformations

| Bronze Table (SAP) | Silver Table | Transformation Description |
|--------------------|--------------|---------------------------|
| VTTK | ShipmentHeader | Field mapping, date conversion, name standardization |
| VTTP | ShipmentItems | Joining with deliveries, duplicate cleansing |
| LIKP | DeliveryHeader | Status mapping, unit conversion |
| LIPS | DeliveryItems | Material mapping, unit conversion |
| LIKP + LIPS + VBEP | DeliveryDetails | Table JOIN + OTD/IF/OTIF calculation |
| KNA1 | CustomerMaster | Field selection and standardization |
| MARA | ItemMaster | Field selection and standardization |
| VBAK | SalesOrder | Sales order header mapping |
| VBAP | SalesOrderItem | Sales order item mapping |
| VBEP | SalesOrderItemScheduleLineData | Schedule line mapping |
| VBPA | SalesOrderParties | Partner mapping |

### 7.3 Key Silver -> Gold Transformations

| Silver Table | Gold Table | Transformation Description |
|-------------|------------|---------------------------|
| ShipmentHeader | DimShipment | Surrogate key generation, SCD Type 1 |
| ShipmentHeader | FactShipment | Fill rate calculation, dimension linking |
| CustomerMaster | DimCustomer | Surrogate key generation |
| ItemMaster -> TVRO | DimRoute | Route mapping |
| ADRC + TVSTT | DimLocation | Location aggregation |
| LFA1 | DimTransporter | Transporter mapping |
| TruckType | DimTruckType | Vehicle type mapping |
| DeliveryDetails + SalesOrder | FactSalesOrder | OTD/OTIF aggregation to order level |
| Generated | DimDate | Time dimension generation |

### 7.4 STTM Configuration

The file `config/sttm_mapping_config.json` defines:
- **column_mapping** - column name mapping from various formats (e.g., "Target Table", "target_table", "TargetTable")
- **data_type_mapping** - data type conversion (e.g., varchar -> text, datetime -> timestamp)
- **contract_metadata** - data contract metadata (spec version: 1.2.0, format: CSV)

---

## 8. Geographic Context and Reference Data

### 8.1 Operating Countries

| Country | ISO Code | Language | Location Count | Route Count |
|---------|----------|----------|---------------|-------------|
| United Kingdom | GB | EN (E) | 5 cities | 2 domestic routes |
| France | FR | FR (F) | 5 cities | 2 domestic routes |
| Germany | DE | DE (D) | 5 cities | 2 domestic routes |
| Italy | IT | IT (I) | 5 cities | 2 domestic routes |

### 8.2 Cities (DimLocation)

**UK:** London, Manchester, Edinburgh, Cardiff, Belfast
**France:** Paris, Lyon, Marseille, Nice, Bordeaux
**Germany:** Berlin, Munich, Hamburg, Frankfurt, Cologne
**Italy:** Rome, Milan, Naples, Florence, Venice

### 8.3 Routes (DimRoute)

8 intra-country routes (2 per country), each connecting 3-4 cities within a single country. Routes are exclusively for road transport.

### 8.4 Synthetic Data Volumes

| Entity | Record Count |
|--------|-------------|
| Customers (KNA1) | 100 |
| Transporters (LFA1) | 20 |
| Materials (MARA) | 200 |
| Addresses (ADRC) | 40 |
| Routes (TVRO) | 8 |
| Shipping Points (TVSTT) | 20 |
| Truck Types (TruckType) | 8 |
| Shipment Headers (VTTK) | 100 |
| Shipment Items (VTTP) | Variable (1-10 per shipment) |
| Shipment Stages (VTTS) | 100 |
| Delivery Headers (LIKP) | 500 |
| Delivery Items (LIPS) | 2000 |
| Locations (DimLocation) | 20 |
| Transporters (DimTransporter) | 50 |
| Shipments (DimShipment) | 200 |
| Dates (DimDate) | 1826 |
| Routes (DimRoute) | 8 |
| Shipment Facts (FactShipment) | 200 |

---

## 9. Client-Specific Implementations

### 9.1 Canonical (Standard)
- Base data model applied for all clients
- All structures and KPIs described above
- No client-specific customizations

### 9.2 P&G (Procter & Gamble)
Dedicated extensions for P&G:

#### OTD (On-Time Delivery)
- **Documentation:** `OTD - ASIA - Data Library.xlsx` - OTD analysis for Asia region
- **TWBI AMA-E OTD Analysis** - OTD analysis for AMA-E region
- **Dedicated data model:** `TWBI_Data_Model-asia-otd.jpg` / `.drawio`
- **Extended FactShipment** (OTD version) includes additional columns:
  - `PlannedShipmentEndDate` - Planned end date
  - `ActualShipmentEndDate` - Actual end date
  - `OTDIndicator` - Shipment on-time indicator
  - `MaxVolume`, `MaxWeight` - Vehicle reference capacity
- **SOShipmentLink** - Additional table linking sales orders to shipments

#### OTIF (On-Time In-Full)
- **Documentation:** `SCM-Logistics Data Model 3.1_KR comments_20250707.xlsx`
- Data model extensions with comments for KR (Korea) region

### 9.3 CCH
- Client-specific configurations for CCH (mentioned in CLAUDE.md)
- No detailed documentation available in the current repository version

---

## 10. Reporting and Visualization

### 10.1 Power BI Dashboard
- **File:** `Supply Chain - Logistics.pbix`
- **PDF export:** `Supply Chain - Logistics.pdf`
- **Content:** Interactive dashboard visualizing transportation and delivery KPIs

### 10.2 Key Analytical Views
Based on the Gold model, available analyses include:

1. **Transport Performance:**
   - Fill Rate by Transporter
   - Fill Rate by Route
   - Fill Rate by Truck Type
   - Average trip duration by Route

2. **Delivery Performance:**
   - OTD % by Customer
   - OTIF % by Region/Country
   - In-Full % by Material Type

3. **Geographic Analysis:**
   - Shipment volumes by Origin/Destination
   - Route utilization
   - Regional OTD/OTIF comparison

---

## 11. Naming Conventions

Per the `D4I - Naming Conventions - Standards.docx` document:

| Element | Convention | Example |
|---------|-----------|---------|
| Dimension tables | `Dim<Entity>` | DimShipment, DimLocation |
| Fact tables | `Fact<Process>` | FactShipment, FactSalesOrder |
| Surrogate keys | `<Entity>Key` | ShipmentKey, TransporterKey |
| Business keys | `<Entity>ID` / `<Entity>No` | TransporterID, ShipmentNo |
| Bronze tables | Original SAP names | VTTK, LIKP, KNA1 |
| Silver tables | Business-friendly names | ShipmentHeader, DeliveryItems |
| Gold tables | Dim/Fact prefix | DimRoute, FactShipment |

---

## 12. Source File Inventory

### KPIs
| File | Location |
|------|----------|
| SC Transportation KPIs update_standup 20250605.xlsx | `01 KPI/` |

### Data Model
| File | Location | Version |
|------|----------|---------|
| SCM-Logistics Data Model 5.0.xlsx | `02 Common Data Model/` | 5.0 (current) |
| SCM-Logistics-DataModel - Bronze 0.3.pdf | `02 Common Data Model/` | 0.3 |
| SCM-Logistics-DataModel - Silver 0.3.pdf | `02 Common Data Model/` | 0.3 |
| SCM-Logistics-DataModel - Gold 0.3.pdf | `02 Common Data Model/` | 0.3 |

### Data Sources
| File | Location |
|------|----------|
| SAP ECC Data Catalog.xlsx | `03 Source/` |

### STTM and Pipelines
| File | Location | Version |
|------|----------|---------|
| LogisticsModel_STTM 5.0.xlsx | `04 STTM and Pipelines/` | 5.0 (current) |
| LogisticsModel_STTM 4.0.xlsx | `04 STTM and Pipelines/` | 4.0 (archive) |

### Reports
| File | Location |
|------|----------|
| Supply Chain - Logistics.pbix | `05 Report/` |
| Supply Chain - Logistics.pdf | `05 Report/` |

### Working Folder
| File | Location |
|------|----------|
| D4I - Naming Conventions - Standards.docx | `Working_Folder/` |
| ReadmeFirst.txt | `Working_Folder/` |
| PFR calculation method based on March 2025 raw data_20250506.xlsx | `Working_Folder/` |

### Synthetic Data Specifications
| Layer | Files (Markdown) |
|-------|-----------------|
| Bronze | KNA1.md, LFA1.md, ADRC.md, MARA.md, LIKP.md, LIPS.md, VTTK.md, VTTP.md, TVRO.md, TVSTT.md |
| Gold | DimDate.md, DimLocation.md, DimRoute.md, DimShipment.md, DimTransporter.md, FactShipment.md |

### Synthetic Data (CSV)
| Layer | Files |
|-------|-------|
| Bronze | ADRC.csv, KNA1.csv, LFA1.csv, LIKP.csv, LIPS.csv, MARA.csv, TVRO.csv, TVSTT.csv, VTTK.csv, VTTP.csv, VTTS.csv, TruckType.csv |
| Gold | location_dimension.csv, route_dimension.csv, shipment_fact.csv, shipment_header.csv, time_dimension.csv, transporter_dimension.csv, TruckType_dimension.csv |

### Client Documentation (P&G)
| File | Location |
|------|----------|
| OTD - ASIA - Data Library.xlsx | `Working_Folder/OTD/` |
| TWBI AMA-E OTD Analysis.xlsx | `Working_Folder/OTD/` |
| SCM-Logistics-DataModel.pdf | `Working_Folder/OTD/` |
| TWBI_Data_Model-asia-otd.jpg | `Working_Folder/OTD/Data_model/` |
| TWBI_Data_Model.drawio | `Working_Folder/OTD/Data_model/` |
| SCM-Logistics Data Model 3.1_KR comments_20250707.xlsx | `Working_Folder/OTIF/` |

### Configuration
| File | Location |
|------|----------|
| sttm_mapping_config.json | `config/` |

---

> **Note:** This document is an aggregation of business knowledge from multiple project sources. In case of discrepancies, files in the latest versions take priority (5.0 for Data Model and STTM, 0.3 for PDF diagrams).
