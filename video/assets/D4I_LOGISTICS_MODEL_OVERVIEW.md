# d4i Logistics Model Overview

> **Domain:** Supply Chain - Logistics (Transportation & Distribution)
> **Industry:** Consumer Packaged Goods (CPG/FMCG)
> **Architecture:** Medallion (Bronze / Silver / Gold)

---

## About This Accelerator

The **d4i (Data for Insights)** repository is Lingaro's internal accelerator for CPG data modeling. It provides ready-to-use blueprints that accelerate client implementations while ensuring consistency and quality across projects.

### Repository Principles

| Principle | Description |
|-----------|-------------|
| **Git-Based** | Version-controlled repository hosted on Lingaro GitHub, enabling full change history and collaboration |
| **AI-Ready Formats** | Metadata stored in text formats (Markdown, CSV, JSON) optimized for AI-assisted development and code generation |
| **Reusable Assets** | Domain models, STTM mappings, and KPI definitions designed for adaptation across multiple client projects |
| **Open Contribution** | Lingaro team members can contribute improvements or fork for client-specific implementations |

### How to Use

- **New Projects**: Clone or fork this repository as a starting point for client implementations
- **Reference**: Use the model documentation and STTM mappings as blueprints for custom builds
- **Contribute**: Submit pull requests to improve the canonical model based on project learnings

---

### Model Overview

The **d4i Logistics Model** is Lingaro's industry-standard data model blueprint for the CPG Supply Chain Logistics domain. It provides a reusable framework for building analytics solutions that track transportation performance, delivery execution, and customer service metrics.

### Development Methodology

The model was developed using a **top-down, KPI-driven approach**:

1. **KPI Definition** - Subject Matter Experts (SMEs) defined key business metrics (Fill Rate, OTD, OTIF)
2. **Gold Layer Design** - Dimensional model (Star Schema) designed to support KPI calculations
3. **Silver Layer Design** - Cleansed, standardized entities with business-friendly naming
4. **Bronze Layer Mapping** - Source-to-Target Mappings (STTM) traced back to SAP ECC source tables

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  KPIs        │────>│  Gold Layer  │────>│ Silver Layer │────>│ Bronze Layer │
│  (Business)  │     │  (Star)      │     │  (Cleansed)  │     │  (Raw SAP)   │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
```

### Key Model Components

| Component | Description |
|-----------|-------------|
| **ERD Diagrams** | Visual data models for each layer |
| **KPIs** | Transportation (Fill Rate) and Delivery (OTD/OTIF) metrics |
| **STTM** | Source-to-Target Mappings with transformation logic |

---

## Bronze Layer

The Bronze layer contains raw data extracted from **SAP ECC** without transformations. It preserves the original SAP table structures and naming conventions.

### Data Sources

| Category | SAP Tables | Description |
|----------|------------|-------------|
| **Master Data** | KNA1, LFA1, MARA, ADRC | Customer, Vendor/Transporter, Material, Address masters |
| **Reference Data** | TVRO, TVSTT, TruckType | Routes, Shipping Points, Vehicle Types |
| **Shipment Data** | VTTK, VTTS, VTTP | Shipment Header, Stages, Items |
| **Delivery Data** | LIKP, LIPS | Delivery Header, Items |
| **Sales Order Data** | VBAK, VBAP, VBEP, VBPA | Sales Order Header, Items, Schedule Lines, Partners |


![Bronze Layer ERD](./images/d4i_logistics_bronze_erd.png)

---

## Silver Layer

The Silver layer contains **cleansed and standardized** data with business-friendly column names. Data quality rules are applied, and item-level KPI indicators are calculated at this stage.

### Silver Layer Entities

| Entity | Source Tables | Description |
|--------|---------------|-------------|
| **ShipmentHeader** | VTTK | Shipment master with trip dates and transporter |
| **ShipmentItems** | VTTP | Links shipments to delivery documents |
| **DeliveryHeader** | LIKP | Delivery document with customer and volumes |
| **DeliveryItems** | LIPS | Delivery line items with materials and quantities |
| **DeliveryDetails** | LIKP + LIPS + VBEP | Enriched delivery data with OTD/IF/OTIF indicators |
| **CustomerMaster** | KNA1 | Standardized customer dimension |
| **ItemMaster** | MARA | Standardized material/product dimension |
| **TruckNoLookup** | VTTK + Custom | Vehicle to truck type mapping |
| **SalesOrder** | VBAK | Sales order header |
| **SalesOrderItems** | VBAP | Sales order line items |
| **SalesOrderItemScheduleLineData** | VBEP | Delivery schedule lines |
| **SalesOrderParties** | VBPA | Sales order partners (Ship-To, Sold-To) |

### Key Transformations

- **Field Standardization**: SAP technical names mapped to business-friendly names (e.g., KUNNR -> Customer_ID)
- **Date/Time Consolidation**: Separate date and time fields combined into single timestamps
- **Unit Harmonization**: Weight (KG) and Volume (M3) standardized across entities
- **KPI Pre-calculation**: Item-level OTD, IF, and OTIF indicators computed in DeliveryDetails

---

## Gold Layer

The Gold layer implements a **Star Schema** dimensional model optimized for analytics and reporting. It includes surrogate keys, SCD Type 1/2 logic, and aggregated KPI measures.

### Dimensional Model

| Type | Table | Description |
|------|-------|-------------|
| **Dimension** | DimShipment | Shipment attributes (No, TruckNo, Type) |
| **Dimension** | DimTruckType | Vehicle capacity parameters |
| **Dimension** | DimTransporter | Carrier/transportation company |
| **Dimension** | DimDate | Time dimension (Day, Week, Month, Quarter, Year) |
| **Dimension** | DimLocation | Geographic locations (City, Country, Region) |
| **Dimension** | DimRoute | Transportation routes/lanes |
| **Dimension** | DimSalesOrder | Sales order attributes |
| **Dimension** | DimCustomer | Customer dimension |
| **Fact** | FactShipment | Transportation metrics (Fill Rates) |
| **Fact** | FactSalesOrder | Delivery metrics (OTD, IF, OTIF) |

### Fact Table Measures

**FactShipment** (Transportation Analytics):
- TotalVolume, TotalWeight
- VolumeFillRate, WeightFillRate, VehicleFillRate

**FactSalesOrder** (Delivery Analytics):
- TotalItems, ItemsDeliveredOnTime, ItemsDeliveredInFull
- SOOTDIndicator, SOInFullIndicator, SOOTIFIndicator

![Gold Layer ERD](./images/d4i_logistics_gold_erd.png)

---

## Business Dictionary

### KPI Definitions

| KPI | Category | Definition | Formula |
|-----|----------|------------|---------|
| **Volume Fill Rate** | Transportation | Cargo volume utilization vs. vehicle capacity | `TotalVolume / MaxVolume * 100` |
| **Weight Fill Rate** | Transportation | Cargo weight utilization vs. vehicle payload | `TotalWeight / MaxWeight * 100` |
| **Vehicle Fill Rate** | Transportation | Dominant constraint (volume or weight) | `MAX(VolumeFillRate, WeightFillRate)` |
| **OTD** | Delivery | On-Time Delivery - delivered by scheduled date | `1 if ActualDate <= ScheduledDate` |
| **IF** | Delivery | In-Full - delivered quantity matches ordered | `1 if DeliveredQty >= ScheduledQty` |
| **OTIF** | Delivery | On-Time In-Full - both OTD and IF met | `1 if OTD=1 AND IF=1` |
