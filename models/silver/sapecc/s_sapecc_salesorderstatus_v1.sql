{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesDocumentKey']
    ,merge_update_columns=['ProcessingStatus', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'vbuk')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where MANDT = '400'
    and VBELN is not null
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,bronze_deduplicated as (
    {{
        edp_core.deduplicate(
            relation='bronze_pre_filtered'
            ,partition_by='VBELN'
            ,order_by='__UpdateTimestamp desc'
            ,columns=['*']
        )
    }}
)
select
    ltrim('0', vbuk.VBELN) as SalesDocumentKey
    ,vbuk.GBSTK as ProcessingStatus
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated vbuk
