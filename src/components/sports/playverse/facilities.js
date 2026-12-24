// ─────────────────────────────────────────────────────────────
// The seven facilities of the Playverse. Each builder returns
//   { group, footprint:[w,d], hit:[meshes], anchorY, update(t) }
// Modelled after the school's real facilities (photos in
// /public/images/sports): indoor pool with red corrugated wall
// and swimmer mural, red/green basketball court (also used for
// skating), practice nets for cricket, two pickleball courts,
// a green indoor badminton hall and the football pitch.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { add, rod, surface, PALETTE } from './kit.js'
import * as T from './textures.js'

const TAU = Math.PI * 2
const PLINTH = 0.32

function plinth(g, kit, w, d, color, r = 0.35) {
  add(g, kit.rbox(w, PLINTH + 0.1, d, r, 4), kit.mat(color, { roughness: 0.92 }), { y: (PLINTH + 0.1) / 2 - 0.1 })
  return PLINTH
}

function hitBox(g, w, h, d, y = h / 2, x = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial())
  m.position.set(x, y, z)
  m.visible = false
  g.add(m)
  return m
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v))
}
function smooth(v) {
  v = clamp01(v)
  return v * v * (3 - 2 * v)
}

// ── A tiny person ─────────────────────────────────────────────
export function person(kit, shirt, o = {}) {
  const g = new THREE.Group()
  const skin = kit.mat(o.skin || PALETTE.skin[(o.i || 0) % PALETTE.skin.length], { roughness: 0.7 })
  const shorts = kit.mat(o.shorts || PALETTE.ink)
  const top = kit.mat(shirt, { roughness: 0.7 })
  const legG = kit.geo('pp:leg', () => new THREE.CapsuleGeometry(0.07, 0.26, 3, 8).translate(0, -0.16, 0))
  const armG = kit.geo('pp:arm', () => new THREE.CapsuleGeometry(0.048, 0.22, 3, 8).translate(0, -0.13, 0))
  const torsoG = kit.geo('pp:torso', () => new THREE.CapsuleGeometry(0.14, 0.2, 4, 12))
  const hairG = kit.geo('pp:hair', () => new THREE.SphereGeometry(0.128, 14, 8, 0, TAU, 0, Math.PI * 0.55))
  const legL = add(g, legG, shorts, { x: -0.075, y: 0.4 })
  const legR = add(g, legG, shorts, { x: 0.075, y: 0.4 })
  const body = add(g, torsoG, top, { y: 0.56 })
  const armL = add(g, armG, top, { x: -0.19, y: 0.7, rz: -0.18 })
  const armR = add(g, armG, top, { x: 0.19, y: 0.7, rz: 0.18 })
  const head = add(g, kit.sphere(0.12, 16), skin, { y: 0.9 })
  add(g, hairG, kit.mat(o.hair || '#2b1d14'), { y: 0.915, rx: -0.25 })
  if (o.cap) add(g, kit.geo('pp:cap', () => new THREE.SphereGeometry(0.132, 14, 8, 0, TAU, 0, Math.PI * 0.5)), kit.mat(o.cap), { y: 0.92 })
  g.userData = { legL, legR, armL, armR, body, head }
  return g
}

// simple run / walk cycle on a person
export function stride(p, t, amp = 0.6) {
  const u = p.userData
  const s = Math.sin(t)
  u.legL.rotation.x = s * amp
  u.legR.rotation.x = -s * amp
  u.armL.rotation.x = -s * amp * 0.8
  u.armR.rotation.x = s * amp * 0.8
  if (u.baseY !== undefined) p.position.y = u.baseY + Math.abs(Math.cos(t)) * 0.04 * amp
}

function ballTexture(kind) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d')
  if (kind === 'football') {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#1b1b1b'
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 6; i++) {
        g.beginPath()
        g.arc(i * 43 + (r % 2) * 21 + 10, 20 + r * 44, 11, 0, TAU)
        g.fill()
      }
  } else {
    g.fillStyle = '#f07a2a'
    g.fillRect(0, 0, 256, 128)
    g.strokeStyle = '#3a1a08'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(0, 64)
    g.lineTo(256, 64)
    for (const x of [0, 64, 128, 192, 256]) {
      g.moveTo(x, 0)
      g.lineTo(x, 128)
    }
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function netMaterial(kit, color, repeatX, repeatY, opacity = 0.9, cells = 16) {
  const tex = T.netTexture(cells)
  tex.repeat.set(repeatX, repeatY)
  const m = new THREE.MeshStandardMaterial({
    color,
    alphaMap: tex,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    roughness: 0.8,
  })
  kit.track(tex)
  kit.track(m)
  return m
}

function plane(parent, kit, w, h, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = false } = {}) {
  const m = new THREE.Mesh(kit.geo(`pln:${w}:${h}`, () => new THREE.PlaneGeometry(w, h)), material)
  m.position.set(x, y, z)
  m.rotation.set(rx, ry, rz)
  m.castShadow = cast
  m.receiveShadow = true
  parent.add(m)
  return m
}

function bench(parent, kit, x, z, ry = 0, color = PALETTE.burgundy) {
  const b = new THREE.Group()
  b.position.set(x, 0, z)
  b.rotation.y = ry
  add(b, kit.rbox(1.3, 0.08, 0.36, 0.03), kit.mat(PALETTE.wood), { y: 0.36 })
  add(b, kit.rbox(1.3, 0.3, 0.07, 0.03), kit.mat(PALETTE.wood), { y: 0.56, z: -0.17, rx: -0.12 })
  for (const sx of [-0.52, 0.52]) add(b, kit.rbox(0.07, 0.36, 0.34, 0.02), kit.mat(color, { metalness: 0.3, roughness: 0.5 }), { x: sx, y: 0.18 })
  parent.add(b)
  return b
}

