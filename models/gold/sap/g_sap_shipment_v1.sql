{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['ShipmentId']
    ,merge_update_columns=['ShipmentKey', 'RecordCreateDate', 'RecordChangeDate', 'ShipmentCompletionType', 'ShipmentEndStatus', 'ShipmentType', 'ShipmentTypeDesc', 'ShipmentRoute', 'TruckNumber', 'ShippingType', 'ShippingTypeDesc', 'VendorAccountKey', 'TripStartDate', 'TripEndDate', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
select
    {{ dbt_utils.generate_surrogate_key(['shpm.ShipmentKey']) }} as ShipmentId
    ,shpm.ShipmentKey
    ,shpm.RecordCreateDate
    ,shpm.RecordChangeDate
    ,shpm.ShipmentCompletionType
    ,shpm.ShipmentEndStatus
    ,shpm.ShipmentType
    ,shpm.ShipmentTypeDesc
    ,shpm.ShipmentRoute
    ,shpm.TruckNumber
    ,shpm.ShippingType
    ,shpm.ShippingTypeDesc
    ,shpm.VendorAccountKey
    ,shpm.TripStartDate
    ,shpm.TripEndDate
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from {{ ref('s_sapecc_shipmentheader') }} shpm
where shpm.ShipmentEndStatus = 'X'
{% if is_incremental() %}
    and shpm.__UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
{% endif %}
