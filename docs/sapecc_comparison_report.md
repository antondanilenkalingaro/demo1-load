# SAP ECC Schema Comparison Report

**Pre-project:** `docs/existing/s_sapecc.yml` (Supply Chain domain)
**Current project:** `models/silver/sapecc/s_sapecc.yml` (Logistics domain)
**Date:** 2026-03-09

---

## Executive Summary

| Metric | Count |
|--------|-------|
| Pre-project tables (Supply Chain) | 57 |
| Current project tables (Logistics) | 16 |
| **New tables (Logistics-only)** | **10** |
| Shared table names (re-modeled) | 6 |
| Pre-project tables not carried over | 51 |

The Logistics project re-modeled **6 existing tables** with enhanced schemas (new columns, renamed columns, added tests) and introduced **10 entirely new tables** not present in the pre-project Supply Chain schema.

---

## New Tables Added During Project

These 10 tables exist only in the Logistics project and have no counterpart in the pre-project schema:

| # | Table Name | Description | Columns | Key Enhancements |
|---|-----------|-------------|---------|------------------|
| 1 | `s_sapecc_salesorder` | Sales Order Header (VBAK) | 15 | Renamed from salesheader; added SalesOrderDate, OrderDescription; unique+not_null tests |
| 2 | `s_sapecc_salesorderitem` | Sales Order Item (VBAP) | 15 | Renamed from salesitem; added OrderedQty rename, ShippingPointPlantKey, RejectionReason; relationship tests |
| 3 | `s_sapecc_salesorderscheduleline` | Sales Order Schedule Line (VBEP) | 9 | Renamed from salesitemschedulelines; added ScheduledLine, ConfirmedDeliveryDateTime, ConfirmedQty |
| 4 | `s_sapecc_vendormaster` | Vendor Master (LFA1) | 15 | Entirely new; City, Street, PostalCode, CountryKey, LanguageKey, IndustryKey, ServiceTypeGroup, DeletionFlag |
| 5 | `s_sapecc_routemaster` | Route Master (TVRO) | 11 | Entirely new; TransitDur, TravelDur, Distance, RouteDesc, ShippingType, VendorAccountKey, AllowedWeight |
| 6 | `s_sapecc_shippingpointdesc` | Shipping Point Description (TVSTT) | 5 | Entirely new; LanguageKey, ShippingPointKey, ShippingPointDesc |
| 7 | `s_sapecc_shipmentstage` | Shipment Stage (VTTS) | 22 | Entirely new; Planned/Actual departure/arrival dates+times, Route, Distance, TravelDur, shipping points |
| 8 | `s_sapecc_salesorderstatus` | Sales Order Status (VBUK) | 4 | Re-modeled from salesstatus; renamed SalesDocumentKey mapping, added accepted_values test on ProcessingStatus |
| 9 | `s_sapecc_salesorderparties` | Sales Document Partners (VBPA) | 7 | Entirely new; PartnerFunction, PartnerCustomerKey, PartnerAddressKey per sales order |
| 10 | `s_sapecc_address` | Address Master (ADRC) | 16 | Entirely new; Name1-4, PostalCode, City, Street, HouseNumber, CountryKey, State, ValidFrom/To |
| 11 | `s_sapecc_shippingpointplant` | Shipping Point to Plant (TVSWZ) | 4 | Entirely new; ShippingPointKey to PlantKey mapping |
| 12 | `s_sapecc_plantmaster` | Plant Master (T001W) | 5 | Entirely new; PlantKey, PlantName, AddressKey |

---

## Re-modeled Tables (Shared Between Pre-project and Current)

These 6 tables existed in the pre-project but were significantly enhanced:

### 1. `s_sapecc_deliveryheader`
**Pre-project alias:** `supplychain_sapecc_deliveryheader` | **Current alias:** `logistics_sapecc_deliveryheader_v1`

