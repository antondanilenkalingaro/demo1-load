# Plan: Gold Dimension `g_sap_location` (dLocation)

## Context
BRD (STTM 30.2) defines DimLocation - ~20 locations (5 cities x 4 countries). Grain = Shipping Point enriched with address data via full SAP hierarchy. No seed CSV needed — all tables available in bronze.

## Bronze sources (all exist in edp_prod.bronze)
| Table | Identifier | Purpose | Status |
|-------|-----------|---------|--------|
| ADRC | `md_sapecc_adrc` | Address master (City, PostalCode, Country, State, Street) | exists in edp_masterdata |
| TVSWZ | `md_sapecc_tvswz` | Shipping Point → Plant mapping | exists in edp_masterdata |
| T001W | `md_sapecc_t001w` | Plant → Address Number mapping | exists in edp_masterdata |
| TVSTT | `md_sapecc_tvstt` | Shipping Point descriptions | already in our sapecc.yml |

All 3 new sources need to be added to OUR `sapecc.yml` (pointing to existing md_sapecc_* identifiers in bronze).

## Cross-project ref
| Project | Model | Join Column | Used For |
|---------|-------|-------------|----------|
| edp_masterdata | `g_md_country` | CountryCodeISO2 | Country name, SubHub, Hub, Region, SuperRegion |

