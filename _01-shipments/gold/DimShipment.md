# Synthetic Data Generation Specification: Shipment Header

This document specifies the schema and rules for generating synthetic data for "Shipment Header" records. It can be used as an input for a data generation program. 

---

## Global Generation Parameters

* **Total Records to Generate:** 200

---

## Entity: Shipment Header

### Description
Represents the main header information for a shipment, including unique identifiers for the shipment and the associated truck.

### Fields

| Field Name    | Data Type | Generation Rule / Format                                           | Constraints                                           |
|:--------------|:----------|:-------------------------------------------------------------------|:------------------------------------------------------|
| `ShipmentKey` | Integer   | Sequential unique number, starting from 1                          | Must be unique. Auto-increment.                       |
| `ShipmentNo`  | String    | 10 characters. Format: `XXXX999999` (4 uppercase letters, 6 digits) | Must be unique. Letters (A-Z), Digits (0-9).          |
| `TruckNo`     | String    | Random string with specific pattern: `XX-XXX-99999` (2 uppercase letters, 3 uppercase letters, 5 digits) | Should be random. Letters (A-Z), Digits (0-9).        |

### Generation Notes

* **`ShipmentNo` Format:**
    * The first four characters (`XXXX`) should be randomly generated uppercase letters.
    * The last six characters (`999999`) should be sequential or randomly generated digits, ensuring **uniqueness** for the combined 10-character string across all 200 records.
* **`TruckNo` Format:**
    * The first two characters (`XX`) should be randomly generated uppercase letters.
    * The next three characters (`XXX`) should be randomly generated uppercase letters.
    * The last five characters (`99999`) should be randomly generated digits.
    * `TruckNo` values **do not need to be unique**, as multiple shipments can use the same truck over time. For this specification, only `ShipmentKey` and `ShipmentNo` are strictly unique.