| Change Type | Details |
|-------------|---------|
| **New columns** | `VolumeUnit`, `WeightUnit`, `ActualDeliveryDateTime`, `BillOfLading` (renamed from Billoflading) |
| **Changed types** | `SORGKey`: int → string, `ShipToCustomerKey`: string → bigint, `SoldToCustomerKey`: string → bigint |
| **Removed columns** | `CreatedDate`, `SalesDeliveryDefined` (were in v2 of pre-project) |
| **Removed duplicates** | Pre-project had duplicate `DeliveryDate` and `Billoflading` columns |
| **Tests added** | unique + not_null on DeliveryKey |
| **Versioning** | Collapsed from v1/v2 to single v1 with all columns |

### 2. `s_sapecc_deliveryitem`
**Pre-project alias:** `supplychain_sapecc_deliveryitem` | **Current alias:** `logistics_sapecc_deliveryitem_v1`

| Change Type | Details |
|-------------|---------|
| **New columns** | `DeliveryItemKey` (renamed from DeliveryItem), `GrossWeight`, `GrossWeightUnit`, `GrossVolumeUnit`, `SalesOrderKey` (renamed from SalesOrderNumber), `ItemCategoryKey` |
| **Removed columns** | `MaterialTypeKey` kept, `ActualDeliveredQty` kept |
| **Tests added** | unique combination (DeliveryKey + DeliveryItemKey), not_null, relationships to deliveryheader |
| **Versioning** | Collapsed from v1/v2 to single v1 with all columns |

### 3. `s_sapecc_shipmentheader`
**Pre-project alias:** `supplychain_sapecc_shipmentheader_v1` | **Current alias:** `logistics_sapecc_shipmentheader_v1`

| Change Type | Details |
|-------------|---------|
| **New columns** | `ShipmentEndStatus`, `ShipmentTypeDesc`, `TruckNumber`, `ShippingType`, `ShippingTypeDesc`, `VendorAccountKey`, `TripStartDate`, `TripEndDate` |
| **Removed columns** | `ShipmentRoute` kept |
| **Tests added** | unique + not_null on ShipmentKey |
| **Access change** | public → protected |

### 4. `s_sapecc_shipmentitem`
**Pre-project alias:** `supplychain_sapecc_shipmentitem_v1` | **Current alias:** `logistics_sapecc_shipmentitem_v1`

| Change Type | Details |
|-------------|---------|
| **No new columns** | Same core columns retained |
| **Tests added** | unique combination (ShipmentKey + ShipmentItemKey), not_null, relationships to shipmentheader and deliveryheader |
| **Access change** | public → protected |

### 5. `s_sapecc_salesorderstatus` (was `s_sapecc_salesstatus`)
**Pre-project alias:** `supplychain_sapecc_salesstatus` | **Current alias:** `logistics_sapecc_salesorderstatus_v1`

| Change Type | Details |
|-------------|---------|
| **Renamed** | Table renamed from salesstatus to salesorderstatus |
| **Tests added** | unique + not_null on SalesDocumentKey, accepted_values ['A','B','C'] on ProcessingStatus |

### 6. `s_sapecc_salesorderparties` (was partially `s_sapecc_salesflow`)
This is a **new table** with no direct pre-project equivalent - represents VBPA partner data.

---

## New Columns Summary (across all re-modeled tables)

| Table | New Column | Data Type | Notes |
|-------|-----------|-----------|-------|
| deliveryheader | VolumeUnit | string | Unit for Volume field |
| deliveryheader | WeightUnit | string | Unit for GrossWeight field |
| deliveryheader | ActualDeliveryDateTime | timestamp | Full datetime (was only date) |
| deliveryheader | BillOfLading | string | Renamed from Billoflading |
| deliveryitem | DeliveryItemKey | string | Renamed from DeliveryItem |
| deliveryitem | GrossWeight | decimal(18,3) | Item-level weight |
| deliveryitem | GrossWeightUnit | string | Unit for item weight |
| deliveryitem | GrossVolumeUnit | string | Unit for item volume |
| deliveryitem | SalesOrderKey | string | Renamed from SalesOrderNumber |
| deliveryitem | ItemCategoryKey | string | Delivery item category |
| shipmentheader | ShipmentEndStatus | string | Completion status |
| shipmentheader | ShipmentTypeDesc | string | Type description text |
| shipmentheader | TruckNumber | string | Vehicle identification |
| shipmentheader | ShippingType | string | Mode of transport |
| shipmentheader | ShippingTypeDesc | string | Transport mode description |
| shipmentheader | VendorAccountKey | string | Carrier/vendor link |
| shipmentheader | TripStartDate | date | Transport start date |
| shipmentheader | TripEndDate | date | Transport end date |

