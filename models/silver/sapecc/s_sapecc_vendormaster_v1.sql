{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['VendorAccountKey']
    ,merge_update_columns=['AccountGroupKey', 'VendorName', 'AddressKey', 'City', 'Street', 'PostalCode', 'CountryKey', 'LanguageKey', 'IndustryKey', 'ServiceTypeGroup', 'RecordCreateDate', 'DeletionFlag', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'lfa1')) }}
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
            ,partition_by='LIFNR'
            ,order_by='to_date(ERDAT, "yyyyMMdd") desc'
            ,columns=['*']
        )
    }}
)
select
    regexp_replace(trim(lfa1.LIFNR), '^[0]*', '') as VendorAccountKey
    ,lfa1.KTOKK as AccountGroupKey
    ,lfa1.NAME1 as VendorName
    ,ltrim('0', lfa1.ADRNR) as AddressKey
    ,lfa1.ORT01 as City
    ,lfa1.STRAS as Street
    ,lfa1.PSTLZ as PostalCode
    ,lfa1.LAND1 as CountryKey
    ,lfa1.SPRAS as LanguageKey
    ,lfa1.BRSCH as IndustryKey
    ,lfa1.DLGRP as ServiceTypeGroup
    ,to_date(lfa1.ERDAT, 'yyyyMMdd') as RecordCreateDate
    ,lfa1.LOEVM as DeletionFlag
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated lfa1
