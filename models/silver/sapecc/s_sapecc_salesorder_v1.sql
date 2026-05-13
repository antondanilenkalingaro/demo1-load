{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderKey']
    ,merge_update_columns=['CustKey', 'SORGKey', 'SalesOrderDate', 'OrderDescription', 'MaterialAvailabilityDate', 'CreatedDate', 'RequestedDeliveryDate', 'SalesOrderType', 'ShippingConditions', 'ReferenceDocumentNumber', 'PurchaseOrderNumber', 'ReferenceDocumentCategory', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation = source('sapecc', 'vbak')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where MANDT = '400'
    and VBELN is not null
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
select
    regexp_replace(trim(vbak.VBELN), '^[0]*', '') as SalesOrderKey
    ,cast(trim(vbak.KUNNR) as bigint) as CustKey
    ,cast(vbak.VKORG as bigint) as SORGKey
    ,to_date(vbak.AUDAT, 'yyyyMMdd') as SalesOrderDate
    ,vbak.KTEXT as OrderDescription
    ,to_date(vbak.FMBDAT, 'yyyyMMdd') as MaterialAvailabilityDate
    ,to_date(vbak.ERDAT, 'yyyyMMdd') as CreatedDate
    ,to_date(vbak.VDATU, 'yyyyMMdd') as RequestedDeliveryDate
    ,vbak.AUART as SalesOrderType
    ,vbak.VSBED as ShippingConditions
    ,regexp_replace(trim(vbak.VGBEL), '^[0]*', '') as ReferenceDocumentNumber
    ,regexp_replace(trim(vbak.BSTNK), '^[0]*', '') as PurchaseOrderNumber
    ,vbak.VGTYP as ReferenceDocumentCategory
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_pre_filtered vbak