---

## Data Quality Improvements

The Logistics project added significant data quality testing not present in the pre-project:

| Test Type | Count | Details |
|-----------|-------|---------|
| `unique` | 6 | On primary keys of header tables |
| `not_null` | 18 | On all key columns with 3-day freshness window |
| `relationships` | 7 | Foreign key validation between header/item/line tables |
| `accepted_values` | 1 | ProcessingStatus in ['A','B','C'] |
| `unique_combination_of_columns` | 6 | Composite keys on item/line tables |
| **Freshness window** | All | `where: "__UpdateTimestamp > date_add(current_timestamp(), -3)"` |

---

## Naming Convention Changes

| Aspect | Pre-project (Supply Chain) | Current (Logistics) |
|--------|---------------------------|---------------------|
| Alias prefix | `supplychain_sapecc_` | `logistics_sapecc_` |
| Table naming | Generic (salesheader, salesitem) | Specific (salesorder, salesorderitem) |
| Column naming | SAP-close (SalesDocumentKey) | Domain-clear (SalesOrderKey) |
| Version strategy | Multiple versions with excludes | Single latest version |
| Contract enforcement | Mixed (some missing) | All tables have `contract.enforced: true` |

---

## Pre-project Tables NOT Carried Over (51 tables)

These Supply Chain tables remain in the pre-project schema but are not part of the Logistics domain:

<details>
<summary>Click to expand full list</summary>

1. s_sapecc_quotafileheader
2. s_sapecc_itemcatalog
3. s_sapecc_quotafileitem
4. s_sapecc_tasklistheader
5. s_sapecc_tasklistoperation
6. s_sapecc_productdocumentsegment
7. s_sapecc_productpricinggroupdesc
8. s_sapecc_manugisticsinfostructure
9. s_sapecc_productionfamily
10. s_sapecc_materialvendorstock
11. s_sapecc_manugisticsopensubcontract
12. s_sapecc_materialstoragelocationdetails
13. s_sapecc_materialmrpfirmingdetails
14. s_sapecc_purchasinginforecord
15. s_sapecc_purchasinginforecordorganizationdetails
16. s_sapecc_salesheader (replaced by salesorder)
17. s_sapecc_salesitem (replaced by salesorderitem)
18. s_sapecc_salesitemschedulelines (replaced by salesorderscheduleline)
19. s_sapecc_schedulelines
20. s_sapecc_purchasingheader
21. s_sapecc_purchasingitem
22. s_sapecc_asncommunication
23. s_sapecc_purchasingpartnerroles
24. s_sapecc_purchasingitemshippingdetails
25. s_sapecc_tasklistoperationselection
26. s_sapecc_salesstatus (replaced by salesorderstatus)
27. s_sapecc_batchstocks
28. s_sapecc_inspectionlotrecords
29. s_sapecc_vendorstocks
30. s_sapecc_salesflow
31. s_sapecc_salesitemstatus
32. s_sapecc_vendorconfirmations
33. s_sapecc_carrier
34. s_sapecc_carrierix
35. s_sapecc_inbounddeliveries
36. s_sapecc_intermediatedatafiles
37. s_sapecc_locationcustomizing
38. s_sapecc_salesorgshippingtype
39. s_sapecc_productionorderheader
40. s_sapecc_productionorderitem
41. s_sapecc_order
42. s_sapecc_individualobjectstatus
43. s_sapecc_purchasingtype
44. s_sapecc_headermaterialdocument
45. s_sapecc_historypurchasingdocument
46. s_sapecc_recommendedshipmentsdata
47. s_sapecc_orderallocation
48. s_sapecc_specialprocurement
49. s_sapecc_handlingunitheader
50. s_sapecc_indexstocktransportordersmaterial
51. s_sapecc_factorycalendar
52. s_sapecc_independentrequirementsmaterial
53. s_sapecc_independentrequirementsdata

</details>
