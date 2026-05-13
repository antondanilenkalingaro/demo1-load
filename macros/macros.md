# Macros - Logistics Domain

Project-level macros overriding dbt default behavior or providing domain-specific functionality.

All macros in this directory are **required by EDP framework** unless marked as domain-specific.

## Macro Reference

### generate_schema_name

| Property | Value |
|----------|-------|
| File | `generate_schema_name.sql` |
| Type | dbt override |
| Required by | EDP framework (all projects) |

Overrides dbt default schema name generation. Instead of concatenating `target.schema` with `custom_schema_name` (dbt default: `<target_schema>_<custom_schema>`), returns only the `custom_schema_name` as the target schema.

When no custom schema is defined, falls back to `target.schema`.

**Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `custom_schema_name` | string | Schema name from model config (`schema` property) |
| `node` | object | dbt node object (not used in this implementation) |

### databricks__create_view_as

| Property | Value |
|----------|-------|
| File | `databricks__create_view_as.sql` |
| Type | dbt-databricks adapter override |
| Required by | EDP framework (all projects) |

Overrides the Databricks adapter view creation to inject EDP-specific clauses:

- **Column comments** via `edp_core.view_column_comment_clause()` from `edp_metadata` catalog
- **View comments** via `edp_core.view_comment_clause()` from `edp_metadata` catalog
- **Contract enforcement** via `get_assert_columns_equivalent()` when contract is enabled
- **Table properties** via `tblproperties_clause()`

**Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `relation` | relation | dbt relation object (target view) |
| `sql` | string | SQL query defining the view |

### apply_tags

| Property | Value |
|----------|-------|
| File | `apply_tags.sql` |
| Type | dbt override |
| Required by | EDP framework (all projects) |

Manages Unity Catalog tags on tables/views. Sets tags on relations using `ALTER` statements. Raises a compiler error if used with Hive Metastore (tags are Unity Catalog only).

Unset tags functionality is currently not in use (logged as `[WELLA_INFO]`).

**Parameters**:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `relation` | relation | (required) | dbt relation object |
| `set_tags` | dict | (required) | Tags to set on the relation |
| `unset_tags` | list | `[]` | Tags to remove (currently not in use) |

### fetch_column_masks

| Property | Value |
|----------|-------|
| File | `fetch_column_masks.sql` |
| Type | dbt override |
| Required by | EDP framework (all projects) |

Placeholder override for column mask fetching. Currently not in use (logged as `[WELLA_INFO]`). Returns an empty result set.

Raises a compiler error if called on Hive Metastore (column masks are Unity Catalog only).

**Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `relation` | relation | dbt relation object |
