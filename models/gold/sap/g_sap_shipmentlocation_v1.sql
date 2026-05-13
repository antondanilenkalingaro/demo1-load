{{
  config
  (
    materialized='incremental'
    ,file_format='delta'
    ,incremental_strategy='merge'
    ,unique_key=['LocationId']
    ,merge_update_columns=['LocationKey', 'LocationName', 'City', 'PostalCode', 'State', 'CountryKey', 'Country', 'SubHub', 'Hub', 'Region', 'SuperRegion', '__UpdateTimestamp']
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with shipping_points as (
    select
        *
    from {{ ref('s_sapecc_shippingpointdesc') }}
    where LanguageKey = 'E'
    {% if is_incremental() %}
        and __UpdateTimestamp > (select max(__UpdateTimestamp) from {{ this }})
    {% endif %}
)
,plant_mapping as (
    select
        tvsw.ShippingPointKey
        ,plnt.AddressKey
    from {{ ref('s_sapecc_shippingpointplant') }} tvsw
    inner join {{ ref('s_sapecc_plantmaster') }} plnt
        on tvsw.PlantKey = plnt.PlantKey
    qualify row_number() over (partition by tvsw.ShippingPointKey order by case when upper(plnt.PlantName) like '%DO NOT USE%' then 1 else 0 end, tvsw.PlantKey) = 1
)
select
    {{ dbt_utils.generate_surrogate_key(['shpt.ShippingPointKey']) }} as LocationId
    ,shpt.ShippingPointKey as LocationKey
    ,shpt.ShippingPointDesc as LocationName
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
from shipping_points shpt
left join plant_mapping plmp
    on shpt.ShippingPointKey = plmp.ShippingPointKey
left join {{ ref('s_sapecc_address') }} addr
    on plmp.AddressKey = addr.AddressKey
left join {{ ref('edp_masterdata', 'g_md_country') }} ctry
    on addr.CountryKey = ctry.CountryCodeISO2