// ── 01 · Swimming: indoor pavilion, glass vault roof ──────────
function buildSwimming(kit, q) {
  const g = new THREE.Group()
  const W = 15.5
  const D = 11
  const top = plinth(g, kit, W, D, '#eaf2f4')
  const PW = 11.6
  const PD = 7.25
  const px = 0.9
  const pz = 0.75
  // pool floor + coping
  const floor = surface(g, kit, PW, PD, T.poolFloorTexture(6, q.aniso), top + 0.01)
  floor.position.set(px, top + 0.01, pz)
  const coping = kit.mat('#ffffff', { roughness: 0.55 })
  const cw = 0.32
  add(g, kit.rbox(PW + cw * 2, 0.16, cw, 0.06), coping, { x: px, y: top + 0.08, z: pz - PD / 2 - cw / 2 })
  add(g, kit.rbox(PW + cw * 2, 0.16, cw, 0.06), coping, { x: px, y: top + 0.08, z: pz + PD / 2 + cw / 2 })
  add(g, kit.rbox(cw, 0.16, PD, 0.06), coping, { x: px - PW / 2 - cw / 2, y: top + 0.08, z: pz })
  add(g, kit.rbox(cw, 0.16, PD, 0.06), coping, { x: px + PW / 2 + cw / 2, y: top + 0.08, z: pz })
  // water
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#1aa3d9') },
      uShallow: { value: new THREE.Color('#7fe0f5') },
      uSize: { value: new THREE.Vector2(PW, PD) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec2 uSize;
      varying vec2 vUv;
      void main(){
        vec2 p = vUv * uSize;
        float w = sin(p.x*1.7 + uTime*1.1) * 0.5 + sin(p.y*2.3 - uTime*0.9 + p.x*0.7) * 0.5;
        float k = abs(sin((p.x*0.8 + p.y*0.55)*2.2 + w*1.6 + uTime*0.7));
        float k2 = abs(sin((p.x*0.5 - p.y*0.9)*2.6 - w*1.2 - uTime*0.5));
        float caustic = smoothstep(0.86, 1.0, k) * 0.6 + smoothstep(0.9, 1.0, k2) * 0.45;
        vec2 e = min(vUv, 1.0 - vUv) * uSize;
        float edge = smoothstep(0.0, 0.5, min(e.x, e.y));
        vec3 col = mix(uShallow, uDeep, 0.45 + w * 0.12);
        col = mix(col * 0.82, col, edge) + caustic * vec3(0.55, 0.62, 0.6);
        gl_FragColor = vec4(col, 0.58 + caustic * 0.25);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  kit.track(waterMat)
  const water = new THREE.Mesh(kit.geo(`pln:${PW}:${PD}`, () => new THREE.PlaneGeometry(PW, PD)), waterMat)
  water.rotation.x = -Math.PI / 2
  water.position.set(px, top + 0.13, pz)
  water.renderOrder = 2
  g.add(water)

  // lane ropes (instanced beads)
  const beadsPer = 46
  const ropes = 5
  const beads = new THREE.InstancedMesh(kit.sphere(0.075, 10), kit.mat('#ffffff', { roughness: 0.4 }), beadsPer * ropes)
  const m4 = new THREE.Matrix4()
  const col = new THREE.Color()
  let n = 0
  for (let r = 1; r <= ropes; r++) {
    const z = pz - PD / 2 + (PD / 6) * r
    for (let i = 0; i < beadsPer; i++) {
      const x = px - PW / 2 + 0.15 + (i / (beadsPer - 1)) * (PW - 0.3)
      m4.makeTranslation(x, top + 0.15, z)
      beads.setMatrixAt(n, m4)
      const end = i < 6 || i > beadsPer - 7
      beads.setColorAt(n, col.set(end ? (i % 2 ? PALETTE.crimson : '#ffffff') : i % 2 ? PALETTE.gold : PALETTE.orange))
      n++
    }
  }
  beads.castShadow = false
  g.add(beads)

  // starting blocks
  for (let l = 0; l < 6; l++) {
    const z = pz - PD / 2 + (PD / 6) * (l + 0.5)
    const blk = add(g, kit.rbox(0.42, 0.3, 0.42, 0.07), kit.mat(l % 2 ? PALETTE.burgundy : PALETTE.orange, { roughness: 0.5 }), { x: px - PW / 2 - 0.55, y: top + 0.15, z })
    blk.rotation.z = 0.12
  }
  // ladder rails
  for (const zz of [pz + PD / 2 - 0.5]) {
    for (const off of [-0.18, 0.18]) {
      const x = px + PW / 2 - 0.6 + off
      rod(g, kit, [x, top + 0.1, zz + 0.35], [x, top + 0.6, zz + 0.55], 0.03, kit.mat('#d9dee3', { metalness: 0.8, roughness: 0.25 }))
      rod(g, kit, [x, top + 0.6, zz + 0.55], [x, top + 0.6, zz + 0.75], 0.03, kit.mat('#d9dee3', { metalness: 0.8, roughness: 0.25 }))
    }
  }

  // hall: red corrugated back + left wall, mural, columns, glass vault
  const WALL_H = 3.4
  const corr = T.corrugatedTexture(q.aniso)
  corr.repeat.set(W / 2.2, 1)
  const corrMat = new THREE.MeshStandardMaterial({ map: corr, roughness: 0.6, metalness: 0.15 })
  kit.track(corr)
  kit.track(corrMat)
  add(g, kit.rbox(W, WALL_H, 0.36, 0.08), corrMat, { y: top + WALL_H / 2, z: -D / 2 + 0.2 })
  const corrL = corr.clone()
  corrL.repeat.set(D / 2.2, 1)
  corrL.needsUpdate = true
  const corrMatL = new THREE.MeshStandardMaterial({ map: corrL, roughness: 0.6, metalness: 0.15 })
  kit.track(corrL)
  kit.track(corrMatL)
  add(g, kit.rbox(0.36, WALL_H, D - 0.2, 0.08), corrMatL, { x: -W / 2 + 0.2, y: top + WALL_H / 2, z: 0.1 })
  // navy skirting & yellow trim on walls
  add(g, kit.rbox(W, 0.5, 0.42, 0.06), kit.mat(PALETTE.burgundy), { y: top + 0.25, z: -D / 2 + 0.2 })
  add(g, kit.rbox(0.42, 0.5, D - 0.2, 0.06), kit.mat(PALETTE.burgundy), { x: -W / 2 + 0.2, y: top + 0.25, z: 0.1 })
  add(g, kit.rbox(W, 0.14, 0.44, 0.05), kit.mat(PALETTE.gold), { y: top + WALL_H, z: -D / 2 + 0.2 })
  add(g, kit.rbox(0.44, 0.14, D - 0.2, 0.05), kit.mat(PALETTE.gold), { x: -W / 2 + 0.2, y: top + WALL_H, z: 0.1 })
  // mural on the back wall
  const mural = new THREE.MeshStandardMaterial({ map: T.muralTexture(q.aniso), roughness: 0.7 })
  kit.track(mural.map)
  kit.track(mural)
  plane(g, kit, 7.4, 2.2, mural, { x: px, y: top + 1.75, z: -D / 2 + 0.39 })

  // columns
  const colMat = kit.mat('#ffffff', { roughness: 0.4 })
  const colX = [-W / 2 + 0.25, -W / 6, W / 6, W / 2 - 0.3]
  for (const x of colX) add(g, kit.cyl(0.13, 0.15, WALL_H, 14), colMat, { x, y: top + WALL_H / 2, z: D / 2 - 0.3 })
  add(g, kit.cyl(0.13, 0.15, WALL_H, 14), colMat, { x: W / 2 - 0.3, y: top + WALL_H / 2, z: -D / 2 + 0.4 })
  // eave beams
  add(g, kit.rbox(W, 0.18, 0.24, 0.05), colMat, { y: top + WALL_H, z: D / 2 - 0.3 })
  add(g, kit.rbox(0.24, 0.18, D - 0.6, 0.05), colMat, { x: W / 2 - 0.3, y: top + WALL_H, z: 0 })

  // barrel-vault glass roof (along x)
  const R = (D - 0.5) / 2
  const vault = new THREE.Group()
  vault.position.set(0, top + WALL_H, -0.05)
  vault.scale.y = 0.42
  g.add(vault)
  const glass = new THREE.MeshStandardMaterial({
    color: '#bfe9ff',
    transparent: true,
    opacity: 0.2,
    roughness: 0.05,
    metalness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.6,
  })
  kit.track(glass)
  const vaultGeo = kit.geo(`vault:${R}:${W}`, () => new THREE.CylinderGeometry(R, R, W, 32, 1, true, -Math.PI / 2, Math.PI))
  const vaultMesh = new THREE.Mesh(vaultGeo, glass)
  vaultMesh.rotation.z = Math.PI / 2
  vaultMesh.renderOrder = 3
  vault.add(vaultMesh)
  const ribMat = kit.mat('#ffffff', { roughness: 0.35 })
  const ribs = 7
  for (let i = 0; i < ribs; i++) {
    const x = -W / 2 + 0.3 + (i / (ribs - 1)) * (W - 0.6)
    const rib = new THREE.Mesh(kit.geo(`rib:${R}`, () => new THREE.TorusGeometry(R, 0.07, 6, 32, Math.PI)), ribMat)
    rib.position.x = x
    rib.rotation.y = Math.PI / 2
    rib.castShadow = true
    vault.add(rib)
  }
  // ridge beam
  const ridge = new THREE.Mesh(kit.cyl(0.07, 0.07, W, 8), ribMat)
  ridge.rotation.z = Math.PI / 2
  ridge.position.y = R
  vault.add(ridge)

  // lifeguard chair + loungers + people
  const chair = new THREE.Group()
  chair.position.set(px + PW / 2 + 0.95, top, pz - 1.6)
  const yel = kit.mat(PALETTE.gold, { roughness: 0.5 })
  for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) rod(chair, kit, [x, 0, z], [x * 0.6, 1.3, z * 0.6], 0.035, kit.mat('#ffffff'))
  add(chair, kit.rbox(0.45, 0.08, 0.45, 0.04), yel, { y: 1.32 })
  add(chair, kit.rbox(0.45, 0.4, 0.06, 0.03), yel, { y: 1.55, x: 0.2, ry: Math.PI / 2 })
  g.add(chair)
  const guard = person(kit, PALETTE.crimson, { i: 1, shorts: PALETTE.crimson })
  guard.position.set(px + PW / 2 + 0.95, top + 0.95, pz - 1.6)
  guard.rotation.y = -Math.PI / 2
  guard.userData.legL.rotation.x = -1.4
  guard.userData.legR.rotation.x = -1.4
  g.add(guard)
  for (let i = 0; i < 2; i++) {
    const l = new THREE.Group()
    l.position.set(-3.6 + i * 1.3, top, D / 2 - 0.85)
    add(l, kit.rbox(0.62, 0.08, 1.2, 0.04), kit.mat(i ? PALETTE.orange : '#ffffff'), { y: 0.25 })
    add(l, kit.rbox(0.62, 0.08, 0.5, 0.04), kit.mat(i ? PALETTE.orange : '#ffffff'), { y: 0.4, z: -0.6, rx: 0.6 })
    for (const sx of [-0.25, 0.25]) for (const sz of [-0.5, 0.5]) add(l, kit.cyl(0.025, 0.025, 0.22, 6), kit.mat('#c9ced3'), { x: sx, y: 0.11, z: sz })
    g.add(l)
  }
  const towelColors = [PALETTE.gold, PALETTE.crimson]
  towelColors.forEach((c, i) => add(g, kit.rbox(0.5, 0.03, 0.9, 0.02), kit.mat(c), { x: -3.6 + i * 1.3, y: top + 0.31, z: D / 2 - 0.75 }))

  // swimmers (head + cap + arms) moving along lanes
  const swimmers = []
  const capCols = [PALETTE.crimson, PALETTE.gold, '#ffffff']
  ;[1, 3, 4].forEach((lane, i) => {
    const s = new THREE.Group()
    const z = pz - PD / 2 + (PD / 6) * (lane + 0.5)
    s.position.set(px, top + 0.12, z)
    add(s, kit.sphere(0.13, 14), kit.mat(PALETTE.skin[i % 4]), { y: 0.03 })
    add(s, kit.geo('swcap', () => new THREE.SphereGeometry(0.14, 14, 8, 0, TAU, 0, Math.PI / 2)), kit.mat(capCols[i]), { y: 0.05, rz: -0.6 })
    const body = add(s, kit.geo('swbody', () => new THREE.CapsuleGeometry(0.12, 0.5, 4, 10)), kit.mat(PALETTE.skin[i % 4]), { x: -0.45, y: -0.06, rz: Math.PI / 2, cast: false })
    const arm = add(s, kit.geo('swarm', () => new THREE.CapsuleGeometry(0.045, 0.32, 3, 6).translate(0, 0.2, 0)), kit.mat(PALETTE.skin[i % 4]), { x: -0.15, y: 0 })
    // splash ring
    const splash = add(s, kit.geo('splash', () => new THREE.RingGeometry(0.16, 0.26, 20).rotateX(-Math.PI / 2)), kit.basic('#ffffff', { transparent: true, opacity: 0.6, depthWrite: false }), { x: 0.05, y: 0.04, cast: false, receive: false })
    s.userData = { lane, speed: 0.12 + i * 0.03, phase: i * 0.37, arm, body, splash, minX: px - PW / 2 + 0.7, maxX: px + PW / 2 - 0.7 }
    swimmers.push(s)
    g.add(s)
  })

  const kids = [person(kit, PALETTE.orange, { i: 2, shorts: PALETTE.ink }), person(kit, PALETTE.gold, { i: 3, shorts: PALETTE.orange })]
  kids[0].position.set(px - PW / 2 - 0.6, top, pz + PD / 2 + 0.75)
  kids[0].rotation.y = 0.6
  kids[1].position.set(px - PW / 2 + 0.6, top, pz + PD / 2 + 0.85)
  kids[1].rotation.y = -2.4
  kids.forEach((k) => g.add(k))

  const hit = [hitBox(g, W, WALL_H + 1.2, D, (WALL_H + 1.2) / 2)]
  return {
    group: g,
    footprint: [W, D],
    hit,
    anchorY: top + WALL_H + 2.1,
    update(t) {
      waterMat.uniforms.uTime.value = t
      for (const s of swimmers) {
        const u = s.userData
        const span = u.maxX - u.minX
        const ph = (t * u.speed + u.phase) % 2
        const f = ph < 1 ? ph : 2 - ph
        const e = smooth(f * 1.08 - 0.04)
        s.position.x = u.minX + e * span
        s.rotation.y = ph < 1 ? 0 : Math.PI
        u.arm.rotation.z = -(t * 6 + u.phase * 10) % TAU
        const sp = 0.8 + 0.3 * Math.sin(t * 6 + u.phase * 10)
        u.splash.scale.set(sp, 1, sp)
      }
    },
  }
}

// ── 02 · Football pitch with goals, floodlights and stand ─────
function buildFootball(kit, q) {
  const g = new THREE.Group()
  const W = 16.4
  const D = 11
  const top = plinth(g, kit, W, D, '#3f9a45')
  const PW = 15
  const PD = 9.96
  surface(g, kit, PW, PD, T.footballTexture(q.aniso), top + 0.01)
  const white = kit.mat('#ffffff', { roughness: 0.35 })
  const gw = 2.4
  const gh = 0.95
  const gd = 0.8
  for (const s of [-1, 1]) {
    const x = s * (PW / 2 - 0.27)
    const xb = x + s * gd
    rod(g, kit, [x, top, -gw / 2], [x, top + gh, -gw / 2], 0.045, white)
    rod(g, kit, [x, top, gw / 2], [x, top + gh, gw / 2], 0.045, white)
    rod(g, kit, [x, top + gh, -gw / 2 - 0.04], [x, top + gh, gw / 2 + 0.04], 0.045, white)
    rod(g, kit, [x, top + gh, -gw / 2], [xb, top + 0.15, -gw / 2], 0.025, white)
    rod(g, kit, [x, top + gh, gw / 2], [xb, top + 0.15, gw / 2], 0.025, white)
    rod(g, kit, [xb, top + 0.02, -gw / 2], [xb, top + 0.02, gw / 2], 0.025, white)
    const netM = netMaterial(kit, '#ffffff', 3, 1.4, 0.85)
    // back net (slanted)
    const back = plane(g, kit, gw, Math.hypot(gd, gh - 0.1), netM, { x: x + s * gd * 0.5, y: top + gh * 0.55, z: 0, ry: Math.PI / 2 })
    back.rotation.set(0, Math.PI / 2, 0)
    back.rotateX(-s * Math.atan2(gd, gh - 0.1))
    // side nets (triangles approximated with planes, alpha so it reads fine)
    const sideNetM = netMaterial(kit, '#ffffff', 1, 1.1, 0.7)
    const triG = kit.geo(`tri:${gd}:${gh}:${s}`, () => {
      const sh = new THREE.Shape()
      sh.moveTo(0, 0)
      sh.lineTo(0, gh)
      sh.lineTo(s * gd, 0.15)
      sh.lineTo(s * gd, 0)
      sh.closePath()
      return new THREE.ShapeGeometry(sh)
    })
    for (const z of [-gw / 2, gw / 2]) {
      const tri = new THREE.Mesh(triG, sideNetM)
      tri.position.set(x, top, z)
      g.add(tri)
    }
  }
  // corner flags
  const flagG = kit.geo('cflag', () => {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0)
    sh.lineTo(0.38, -0.12)
    sh.lineTo(0, -0.26)
    return new THREE.ShapeGeometry(sh)
  })
  const flags = []
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = sx * (PW / 2 - 0.25)
      const z = sz * (PD / 2 - 0.25)
      rod(g, kit, [x, top, z], [x, top + 0.75, z], 0.02, kit.mat('#ffffff'))
      const f = new THREE.Mesh(flagG, kit.mat(sz < 0 ? PALETTE.gold : PALETTE.crimson, { side: THREE.DoubleSide }))
      f.position.set(x, top + 0.75, z)
      g.add(f)
      flags.push(f)
    }
  // floodlights
  for (const sx of [-1, 1]) {
    const x = sx * (W / 2 - 0.35)
    const z = -D / 2 + 0.35
    add(g, kit.cyl(0.08, 0.13, 5.4, 10), kit.mat(PALETTE.burgundy, { metalness: 0.4, roughness: 0.4 }), { x, y: top + 2.7, z })
    const head = new THREE.Group()
    head.position.set(x, top + 5.45, z)
    head.rotation.y = sx > 0 ? -0.6 : 0.6
    head.rotation.x = 0.35
    add(head, kit.rbox(1.25, 0.62, 0.18, 0.06), kit.mat(PALETTE.burgundy), {})
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) add(head, kit.rbox(0.32, 0.22, 0.04, 0.03), kit.mat('#fffbe8', { emissive: '#fff6cc', emissiveIntensity: 0.9 }), { x: -0.4 + i * 0.4, y: -0.14 + j * 0.28, z: 0.1, cast: false })
    g.add(head)
  }
  // small stand behind the pitch
  const stand = new THREE.Group()
  stand.position.set(0, 0, -D / 2 - 1.2)
  const seatCols = [PALETTE.crimson, PALETTE.gold, PALETTE.orange]
  for (let r = 0; r < 3; r++) {
    add(stand, kit.rbox(8.5 - r * 0.0, 0.32 + r * 0.32, 0.6, 0.1), kit.mat('#e9e4da'), { y: (0.32 + r * 0.32) / 2, z: -r * 0.6 + 0.6 })
    for (let i = 0; i < 12; i++) add(stand, kit.rbox(0.42, 0.18, 0.34, 0.06), kit.mat(seatCols[(i + r) % 3], { roughness: 0.5 }), { x: -3.85 + i * 0.7, y: 0.32 + r * 0.32 + 0.09, z: -r * 0.6 + 0.6 })
  }
  add(stand, kit.rbox(8.9, 0.12, 2.3, 0.05), kit.mat(PALETTE.burgundy), { y: 1.9 + 0.5, z: 0 })
  for (const sx of [-4.3, 4.3]) add(stand, kit.cyl(0.06, 0.06, 2.4, 8), kit.mat(PALETTE.burgundy), { x: sx, y: 1.2, z: -0.9 })
  g.add(stand)
  // players + rolling ball
  const shirts = [PALETTE.crimson, PALETTE.crimson, PALETTE.gold, PALETTE.gold, PALETTE.ink]
  const pos = [[-3.2, -1.2], [2.6, 1.8], [-1.0, 2.0], [3.6, -2.2], [-6.4, 0]]
  const players = shirts.map((c, i) => {
    const p = person(kit, c, { i, shorts: i === 4 ? PALETTE.ink : '#ffffff', hair: i % 2 ? '#3a2316' : '#1a120c' })
    p.position.set(pos[i][0], top, pos[i][1])
    p.userData.baseY = top
    p.userData.home = pos[i]
    g.add(p)
    return p
  })
  const ballTex = ballTexture('football')
  kit.track(ballTex)
  const ball = add(g, kit.sphere(0.14, 18), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.5 }), { y: top + 0.14 })
  kit.track(ball.material)
  const passes = [0, 2, 1, 3, 0]
  const hit = [hitBox(g, W, 2.4, D + 2.6, 1.2, 0, -1.2)]
  return {
    group: g,
    footprint: [W, D + 2.4],
    footprintZ: -1.2,
    hit,
    anchorY: top + 3.2,
    update(t) {
      const per = 2.2
      const k = Math.max(0, Math.floor(t / per)) % (passes.length - 1)
      const f = smooth(((t / per) % 1) * 1.25)
      const a = players[passes[k]].userData.home
      const b = players[passes[k + 1]].userData.home
      const x = a[0] + (b[0] - a[0]) * f
      const z = a[1] + (b[1] - a[1]) * f
      const dx = x - ball.position.x
      const dz = z - ball.position.z
      const dist = Math.hypot(dx, dz)
      if (dist > 1e-4) {
        const axis = new THREE.Vector3(dz, 0, -dx).normalize()
        ball.rotateOnWorldAxis(axis, dist / 0.14)
      }
      ball.position.x = x
      ball.position.z = z
      players.forEach((p, i) => {
        const h = p.userData.home
        p.lookAt(ball.position.x, p.position.y, ball.position.z)
        const target = i === passes[k + 1] ? 0.5 : 0
        p.position.x = h[0] + Math.sin(t * 0.7 + i) * 0.25
        p.position.z = h[1] + Math.cos(t * 0.6 + i * 2) * 0.2
        stride(p, t * 7 + i, 0.25 + target * 0.4)
      })
      flags.forEach((f2, i) => (f2.rotation.y = Math.sin(t * 2.4 + i) * 0.35))
    },
  }
}

