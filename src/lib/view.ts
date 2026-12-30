export const EARTH_RADIUS_KM = 6371

// Earth radii from the globe's center
export const MIN_DISTANCE = 1.35
export const MAX_DISTANCE = 12
export const SHIELD_DISTANCE = 8
export const DEFAULT_DISTANCE = 3.1

export const AURORA_COLOR = '#3dff8f'
export const AURORA_TOP_COLOR = '#b04dff'
export const PARTICLE_COLOR = '#ffc765'
export const FIELD_COLOR = '#4fd8ff'

// Degrees per second: one turn per sidereal day
export const EARTH_SPIN = 360 / 86164.1

export const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches

export function altitudeKm(distance: number): number {
  return (distance - 1) * EARTH_RADIUS_KM
}
