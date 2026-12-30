const RAD = Math.PI / 180

export function toXYZ(lat: number, lon: number, r = 1): [number, number, number] {
  const c = Math.cos(lat * RAD)
  return [r * c * Math.cos(lon * RAD), r * Math.sin(lat * RAD), -r * c * Math.sin(lon * RAD)]
}

export const GEOMAGNETIC_POLE = toXYZ(80.8, -72.8)

export function toLatLon(x: number, y: number, z: number): { lat: number; lon: number } {
  return { lat: Math.asin(y / Math.hypot(x, y, z)) / RAD, lon: Math.atan2(-z, x) / RAD }
}

export function subsolarPoint(date: Date): { lat: number; lon: number } {
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545
  const g = (357.529 + 0.98560028 * d) * RAD
  const q = 280.459 + 0.98564736 * d
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const e = (23.439 - 0.00000036 * d) * RAD
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD
  const gmst = 280.46061837 + 360.98564736629 * d
  return { lat: Math.asin(Math.sin(e) * Math.sin(L)) / RAD, lon: wrapLon(ra - gmst) }
}

export function wrapLon(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180
}
