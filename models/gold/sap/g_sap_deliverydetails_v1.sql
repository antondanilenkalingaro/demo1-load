{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['DeliveryDetailId']
    ,merge_update_columns=['DeliveryKey', 'DeliveryItemKey', 'SalesOrderKey', 'SoldToCustomerKey', 'ShipToCustomerKey', 'MaterialKey', 'MaterialIX', 'PlantKey', 'DeliveryDate', 'ActualGoodsMovementDate', 'OrderedQty', 'ScheduledQty', 'ActualDeliveredQty', 'ItemLevelOTD', 'ItemLevelIF', 'ItemLevelOTIF', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with silver_deliveryitem as (
    select
        *
    from {{ ref('s_sapecc_deliveryitem') }}
    {% if is_incremental() %}
    where __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,schedule_agg as (
    select
        SalesOrderKey
        ,SalesOrderItemKey
        ,sum(ConfirmedQty) as ScheduledQty
    from {{ ref('s_sapecc_salesorderscheduleline') }}
    group by SalesOrderKey, SalesOrderItemKey
)
select
    {{ dbt_utils.generate_surrogate_key(['dlvi.DeliveryKey', 'dlvi.DeliveryItemKey']) }} as DeliveryDetailId
    ,dlvi.DeliveryKey
    ,dlvi.DeliveryItemKey
    ,dlvi.ReferenceDocumentNumber as SalesOrderKey
    ,dlvh.SoldToCustomerKey
    ,dlvh.ShipToCustomerKey
    ,dlvi.MaterialKey
    ,prod.MaterialIX
    ,dlvi.PlantKey
    ,dlvh.DeliveryDate
    ,dlvh.ActualGoodsMovementDate
    ,vbap.OrderedQty
    ,schd.ScheduledQty
    ,dlvi.ActualDeliveredQty
    ,case when dlvh.ActualGoodsMovementDate <= dlvh.DeliveryDate then 1 else 0 end as ItemLevelOTD
    ,case when dlvi.ActualDeliveredQty >= schd.ScheduledQty then 1 else 0 end as ItemLevelIF
    ,case when dlvh.ActualGoodsMovementDate <= dlvh.DeliveryDate and dlvi.ActualDeliveredQty >= schd.ScheduledQty then 1 else 0 end as ItemLevelOTIF
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from silver_deliveryitem dlvi
inner join {{ ref('s_sapecc_deliveryheader') }} dlvh
    on dlvi.DeliveryKey = dlvh.DeliveryKey
left join schedule_agg schd
    on dlvi.ReferenceDocumentNumber = schd.SalesOrderKey
    and dlvi.ReferenceItemNumber = schd.SalesOrderItemKey
left join {{ ref('s_sapecc_salesorderitem') }} vbap
    on dlvi.ReferenceDocumentNumber = vbap.SalesOrderKey
    and dlvi.ReferenceItemNumber = vbap.SalesOrderItemKey
left join {{ ref('edp_masterdata', 'g_sap_product') }} prod
    on dlvi.MaterialKey = prod.MaterialKey