// ── 03 · Cricket practice nets (two lanes, along z) ───────────
function buildCricket(kit, q) {
  const g = new THREE.Group()
  const W = 7.4
  const D = 15
  const top = plinth(g, kit, W, D, '#d7c9a6')
  const lanes = [-1.75, 1.75]
  const tex = T.cricketTexture(q.aniso)
  for (const x of lanes) {
    const s = surface(g, kit, 2.9, 14.2, x < 0 ? tex : tex.clone(), top + 0.01)
    s.position.x = x
  }
  const pipe = kit.mat('#f4f4f2', { roughness: 0.35, metalness: 0.2 })
  const H = 2.6
  const xs = [-3.45, 0, 3.45]
  const zs = [-7.1, -4.3, -1.5, 1.3, 4.1, 6.9]
  for (const x of xs) {
    for (const z of zs) rod(g, kit, [x, top, z], [x, top + H, z], 0.045, pipe)
    rod(g, kit, [x, top + H, zs[0]], [x, top + H, zs[zs.length - 1]], 0.04, pipe)
  }
  for (const z of zs) rod(g, kit, [xs[0], top + H, z], [xs[2], top + H, z], 0.035, pipe)
  // nets: sides, divider, back and roof
  const netCol = '#1f6b47'
  const sideLen = zs[zs.length - 1] - zs[0]
  for (const x of xs) plane(g, kit, sideLen, H, netMaterial(kit, netCol, sideLen / 0.9, H / 0.9, x === 0 ? 0.55 : 0.75, 10), { x, y: top + H / 2, z: (zs[0] + zs[zs.length - 1]) / 2, ry: Math.PI / 2 })
  plane(g, kit, xs[2] - xs[0], H, netMaterial(kit, netCol, 7, 2.6, 0.8, 10), { x: 0, y: top + H / 2, z: zs[0] })
  plane(g, kit, xs[2] - xs[0], sideLen, netMaterial(kit, netCol, 7, 14, 0.45, 10), { x: 0, y: top + H, z: (zs[0] + zs[zs.length - 1]) / 2, rx: -Math.PI / 2 })

  // stumps + bails at the batting end of each lane
  const wood = kit.mat('#f1d7a6', { roughness: 0.6 })
  for (const x of lanes) {
    for (const o of [-0.12, 0, 0.12]) add(g, kit.cyl(0.025, 0.025, 0.62, 8), wood, { x: x + o, y: top + 0.31, z: -5.9 })
    add(g, kit.rbox(0.3, 0.03, 0.03, 0.01), kit.mat('#d84b3c'), { x, y: top + 0.64, z: -5.9 })
  }
  // batter, bowler, kit bag
  const batter = person(kit, '#ffffff', { i: 2, shorts: '#ffffff', cap: PALETTE.burgundy })
  batter.position.set(lanes[0] + 0.25, top, -5.3)
  batter.rotation.y = Math.PI * 0.95
  const bat = new THREE.Group()
  add(bat, kit.rbox(0.09, 0.5, 0.04, 0.02), kit.mat(PALETTE.wood), { y: -0.35 })
  add(bat, kit.cyl(0.02, 0.02, 0.22, 6), kit.mat('#222222'), { y: -0.02 })
  bat.position.set(-0.2, 0.62, 0.05)
  batter.add(bat)
  batter.userData.armL.rotation.x = -0.6
  batter.userData.armR.rotation.x = -0.6
  g.add(batter)
  const bowler = person(kit, '#ffffff', { i: 0, shorts: '#ffffff' })
  bowler.position.set(lanes[0], top, 5.6)
  bowler.userData.baseY = top
  bowler.rotation.y = Math.PI
  g.add(bowler)
  const batter2 = person(kit, '#ffffff', { i: 3, shorts: '#ffffff', cap: PALETTE.crimson })
  batter2.position.set(lanes[1] - 0.25, top, -5.3)
  batter2.rotation.y = Math.PI
  g.add(batter2)
  const bag = new THREE.Group()
  bag.position.set(W / 2 + 0.7, 0, -4)
  add(bag, kit.rbox(0.9, 0.35, 0.4, 0.15), kit.mat(PALETTE.burgundy), { y: 0.18 })
  add(bag, kit.rbox(0.92, 0.06, 0.1, 0.03), kit.mat(PALETTE.gold), { y: 0.3 })
  g.add(bag)
  bench(g, kit, W / 2 + 0.8, -1.6, -Math.PI / 2)
  const ball = add(g, kit.sphere(0.07, 12), kit.mat('#c4262b', { roughness: 0.4 }), { x: lanes[0], y: top + 1, z: 5 })
  const hit = [hitBox(g, W, H + 0.6, D, (H + 0.6) / 2)]
  return {
    group: g,
    footprint: [W, D],
    hit,
    anchorY: top + H + 1.9,
    update(t) {
      const per = 2.8
      const f = (t % per) / per
      // run-up 0-0.35, delivery 0.35-0.62, hit 0.62-0.8, rest
      const run = smooth(f / 0.35)
      bowler.position.z = 6.6 - run * 1.6
      stride(bowler, t * 9, f < 0.35 ? 0.6 : 0.05)
      bowler.userData.armR.rotation.x = f > 0.3 && f < 0.42 ? -((f - 0.3) / 0.12) * Math.PI * 1.6 : 0
      if (f < 0.35) {
        ball.position.set(lanes[0] + 0.19, top + 0.72, bowler.position.z)
      } else if (f < 0.62) {
        const u = (f - 0.35) / 0.27
        const z0 = 4.9
        const zB = -3.2
        const zE = -5.2
        if (u < 0.65) {
          const v = u / 0.65
          ball.position.set(lanes[0] + 0.1, top + 1.9 * (1 - v) + 0.07 + Math.sin(v * Math.PI) * 0.35, z0 + (zB - z0) * v)
        } else {
          const v = (u - 0.65) / 0.35
          ball.position.set(lanes[0] + 0.1, top + 0.07 + Math.sin(v * Math.PI) * 0.6, zB + (zE - zB) * v)
        }
      } else if (f < 0.85) {
        const v = (f - 0.62) / 0.23
        ball.position.set(lanes[0] + 0.1 + v * 0.8, top + 0.4 + Math.sin(v * Math.PI) * 1.4, -5.2 + v * 3.2)
      } else {
        const v = (f - 0.85) / 0.15
        ball.position.set(lanes[0] + 0.9, top + 0.07 + Math.abs(Math.sin(v * Math.PI * 2)) * 0.15 * (1 - v), -2 + v * 0.6)
      }
      const swing = f > 0.55 && f < 0.75 ? Math.sin(((f - 0.55) / 0.2) * Math.PI) : 0
      bat.rotation.x = -swing * 1.6
      bat.rotation.z = swing * 0.6
    },
  }
}

