# Synthetic Data Generation Specification: Location Dimension

This document specifies the schema and rules for generating synthetic data for "Location Master". It can be used as an input for a data generation program.

## Global Generation Parameters 

* **Total Records to Generate:** 20

## Entity: Location Dimension

### Description
Represents master data for various locations, primarily focusing on European cities and their associated geographical details.

### Fields

| Field Name     | Data Type | Generation Rule / Format                                         | Constraints                                                    |
|:---------------|:----------|:-----------------------------------------------------------------|:---------------------------------------------------------------|
| `LocationKey`  | Integer   | Sequential unique number, starting from 1                        | Must be unique. Auto-increment.                                |
| `LocationID`   | String    | 8 characters. Format: `XXXX9999` (4 uppercase letters, 4 digits) | Must be unique. Letters (A-Z), Digits (0-9).                   |
| `LocationName` | String    | Unique string depicting a location from any European City       | Must be unique. Should be a recognizable European city name.   |
| `City`         | String    | City name                                                        | Must be one of the specified cities (5 from UK, 5 from France, 5 from Germany, 5 from Italy). |
| `State`        | String    | State/Province name corresponding to the `City`                  | Must be geographically accurate for the generated `City`.      |
| `Country`      | String    | Country name corresponding to the `City`                         | Must be geographically accurate for the generated `City`.      |
| `GlobalRegion` | String    | Continent name corresponding to the `Country`                    | Must be "Europe".                                              |
| `PostalCode`   | String    | Postal code corresponding to the `City`                          | Must be a plausible postal code format for the generated `City` and `Country`. |

### Generation Notes

* **`LocationID` Format:**
    * The first four characters (`XXXX`) should be randomly generated uppercase letters.
    * The last four characters (`9999`) should be sequential or randomly generated digits, ensuring uniqueness for the combined 8-character string.
* **`LocationName`:** For simplicity, `LocationName` can often be the same as `City` for a master data table, or it can be a slightly more descriptive version (e.g., "London Main Office"). Ensure uniqueness.
* **`City` Generation:** The generator must select 5 unique cities from each of the specified countries:
    * **UK:** (e.g., London, Manchester, Edinburgh, Cardiff, Belfast)
    * **France:** (e.g., Paris, Lyon, Marseille, Nice, Bordeaux)
    * **Germany:** (e.g., Berlin, Munich, Hamburg, Frankfurt, Cologne)
    * **Italy:** (e.g., Rome, Milan, Naples, Florence, Venice)
    * Ensure a diverse selection within each country.
* **`State`/`Country`/`GlobalRegion` Mapping:** These fields **must** be consistent with the `City` generated. For example, if "London" is chosen as the `City`, then `State` should be "England" (or "Greater London"), `Country` should be "United Kingdom", and `GlobalRegion` should be "Europe".
* **`PostalCode` Generation:** Generate a plausible postal code format specific to the `City` and `Country`. For example:
    * UK: `NN NNN` or `NNN NNN` (e.g., "SW1A 0AA", "M1 1AE")
    * France: `99999` (e.g., "75001", "69001")
    * Germany: `99999` (e.g., "10115", "80331")
    * Italy: `99999` (e.g., "00187", "20121")
* **Total Records:** The total number of records will be 20 (5 cities * 4 countries). Ensure each `LocationKey`, `LocationID`, and `LocationName` is unique across these 20 records.