// ─────────────────────────────────────────────────────────────
// Small modelling kit: cached materials & rounded geometries,
// and helpers that keep the facility builders readable.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { brand } from '../../../styles/brand.js'

// Brand colours come from src/styles/theme.css; the rest is natural scenery.
export const PALETTE = {
  ink: brand('neutral-ink'),
  burgundy: brand('crimson-ink'),
  crimson: brand('crimson'),
  crimsonDeep: brand('crimson-deep'),
  gold: brand('gold'),
  orange: brand('orange'),
  paper: brand('neutral-wash'),
  cream: '#f4ead6',
  path: '#f7eedb',
  curb: '#e8d8b6',
  grass: '#9fd673',
  grassDark: '#86c55f',
  soil: '#e2a86b',
  soilDark: '#c98a52',
  rock: '#a87953',
  white: '#ffffff',
  wood: '#d9a66b',
  skin: ['#c98e6a', '#a8714f', '#e0ac85', '#8d5a3c'],
}

export class Kit {
  constructor() {
    this.materials = new Map()
    this.geometries = new Map()
    this.disposables = []
  }

  mat(color, opts = {}) {
    const key = JSON.stringify([color, opts])
    if (!this.materials.has(key)) {
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...opts })
      this.materials.set(key, m)
    }
    return this.materials.get(key)
  }

  // Unlit material (glows, halos, water caustics live elsewhere)
  basic(color, opts = {}) {
    const key = 'b' + JSON.stringify([color, opts])
    if (!this.materials.has(key)) this.materials.set(key, new THREE.MeshBasicMaterial({ color, ...opts }))
    return this.materials.get(key)
  }

  rbox(w, h, d, r = 0.12, seg = 3) {
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)
    const key = `rb:${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}:${rr.toFixed(3)}:${seg}`
    if (!this.geometries.has(key)) this.geometries.set(key, new RoundedBoxGeometry(w, h, d, seg, rr))
    return this.geometries.get(key)
  }

  geo(key, make) {
    if (!this.geometries.has(key)) this.geometries.set(key, make())
    return this.geometries.get(key)
  }

  cyl(rt, rb, h, seg = 16) {
    return this.geo(`cy:${rt}:${rb}:${h}:${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg))
  }

  sphere(r, seg = 16) {
    return this.geo(`sp:${r}:${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.75)))
  }

  track(obj) {
    this.disposables.push(obj)
    return obj
  }

  dispose() {
    this.materials.forEach((m) => {
      if (m.map) m.map.dispose()
      m.dispose()
    })
    this.geometries.forEach((g) => g.dispose())
    this.disposables.forEach((d) => d.dispose && d.dispose())
  }
}

// Add a mesh with position/rotation and shadow flags in one call.
export function add(parent, geometry, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s, cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.rotation.set(rx, ry, rz)
  if (s !== undefined) (typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s))
  m.castShadow = cast
  m.receiveShadow = receive
  parent.add(m)
  return m
}

// A cylinder stretched between two points (poles, frames, rails).
const _up = new THREE.Vector3(0, 1, 0)
export function rod(parent, kit, a, b, r, material, seg = 10) {
  const va = new THREE.Vector3(...a)
  const vb = new THREE.Vector3(...b)
  const len = va.distanceTo(vb)
  const m = new THREE.Mesh(kit.cyl(r, r, 1, seg), material)
  m.scale.y = len
  m.position.copy(va).add(vb).multiplyScalar(0.5)
  m.quaternion.setFromUnitVectors(_up, vb.clone().sub(va).normalize())
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
}

// Flat court surface with a canvas texture, sitting just above a plinth.
export function surface(parent, kit, w, d, texture, y, opts = {}) {
  const g = kit.geo(`pl:${w}:${d}`, () => new THREE.PlaneGeometry(w, d))
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85, metalness: 0, ...opts }))
  kit.track(m.material)
  kit.track(texture)
  m.rotation.x = -Math.PI / 2
  m.position.y = y
  m.receiveShadow = true
  parent.add(m)
  return m
}

// A flat ribbon following a curve (paths, skating lane, curbs).
export function ribbon(points, width, y = 0.02, closed = false, samples = 160) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'catmullrom', 0.5)
  const pts = curve.getSpacedPoints(samples)
  const pos = []
  const uv = []
  const idx = []
  let dist = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const prev = pts[Math.max(0, i - 1)]
    const next = pts[Math.min(pts.length - 1, i + 1)]
    const t = next.clone().sub(prev).normalize()
    const n = new THREE.Vector3(-t.z, 0, t.x).multiplyScalar(width / 2)
    if (i > 0) dist += p.distanceTo(prev)
    pos.push(p.x + n.x, y, p.z + n.z, p.x - n.x, y, p.z - n.z)
    uv.push(0, dist / width, 1, dist / width)
    if (i < pts.length - 1) {
      const a = i * 2
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return { geometry: g, curve }
}

// Rounded-rectangle outline (hover halo around a facility).
export function haloGeometry(w, d, r = 1, t = 0.35) {
  const shape = roundedRectShape(w + t * 2, d + t * 2, r + t)
  shape.holes.push(roundedRectShape(w, d, r))
  const g = new THREE.ShapeGeometry(shape, 24)
  g.rotateX(-Math.PI / 2)
  return g
}

export function roundedRectShape(w, d, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -d / 2
  r = Math.min(r, w / 2, d / 2)
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + d - r)
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d)
  s.lineTo(x + r, y + d)
  s.quadraticCurveTo(x, y + d, x, y + d - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}