// ── 04 · Pickleball: two courts ───────────────────────────────
function buildPickleball(kit, q) {
  const g = new THREE.Group()
  const W = 12.6
  const D = 10.2
  const top = plinth(g, kit, W, D, '#2f7f55')
  const PW = 12
  const PD = 9.6
  surface(g, kit, PW, PD, T.pickleballTexture(q.aniso), top + 0.01)
  const courtX = [-2.84, 2.84]
  const cw = 4.69
  const post = kit.mat(PALETTE.burgundy, { metalness: 0.3, roughness: 0.4 })
  for (const cx of courtX) {
    for (const s of [-1, 1]) add(g, kit.cyl(0.04, 0.04, 0.55, 8), post, { x: cx + s * (cw / 2 + 0.15), y: top + 0.27 })
    plane(g, kit, cw + 0.3, 0.42, netMaterial(kit, '#1b1b1b', 18, 1.6, 0.85, 12), { x: cx, y: top + 0.31, ry: 0 })
    add(g, kit.rbox(cw + 0.3, 0.05, 0.04, 0.015), kit.mat('#ffffff'), { x: cx, y: top + 0.54, cast: false })
  }
  // low fence at the back
  const fence = kit.mat('#ffffff', { roughness: 0.4 })
  for (let i = 0; i <= 8; i++) rod(g, kit, [-W / 2 + 0.15 + (i * (W - 0.3)) / 8, top, -D / 2 + 0.15], [-W / 2 + 0.15 + (i * (W - 0.3)) / 8, top + 0.9, -D / 2 + 0.15], 0.03, fence)
  rod(g, kit, [-W / 2 + 0.15, top + 0.9, -D / 2 + 0.15], [W / 2 - 0.15, top + 0.9, -D / 2 + 0.15], 0.03, fence)
  plane(g, kit, W - 0.3, 0.9, netMaterial(kit, '#1f6b47', 40, 3, 0.7, 12), { y: top + 0.45, z: -D / 2 + 0.15 })

  // players with paddles; ball rallies on court A, gentle volley on court B
  const paddle = (p, c) => {
    const pd = new THREE.Group()
    add(pd, kit.rbox(0.22, 0.28, 0.03, 0.1), kit.mat(c, { roughness: 0.5 }), { y: -0.32 })
    add(pd, kit.cyl(0.02, 0.02, 0.14, 6), kit.mat('#222222'), { y: -0.14 })
    p.userData.armR.add(pd)
    pd.position.y = -0.1
    return pd
  }
  const mk = (shirt, i, x, z, ry, pc) => {
    const p = person(kit, shirt, { i, shorts: PALETTE.ink })
    p.position.set(x, top, z)
    p.rotation.y = ry
    p.userData.baseY = top
    paddle(p, pc)
    g.add(p)
    return p
  }
  const pA1 = mk(PALETTE.gold, 0, courtX[0], -3.0, 0, PALETTE.crimson)
  const pA2 = mk(PALETTE.crimson, 1, courtX[0] + 0.3, 3.0, Math.PI, PALETTE.orange)
  const pB1 = mk(PALETTE.orange, 2, courtX[1] - 0.6, -2.4, 0, PALETTE.gold)
  const pB2 = mk('#ffffff', 3, courtX[1] + 0.8, 2.6, Math.PI, PALETTE.crimson)
  const ball = add(g, kit.sphere(0.07, 12), kit.mat('#d9f24a', { roughness: 0.5, emissive: '#5a6a00', emissiveIntensity: 0.3 }), { y: top + 0.6 })
  const ball2 = add(g, kit.sphere(0.07, 12), kit.mat('#d9f24a', { roughness: 0.5, emissive: '#5a6a00', emissiveIntensity: 0.3 }), { y: top + 0.6 })
  bench(g, kit, 0, D / 2 + 0.55, Math.PI)
  const hit = [hitBox(g, W, 1.8, D, 0.9)]
  const rally = (b, p1, p2, t, per, off) => {
    const ph = (t / per + off) % 2
    const forward = ph < 1
    const f = forward ? ph : ph - 1
    const a = forward ? p1 : p2
    const c = forward ? p2 : p1
    const ax = a.position.x + 0.25
    const az = a.position.z + (forward ? 0.35 : -0.35)
    const cx = c.position.x + 0.25
    const cz = c.position.z + (forward ? -0.35 : 0.35)
    // bounce once on the far side
    const bx = ax + (cx - ax) * f
    const bz = az + (cz - az) * f
    let y
    if (f < 0.7) y = 0.62 + Math.sin((f / 0.7) * Math.PI) * 0.9 - (f / 0.7) * 0.55
    else y = 0.07 + Math.sin(((f - 0.7) / 0.3) * Math.PI) * 0.5 + ((f - 0.7) / 0.3) * 0.0
    b.position.set(bx, top + Math.max(0.07, y), bz)
    const swing = (p, near) => {
      const v = near ? 1 - Math.min(1, Math.abs(f - (forward === (p === p1) ? 0 : 1)) * 5) : 0
      p.userData.armR.rotation.x = -0.5 - v * 1.1
    }
    swing(p1, true)
    swing(p2, true)
    ;[p1, p2].forEach((p, i) => {
      p.position.x += (b.position.x - 0.25 - p.position.x) * 0.04
      stride(p, t * 8 + i, 0.15)
    })
  }
  return {
    group: g,
    footprint: [W, D],
    hit,
    anchorY: top + 2.6,
    update(t) {
      rally(ball, pA1, pA2, t, 1.25, 0)
      rally(ball2, pB1, pB2, t, 1.6, 0.4)
    },
  }
}

