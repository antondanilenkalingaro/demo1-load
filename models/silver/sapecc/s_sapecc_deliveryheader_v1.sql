{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['DeliveryKey']
    ,liquid_clustered_by=['SORGKey']
    ,merge_update_columns=['VendorAccountKey', 'RecordCreateDate', 'SORGKey', 'DeliveryTypeKey', 'LoadingDate', 'DeliveryDate', 'PickingDate', 'IncoTerms1', 'IncoTerms2', 'ExportIndicator', 'Route', 'ShipToCustomerKey', 'SoldToCustomerKey', 'Volume', 'VolumeUnit', 'GrossWeight', 'WeightUnit', 'PurchaseOrderReferenceKey', 'ActualGoodsMovementDate', 'ActualDeliveryDateTime', 'ReceivingPoint', 'BillOfLading', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'likp')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where MANDT = '400'
    and VBELN is not null -- TODO: verify if NULL VBELN records carry business value
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,bronze_deduplicated as (
    {{
        edp_core.deduplicate(
            relation='bronze_pre_filtered'
            ,partition_by='VBELN'
            ,order_by='to_date(ERDAT, "yyyyMMdd") desc'
            ,columns=['*']
        )
    }}
)
select
    regexp_replace(trim(likp.VBELN), '^[0]*', '') as DeliveryKey
    ,regexp_replace(trim(likp.LIFNR), '^[0]*', '') as VendorAccountKey
    ,to_date(likp.ERDAT, 'yyyyMMdd') as RecordCreateDate
    ,likp.VKORG as SORGKey
    ,likp.LFART as DeliveryTypeKey
    ,to_date(likp.LDDAT, 'yyyyMMdd') as LoadingDate
    ,to_date(likp.LFDAT, 'yyyyMMdd') as DeliveryDate
    ,to_date(likp.KODAT, 'yyyyMMdd') as PickingDate
    ,likp.INCO1 as IncoTerms1
    ,likp.INCO2 as IncoTerms2
    ,likp.EXPKZ as ExportIndicator
    ,likp.ROUTE as Route
    ,cast(ltrim('0', likp.KUNNR) as bigint) as ShipToCustomerKey
    ,cast(ltrim('0', likp.KUNAG) as bigint) as SoldToCustomerKey
    ,cast(likp.VOLUM as decimal(18,3)) as Volume
    ,likp.VOLEH as VolumeUnit
    ,cast(likp.BTGEW as decimal(18,3)) as GrossWeight
    ,likp.GEWEI as WeightUnit
    ,ltrim('0', likp.ZZORDER) as PurchaseOrderReferenceKey
    ,to_date(likp.WADAT_IST, 'yyyyMMdd') as ActualGoodsMovementDate
    ,to_timestamp(concat(likp.WADAT_IST, coalesce(likp.WAUHR, '000000')), 'yyyyMMddHHmmss') as ActualDeliveryDateTime
    ,likp.VSTEL as ReceivingPoint
    ,likp.BOLNR as BillOfLading
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated likp
