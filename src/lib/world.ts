import { useEffect, useState } from 'react'
import { geoBounds, geoContains, geoEquirectangular, geoPath } from 'd3-geo'
import type { Feature, MultiPolygon, Polygon, Position } from 'geojson'
import { CanvasTexture, RedFormat } from 'three'
import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { toXYZ } from './astro'

type Shape = Feature<Polygon | MultiPolygon, { name: string }>

export interface World {
  land: CanvasTexture
  coasts: Float32Array
  borders: Float32Array
  outline: (id: string) => [number, number, number][]
  countryAt: (lat: number, lon: number) => string | null
}

const LINE_RADIUS = 1.002
const LAND_WIDTH = 4096

// Pairs of points; drops the cut along the antimeridian
function toSegments(lines: Position[][]): [number, number, number][] {
  const out: [number, number, number][] = []
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]]
      if (Math.abs(a[0]) > 179.99 && Math.abs(b[0]) > 179.99) continue
      out.push(toXYZ(a[1], a[0], LINE_RADIUS), toXYZ(b[1], b[0], LINE_RADIUS))
    }
  }
  return out
}

function drawLand(topo: Topology): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = LAND_WIDTH
  canvas.height = LAND_WIDTH / 2
  const ctx = canvas.getContext('2d')!
  const projection = geoEquirectangular()
    .scale(LAND_WIDTH / (2 * Math.PI)).translate([canvas.width / 2, canvas.height / 2])
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  geoPath(projection, ctx)(feature(topo, topo.objects.land))
  ctx.fill()
  const texture = new CanvasTexture(canvas)
  texture.format = RedFormat
  texture.anisotropy = 8
  return texture
}

async function loadWorld(): Promise<World> {
  const topo = (await import('world-atlas/countries-50m.json')).default as unknown as Topology
  const objects = topo.objects.countries as GeometryCollection<{ name: string }>
  const shapes = (feature(topo, objects).features as Shape[])
    .map((shape) => ({ shape, id: String(shape.id ?? shape.properties.name), bounds: geoBounds(shape) }))
  const lines = (shared: boolean) =>
    new Float32Array(toSegments(mesh(topo, objects, (a, b) => (a !== b) === shared).coordinates).flat())

  return {
    land: drawLand(topo),
    coasts: lines(false),
    borders: lines(true),
    outline: (id) => toSegments(shapes.filter((s) => s.id === id).flatMap(({ shape: { geometry: g } }) =>
      g.type === 'Polygon' ? g.coordinates : g.coordinates.flat())),
    countryAt: (lat, lon) => shapes.find(({ shape, bounds: [[w, s], [e, n]] }) =>
      lat >= s && lat <= n && (w <= e ? lon >= w && lon <= e : lon >= w || lon <= e)
      && geoContains(shape, [lon, lat]))?.id ?? null,
  }
}

export function useWorld(): World | null {
  const [world, setWorld] = useState<World | null>(null)
  useEffect(() => {
    loadWorld().then(setWorld, (e) => console.error('World map failed to load', e))
  }, [])
  return world
}
