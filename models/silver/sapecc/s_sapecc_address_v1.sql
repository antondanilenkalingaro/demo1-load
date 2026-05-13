{{
  config
  (
    tags=['silver', 'sapecc', 'logistics', 'daily']
    ,materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['AddressKey', 'ValidFromDate', 'VersionIDForInternationalAddresses', 'ValidToDate']
    ,merge_update_columns=['Name', 'Name2', 'Name3', 'Name4', 'PostalCode', 'City', 'Street', 'HouseNumber', 'CountryKey', 'State', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with bronze_cleaned as (
    {{ edp_core.empty_string_to_null(relation=source('sapecc', 'adrc')) }}
)
,bronze_pre_filtered as (
    select
        *
    from bronze_cleaned
    where client = '400'
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,bronze_deduplicated as (
    {{
        edp_core.deduplicate(
            relation='bronze_pre_filtered'
            ,partition_by='ADDRNUMBER, DATE_FROM, ifnull(NATION, -1), DATE_TO'
            ,order_by='__UpdateTimestamp desc'
            ,columns=['*']
        )
    }}
)
select
    ltrim('0', adrc.ADDRNUMBER) as AddressKey
    ,to_date(adrc.DATE_FROM, 'yyyyMMdd') as ValidFromDate
    ,ifnull(adrc.NATION, -1) as VersionIDForInternationalAddresses
    ,to_date(adrc.DATE_TO, 'yyyyMMdd') as ValidToDate
    ,adrc.NAME1 as Name
    ,adrc.NAME2 as Name2
    ,adrc.NAME3 as Name3
    ,adrc.NAME4 as Name4
    ,adrc.POST_CODE1 as PostalCode
    ,adrc.CITY1 as City
    ,adrc.STREET as Street
    ,adrc.HOUSE_NUM1 as HouseNumber
    ,adrc.COUNTRY as CountryKey
    ,adrc.REGION as State
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from bronze_deduplicated adrc