// ── 05 · Indoor badminton hall (cutaway) ─────────────────────
function buildBadminton(kit, q) {
  const g = new THREE.Group()
  const W = 13
  const D = 10
  const top = plinth(g, kit, W, D, '#e8e2d4')
  const FW = 12
  const FD = 9
  surface(g, kit, FW, FD, T.badmintonTexture(q.aniso), top + 0.01)
  const H = 3.2
  const wall = kit.mat('#2f8a62', { roughness: 0.85 })
  const wallHi = kit.mat('#3aa877', { roughness: 0.85 })
  add(g, kit.rbox(W, H, 0.34, 0.08), wall, { y: top + H / 2, z: -D / 2 + 0.17 })
  add(g, kit.rbox(0.34, H, D - 0.34, 0.08), wall, { x: -W / 2 + 0.17, y: top + H / 2, z: 0.17 })
  add(g, kit.rbox(0.34, H * 0.42, D - 0.34, 0.08), wallHi, { x: W / 2 - 0.17, y: top + (H * 0.42) / 2, z: 0.17 })
  // windows on the back wall
  for (let i = 0; i < 5; i++) add(g, kit.rbox(1.5, 0.7, 0.06, 0.05), kit.mat('#cdeffd', { roughness: 0.1, metalness: 0.2, emissive: '#bfe6ff', emissiveIntensity: 0.25 }), { x: -4.8 + i * 2.4, y: top + H - 0.75, z: -D / 2 + 0.36, cast: false })
  // yellow + red trims
  add(g, kit.rbox(W, 0.12, 0.38, 0.04), kit.mat(PALETTE.gold), { y: top + H, z: -D / 2 + 0.17 })
  add(g, kit.rbox(0.38, 0.12, D - 0.34, 0.04), kit.mat(PALETTE.gold), { x: -W / 2 + 0.17, y: top + H, z: 0.17 })
  // columns + roof trusses (cutaway roof: frame + back slope panels)
  const steel = kit.mat('#ffffff', { roughness: 0.4, metalness: 0.2 })
  const tx = [-W / 2 + 0.2, -W / 6, W / 6, W / 2 - 0.2]
  const rise = 1.6
  for (const x of tx) {
    add(g, kit.cyl(0.1, 0.1, H, 10), steel, { x, y: top + H / 2, z: D / 2 - 0.25 })
    const a = [x, top + H, -D / 2 + 0.2]
    const b = [x, top + H, D / 2 - 0.25]
    const c = [x, top + H + rise, 0]
    rod(g, kit, a, c, 0.06, steel)
    rod(g, kit, c, b, 0.06, steel)
    rod(g, kit, a, b, 0.05, steel)
    rod(g, kit, [x, top + H, -D / 4], [x, top + H + rise / 2, -D / 4 + 0.02], 0.03, steel)
    rod(g, kit, [x, top + H, D / 4], [x, top + H + rise / 2, D / 4 - 0.02], 0.03, steel)
  }
  rod(g, kit, [tx[0], top + H + rise, 0], [tx[3], top + H + rise, 0], 0.06, steel)
  rod(g, kit, [tx[0], top + H, D / 2 - 0.25], [tx[3], top + H, D / 2 - 0.25], 0.07, steel)
  // purlins between trusses (light, so the courts stay visible)
  for (const zz of [-D / 4, D / 4]) rod(g, kit, [tx[0], top + H + rise / 2, zz], [tx[3], top + H + rise / 2, zz], 0.035, steel)
  // nets across each court
  const courtX = [-2.95, 2.95]
  const cw = 4.45
  for (const cx of courtX) {
    for (const s of [-1, 1]) add(g, kit.cyl(0.035, 0.035, 1.3, 8), kit.mat('#d9dee3', { metalness: 0.6, roughness: 0.3 }), { x: cx + s * (cw / 2 + 0.1), y: top + 0.65 })
    plane(g, kit, cw + 0.2, 0.5, netMaterial(kit, '#111111', 22, 2.2, 0.8, 12), { x: cx, y: top + 1.05 })
    add(g, kit.rbox(cw + 0.2, 0.05, 0.03, 0.01), kit.mat('#ffffff'), { x: cx, y: top + 1.3, cast: false })
  }
  const racket = (p, c) => {
    const r = new THREE.Group()
    const ring = new THREE.Mesh(kit.geo('rk:ring', () => new THREE.TorusGeometry(0.11, 0.015, 6, 18)), kit.mat(c))
    ring.position.y = -0.48
    ring.scale.y = 1.25
    r.add(ring)
    rod(r, kit, [0, -0.05, 0], [0, -0.35, 0], 0.012, kit.mat('#333333'), 6)
    p.userData.armR.add(r)
    return r
  }
  const mk = (shirt, i, x, z, ry, rc) => {
    const p = person(kit, shirt, { i, shorts: PALETTE.ink })
    p.position.set(x, top, z)
    p.rotation.y = ry
    p.userData.baseY = top
    racket(p, rc)
    g.add(p)
    return p
  }
  const players = [
    mk(PALETTE.gold, 0, courtX[0], -2.6, 0, PALETTE.crimson),
    mk(PALETTE.orange, 1, courtX[0] + 0.2, 2.6, Math.PI, PALETTE.gold),
    mk(PALETTE.crimson, 2, courtX[1] - 0.3, -2.3, 0, PALETTE.orange),
    mk('#ffffff', 3, courtX[1] + 0.4, 2.4, Math.PI, PALETTE.crimson),
  ]
  const shuttleG = kit.geo('shuttle', () => {
    const cone = new THREE.ConeGeometry(0.07, 0.14, 10, 1, true)
    cone.translate(0, 0.07, 0)
    return cone
  })
  const mkShuttle = () => {
    const s = new THREE.Group()
    add(s, shuttleG, kit.mat('#ffffff', { side: THREE.DoubleSide }), { cast: false })
    add(s, kit.sphere(0.035, 8), kit.mat(PALETTE.gold), { cast: false })
    g.add(s)
    return s
  }
  const sh = [mkShuttle(), mkShuttle()]
  const hit = [hitBox(g, W, H + 1.6, D, (H + 1.6) / 2)]
  return {
    group: g,
    footprint: [W, D],
    hit,
    anchorY: top + H + rise + 1.2,
    update(t) {
      for (let c = 0; c < 2; c++) {
        const p1 = players[c * 2]
        const p2 = players[c * 2 + 1]
        const per = c ? 1.7 : 1.4
        const ph = (t / per + c * 0.3) % 2
        const fwd = ph < 1
        const f = fwd ? ph : ph - 1
        const a = fwd ? p1 : p2
        const b = fwd ? p2 : p1
        const x = a.position.x + (b.position.x - a.position.x) * f + 0.25
        const z = a.position.z + (b.position.z - a.position.z) * f
        const y = top + 1.25 + Math.sin(f * Math.PI) * 1.5
        sh[c].position.set(x, y, z)
        sh[c].rotation.x = (fwd ? 1 : -1) * (Math.PI / 2 + (f - 0.5) * 2)
        ;[p1, p2].forEach((p, i) => {
          const hitting = (fwd && p === p1 && f < 0.15) || (!fwd && p === p2 && f < 0.15) || (fwd && p === p2 && f > 0.85) || (!fwd && p === p1 && f > 0.85)
          p.userData.armR.rotation.x = hitting ? -2.6 : -1.2
          p.userData.armR.rotation.z = 0.4
          p.position.x += (x - 0.25 - p.position.x) * 0.03
          stride(p, t * 7 + i * 2, 0.12)
        })
      }
    },
  }
}

