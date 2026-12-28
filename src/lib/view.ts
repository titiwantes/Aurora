const EARTH_RADIUS_KM = 6371

// Earth radii from the globe's center
export const MIN_DISTANCE = 1.35
export const MAX_DISTANCE = 7
export const DEFAULT_DISTANCE = 3.1

// Degrees per second, positive = eastward
export const DEFAULT_SPEED = 2.1
export const MAX_SPEED = 20

export function altitudeKm(distance: number): number {
  return (distance - 1) * EARTH_RADIUS_KM
}
