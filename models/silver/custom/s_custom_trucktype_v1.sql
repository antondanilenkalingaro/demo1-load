{{
  config
  (
    tags=['silver', 'custom', 'logistics']
    ,materialized='table'
    ,file_format='delta'
    ,on_schema_change='append_new_columns'
    ,post_hook=[
        "{{edp_core.hook('ANALYZE')}}"
      ]
    )
}}
select
    trck.TruckTypeKey
    ,trck.TruckTypeDesc
    ,cast(trck.MaxVolume as decimal(18,3)) as MaxVolume
    ,trck.VolumeUnit
    ,cast(trck.MaxWeight as decimal(18,3)) as MaxWeight
    ,trck.WeightUnit
    ,cast(trck.MaxPallets as int) as MaxPallets
    ,cast(trck.MaxPalletsISO as int) as MaxPalletsISO
    ,current_timestamp() as __CreateTimestamp
    ,current_timestamp() as __UpdateTimestamp
from {{ ref('trucktype') }} trck
