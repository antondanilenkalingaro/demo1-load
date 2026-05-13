{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderKey', 'PartnerFunction']
    ,merge_update_columns=['PartnerCustomerKey', 'PartnerAddressKey', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'vbpa')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where MANDT = '400'
    /* POSNR = '000000' = header-level partner (whole document, not a line item).
       Values 000010, 000020, ... are item-level partners.
       TODO: verify if this filter belongs in silver or should move to gold. */
    and POSNR = '000000'
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,bronze_deduplicated as (
    {{
        edp_core.deduplicate(
            relation='bronze_pre_filtered'
            ,partition_by='VBELN, PARVW'
            ,order_by='__UpdateTimestamp desc'
            ,columns=['*']
        )
    }}
)
select
    regexp_replace(trim(vbpa.VBELN), '^[0]*', '') as SalesOrderKey
    ,vbpa.PARVW as PartnerFunction
    ,cast(ltrim('0', vbpa.KUNNR) as bigint) as PartnerCustomerKey
    ,ltrim('0', vbpa.ADRNR) as PartnerAddressKey
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated vbpa
