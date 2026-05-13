# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

dbt project (`edp_logistics`) for Wella's logistics analytics domain, built on Databricks (Unity Catalog) via dbt Cloud. Models SAP ECC shipment and delivery data into a star schema exposing OTD, OTIF, and truck fill-rate KPIs.

## Common Commands

```bash
# Full build (all layers)
dbt build

# Run / test by model name
dbt run -s g_sap_salesorders
dbt test -s g_sap_salesorders

# Run a full layer
dbt run -s tag:silver
dbt run -s tag:gold

# Exclude deprecated (v<N>) models (use in dev)
dbt run --selector exclude_old_versions

# Seed reference data
dbt seed -s trucktype

# Source freshness check
dbt source freshness
```

There is no local linting or formatting command. Schema contracts (dbt `contract: enforced: true`) on Silver and Gold act as the build-time type checks.

## Architecture

**Three-layer medallion: Bronze → Silver → Gold**

| Layer | Schema | Materialisation | Source |
|-------|--------|-----------------|--------|
| Bronze | `bronze` | Source definitions only (Fivetran HVR loads) | SAP ECC via `edp_masterdata` and `edp_supplychain` connectors |
| Silver | `silver` | `incremental` + `merge`, Delta Lake, contracts enforced | 16 SAP ECC models + 1 seed-based (`s_custom_trucktype`) |
| Gold | `gold` | `table`, Delta Lake, contracts enforced | 8 dimensions + 3 facts |

**Gold star schema**

- Dims: `dTransporter`, `dRoute`, `dShipment`, `dSalesOrder`, `dShipmentLocation`, `dSalesOrderLocation`, `dDestinationAddress`, `dTruckType`
- Facts: `fDeliveryDetails` (item-level OTD/IF/OTIF), `fShipments` (fill rates), `fSalesOrders` (aggregated KPIs)
- All Gold tables use CamelCase column names and have Unity Catalog aliases like `Logistics_dTransporter_v1`

**Cross-project dependencies** (declared in `dependencies.yml`):

- `edp_masterdata` — provides `g_sap_customer` (CustomerIX), `g_sap_product` (MaterialIX), `g_md_country` (geo hierarchy), `g_md_date` (date validation)
- `edp_supplychain` — shares Bronze tables only; its Silver models are not accessible

## Key Conventions

**Naming**
- Bronze identifiers: `md_sapecc_*` (master data) or `supplychain_sapecc_*` (transactional)
- Silver models: `s_sapecc_*` or `s_custom_*`
- Gold models: `g_sap_*`

**SAP-specific patterns used throughout Silver**
- Leading-zero stripping: `regexp_replace(trim(col), '^[0]*', '')`
- Date parsing from SAP YYMMDD format: `to_date(col, 'yyyyMMdd')`
- Client filter on every model: `WHERE MANDT = '400'`
- Null normalisation macro: `{{ edp_core.empty_string_to_null('col') }}`
- Surrogate keys: `{{ dbt_utils.generate_surrogate_key(['col1', 'col2']) }}`
- Incremental merge key: `__UpdateTimestamp` (Fivetran HVR column)

**Contracts**
All Silver and Gold models enforce column-level contracts in their YAML files (`s_sapecc.yml`, `s_custom.yml`, `g_sap.yml`). Adding or renaming columns requires updating the corresponding YAML contract.

**Post-hooks (applied via `edp_core` package)**
Silver: `ANALYZE`, `VACUUM`, `SCHEDULE_TAG`, `ADD_COLUMNS_COMMENTS`, `VERSION_TAG`, `OWNER`
Gold: all of the above plus `EDP_SU_GRANT`, `PRE/POST_COLUMN_MASKING`, `PRE/POST_RLS_FILTERING`

## Package Dependencies

- **`dbt_utils` 1.3.0** — surrogate keys, utilities
- **`edp_core` v7.2.2** — EDP framework macros, hooks, UDFs (from internal Azure DevOps package registry)

## Branching & Deployment

| Branch | Environment |
|--------|-------------|
| `feature/*` | local / PR |
| `develop` | DEV (auto-deploy via Azure DevOps pipeline) |
| `release` | UAT |
| `master` | PROD |

The Azure DevOps pipeline (`DevOps/azure-pipelines.yml`) triggers on `develop`, promotes to UAT and PROD with manual approvals, and uses a numeric build number as the version tag.

## Project Documents

Business requirements and source-to-target mappings live in `_01-shipments/`:
- `BRD_Logistics_Shipments_v0.1.docx` — dimensional model spec, KPI definitions
- `STTM_Logistics_v2.0.docx` — column-level derivation logic for all Silver and Gold fields
- `PROJECT_STATUS.md` — model inventory and BRD coverage matrix
