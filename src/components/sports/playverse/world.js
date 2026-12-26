// ─────────────────────────────────────────────────────────────
// The island: layered terrain, central plaza with the BOMIS
// flag, winding paths to every facility, landscaping, people
// strolling, bunting and drifting clouds.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Kit, add, rod, ribbon, roundedRectShape, PALETTE } from './kit.js'
import * as T from './textures.js'
import { buildFacilities, person, stride } from './facilities.js'

const TAU = Math.PI * 2
export const ISLAND = { w: 64, d: 46, r: 8 }

// World placement of each facility group (centre x, z, rotation)
const PLACEMENT = {
  swimming: [-11, -12, 0],
  football: [11.5, -10.5, 0],
  cricket: [25, 3, 0],
  pickleball: [11.5, 12, 0],
  badminton: [-11.5, 12, 0],
  court: [-24, 0, 0],
}

// Paths: plaza edge → facility entrance (x, z control points)
const PATHS = [
  [[-3.6, -3.6], [-6, -5.4], [-8.4, -6.8]],
  [[3.6, -3.6], [6.4, -4.8], [9.2, -5.3]],
  [[5.2, 0.4], [11, 2.3], [17, 2.2], [21.3, 3]],
  [[3.6, 3.6], [6.4, 5.4], [8.6, 7.2]],
  [[-3.6, 3.6], [-6.4, 5.4], [-8.6, 7.2]],
  [[-5.2, 0], [-10.5, 1], [-14.8, -0.6], [-17.9, 0]],
  [[0, 5.2], [0.5, 10.5], [-0.4, 16], [0, 23.4]],
  [[0, -5.2], [0.4, -10], [0, -15.4]],
]

function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function grassTexture() {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#9fd673'
  g.fillRect(0, 0, S, S)
  const r = rng(7)
  for (let i = 0; i < 900; i++) {
    const x = r() * S
    const y = r() * S
    const rad = 6 + r() * 26
    g.fillStyle = ['rgba(134,197,95,0.22)', 'rgba(176,224,128,0.25)', 'rgba(120,186,86,0.18)'][i % 3]
    for (const ox of [-S, 0, S])
      for (const oy of [-S, 0, S]) {
        g.beginPath()
        g.arc(x + ox, y + oy, rad, 0, TAU)
        g.fill()
      }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(1 / 14, 1 / 14)
  t.anisotropy = 4
  return t
}

function bannerTexture(text) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 200
  const g = c.getContext('2d')
  g.fillStyle = PALETTE.gold
  g.fillRect(0, 0, 1024, 200)
  g.fillStyle = PALETTE.ink
  g.font = '900 96px "BOMIS Display", "Arial Black", Arial, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 512, 108)
  g.fillStyle = PALETTE.crimson
  g.fillRect(0, 182, 1024, 18)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function slab(kit, w, d, r, depth, bevel, color, topY, sideColor) {
  const shape = roundedRectShape(w, d, r)
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 28 })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, topY - depth - bevel, 0)
  kit.track(geo)
  const mats = Array.isArray(color) ? color : [color, sideColor || color]
  const m = new THREE.Mesh(geo, mats)
  m.receiveShadow = true
  m.castShadow = false
  return m
}

// a point on the island's rounded-rect outline (u in 0..1)
function perimeterPoint(u, out = 0) {
  const hw = ISLAND.w / 2 - ISLAND.r
  const hd = ISLAND.d / 2 - ISLAND.r
  const r = ISLAND.r + out
  const segs = [2 * hw, (Math.PI / 2) * r, 2 * hd, (Math.PI / 2) * r, 2 * hw, (Math.PI / 2) * r, 2 * hd, (Math.PI / 2) * r]
  let L = segs.reduce((a, b) => a + b, 0) * u
  const c = (cx, cz, a) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r]
  const fns = [
    (l) => [-hw + l, hd + r],
    (l) => c(hw, hd, Math.PI / 2 - l / r),
    (l) => [hw + r, hd - l],
    (l) => c(hw, -hd, -l / r),
    (l) => [hw - l, -hd - r],
    (l) => c(-hw, -hd, -Math.PI / 2 - l / r),
    (l) => [-hw - r, -hd + l],
    (l) => c(-hw, hd, Math.PI - l / r),
  ]
  for (let i = 0; i < 8; i++) {
    if (L <= segs[i] || i === 7) return fns[i](Math.min(L, segs[i]))
    L -= segs[i]
  }
  return [0, 0]
}

