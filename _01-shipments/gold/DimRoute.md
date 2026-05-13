# Synthetic Data Generation Specification: Route Dimension

This document specifies the schema and rules for generating synthetic data for "Route Master" records. It can be used as an input for a data generation program.

---

## Global Generation Parameters 

* **Total Records to Generate:** 8

---

## Entity: Route Dimension

### Description
Represents master data for transportation routes, including unique identifiers for each route and a description of its path.

### Fields

| Field Name      | Data Type | Generation Rule / Format                                         | Constraints                                          |
|:----------------|:----------|:-----------------------------------------------------------------|:-----------------------------------------------------|
| `RouteKey`      | Integer   | Sequential unique number, starting from 1                        | Must be unique. Auto-increment.                      |
| `RouteID`       | String    | 8 characters. Format: `XXXX9999` (4 uppercase letters, 4 digits) | Must be unique. Letters (A-Z), Digits (0-9).         |
| `RouteDescription`| String    | Text describing the route's path                                 | Must follow the specified 3-component structure.     |

### Generation Notes

* **`RouteID` Format:**
    * The first four characters (`XXXX`) should be randomly generated **uppercase letters**.
    * The last four characters (`9999`) should be sequential or randomly generated **digits**, ensuring **uniqueness** for the combined 8-character string across all generated records.

* **`RouteDescription` Generation:**
    Each `RouteDescription` must consist of three components, utilizing cities derived from the `Location Master` specification (5 cities each from UK, France, Germany, Italy):

    1.  **Starting Location:** Select **one** unique city for each route from one of the four specified countries (UK, France, Germany, Italy). The generation process should cycle through these countries to ensure representation.
        * Example Cities per country:
            * **UK:** London, Manchester, Edinburgh, Cardiff, Belfast
            * **France:** Paris, Lyon, Marseille, Nice, Bordeaux
            * **Germany:** Berlin, Munich, Hamburg, Frankfurt, Cologne
            * **Italy:** Rome, Milan, Naples, Florence, Venice

    2.  **Intermediate Stops:** Select **1 or 2** unique cities from the **same country** as the `Starting Location`. These cities must be different from the `Starting Location`.

    3.  **Destination Location:** Select **one** unique city from the **same country** as the `Starting Location` and `Intermediate Stops`. This city **must be different** from both the `Starting Location` and all `Intermediate Stops` for the current route.

    **Format Example for `RouteDescription`:**
    "Starting from [Starting City], via [Intermediate City 1], [Intermediate City 2] to [Destination City]."
    (If only one intermediate city: "Starting from [Starting City], via [Intermediate City 1] to [Destination City].")

    **Example:**
    * If Starting Location is "**London**" (UK):
        * Intermediate Stops could be "**Manchester**" (UK) or "**Manchester, Edinburgh**" (UK).
        * Destination Location could be "**Cardiff**" (UK).
        * Example `RouteDescription`: "Starting from London, via Manchester, Edinburgh to Cardiff."