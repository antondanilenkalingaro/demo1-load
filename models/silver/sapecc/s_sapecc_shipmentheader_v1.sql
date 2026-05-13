{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['ShipmentKey']
    ,merge_update_columns=['RecordCreateDate', 'RecordChangeDate', 'ShipmentCompletionType', 'ShipmentEndStatus', 'ShipmentType', 'ShipmentTypeDesc', 'ShipmentRoute', 'TruckNumber', 'ShippingType', 'ShippingTypeDesc', 'VendorAccountKey', 'TripStartDate', 'TripEndDate', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'vttk')) }}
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
            ,partition_by='TKNUM'
            ,order_by='to_date(AEDAT, "yyyyMMdd") desc'
            ,columns=['*']
        )
    }}
)
select
    ltrim('0', vttk.TKNUM) as ShipmentKey
    ,to_date(vttk.ERDAT, 'yyyyMMdd') as RecordCreateDate
    ,to_date(vttk.AEDAT, 'yyyyMMdd') as RecordChangeDate
    ,vttk.ABFER as ShipmentCompletionType
    ,vttk.STTEN as ShipmentEndStatus
    ,vttk.SHTYP as ShipmentType
    ,case vttk.SHTYP
        when '0003' then 'Collective Shipment'
        when 'Z002' then 'Collect Shipment'
        when 'Z003' then 'Pre-Paid Shipment'
        when 'Z004' then 'Inbound shipment'
        when 'Z006' then 'Outbound shipment'
        when 'Z007' then 'Ops + Comm.IC MTS'
    end as ShipmentTypeDesc
    ,vttk.ROUTE as ShipmentRoute
    ,vttk.EXTI1 as TruckNumber
    ,vttk.VSART as ShippingType
    ,case vttk.VSART
        when '01' then 'Truck'
        when '04' then 'Sea'
        when 'Z3' then 'Air passenger'
        when 'Z5' then 'Air'
    end as ShippingTypeDesc
    ,ltrim('0', vttk.TDLNR) as VendorAccountKey
    ,to_date(vttk.DATBG, 'yyyyMMdd') as TripStartDate
    ,to_date(vttk.DATEN, 'yyyyMMdd') as TripEndDate
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated vttk
