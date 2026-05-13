{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['ShipmentKey', 'StageKey']
    ,merge_update_columns=['StageType', 'StageSequence', 'Route', 'ShippingType', 'PlannedDepartureDate', 'PlannedDepartureTime', 'ActualDepartureDate', 'ActualDepartureTime', 'PlannedArrivalDate', 'PlannedArrivalTime', 'ActualArrivalDate', 'ActualArrivalTime', 'VendorAccountKey', 'Distance', 'TravelDur', 'DepartureShippingPoint', 'ArrivalShippingPoint', 'ArrivalAddressKey', 'RecordCreateDate', 'RecordChangeDate', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'vtts')) }}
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
            ,partition_by='TKNUM, TSNUM'
            ,order_by='to_date(AEDAT, "yyyyMMdd") desc'
            ,columns=['*']
        )
    }}
)
select
    ltrim('0', vtts.TKNUM) as ShipmentKey
    ,ltrim('0', vtts.TSNUM) as StageKey
    ,vtts.TSTYP as StageType
    ,vtts.TSRFO as StageSequence
    ,vtts.ROUTE as Route
    ,vtts.VSART as ShippingType
    ,to_date(vtts.DPTBG, 'yyyyMMdd') as PlannedDepartureDate
    ,vtts.UPTBG as PlannedDepartureTime
    ,to_date(vtts.DATBG, 'yyyyMMdd') as ActualDepartureDate
    ,vtts.UATBG as ActualDepartureTime
    ,to_date(vtts.DPTEN, 'yyyyMMdd') as PlannedArrivalDate
    ,vtts.UPTEN as PlannedArrivalTime
    ,to_date(vtts.DATEN, 'yyyyMMdd') as ActualArrivalDate
    ,vtts.UATEN as ActualArrivalTime
    ,ltrim('0', vtts.TDLNR) as VendorAccountKey
    ,cast(vtts.DISTZ as decimal(18,3)) as Distance
    ,cast(vtts.FAHZTD as long) as TravelDur
    ,vtts.VSTEL as DepartureShippingPoint
    ,vtts.VSTEZ as ArrivalShippingPoint
    ,ltrim('0', vtts.ADRNZ) as ArrivalAddressKey
    ,to_date(vtts.ERDAT, 'yyyyMMdd') as RecordCreateDate
    ,to_date(vtts.AEDAT, 'yyyyMMdd') as RecordChangeDate
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated vtts
