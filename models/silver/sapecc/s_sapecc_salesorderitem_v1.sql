{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderKey', 'SalesOrderItemKey']
    ,merge_update_columns=['MaterialKey', 'PlantKey', 'NetPrice', 'CustomerDeliveryPriority', 'CumulativeOrderSalesUnitQty', 'StorageLocationKey', 'OrderedQty', 'ConfirmedQty', 'ShippingPointPlantKey', 'RejectionReason', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation = source('sapecc', 'vbap')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where MANDT = '400'
    and MATNR is not null
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
select
    regexp_replace(trim(vbap.VBELN), '^[0]*', '') as SalesOrderKey
    ,regexp_replace(trim(vbap.MATNR), '^[0]*', '') as MaterialKey
    ,vbap.WERKS as PlantKey
    ,regexp_replace(trim(vbap.POSNR), '^[0]*', '') as SalesOrderItemKey
    ,cast(vbap.NETPR as double) as NetPrice
    ,cast(vbap.LPRIO as int) as CustomerDeliveryPriority
    ,cast(vbap.KWMENG as decimal(15,3)) as CumulativeOrderSalesUnitQty
    ,vbap.LGORT as StorageLocationKey
    ,cast(vbap.KWMENG as double) as OrderedQty
    ,cast(vbap.KBMENG as double) as ConfirmedQty
    ,vbap.VSTEL as ShippingPointPlantKey
    ,vbap.ABGRU as RejectionReason
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_pre_filtered vbap
