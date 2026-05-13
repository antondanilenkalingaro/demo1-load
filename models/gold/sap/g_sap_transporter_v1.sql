{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['TransporterId']
    ,merge_update_columns=['VendorAccountKey', 'AccountGroupKey', 'VendorName', 'AddressKey', 'City', 'Street', 'PostalCode', 'CountryKey', 'LanguageKey', 'IndustryKey', 'ServiceTypeGroup', 'RecordCreateDate', 'DeletionFlag', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
select
    {{ dbt_utils.generate_surrogate_key(['trns.VendorAccountKey']) }} as TransporterId
    ,trns.VendorAccountKey
    ,trns.AccountGroupKey
    ,trns.VendorName
    ,trns.AddressKey
    ,trns.City
    ,trns.Street
    ,trns.PostalCode
    ,trns.CountryKey
    ,trns.LanguageKey
    ,trns.IndustryKey
    ,trns.ServiceTypeGroup
    ,trns.RecordCreateDate
    ,trns.DeletionFlag
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from {{ ref('s_sapecc_vendormaster') }} trns
where 1=1
/* AccountGroupKey = 'PLACEHOLDER' -- TODO: Define correct value for transporter filtering */
{% if is_incremental() %}
    and trns.__UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
{% endif %}