// ── 06 + 07 · Basketball court; skating on the same court ────
function buildCourt(kit, q) {
  const g = new THREE.Group()
  const W = 13.6
  const D = 10.4
  const top = plinth(g, kit, W, D, '#c7d3df')
  // court apron (the smooth surround the skaters use)
  add(g, kit.rbox(W - 0.5, 0.04, D - 0.5, 0.6), kit.mat('#d9e3ec', { roughness: 0.55 }), { y: top + 0.0, cast: false })
  const CW = 10.4
  const CD = 6.5
  surface(g, kit, CW, CD, T.basketballTexture(q.aniso), top + 0.03)
  const yel = kit.mat(PALETTE.gold, { roughness: 0.45, metalness: 0.15 })
  const white = kit.mat('#ffffff', { roughness: 0.3 })
  const rings = []
  const HS = 1.35 // hoops slightly over-scaled so they read at island zoom
  for (const s of [-1, 1]) {
    const hg = new THREE.Group()
    hg.position.set(s * (CW / 2 + 0.55), top, 0)
    hg.scale.setScalar(HS)
    g.add(hg)
    add(hg, kit.rbox(0.5, 0.15, 0.6, 0.06), kit.mat(PALETTE.burgundy), { y: 0.08 })
    add(hg, kit.cyl(0.07, 0.08, 2.35, 10), yel, { y: 1.2 })
    rod(hg, kit, [0, 2.2, 0], [-s * 0.55, 2.2, 0], 0.05, yel)
    add(hg, kit.rbox(0.07, 0.86, 1.4, 0.03), white, { x: -s * 0.6, y: 2.25 })
    const sqM = kit.mat(PALETTE.crimson)
    for (const [yy, zz, hh, dd] of [[2.05, 0, 0.03, 0.5], [2.37, 0, 0.03, 0.5], [2.21, -0.235, 0.35, 0.03], [2.21, 0.235, 0.35, 0.03]])
      add(hg, kit.rbox(0.02, hh, dd, 0.005), sqM, { x: -s * 0.64, y: yy, z: zz, cast: false })
    const ring = new THREE.Mesh(kit.geo('bring', () => new THREE.TorusGeometry(0.24, 0.025, 8, 24)), kit.mat('#ff6a1f', { roughness: 0.4, metalness: 0.3 }))
    ring.rotation.x = Math.PI / 2
    ring.position.set(-s * 0.92, 1.95, 0)
    hg.add(ring)
    rings.push({ position: new THREE.Vector3(hg.position.x - s * 0.92 * HS, top + 1.95 * HS, 0) })
    const netGeo = kit.geo('bnet', () => new THREE.CylinderGeometry(0.24, 0.16, 0.34, 14, 1, true))
    const net = new THREE.Mesh(netGeo, netMaterial(kit, '#ffffff', 4, 1, 0.9, 8))
    net.position.set(-s * 0.92, 1.78, 0)
    hg.add(net)
  }
  // cones for skating drills along the front apron
  for (let i = 0; i < 6; i++) {
    const c = add(g, kit.geo('cone', () => new THREE.ConeGeometry(0.1, 0.24, 12)), kit.mat('#ff7a1a', { roughness: 0.5 }), { x: -4 + i * 1.6, y: top + 0.12, z: CD / 2 + 0.95 })
    add(g, kit.cyl(0.13, 0.13, 0.025, 12), kit.mat('#ff7a1a'), { x: c.position.x, y: top + 0.012, z: c.position.z, cast: false })
  }
  // basketball players
  const p1 = person(kit, PALETTE.crimson, { i: 1, shorts: PALETTE.crimson })
  p1.position.set(-2.2, top + 0.03, 0.6)
  p1.userData.baseY = top + 0.03
  g.add(p1)
  const p2 = person(kit, PALETTE.orange, { i: 3, shorts: PALETTE.orange })
  p2.position.set(-3.3, top + 0.03, -0.5)
  p2.userData.baseY = top + 0.03
  p2.userData.armL.rotation.x = -2.5
  p2.userData.armR.rotation.x = -2.5
  g.add(p2)
  const p3 = person(kit, PALETTE.gold, { i: 0, shorts: PALETTE.ink })
  p3.position.set(2.4, top + 0.03, -1.2)
  p3.userData.baseY = top + 0.03
  g.add(p3)
  const bTex = ballTexture('basketball')
  kit.track(bTex)
  const ball = add(g, kit.sphere(0.13, 18), new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.6 }), { y: top + 0.5 })
  kit.track(ball.material)

  // skaters gliding around the court (rounded-rectangle loop on the apron)
  const loopA = W / 2 - 0.95
  const loopB = D / 2 - 0.85
  const loop = (u) => {
    const a = u * TAU
    const c = Math.cos(a)
    const s = Math.sin(a)
    return [loopA * Math.sign(c) * Math.pow(Math.abs(c), 0.35), loopB * Math.sign(s) * Math.pow(Math.abs(s), 0.35)]
  }
  const skaters = [PALETTE.orange, PALETTE.crimson, PALETTE.gold].map((c, i) => {
    const s = person(kit, c, { i: i + 1, shorts: PALETTE.ink, cap: i === 1 ? '#ffffff' : undefined })
    // skate boots with wheels
    for (const leg of [s.userData.legL, s.userData.legR]) {
      add(leg, kit.rbox(0.13, 0.08, 0.24, 0.03), kit.mat('#ffffff'), { y: -0.36, z: 0.03 })
      for (const wz of [-0.07, 0.11]) add(leg, kit.cyl(0.03, 0.03, 0.1, 8), kit.mat(PALETTE.crimson), { y: -0.41, z: wz, rz: Math.PI / 2 })
    }
    s.userData.armL.rotation.z = -0.9
    s.userData.armR.rotation.z = 0.9
    s.userData.off = i / 3
    s.userData.baseY = top + 0.04
    g.add(s)
    return s
  })

  // hit regions: inner court → basketball, apron ring → skating
  const courtHit = hitBox(g, CW + 0.6, 2.8, CD + 0.4, 1.4)
  const ringShape = new THREE.Shape()
  const outer = W / 2
  const outerD = D / 2
  ringShape.moveTo(-outer, -outerD)
  ringShape.lineTo(outer, -outerD)
  ringShape.lineTo(outer, outerD)
  ringShape.lineTo(-outer, outerD)
  ringShape.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-(CW + 0.6) / 2, -(CD + 0.4) / 2)
  hole.lineTo(-(CW + 0.6) / 2, (CD + 0.4) / 2)
  hole.lineTo((CW + 0.6) / 2, (CD + 0.4) / 2)
  hole.lineTo((CW + 0.6) / 2, -(CD + 0.4) / 2)
  hole.closePath()
  ringShape.holes.push(hole)
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 1.4, bevelEnabled: false })
  ringGeo.rotateX(-Math.PI / 2)
  const skateHit = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial())
  skateHit.visible = false
  g.add(skateHit)
  kit.track(ringGeo)

  const tmp = new THREE.Vector3()
  return {
    group: g,
    footprint: [W, D],
    hit: { basketball: [courtHit], skating: [skateHit, ...skaters] },
    anchorY: top + 3.2,
    skaterAnchor: () => skaters[0].getWorldPosition(tmp).clone().add(new THREE.Vector3(0, 1.6, 0)),
    update(t) {
      // basketball: dribble → shot → drop
      const per = 3.4
      const f = (t % per) / per
      const hoop = rings[0].position
      const hand = new THREE.Vector3(p1.position.x - 0.18, top + 0.03, p1.position.z + 0.1)
      p1.lookAt(hoop.x, p1.position.y, hoop.z)
      if (f < 0.5) {
        const b = Math.abs(Math.sin(f * Math.PI * 8))
        ball.position.set(hand.x, top + 0.16 + b * 0.42, hand.z)
        p1.userData.armL.rotation.x = -0.4 - b * 0.4
        p1.userData.armR.rotation.x = -0.2
      } else if (f < 0.78) {
        const v = (f - 0.5) / 0.28
        const sx = hand.x
        const sy = top + 1.2
        const sz = hand.z
        ball.position.set(sx + (hoop.x - sx) * v, sy + (hoop.y + 0.15 - sy) * v + Math.sin(v * Math.PI) * 1.4, sz + (hoop.z - sz) * v)
        p1.userData.armL.rotation.x = -2.8
        p1.userData.armR.rotation.x = -2.8
      } else {
        const v = (f - 0.78) / 0.22
        const y = hoop.y + 0.1 - v * 1.6
        ball.position.set(hoop.x + v * 0.4, Math.max(top + 0.16, y) + (y < top + 0.16 ? Math.abs(Math.sin(v * 9)) * 0.25 * (1 - v) : 0), hoop.z + v * 0.25)
        p1.userData.armL.rotation.x = -0.4
        p1.userData.armR.rotation.x = -0.2
      }
      ball.rotation.z = t * 4
      p3.lookAt(ball.position.x, p3.position.y, ball.position.z)
      p3.position.x = 2.2 + Math.sin(t * 0.9) * 0.6
      stride(p3, t * 6, 0.2)
      p2.position.x = -3.3 + Math.sin(t * 1.2) * 0.3
      p2.lookAt(p1.position.x, p2.position.y, p1.position.z)
      // skaters
      skaters.forEach((s, i) => {
        const u = (t * 0.045 + s.userData.off) % 1
        const [x, z] = loop(u)
        const [nx, nz] = loop((u + 0.004) % 1)
        s.position.set(x, s.userData.baseY + Math.sin(t * 4 + i) * 0.015, z)
        s.rotation.y = Math.atan2(nx - x, nz - z)
        const glide = Math.sin(t * 3 + i * 2)
        s.userData.legL.rotation.x = glide * 0.35
        s.userData.legR.rotation.x = -glide * 0.35
        s.rotation.z = 0
        s.userData.body.rotation.x = 0.25
      })
    },
  }
}

export function buildFacilities(kit, q) {
  return {
    swimming: buildSwimming(kit, q),
    football: buildFootball(kit, q),
    cricket: buildCricket(kit, q),
    pickleball: buildPickleball(kit, q),
    badminton: buildBadminton(kit, q),
    court: buildCourt(kit, q),
  }
}
