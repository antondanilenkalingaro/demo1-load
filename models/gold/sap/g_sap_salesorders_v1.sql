{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderFactId']
    ,merge_update_columns=['SalesOrderKey', 'CustKey', 'CustomerIX', 'OrderDateKey', 'ShipToAddressKey', 'TotalItems', 'ItemsDeliveredOnTime', 'ItemsDeliveredInFull', 'SOOTDIndicator', 'SOInFullIndicator', 'OTIFIndicator', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with dim_salesorder as (
    select
        *
    from {{ ref('g_sap_salesorder') }}
    {% if is_incremental() %}
    where __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,delivery_agg as (
    select
        SalesOrderKey
        ,count(*) as TotalItems
        ,sum(ItemLevelOTD) as ItemsDeliveredOnTime
        ,sum(ItemLevelIF) as ItemsDeliveredInFull
    from {{ ref('g_sap_deliverydetails') }}
    group by SalesOrderKey
)
,ship_to as (
    select
        SalesOrderKey
        ,PartnerAddressKey
    from {{ ref('s_sapecc_salesorderparties') }}
    where PartnerFunction = 'WE'
)
select
    {{ dbt_utils.generate_surrogate_key(['sord.SalesOrderKey']) }} as SalesOrderFactId
    ,sord.SalesOrderKey
    ,sord.CustKey
    ,sord.CustomerIX
    ,cast(date_format(sord.SalesOrderDate, 'yyyyMMdd') as int) as OrderDateKey
    ,shpt.PartnerAddressKey as ShipToAddressKey
    ,cast(coalesce(dagg.TotalItems, 0) as int) as TotalItems
    ,cast(coalesce(dagg.ItemsDeliveredOnTime, 0) as int) as ItemsDeliveredOnTime
    ,cast(coalesce(dagg.ItemsDeliveredInFull, 0) as int) as ItemsDeliveredInFull
    ,case when coalesce(dagg.TotalItems, 0) > 0 and dagg.ItemsDeliveredOnTime = dagg.TotalItems then 1 else 0 end as SOOTDIndicator
    ,case when coalesce(dagg.TotalItems, 0) > 0 and dagg.ItemsDeliveredInFull = dagg.TotalItems then 1 else 0 end as SOInFullIndicator
    ,case when coalesce(dagg.TotalItems, 0) > 0 and dagg.ItemsDeliveredOnTime = dagg.TotalItems and dagg.ItemsDeliveredInFull = dagg.TotalItems then 1 else 0 end as OTIFIndicator
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from dim_salesorder sord
left join delivery_agg dagg
    on sord.SalesOrderKey = dagg.SalesOrderKey
left join ship_to shpt
    on sord.SalesOrderKey = shpt.SalesOrderKey
