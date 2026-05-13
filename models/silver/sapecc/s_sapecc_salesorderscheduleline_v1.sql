{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderKey', 'SalesOrderItemKey', 'ScheduledLine']
    ,merge_update_columns=['LoadingDate', 'ConfirmedDeliveryDateTime', 'ConfirmedQty', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation = source('sapecc', 'vbep')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where MANDT = '400'
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
select
    regexp_replace(trim(vbep.VBELN), '^[0]*', '') as SalesOrderKey
    ,regexp_replace(trim(vbep.POSNR), '^[0]*', '') as SalesOrderItemKey
    ,regexp_replace(trim(vbep.ETENR), '^[0]*', '') as ScheduledLine
    ,to_date(vbep.LDDAT, 'yyyyMMdd') as LoadingDate
    ,to_timestamp(vbep.EDATU, 'yyyyMMdd') as ConfirmedDeliveryDateTime
    ,cast(vbep.BMENG as double) as ConfirmedQty
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_pre_filtered vbep
