# Synthetic Data Generation Specification: Transporter Dimension

This document specifies the schema and rules for generating synthetic data for "Transporter Details". It can be used as an input for a data generation program. 

## Global Generation Parameters

* **Total Records to Generate:** 50

## Entity: Transporter Dimension

### Description
Represents details of a transportation company operating primarily in the European region.

### Fields

| Field Name     | Data Type | Generation Rule / Format                                         | Constraints                                                    |
|:---------------|:----------|:-----------------------------------------------------------------|:---------------------------------------------------------------|
| `TransporterKey` | Integer   | Sequential unique number, starting from 1                        | Must be unique. Auto-increment.                                |
| `TransporterID`  | String    | 10 characters. Format: `XXXX999999` (4 uppercase letters, 6 digits) | Must be unique. Letters (A-Z), Digits (0-9).                   |
| `TransporterName`| String    | Unique name of a transportation company                          | Must be unique. Should suggest a European origin or operation. |

### Generation Notes

* **`TransporterID` Format:**
    * The first four characters (`XXXX`) should be randomly generated uppercase letters.
    * The last six characters (`999999`) should be sequential or randomly generated digits, ensuring uniqueness for the combined 10-character string. A sequential approach for digits after a random letter prefix is recommended to aid uniqueness across records.
* **`TransporterName` Uniqueness:** Ensure each generated `TransporterName` is distinct across all 50 records.
* **`TransporterName` European Context:** The names should sound plausible for a transportation company based in or operating extensively within Europe (e.g., "Nordic Logistics", "Alpine Freight", "EuroRoute Carriers", etc.). This can be achieved by using a predefined list of European-sounding prefixes/suffixes or by combining common transportation terms with European geographical/cultural references.