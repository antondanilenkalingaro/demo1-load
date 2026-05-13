{{
  config
  (
    materialized='table'
    ,file_format='delta'
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
with silver_data as (
    select
        *
    from {{ ref('s_custom_trucktype') }}
)
select
    {{ dbt_utils.generate_surrogate_key(['trck.TruckTypeKey']) }} as TruckTypeId
    ,trck.TruckTypeKey
    ,trck.TruckTypeDesc
    ,trck.MaxVolume
    ,trck.VolumeUnit
    ,trck.MaxWeight
    ,trck.WeightUnit
    ,trck.MaxPallets
    ,trck.MaxPalletsISO
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from silver_data trck
