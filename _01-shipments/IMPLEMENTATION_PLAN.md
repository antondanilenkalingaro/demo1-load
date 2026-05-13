# Gold Layer Implementation Plan - Logistics Domain

## 1. Objective
Implement the first batch of Gold layer models (Dimensions) based on the Silver models from Batch 2.

## 2. Scope
The following Gold models will be implemented:
- `g_sap_transporter_v1` (from `s_sapecc_vendormaster_v1`)
- `g_sap_route_v1` (from `s_sapecc_routemaster_v1`)
- `g_sap_shippingpoint_v1` (from `s_sapecc_shippingpointdesc_v1`)
- `g_sap_shipmentstage_v1` (from `s_sapecc_shipmentstage_v1`)

## 3. Implementation Steps

### Phase 1: Research & Verification
- **MCP Inspection**: Use dbt MCP Server to check existing Gold models in `edp_masterdata` and `edp_supplychain` for naming patterns and surrogate key logic.
- **Contract Review**: Verify columns and data types in Silver models to ensure they match Gold requirements.

### Phase 2: Development
- **SQL Models**:
    - Apply `materialized='incremental'` with `merge` strategy.
    - Implement Liquid Clustering (`liquid_clustered_by`).
    - Add ELT columns (`__ArrivedDate` if available, `__CreateTimestamp`, `__UpdateTimestamp`).
    - Use CamelCase for all columns.
    - Generate Surrogate Keys using `{{ dbt_utils.generate_surrogate_key(...) }}`.
- **YAML Configuration**:
    - Define models in `models/gold/logistics/g_logistics.yml`.
    - Enable `contract: true` at the model level.
    - Add mandatory tests (`unique`, `not_null` for PKs).
    - Add `alias` in the version block (e.g., `logistics_g_sap_transporter_v1`).

### Phase 3: Validation
- **dbt Cloud**: Push changes to feature branch and trigger dbt Cloud run.
- **Data Quality**: Verify row counts and column distributions.

## 4. Technical Standards
- **Leading commas** in SELECT lists.
- **No inline comments** in SQL or YAML.
- **No redundant CTEs** (no `final` wrapper).
- **CamelCase** naming for all attributes.
- **Explicit column listing** in the final SELECT.

## 5. Timeline & Deliverables
- [ ] Gold SQL models for Batch 2
- [ ] Updated YAML documentation with contracts
- [ ] Documentation update in `PROJECT_STATUS.md`
