{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['SalesOrderLocationId']
    ,merge_update_columns=['AddressKey', 'Name', 'City', 'PostalCode', 'State', 'CountryKey', 'Country', 'SubHub', 'Hub', 'Region', 'SuperRegion', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with addresses_used as (
    select distinct
        PartnerAddressKey as AddressKey
    from {{ ref('s_sapecc_salesorderparties') }}
    where PartnerFunction = 'WE'
    and PartnerAddressKey is not null
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,latest_address as (
    select
        AddressKey
        ,Name
        ,City
        ,PostalCode
        ,State
        ,CountryKey
    from (
        select
            AddressKey
            ,Name
            ,City
            ,PostalCode
            ,State
            ,CountryKey
            ,row_number() over (partition by AddressKey order by ValidFromDate desc) as rn
        from {{ ref('s_sapecc_address') }}
    ) addr
    where rn = 1
)
select
    {{ dbt_utils.generate_surrogate_key(['used.AddressKey']) }} as SalesOrderLocationId
    ,used.AddressKey
    ,addr.Name
    ,addr.City
    ,addr.PostalCode
    ,addr.State
    ,addr.CountryKey
    ,ctry.Country
    ,ctry.SubHub
    ,ctry.Hub
    ,ctry.Region
    ,ctry.SuperRegion
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from addresses_used used
left join latest_address addr
    on used.AddressKey = addr.AddressKey
left join {{ ref('edp_masterdata', 'g_md_country') }} ctry
    on addr.CountryKey = ctry.CountryCodeISO2
