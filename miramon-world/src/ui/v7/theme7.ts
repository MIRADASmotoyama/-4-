// v7: which prop pictures each monster's games use (from the pack's GAME_ASSET_MAP.csv, groups in assets/v7/bond/props).
import type { MonsterId } from '../../core/types';

const G: Record<MonsterId, [string, string[]]> = {
  tech: ['tech', ['sensor_normal', 'monitor', 'scanner', 'sensor_damaged', 'sensor_active', 'toolkit', 'server', 'router']],
  agri: ['farm_seed', ['seedling', 'watering_can', 'harvest_basket', 'soil_plot', 'vegetable_crate', 'weather_sign']],
  ener: ['energy', ['solar_panel', 'battery', 'wind_turbine', 'power_meter', 'generator', 'lamp']],
  logi: ['logi_friz', ['refrigerated_truck', 'wooden_crate', 'destination_tag', 'frozen_crate', 'traffic_cone', 'loading_ramp']],
  aqua: ['aqua', ['valve', 'pipe_straight', 'reservoir', 'filter_unit', 'pump', 'water_meter']],
  seed: ['farm_seed', ['seed_packets', 'seed_tray', 'greenhouse', 'soil_plot', 'harvest_basket', 'weather_sign']],
  dro: ['dro', ['drone', 'camera', 'landing_pad', 'photo_marker', 'antenna', 'battery']],
  friz: ['logi_friz', ['cooler', 'ice_pack_crate', 'frozen_crate', 'refrigerated_truck', 'storage_shelf', 'finish_gate']],
  gear: ['gear', ['conveyor', 'robot_arm', 'gear_set', 'control_console', 'work_station', 'wrench']],
  coin: ['coin', ['coins', 'ledger', 'calculator', 'shop_badge', 'market_chart', 'piggy_bank']],
  cure: ['cure_link', ['medical_box', 'supply_bag', 'medical_kit', 'stretcher', 'radio', 'portable_power']],
  link: ['cure_link', ['communication_tower', 'network_hub', 'relay', 'cable_reel', 'satellite', 'network_tablet']],
};

export function propsFor(mon: MonsterId): string[] {
  const [grp, xs] = G[mon];
  return xs.map((x) => `v7.bond.prop.${grp}.${x}`);
}

export function prop(mon: MonsterId, name: string): string {
  return `v7.bond.prop.${G[mon][0]}.${name}`;
}

export function propIn(grp: string, name: string): string {
  return `v7.bond.prop.${grp}.${name}`;
}
