{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['ShipmentId']
    ,merge_update_columns=['ShipmentKey', 'TruckTypeKey', 'VendorAccountKey', 'OriginLocationKey', 'DestinationAddressKey', 'RouteKey', 'TripStartDate', 'ActualShipmentEndDate', 'TotalVolume', 'VolumeUnit', 'TotalWeight', 'WeightUnit', 'VolumeFillRate', 'WeightFillRate', 'VehicleFillRate', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with silver_shipments as (
    select
        *
        ,case ShippingType
            when '01' then 'T3'
            when '04' then 'T2'
            when 'Z3' then 'T0'
            when 'Z5' then 'T0'
            else 'T0'
        end as TruckTypeKey
    from {{ ref('s_sapecc_shipmentheader') }}
    where ShipmentEndStatus = 'X'
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
-- deliveries without VolumeUnit or WeightUnit are excluded from aggregation
,shipment_volumes as (
    select
        vttp.ShipmentKey
        ,sum(
            case likp.VolumeUnit
                when 'M3' then likp.Volume
                when 'CDM' then likp.Volume * 0.001
                when 'L' then likp.Volume * 0.001
                when 'CCM' then likp.Volume * 0.000001
                when 'MMQ' then likp.Volume * 0.000000001
            end
        ) as TotalVolume
        ,sum(
            case likp.WeightUnit
                when 'KG' then likp.GrossWeight
                when 'G' then likp.GrossWeight * 0.001
                when 'LB' then likp.GrossWeight * 0.453592
            end
        ) as TotalWeight
    from {{ ref('s_sapecc_shipmentitem') }} vttp
    inner join {{ ref('s_sapecc_deliveryheader') }} likp
        on vttp.DeliveryKey = likp.DeliveryKey
    group by vttp.ShipmentKey
)
,shipment_origin as (
    select
        ShipmentKey
        ,DepartureShippingPoint as OriginLocationKey
    from (
        select
            ShipmentKey
            ,DepartureShippingPoint
            ,row_number() over (partition by ShipmentKey order by StageSequence asc) as rn
        from {{ ref('s_sapecc_shipmentstage') }}
    ) stge
    where rn = 1
)
,shipment_destination as (
    select
        ShipmentKey
        ,ArrivalAddressKey as DestinationAddressKey
    from (
        select
            ShipmentKey
            ,ArrivalAddressKey
            ,row_number() over (partition by ShipmentKey order by StageSequence desc) as rn
        from {{ ref('s_sapecc_shipmentstage') }}
    ) stge
    where rn = 1
)
select
    {{ dbt_utils.generate_surrogate_key(['shpm.ShipmentKey']) }} as ShipmentId
    ,shpm.ShipmentKey
    ,shpm.TruckTypeKey
    ,shpm.VendorAccountKey
    ,orig.OriginLocationKey
    ,dest.DestinationAddressKey
    ,shpm.ShipmentRoute as RouteKey
    ,shpm.TripStartDate
    ,shpm.TripEndDate as ActualShipmentEndDate
    ,cast(shvl.TotalVolume as decimal(18,3)) as TotalVolume
    ,'M3' as VolumeUnit
    ,cast(shvl.TotalWeight as decimal(18,3)) as TotalWeight
    ,'KG' as WeightUnit
    ,cast(case when trck.MaxVolume > 0 then shvl.TotalVolume / trck.MaxVolume end as decimal(18,2)) as VolumeFillRate
    ,cast(case when trck.MaxWeight > 0 then shvl.TotalWeight / trck.MaxWeight end as decimal(18,2)) as WeightFillRate
    ,greatest(VolumeFillRate, WeightFillRate) as VehicleFillRate
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from silver_shipments shpm
left join shipment_volumes shvl
    on shpm.ShipmentKey = shvl.ShipmentKey
left join shipment_origin orig
    on shpm.ShipmentKey = orig.ShipmentKey
left join shipment_destination dest
    on shpm.ShipmentKey = dest.ShipmentKey
left join {{ ref('g_sap_trucktype') }} trck
    on shpm.TruckTypeKey = trck.TruckTypeKey
