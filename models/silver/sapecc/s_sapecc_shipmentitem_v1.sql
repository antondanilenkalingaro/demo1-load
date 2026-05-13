{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['ShipmentKey', 'ShipmentItemKey']
    ,merge_update_columns=['DeliveryKey', 'RecordCreateDate', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'vttp')) }}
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
,bronze_deduplicated as (
    {{
        edp_core.deduplicate(
            relation='bronze_pre_filtered'
            ,partition_by='TKNUM, TPNUM'
            ,order_by='to_date(ERDAT, "yyyyMMdd") desc'
            ,columns=['*']
        )
    }}
)
select
    ltrim('0', vttp.TKNUM) as ShipmentKey
    ,cast(ltrim('0', vttp.TPNUM) as int) as ShipmentItemKey
    ,ltrim('0', vttp.VBELN) as DeliveryKey
    ,to_date(vttp.ERDAT, 'yyyyMMdd') as RecordCreateDate
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated vttp
