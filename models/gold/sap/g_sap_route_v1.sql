{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['RouteId']
    ,merge_update_columns=['RouteKey', 'RouteDesc', 'TransitDur', 'TravelDur', 'Distance', 'ShippingType', 'VendorAccountKey', 'AllowedWeight', 'AllowedWeightUnit', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
select
    {{ dbt_utils.generate_surrogate_key(['rout.RouteKey']) }} as RouteId
    ,rout.RouteKey
    ,rout.RouteDesc
    ,rout.TransitDur
    ,rout.TravelDur
    ,rout.Distance
    ,rout.ShippingType
    ,rout.VendorAccountKey
    ,rout.AllowedWeight
    ,rout.AllowedWeightUnit
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from {{ ref('s_sapecc_routemaster') }} rout
{% if is_incremental() %}
where rout.__UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
{% endif %}
