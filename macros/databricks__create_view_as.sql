{% macro databricks__create_view_as(relation, sql) -%}
  create or replace view {{ relation }}
    ({{ edp_core.view_column_comment_clause(sql) }})
    {{ edp_core.view_comment_clause() }}
  {%- set contract_config = config.get('contract') -%}
  {% if contract_config and contract_config.enforced %}
    {{ get_assert_columns_equivalent(sql) }}
  {%- endif %}
  {{ tblproperties_clause() }}
  as
    {{ sql }}
{% endmacro %}