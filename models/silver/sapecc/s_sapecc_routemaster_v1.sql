{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['RouteKey']
    ,merge_update_columns=['TransitDur', 'TravelDur', 'Distance', 'RouteDesc', 'ShippingType', 'VendorAccountKey', 'AllowedWeight', 'AllowedWeightUnit', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'tvro')) }}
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
            ,partition_by='ROUTE'
            ,order_by='__UpdateTimestamp desc'
            ,columns=['*']
        )
    }}
)
select
    tvro.ROUTE as RouteKey
    ,cast(tvro.TRAZTD as long) as TransitDur
    ,cast(tvro.FAHZTD as long) as TravelDur
    ,cast(tvro.DISTZ as decimal(18,3)) as Distance
    ,tvro.ROUTID as RouteDesc
    ,tvro.VSART as ShippingType
    ,ltrim('0', tvro.TDLNR) as VendorAccountKey
    ,cast(tvro.ALLOWED_TWGT as decimal(18,3)) as AllowedWeight
    ,tvro.ALLOWED_UOM as AllowedWeightUnit
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated tvro