Ref: `{{ ref('edp_masterdata', 'g_md_country') }}` (unpinned — uses latest)
Joined directly in final SELECT (no CTE — lesson #50).

## Why our own s_sapecc_address
edp_masterdata's `s_sapecc_address` lacks `PostalCode` (POST_CODE1). We need it for dLocation. Creating our own minimal version.

## Join chain
```
s_sapecc_shippingpointdesc (TVSTT, LanguageKey='E')
  → s_sapecc_shippingpointplant (TVSWZ)  ShippingPointKey → PlantKey
  → s_sapecc_plantmaster (T001W)  PlantKey → AddressKey
  → s_sapecc_address (ADRC, OUR OWN)  AddressKey → City, PostalCode, State, CountryKey
  → g_md_country (edp_masterdata, DIRECT JOIN)  CountryKey = CountryCodeISO2 → denormalized geo
```

## Files to create/modify (8)

| # | File | Action |
|---|------|--------|
| 1 | `models/bronze/sapecc.yml` | MODIFY - add adrc, tvswz, t001w sources (config: wrapper) |
| 2 | `models/silver/sapecc/s_sapecc_address_v1.sql` | NEW |
| 3 | `models/silver/sapecc/s_sapecc_shippingpointplant_v1.sql` | NEW |
| 4 | `models/silver/sapecc/s_sapecc_plantmaster_v1.sql` | NEW |
| 5 | `models/silver/sapecc/s_sapecc.yml` | MODIFY - add 3 new silver contracts |
| 6 | `models/gold/sap/g_sap_location_v1.sql` | NEW |
| 7 | `models/gold/sap/g_sap.yml` | MODIFY - add g_sap_location contract |
| 8 | `dependencies.yml` | CHECK - g_md_country may need edp_masterdata (already listed) |

## Silver models (3 new)

### s_sapecc_address (ADRC)
| Column | Source | Type |
|--------|--------|------|
| AddressKey | ltrim('0', ADDRNUMBER) | string |
| Name | NAME1 | string |
| PostalCode | POST_CODE1 | string |
| City | CITY1 | string |
| Street | STREET | string |
| HouseNumber | HOUSE_NUM1 | string |
| CountryKey | COUNTRY | string |
| State | REGION | string |
| __CreateTimestamp | current_timestamp() | timestamp |
| __UpdateTimestamp | current_timestamp() | timestamp |

Config: incremental, merge, unique_key=['AddressKey']
Deduplicate: partition_by='ADDRNUMBER', order_by='__UpdateTimestamp desc'
Filter: MANDT = '400'

### s_sapecc_shippingpointplant (TVSWZ)
| Column | Source | Type |
|--------|--------|------|
| ShippingPointKey | VSTEL | string |
| PlantKey | WERKS | string |
| __CreateTimestamp | current_timestamp() | timestamp |
| __UpdateTimestamp | current_timestamp() | timestamp |

Config: incremental, merge, unique_key=['ShippingPointKey', 'PlantKey']
Deduplicate: partition_by='VSTEL, WERKS', order_by='__UpdateTimestamp desc'
Filter: MANDT = '400'

### s_sapecc_plantmaster (T001W)
| Column | Source | Type |
|--------|--------|------|
| PlantKey | WERKS | string |
| PlantName | NAME1 | string |
| AddressKey | ltrim('0', ADRNR) | string |
| __CreateTimestamp | current_timestamp() | timestamp |
| __UpdateTimestamp | current_timestamp() | timestamp |

Config: incremental, merge, unique_key=['PlantKey']
Deduplicate: partition_by='WERKS', order_by='__UpdateTimestamp desc'
Filter: MANDT = '400'

## Gold model: g_sap_location_v1.sql

Config: incremental, merge, delta, unique_key=['LocationId']
NO liquid_clustered_by (only ~20 rows, lesson #49)

### CTEs
```
CTE shipping_points: s_sapecc_shippingpointdesc WHERE LanguageKey = 'E' (+ incremental filter)
CTE plant_mapping: s_sapecc_shippingpointplant (select *)
CTE plant_data: s_sapecc_plantmaster (select *)
CTE address_data: s_sapecc_address (select *)
```

g_md_country joined DIRECTLY in final SELECT (no CTE — lesson #50)

### Final SELECT columns (14)
| # | Column | Source | Type |
|---|--------|--------|------|
| 1 | LocationId | surrogate_key(['shpt.ShippingPointKey']) | string |
| 2 | LocationKey | shpt.ShippingPointKey | string |
| 3 | LocationName | shpt.ShippingPointDesc | string |
| 4 | City | addr.City | string |
| 5 | PostalCode | addr.PostalCode | string |
| 6 | State | addr.State | string |
| 7 | CountryKey | addr.CountryKey | string |
| 8 | Country | ctry.Country | string |
| 9 | SubHub | ctry.SubHub | string |
| 10 | Hub | ctry.Hub | string |
| 11 | Region | ctry.Region | string |
| 12 | SuperRegion | ctry.SuperRegion | string |
| 13 | __CreateTimestamp | current_timestamp() | timestamp |
| 14 | __UpdateTimestamp | current_timestamp() | timestamp |

### Joins
```sql
from shipping_points shpt
left join plant_mapping plmp
    on shpt.ShippingPointKey = plmp.ShippingPointKey
left join plant_data plnt
    on plmp.PlantKey = plnt.PlantKey
left join address_data addr
    on plnt.AddressKey = addr.AddressKey
left join {{ ref('edp_masterdata', 'g_md_country') }} ctry
    on addr.CountryKey = ctry.CountryCodeISO2
```

## YAML contract (g_sap.yml)

| Column | Type | Tests |
|--------|------|-------|
| LocationId | string | unique, not_null (constraint + data_test with where) |
| LocationKey | string | not_null, relationships → s_sapecc_shippingpointdesc (arguments: format, severity: warn) |
| LocationName | string | - |
| City | string | - |
| PostalCode | string | - |
| State | string | - |
| CountryKey | string | - |
| Country | string | - |
| SubHub | string | - |
| Hub | string | - |
| Region | string | - |
| SuperRegion | string | - |
| __CreateTimestamp | timestamp | not_null (constraint + data_test with where) |
| __UpdateTimestamp | timestamp | not_null (constraint + data_test with where) |

Alias: `Logistics_dLocation_v1`

## Decisions resolved
- **GlobalRegion** → Denormalize SubHub/Hub/Region/SuperRegion from g_md_country into dLocation (~20 rows, no need for FK-only approach)
- **liquid_clustered_by** → None (only ~20 rows, lesson #49)
- **TVSWZ unique_key** → Composite ['ShippingPointKey', 'PlantKey'] (one shipping point can map to multiple plants)
- **Cross-ref CTE** → Join g_md_country directly, no CTE (lesson #50)
- **Test format** → Use arguments: for relationships tests (lesson #52)
- **Source config** → Use config: wrapper for tags/meta (lesson #51)

## Out of scope
- Mapping 30.2.2 (Sales Order Location via VBPA) - VBPA not in DB

## Steps

- [ ] 1. Create feature branch `feature/gold-location-dimension`
- [ ] 2. Add adrc, tvswz, t001w to `models/bronze/sapecc.yml` (with config: wrapper)
- [ ] 3. Create 3 silver models + contracts in s_sapecc.yml
- [ ] 4. Create gold SQL `g_sap_location_v1.sql`
- [ ] 5. Update gold YAML `g_sap.yml` (arguments: format for relationships)
- [ ] 6. Validate: dbt show / compile + self-review vs EDP standards
- [ ] 7. Commit + push + dbt Cloud test
- [ ] 8. PR to master

## Verification
- `dbt test --select source:sapecc` (new sources)
- `dbt run --select s_sapecc_address s_sapecc_shippingpointplant s_sapecc_plantmaster g_sap_location`
- `dbt test --select g_sap_location`
- Self-review: leading commas, CamelCase, no comments, no blank lines between CTEs, arguments: in relationships