// point-in-rounded-rect test used for placement
function insideIsland(x, z, margin) {
  const hw = ISLAND.w / 2 - margin
  const hd = ISLAND.d / 2 - margin
  const r = Math.max(0.1, ISLAND.r - margin)
  const ax = Math.abs(x)
  const az = Math.abs(z)
  if (ax > hw || az > hd) return false
  if (ax > hw - r && az > hd - r) return Math.hypot(ax - (hw - r), az - (hd - r)) < r
  return true
}
function edgeDistance(x, z) {
  // approximate distance to island edge
  let lo = 0
  let hi = 12
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2
    if (insideIsland(x, z, mid)) lo = mid
    else hi = mid
  }
  return lo
}

export function buildWorld(q) {
  const kit = new Kit()
  const root = new THREE.Group()
  const updaters = []

  // ── terrain ──────────────────────────────────────────────
  const grassTex = grassTexture()
  kit.track(grassTex)
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 })
  kit.track(grassMat)
  const grassSide = kit.mat('#8ccc62', { roughness: 0.95 })
  const { w, d, r } = ISLAND
  root.add(slab(kit, w, d, r, 0.5, 0.45, grassMat, 0, grassSide))
  const soil = slab(kit, w + 0.2, d + 0.2, r + 0.1, 1.5, 0.3, kit.mat('#ecb57c', { roughness: 1 }), -0.75)
  root.add(soil)
  root.add(slab(kit, w - 0.6, d - 0.6, r - 0.3, 1.2, 0.3, kit.mat('#d9965c', { roughness: 1 }), -2.45))
  root.add(slab(kit, w - 5, d - 5, r - 1.5, 1.1, 0.35, kit.mat('#b97a4c', { roughness: 1 }), -3.95))
  root.add(slab(kit, w - 14, d - 13, r - 3, 1.0, 0.4, kit.mat('#9a6440', { roughness: 1 }), -5.3))
  root.add(slab(kit, w - 28, d - 24, r - 4, 0.9, 0.45, kit.mat('#7f5235', { roughness: 1 }), -6.5))
  // embedded pebbles on the cliff faces
  const R = rng(11)
  const pebbleGeo = kit.geo('pebble', () => new THREE.DodecahedronGeometry(0.6, 1))
  const pebbles = new THREE.InstancedMesh(pebbleGeo, kit.mat('#c88f5c', { roughness: 1 }), 70)
  const m4 = new THREE.Matrix4()
  const qt = new THREE.Quaternion()
  const sc = new THREE.Vector3()
  const ps = new THREE.Vector3()
  const col = new THREE.Color()
  for (let i = 0; i < 70; i++) {
    const [x, z] = perimeterPoint(R(), 0.15)
    const y = -1.2 - R() * 3.2
    const shrink = 1 - Math.max(0, -y - 2.4) * 0.07
    ps.set(x * shrink, y, z * shrink)
    qt.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3))
    const s = 0.5 + R() * 0.9
    sc.set(s, s * 0.7, s)
    m4.compose(ps, qt, sc)
    pebbles.setMatrixAt(i, m4)
    pebbles.setColorAt(i, col.set(['#c88f5c', '#b37a4d', '#d9a46d', '#a36d45'][i % 4]))
  }
  root.add(pebbles)

  // ── facilities ───────────────────────────────────────────
  const fac = buildFacilities(kit, q)
  const zones = {}
  for (const [key, f] of Object.entries(fac)) {
    const [x, z, ry] = PLACEMENT[key]
    f.group.position.set(x, 0, z)
    f.group.rotation.y = ry
    root.add(f.group)
    updaters.push(f.update)
  }
  const rect = (key) => {
    const f = fac[key]
    const [x, z] = PLACEMENT[key]
    return { x, z: z + (f.footprintZ || 0), w: f.footprint[0], d: f.footprint[1] }
  }
  zones.swimming = { ...rect('swimming'), group: fac.swimming.group, hit: fac.swimming.hit, anchorY: fac.swimming.anchorY }
  zones.football = { ...rect('football'), group: fac.football.group, hit: fac.football.hit, anchorY: fac.football.anchorY }
  zones.cricket = { ...rect('cricket'), group: fac.cricket.group, hit: fac.cricket.hit, anchorY: fac.cricket.anchorY }
  zones.pickleball = { ...rect('pickleball'), group: fac.pickleball.group, hit: fac.pickleball.hit, anchorY: fac.pickleball.anchorY }
  zones.badminton = { ...rect('badminton'), group: fac.badminton.group, hit: fac.badminton.hit, anchorY: fac.badminton.anchorY }
  zones.basketball = { ...rect('court'), group: fac.court.group, hit: fac.court.hit.basketball, anchorY: fac.court.anchorY, anchorX: -2.4 }
  zones.skating = { ...rect('court'), group: fac.court.group, hit: fac.court.hit.skating, anchorY: fac.court.anchorY - 0.6, anchorX: 3.4, anchorZ: 3.6, shared: 'basketball' }

  // ── plaza ────────────────────────────────────────────────
  const plaza = new THREE.Group()
  root.add(plaza)
  add(plaza, kit.cyl(6.45, 6.6, 0.22, 72), kit.mat(PALETTE.curb, { roughness: 0.9 }), { y: 0.06 })
  add(plaza, kit.cyl(6.0, 6.0, 0.26, 72), kit.mat('#f4ead6', { roughness: 0.9 }), { y: 0.08 })
  const pTex = T.plazaTexture(q.aniso)
  const pMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.9 })
  kit.track(pTex)
  kit.track(pMat)
  add(plaza, kit.geo('plazaTop', () => new THREE.CircleGeometry(6.0, 72)), pMat, { y: 0.215, rx: -Math.PI / 2, cast: false })
  // planter + flag tower
  add(plaza, kit.cyl(1.55, 1.7, 0.55, 40), kit.mat('#ffffff', { roughness: 0.6 }), { y: 0.48 })
  add(plaza, kit.cyl(1.62, 1.62, 0.1, 40), kit.mat(PALETTE.crimson, { roughness: 0.5 }), { y: 0.78 })
  add(plaza, kit.cyl(1.4, 1.4, 0.1, 40), kit.mat('#7b4f32'), { y: 0.76, cast: false })
  const shrubCols = ['#5cb85c', '#77c46a', '#4fae5a']
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU
    add(plaza, kit.sphere(0.42, 14), kit.mat(shrubCols[i % 3]), { x: Math.cos(a) * 1.05, y: 0.95, z: Math.sin(a) * 1.05, s: [1, 0.8, 1] })
    add(plaza, kit.sphere(0.09, 8), kit.mat(['#ffffff', '#f5c343', '#f39ab7'][i % 3]), { x: Math.cos(a + 0.3) * 1.25, y: 1.18, z: Math.sin(a + 0.3) * 1.25, cast: false })
  }
  const poleH = 7.2
  add(plaza, kit.cyl(0.08, 0.11, poleH, 12), kit.mat('#ffffff', { metalness: 0.5, roughness: 0.3 }), { y: 0.8 + poleH / 2 })
  add(plaza, kit.sphere(0.18, 14), kit.mat(PALETTE.gold, { metalness: 0.6, roughness: 0.3 }), { y: 0.8 + poleH + 0.12 })
  const flagGeo = new THREE.PlaneGeometry(2.6, 1.6, 20, 8)
  flagGeo.translate(1.3, 0, 0)
  kit.track(flagGeo)
  const flagTex = T.flagTexture(q.aniso)
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.7 })
  kit.track(flagTex)
  kit.track(flagMat)
  const flag = new THREE.Mesh(flagGeo, flagMat)
  flag.position.set(0.08, 0.8 + poleH - 0.85, 0)
  flag.rotation.y = -0.5
  flag.castShadow = true
  plaza.add(flag)
  const flagBase = Float32Array.from(flagGeo.attributes.position.array)
  updaters.push((t) => {
    const p = flagGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = flagBase[i * 3]
      const y = flagBase[i * 3 + 1]
      const amp = (x / 2.6) * 0.32
      p.setZ(i, Math.sin(x * 2.2 - t * 4.2 + y * 0.6) * amp)
      p.setY(i, y - (x / 2.6) * 0.12 + Math.sin(x * 1.7 - t * 3.1) * 0.04 * (x / 2.6))
    }
    p.needsUpdate = true
    flagGeo.computeVertexNormals()
  })

  // lamps + bunting radiating from the flag pole
  const lampMat = kit.mat(PALETTE.burgundy, { metalness: 0.4, roughness: 0.4 })
  const glow = kit.mat('#fff6d6', { emissive: '#ffe9a8', emissiveIntensity: 0.8, roughness: 0.3 })
  const lampTops = []
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU
    const x = Math.cos(a) * 5.65
    const z = Math.sin(a) * 5.65
    add(plaza, kit.cyl(0.06, 0.08, 2.5, 10), lampMat, { x, y: 0.2 + 1.25, z })
    add(plaza, kit.cyl(0.16, 0.16, 0.08, 12), lampMat, { x, y: 0.22, z })
    add(plaza, kit.sphere(0.22, 16), glow, { x, y: 2.85, z, cast: false })
    add(plaza, kit.cyl(0.24, 0.18, 0.08, 12), lampMat, { x, y: 3.08, z })
    lampTops.push(new THREE.Vector3(x, 2.75, z))
  }
  const penGeo = kit.geo('pennant', () => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.16, 0, 0, 0.16, 0, 0, 0, -0.34, 0], 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3))
    return g
  })
  const perString = 9
  const pennants = new THREE.InstancedMesh(penGeo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), lampTops.length * perString)
  kit.track(pennants.material)
  const top = new THREE.Vector3(0, 0.8 + poleH - 1.2, 0)
  const lineMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })
  kit.track(lineMat)
  const penCols = [PALETTE.gold, PALETTE.crimson, PALETTE.orange, '#ffffff', '#3aa877']
  const penData = []
  let pi = 0
  lampTops.forEach((lt, si) => {
    const pts = []
    for (let k = 0; k <= 24; k++) {
      const u = k / 24
      const p = top.clone().lerp(lt, u)
      p.y -= Math.sin(u * Math.PI) * 0.9
      pts.push(p)
    }
    const lg = new THREE.BufferGeometry().setFromPoints(pts)
    kit.track(lg)
    plaza.add(new THREE.Line(lg, lineMat))
    for (let k = 1; k <= perString; k++) {
      const u = k / (perString + 1)
      const p = top.clone().lerp(lt, u)
      p.y -= Math.sin(u * Math.PI) * 0.9
      const yaw = Math.atan2(lt.x - top.x, lt.z - top.z) + Math.PI / 2
      penData.push({ p, yaw, ph: si + k * 0.7 })
      pennants.setColorAt(pi, col.set(penCols[(k + si) % penCols.length]))
      pi++
    }
  })
  const setPennants = (t) => {
    penData.forEach((pd, i) => {
      qt.setFromEuler(new THREE.Euler(Math.sin(t * 2.2 + pd.ph) * 0.35, pd.yaw, 0))
      sc.set(1, 1, 1)
      m4.compose(pd.p, qt, sc)
      pennants.setMatrixAt(i, m4)
    })
    pennants.instanceMatrix.needsUpdate = true
  }
  setPennants(0)
  plaza.add(pennants)
  updaters.push(setPennants)

  // benches around the plaza, flanking the front and back paths
  const benchAt = (x, z, ry) => {
    const b = new THREE.Group()
    b.position.set(x, 0.2, z)
    b.rotation.y = ry
    add(b, kit.rbox(1.3, 0.08, 0.36, 0.03), kit.mat(PALETTE.wood), { y: 0.36 })
    add(b, kit.rbox(1.3, 0.3, 0.07, 0.03), kit.mat(PALETTE.wood), { y: 0.56, z: -0.17, rx: -0.12 })
    for (const sx of [-0.52, 0.52]) add(b, kit.rbox(0.07, 0.36, 0.34, 0.02), kit.mat(PALETTE.burgundy), { x: sx, y: 0.18 })
    root.add(b)
  }
  for (const a of [60, 120, -60, -120, 22, 158, -22, -158]) {
    const rad = (a * Math.PI) / 180
    if (Math.abs(a) === 22 || Math.abs(a) === 158) continue
    const x = Math.cos(rad) * 4.3
    const z = Math.sin(rad) * 4.3
    benchAt(x, z, Math.atan2(-x, -z) + Math.PI)
  }

  // ── paths ────────────────────────────────────────────────
  const pathMat = kit.mat(PALETTE.path, { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const curbMat = kit.mat('#e3cfa5', { roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  const curves = []
  PATHS.forEach((pts) => {
    const a = ribbon(pts, 2.5, 0.025)
    const b = ribbon(pts, 1.95, 0.05)
    kit.track(a.geometry)
    kit.track(b.geometry)
    const m1 = new THREE.Mesh(a.geometry, curbMat)
    const m2 = new THREE.Mesh(b.geometry, pathMat)
    m1.receiveShadow = m2.receiveShadow = true
    root.add(m1, m2)
    curves.push(b.curve)
  })
  // stepping-stone dots along the paths' centre
  const dotGeo = kit.geo('dot', () => new THREE.CircleGeometry(0.16, 14).rotateX(-Math.PI / 2))
  const dots = []
  curves.forEach((c, ci) => {
    const len = c.getLength()
    for (let s = 1.2; s < len - 0.6; s += 1.1) dots.push(c.getPointAt(s / len))
  })
  const dotMesh = new THREE.InstancedMesh(dotGeo, kit.mat('#ead9b4', { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), dots.length)
  dots.forEach((p, i) => {
    m4.makeTranslation(p.x, 0.06, p.z)
    dotMesh.setMatrixAt(i, m4)
  })
  dotMesh.receiveShadow = true
  root.add(dotMesh)

  // ── entrance arch at the front of the island ─────────────
  const arch = new THREE.Group()
  arch.position.set(0, 0, 21.4)
  root.add(arch)
  const navy = kit.mat(PALETTE.burgundy, { roughness: 0.5 })
  for (const s of [-1, 1]) {
    add(arch, kit.rbox(0.7, 3.1, 0.7, 0.14), navy, { x: s * 3.1, y: 1.55 })
    add(arch, kit.rbox(0.9, 0.2, 0.9, 0.08), kit.mat(PALETTE.gold), { x: s * 3.1, y: 3.15 })
    add(arch, kit.sphere(0.28, 16), kit.mat(PALETTE.crimson, { roughness: 0.4 }), { x: s * 3.1, y: 3.5 })
  }
  add(arch, kit.rbox(6.9, 1.05, 0.32, 0.12), kit.mat(PALETTE.gold, { roughness: 0.6 }), { y: 2.55 })
  const banner = bannerTexture('THE PLAYVERSE')
  kit.track(banner)
  const bMat = new THREE.MeshStandardMaterial({ map: banner, roughness: 0.6 })
  kit.track(bMat)
  add(arch, kit.geo('bannerPlane', () => new THREE.PlaneGeometry(6.4, 1.25)), bMat, { y: 2.55, z: 0.17, cast: false, s: [1, 0.72, 1] })
  // star on top
  const starShape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? 0.22 : 0.5
    const a = Math.PI / 2 + (i / 10) * TAU
    starShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr)
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 })
  kit.track(starGeo)
  const star = add(arch, starGeo, kit.mat(PALETTE.crimson, { roughness: 0.4 }), { y: 3.55, z: -0.07 })
  updaters.push((t) => (star.rotation.y = Math.sin(t * 0.8) * 0.5))

  // ── back lookout: telescope + benches ────────────────────
  const look = new THREE.Group()
  look.position.set(0, 0, -17.2)
  root.add(look)
  add(look, kit.cyl(1.6, 1.7, 0.16, 40), kit.mat(PALETTE.curb), { y: 0.06 })
  add(look, kit.cyl(1.4, 1.4, 0.18, 40), kit.mat('#f4ead6'), { y: 0.08 })
  const scope = new THREE.Group()
  scope.position.set(0, 0, -0.5)
  add(scope, kit.cyl(0.05, 0.08, 1.1, 10), navy, { y: 0.7 })
  add(scope, kit.cyl(0.1, 0.13, 0.7, 14), kit.mat(PALETTE.gold, { metalness: 0.4, roughness: 0.35 }), { y: 1.3, rx: 1.1 })
  look.add(scope)

  // ── landscaping (instanced trees, bushes, flowers) ───────
  const blockers = Object.entries(PLACEMENT).map(([key]) => {
    const rr = rect(key)
    return { ...rr, pad: 0.7 }
  })
  const pathPts = []
  curves.forEach((c) => c.getSpacedPoints(80).forEach((p) => pathPts.push(p)))
  const pathDist = (x, z) => {
    let m = Infinity
    for (const p of pathPts) {
      const dd = (p.x - x) ** 2 + (p.z - z) ** 2
      if (dd < m) m = dd
    }
    return Math.sqrt(m)
  }
  const blocked = (x, z, pad = 0) => {
    for (const b of blockers) if (Math.abs(x - b.x) < b.w / 2 + b.pad + pad && Math.abs(z - b.z) < b.d / 2 + b.pad + pad) return true
    if (Math.hypot(x, z) < 7.2 + pad) return true
    if (Math.abs(x) < 3.9 + pad && z > 20 - pad && z < 22.6 + pad) return true // arch
    if (Math.hypot(x, z + 17.2) < 2 + pad) return true // lookout
    return false
  }

  const trees = []
  const RT = rng(42)
  for (let i = 0; i < 6000 && trees.length < 150; i++) {
    const x = (RT() - 0.5) * w
    const z = (RT() - 0.5) * d
    if (!insideIsland(x, z, 0.9)) continue
    const ed = edgeDistance(x, z)
    if (ed > 4.5 && RT() > 0.35) continue
    if (blocked(x, z, 0.7)) continue
    if (pathDist(x, z) < 1.85) continue
    if (trees.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < 1.5 ** 2)) continue
    trees.push({ x, z, s: 0.75 + RT() * 0.55, type: RT() < 0.62 ? 0 : RT() < 0.7 ? 1 : 2, c: RT() })
  }
  const trunkGeo = kit.geo('trunk', () => new THREE.CylinderGeometry(0.1, 0.15, 1, 8).translate(0, 0.5, 0))
  const roundGeo = kit.geo('canopyRound', () => new THREE.IcosahedronGeometry(0.85, 2).scale(1, 0.92, 1).translate(0, 1.55, 0))
  const pineGeo = kit.geo('canopyPine', () =>
    mergeGeometries([
      new THREE.ConeGeometry(0.8, 1.2, 14).translate(0, 1.3, 0),
      new THREE.ConeGeometry(0.62, 1.0, 14).translate(0, 1.85, 0),
      new THREE.ConeGeometry(0.42, 0.8, 14).translate(0, 2.35, 0),
    ]),
  )
  const blobGeo = kit.geo('canopyBlob', () =>
    mergeGeometries([
      new THREE.IcosahedronGeometry(0.62, 2).translate(0, 1.35, 0),
      new THREE.IcosahedronGeometry(0.5, 2).translate(0.32, 1.9, 0.1),
      new THREE.IcosahedronGeometry(0.42, 2).translate(-0.3, 1.95, -0.1),
    ]),
  )
  const canopyGeos = [roundGeo, pineGeo, blobGeo]
  const greens = ['#5cb85c', '#4fae5a', '#77c46a', '#3f9f55', '#8fd16b', '#6cc070']
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, kit.mat('#9a6a45', { roughness: 0.9 }), trees.length)
  trunkMesh.castShadow = true
  const canopyMeshes = canopyGeos.map((g, i) => {
    const n = trees.filter((t) => t.type === i).length
    const m = new THREE.InstancedMesh(g, kit.mat('#ffffff', { roughness: 0.8 }), Math.max(1, n))
    m.count = n
    m.castShadow = true
    m.receiveShadow = true
    return m
  })
  const counters = [0, 0, 0]
  trees.forEach((t, i) => {
    const s = t.s
    ps.set(t.x, 0, t.z)
    qt.setFromEuler(new THREE.Euler(0, t.c * TAU, 0))
    sc.set(s, s * (t.type === 1 ? 1.1 : 1), s)
    m4.compose(ps, qt, sc)
    trunkMesh.setMatrixAt(i, m4)
    const cm = canopyMeshes[t.type]
    cm.setMatrixAt(counters[t.type], m4)
    const special = t.c > 0.93 ? '#f39ab7' : t.c > 0.88 ? '#f5c343' : null
    cm.setColorAt(counters[t.type], col.set(special && t.type !== 1 ? special : greens[Math.floor(t.c * greens.length) % greens.length]))
    counters[t.type]++
  })
  root.add(trunkMesh, ...canopyMeshes)

  // bushes hugging the facilities and paths
  const bushes = []
  const RB = rng(99)
  for (let i = 0; i < 8000 && bushes.length < 170; i++) {
    const x = (RB() - 0.5) * w
    const z = (RB() - 0.5) * d
    if (!insideIsland(x, z, 0.6)) continue
    if (blocked(x, z, -0.25)) continue
    const pd = pathDist(x, z)
    const nearPath = pd > 1.45 && pd < 2.1
    const nearBlock = blocked(x, z, 0.55)
    if (!nearPath && !nearBlock) continue
    if (pd < 1.45) continue
    if (trees.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < 0.9 ** 2)) continue
    if (bushes.some((b) => (b.x - x) ** 2 + (b.z - z) ** 2 < 0.62 ** 2)) continue
    bushes.push({ x, z, s: 0.32 + RB() * 0.28, c: RB() })
  }
  const bushMesh = new THREE.InstancedMesh(kit.geo('bush', () => new THREE.IcosahedronGeometry(1, 2).scale(1, 0.75, 1)), kit.mat('#ffffff', { roughness: 0.85 }), bushes.length)
  bushes.forEach((b, i) => {
    ps.set(b.x, b.s * 0.45, b.z)
    qt.identity()
    sc.setScalar(b.s)
    m4.compose(ps, qt, sc)
    bushMesh.setMatrixAt(i, m4)
    bushMesh.setColorAt(i, col.set(greens[Math.floor(b.c * greens.length)]))
  })
  bushMesh.castShadow = true
  bushMesh.receiveShadow = true
  root.add(bushMesh)

  // flowers: tiny dots of colour sprinkled on the lawns
  const flowers = []
  const RF = rng(5)
  for (let i = 0; i < 9000 && flowers.length < 420; i++) {
    const x = (RF() - 0.5) * w
    const z = (RF() - 0.5) * d
    if (!insideIsland(x, z, 0.5)) continue
    if (blocked(x, z, -0.3)) continue
    if (pathDist(x, z) < 1.4) continue
    // cluster: accept mostly near others or near the plaza
    const cl = Math.sin(x * 0.7) * Math.cos(z * 0.6) > 0.35 || Math.hypot(x, z) < 9.5
    if (!cl && RF() > 0.08) continue
    flowers.push({ x, z, c: RF() })
  }
  const flowerMesh = new THREE.InstancedMesh(kit.sphere(0.075, 6), kit.mat('#ffffff', { roughness: 0.6 }), flowers.length)
  const fcols = ['#ffffff', '#f5c343', '#f39ab7', '#ef4444', '#ffd6e5']
  flowers.forEach((f, i) => {
    m4.makeTranslation(f.x, 0.07, f.z)
    flowerMesh.setMatrixAt(i, m4)
    flowerMesh.setColorAt(i, col.set(fcols[Math.floor(f.c * fcols.length)]))
  })
  root.add(flowerMesh)

  // ── people strolling along the paths ─────────────────────
  const walkers = [
    { c: 6, speed: 0.022, off: 0.1, shirt: PALETTE.crimson },
    { c: 6, speed: 0.018, off: 0.6, shirt: PALETTE.orange },
    { c: 2, speed: 0.02, off: 0.3, shirt: PALETTE.gold },
    { c: 5, speed: 0.024, off: 0.75, shirt: '#ffffff' },
    { c: 7, speed: 0.03, off: 0.2, shirt: PALETTE.orange },
    { c: 0, speed: 0.035, off: 0.5, shirt: '#f39ab7' },
  ].map((wk, i) => {
    const p = person(kit, wk.shirt, { i, shorts: i % 2 ? PALETTE.ink : PALETTE.orange })
    p.userData.baseY = 0.05
    root.add(p)
    return { ...wk, p }
  })
  const wp = new THREE.Vector3()
  const wn = new THREE.Vector3()
  updaters.push((t) => {
    walkers.forEach((wk, i) => {
      const c = curves[wk.c]
      const ph = (t * wk.speed + wk.off) % 2
      const u = 0.06 + 0.88 * (ph < 1 ? ph : 2 - ph)
      c.getPointAt(u, wp)
      c.getPointAt(Math.min(1, Math.max(0, u + (ph < 1 ? 0.01 : -0.01))), wn)
      const side = i % 2 ? 0.4 : -0.4
      const dx = wn.x - wp.x
      const dz = wn.z - wp.z
      const L = Math.hypot(dx, dz) || 1
      wk.p.position.set(wp.x + (-dz / L) * side, 0.05, wp.z + (dx / L) * side)
      wk.p.rotation.y = Math.atan2(dx, dz)
      stride(wk.p, t * 6 + i, 0.45)
    })
  })

  // ── clouds ───────────────────────────────────────────────
  const cloudMat = kit.mat('#ffffff', { roughness: 1, emissive: '#eaf4ff', emissiveIntensity: 0.35 })
  const clouds = []
  const cloudSpots = [
    [-40, -3, 6, 1.4], [38, -2, -8, 1.2], [-34, -6, -22, 1.1], [34, -7, 20, 1.3], [-12, -9, 30, 1.0], [16, -10, 30, 0.9], [0, -4, -32, 1.2], [44, -9, 6, 0.9], [-46, -8, -8, 0.9],
  ]
  const RC = rng(3)
  cloudSpots.forEach(([x, y, z, s], i) => {
    const c = new THREE.Group()
    c.position.set(x, y, z)
    for (let k = 0; k < 6; k++) {
      const rr = (0.9 + RC() * 1.1) * s
      add(c, kit.sphere(1, 18), cloudMat, { x: (k - 2.5) * 1.1 * s, y: Math.sin((k / 5) * Math.PI) * 0.6 * s, z: (RC() - 0.5) * 1.2 * s, s: [rr * 1.2, rr * 0.85, rr], cast: false, receive: false })
    }
    c.userData = { x, y, ph: i * 1.3 }
    root.add(c)
    clouds.push(c)
  })
  updaters.push((t) => {
    clouds.forEach((c) => {
      c.position.x = c.userData.x + Math.sin(t * 0.05 + c.userData.ph) * 2.2
      c.position.y = c.userData.y + Math.sin(t * 0.3 + c.userData.ph) * 0.25
    })
  })

  // ── a hot-air balloon drifting over the park ──────────────
  const balloonTex = (() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 64
    const g = c.getContext('2d')
    const cols = [PALETTE.crimson, '#ffffff', PALETTE.gold, '#ffffff']
    for (let i = 0; i < 16; i++) {
      g.fillStyle = cols[i % 4]
      g.fillRect(i * 32, 0, 32, 64)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })()
  kit.track(balloonTex)
  const balloonMat = new THREE.MeshStandardMaterial({ map: balloonTex, roughness: 0.55 })
  kit.track(balloonMat)
  const balloon = new THREE.Group()
  const env = new THREE.Mesh(kit.geo('balloonEnv', () => {
    const pts = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI
      const r = Math.pow(Math.sin(a), 0.85) * (0.45 + 0.55 * Math.min(1, (a / Math.PI) * 1.4))
      pts.push(new THREE.Vector2(Math.max(0.001, r * 2.1), -Math.cos(a) * 2.5))
    }
    return new THREE.LatheGeometry(pts, 32)
  }), balloonMat)
  env.castShadow = true
  balloon.add(env)
  add(balloon, kit.rbox(0.8, 0.55, 0.8, 0.12), kit.mat('#b07a48'), { y: -3.6 })
  add(balloon, kit.rbox(0.86, 0.1, 0.86, 0.04), kit.mat(PALETTE.burgundy), { y: -3.34 })
  for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) rod(balloon, kit, [x, -3.3, z], [x * 2.2, -2.2, z * 2.2], 0.02, kit.mat('#6b4a2e'))
  balloon.position.set(22, 2.2, -30)
  balloon.scale.setScalar(1.1)
  root.add(balloon)
  updaters.push((t) => {
    balloon.position.y = 2.2 + Math.sin(t * 0.5) * 0.7
    balloon.position.x = 22 + Math.sin(t * 0.07) * 3
    balloon.rotation.y = t * 0.12
  })

  return {
    root,
    kit,
    zones,
    sky: [...clouds, balloon],
    update(t, dt) {
      for (const u of updaters) u(t, dt)
    },
  }
}
