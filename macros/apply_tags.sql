{% macro apply_tags(relation, set_tags, unset_tags=[]) -%}
  {%- if (set_tags or unset_tags) and relation.is_hive_metastore() -%}
    {{ exceptions.raise_compiler_error("Tags are only supported for Unity Catalog") }}
  {%- endif -%}
  {%- if set_tags %}
    {%- call statement('set_tags') -%}
       {{ alter_set_tags(relation, set_tags) }}
    {%- endcall -%}
  {%- endif %}
  {%- if unset_tags %}
    {{ log("[WELLA_INFO] Unset tags dbt macro is not in use.") }}
  {%- endif %}
{%- endmacro -%}