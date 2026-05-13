{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderId']
    ,merge_update_columns=['SalesOrderKey', 'CustKey', 'CustomerIX', 'SORGKey', 'SalesOrderDate', 'OrderDescription', 'MaterialAvailabilityDate', 'CreatedDate', 'RequestedDeliveryDate', 'SalesOrderType', 'ShippingConditions', 'ReferenceDocumentNumber', 'PurchaseOrderNumber', 'ReferenceDocumentCategory', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with silver_salesorder as (
    select
        *
    from {{ ref('s_sapecc_salesorder') }}
    {% if is_incremental() %}
    where __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,silver_status as (
    select
        SalesDocumentKey
    from {{ ref('s_sapecc_salesorderstatus') }}
    where ProcessingStatus = 'C'
)
select
    {{ dbt_utils.generate_surrogate_key(['sord.SalesOrderKey']) }} as SalesOrderId
    ,sord.SalesOrderKey
    ,sord.CustKey
    ,gcst.CustomerIX
    ,sord.SORGKey
    ,sord.SalesOrderDate
    ,sord.OrderDescription
    ,sord.MaterialAvailabilityDate
    ,sord.CreatedDate
    ,sord.RequestedDeliveryDate
    ,sord.SalesOrderType
    ,sord.ShippingConditions
    ,sord.ReferenceDocumentNumber
    ,sord.PurchaseOrderNumber
    ,sord.ReferenceDocumentCategory
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from silver_salesorder sord
inner join silver_status ssts
    on sord.SalesOrderKey = ssts.SalesDocumentKey
left join {{ ref('edp_masterdata', 'g_sap_customer') }} gcst
    on sord.CustKey = gcst.CustKey
    and sord.SORGKey = gcst.SORGKey
/* VBPA enrichment (not in BRD, but useful for FactSalesOrder):
   CustKey already represents Sold-To (VBAK.KUNNR), no need to duplicate.
   Can add 3 CTEs filtering s_sapecc_salesorderparties by PartnerFunction:
   - ship_to_partner (WE) -> ShipToCustomerKey (bigint), ShipToAddressKey (string, FK to dSalesOrderLocation)
   - bill_to_partner (RE) -> BillToCustomerKey (bigint)
   - payer_partner (RG) -> PayerCustomerKey (bigint)
   Left join each by SalesOrderKey. Additive change, no v2 needed. */
