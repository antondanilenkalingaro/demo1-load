{% macro fetch_column_masks(relation) -%}
    {% if relation.is_hive_metastore() %}
        {{ exceptions.raise_compiler_error("Column masks are not supported for Hive Metastore") }}
    {%- endif %}
    {{ log("[WELLA_INFO] Fetching column masks macro is not in use.") }}
    {% set rows = [] %}
    {% call statement('fetch_column_masks', fetch_result=True) %}
        select
            '' as column_name
            , '' as mask_name
            , '' as using_columns
        where 1 = 0
    {% endcall %}
    {% do return(load_result('fetch_column_masks').table) %}
{%- endmacro -%}
