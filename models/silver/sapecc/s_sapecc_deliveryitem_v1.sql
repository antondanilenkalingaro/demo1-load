{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['DeliveryKey', 'DeliveryItemKey']
    ,merge_update_columns=['MaterialKey', 'RecordCreateDate', 'PlantKey', 'StorageLocationKey', 'ReferenceDocumentNumber', 'ReferenceItemNumber', 'ActualDeliveredQty', 'MaterialTypeKey', 'MaterialGroup', 'LotKey', 'GrossWeight', 'GrossWeightUnit', 'Volume', 'GrossVolumeUnit', 'PurchaseOrderKey', 'SalesOrderKey', 'ItemCategoryKey', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'lips')) }}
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
,bronze_deduplicated as (
    {{
        edp_core.deduplicate(
            relation='bronze_pre_filtered'
            ,partition_by='VBELN, POSNR'
            ,order_by='to_date(ERDAT, "yyyyMMdd") desc'
            ,columns=['*']
        )
    }}
)
select
    regexp_replace(trim(lips.MATNR), '^[0]*', '') as MaterialKey
    ,to_date(lips.ERDAT, 'yyyyMMdd') as RecordCreateDate
    ,regexp_replace(trim(lips.VBELN), '^[0]*', '') as DeliveryKey
    ,lips.WERKS as PlantKey
    ,lips.LGORT as StorageLocationKey
    ,regexp_replace(trim(lips.VGBEL), '^[0]*', '') as ReferenceDocumentNumber
    ,regexp_replace(trim(lips.VGPOS), '^[0]*', '') as ReferenceItemNumber
    ,cast(lips.LFIMG as double) as ActualDeliveredQty
    ,regexp_replace(trim(lips.POSNR), '^[0]*', '') as DeliveryItemKey
    ,lips.MTART as MaterialTypeKey
    ,ltrim('0', lips.MATKL) as MaterialGroup
    ,ltrim('0', lips.CHARG) as LotKey
    ,cast(lips.BRGEW as decimal(18,3)) as GrossWeight
    ,lips.GEWEI as GrossWeightUnit
    ,cast(lips.VOLUM as decimal(18,3)) as Volume
    ,lips.VOLEH as GrossVolumeUnit
    ,lips.ZZPURCHORD as PurchaseOrderKey
    ,regexp_replace(trim(lips.KDAUF), '^[0]*', '') as SalesOrderKey
    ,lips.PSTYV as ItemCategoryKey
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated lips
