// ─────────────────────────────────────────────────────────────
// Playverse engine: renderer, isometric camera with safe-area
// framing, hover / select picking, cinematic focus, intro,
// visibility-aware render loop and full disposal.
//
//   const pv = createPlayverse(container, { onHover, onSelect, onReady, labelEl })
//   pv.focus('swimming') · pv.reset() · pv.highlight(id) · pv.setInsets({...})
//   pv.skipIntro() · pv.dispose()
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap } from 'gsap'
import { buildWorld, ISLAND } from './world.js'
import { haloGeometry, PALETTE } from './kit.js'

const DEG = Math.PI / 180
const UP = new THREE.Vector3(0, 1, 0)
const ANGLES = {
  wide: { az: -22, el: 33 },
  tall: { az: -84, el: 54 },
}

function basis(azDeg, elDeg) {
  const az = azDeg * DEG
  const el = elDeg * DEG
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
  const fwd = dir.clone().negate()
  const right = new THREE.Vector3().crossVectors(fwd, UP).normalize()
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize()
  return { dir, right, up }
}

function boxPoints(x0, x1, y0, y1, z0, z1) {
  const pts = []
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push(new THREE.Vector3(x, y, z))
  return pts
}

export function createPlayverse(container, opts = {}) {
  const { onHover = () => {}, onSelect = () => {}, onReady = () => {}, labelEl = null } = opts
  const reduced = !!opts.reducedMotion
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  const tier = coarse || small ? { dpr: 1.5, shadow: 1024 } : { dpr: 1.75, shadow: 2048 }

  // ── renderer ──────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.dpr))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const canvas = renderer.domElement
  canvas.className = 'pv-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  container.appendChild(canvas)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const roomEnv = new RoomEnvironment()
  const envTex = pmrem.fromScene(roomEnv, 0.04).texture
  scene.environment = envTex
  scene.environmentIntensity = 0.42

  const hemi = new THREE.HemisphereLight('#e4f3ff', '#f0d6aa', 1.25)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight('#fff1db', 2.5)
  sun.position.set(-26, 48, 30)
  sun.castShadow = true
  sun.shadow.mapSize.set(tier.shadow, tier.shadow)
  const sc = sun.shadow.camera
  sc.left = -40
  sc.right = 40
  sc.top = 36
  sc.bottom = -36
  sc.near = 1
  sc.far = 140
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.035
  sun.shadow.radius = 3
  scene.add(sun)
  scene.add(sun.target)
  const fill = new THREE.DirectionalLight('#cfe6ff', 0.55)
  fill.position.set(30, 20, -20)
  scene.add(fill)

  const world = buildWorld({ aniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()) })
  scene.add(world.root)
  // sky: false shows the park on a plain background (no clouds or balloon)
  if (opts.sky === false) world.sky.forEach((o) => (o.visible = false))
  world.update(0.6, 0)

  // ── zones: halos + hit map ────────────────────────────────
  const zones = world.zones
  const hitList = []
  const hitOwner = new Map()
  const halos = {}
  const haloMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })
  for (const [id, z] of Object.entries(zones)) {
    const list = Array.isArray(z.hit) ? z.hit : [z.hit]
    list.forEach((m) => {
      hitList.push(m)
      m.traverse((o) => hitOwner.set(o, id))
    })
    if (z.shared) {
      halos[id] = halos[z.shared]
      continue
    }
    const hg = haloGeometry(z.w + 0.3, z.d + 0.3, 0.9, 0.42)
    const halo = new THREE.Mesh(hg, haloMat(PALETTE.gold))
    halo.position.set(z.x, 0.075, z.z)
    halo.renderOrder = 1
    scene.add(halo)
    halos[id] = halo
  }
  const lifts = {}
  const groupOf = (id) => zones[id].group

  // ── camera ────────────────────────────────────────────────
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400)
  const view = { tx: 0, ty: 0, tz: 0, h: 40, az: ANGLES.wide.az, el: ANGLES.wide.el }
  const par = { x: 0, y: 0, tx: 0, ty: 0 }
  let W = 1
  let H = 1
  let insets = {
    overview: { top: 0, right: 0, bottom: 0, left: 0 },
    focus: { top: 0, right: 0, bottom: 0, left: 0 },
  }
  const orient = () => (W / H < 0.82 ? 'tall' : 'wide')

  function fit(points, ins, az, el) {
    const { dir, right, up } = basis(az, el)
    let u0 = Infinity
    let u1 = -Infinity
    let v0 = Infinity
    let v1 = -Infinity
    for (const p of points) {
      const u = p.dot(right)
      const v = p.dot(up)
      u0 = Math.min(u0, u)
      u1 = Math.max(u1, u)
      v0 = Math.min(v0, v)
      v1 = Math.max(v1, v)
    }
    const aw = Math.max(80, W - ins.left - ins.right)
    const ah = Math.max(80, H - ins.top - ins.bottom)
    const scale = Math.min(aw / (u1 - u0), ah / (v1 - v0))
    const h = H / scale
    const sx = ins.left + aw / 2
    const sy = ins.top + ah / 2
    const cu = (u0 + u1) / 2 - (sx - W / 2) / scale
    const cv = (v0 + v1) / 2 + (sy - H / 2) / scale
    const t = right.clone().multiplyScalar(cu).add(up.clone().multiplyScalar(cv))
    t.addScaledVector(dir, -t.y / dir.y)
    return { tx: t.x, ty: t.y, tz: t.z, h, az, el }
  }

  function overviewView() {
    const a = ANGLES[orient()]
    const inset = orient() === 'tall' ? 0.6 : 1.8
    const hw = ISLAND.w / 2 - inset
    const hd = ISLAND.d / 2 - inset
    return fit(boxPoints(-hw, hw, 0, 2.5, -hd, hd), insets.overview, a.az, a.el)
  }

  function zoneView(id, close = 1) {
    const z = zones[id]
    const a = ANGLES[orient()]
    const pad = 2
    const pts = boxPoints(z.x - z.w / 2 - pad, z.x + z.w / 2 + pad, 0, Math.max(2, z.anchorY - 1.4), z.z - z.d / 2 - pad, z.z + z.d / 2 + pad)
    const v = fit(pts, insets.focus, a.az + 12, a.el + 7)
    v.h *= close
    return v
  }

  function applyView() {
    const az = view.az + par.x * 2.2
    const el = view.el + par.y * 1.4
    const { dir } = basis(az, el)
    const target = new THREE.Vector3(view.tx, view.ty, view.tz)
    camera.position.copy(target).addScaledVector(dir, 150)
    camera.lookAt(target)
    const hh = view.h / 2
    const hw = (view.h * (W / H)) / 2
    camera.left = -hw
    camera.right = hw
    camera.top = hh
    camera.bottom = -hh
    camera.updateProjectionMatrix()
  }

  // ── state ─────────────────────────────────────────────────
  let hovered = null
  let highlighted = null
  let selected = null
  let tween = null
  let introTween = null
  let dirty = true
  let disposed = false

  function setLift(id, on) {
    const z = zones[id]
    const key = z.shared || id
    const g = groupOf(id)
    const want = on ? 0.32 : 0
    if (lifts[key] === want) return
    lifts[key] = want
    gsap.to(g.position, { y: want, duration: reduced ? 0 : 0.45, ease: 'power3.out', onUpdate: () => (dirty = true) })
  }
  function setHalo(id, opacity) {
    const h = halos[id]
    gsap.to(h.material, { opacity, duration: reduced ? 0 : 0.35, ease: 'power2.out', onUpdate: () => (dirty = true) })
  }
  function refreshStates() {
    const active = new Set([hovered, highlighted, selected].filter(Boolean))
    const keys = new Set()
    for (const id of Object.keys(zones)) {
      const key = zones[id].shared || id
      if (active.has(id)) keys.add(key)
    }
    for (const id of Object.keys(zones)) {
      if (zones[id].shared) continue
      const on = keys.has(id)
      setLift(id, on)
      setHalo(id, on ? (selected && (selected === id || zones[selected].shared === id) ? 0.95 : 0.8) : 0)
    }
    dirty = true
  }

  // ── picking ───────────────────────────────────────────────
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect()
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1
    ray.setFromCamera(ndc, camera)
    const hits = ray.intersectObjects(hitList, true)
    for (const h of hits) {
      const id = hitOwner.get(h.object)
      if (id) return id
    }
    return null
  }
  let down = null
  function onMove(e) {
    if (e.pointerType === 'mouse') {
      const r = canvas.getBoundingClientRect()
      par.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      par.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      const id = pick(e.clientX, e.clientY)
      if (id !== hovered) {
        hovered = id
        canvas.style.cursor = id ? 'pointer' : ''
        refreshStates()
        onHover(id)
      }
    }
  }
  function onLeave() {
    par.tx = par.ty = 0
    if (hovered) {
      hovered = null
      canvas.style.cursor = ''
      refreshStates()
      onHover(null)
    }
  }
  function onDown(e) {
    down = { x: e.clientX, y: e.clientY, t: performance.now() }
  }
  function onUp(e) {
    if (!down) return
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
    down = null
    if (moved > 8) return
    if (introTween) skipIntro()
    onSelect(pick(e.clientX, e.clientY))
  }
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)

  // ── label positioning ─────────────────────────────────────
  const tmp = new THREE.Vector3()
  function anchorOf(id) {
    const z = zones[id]
    const g = z.group
    tmp.set(z.x + (z.anchorX || 0), z.anchorY + g.position.y, z.z + (z.anchorZ || 0))
    return tmp
  }
  function screenOf(id) {
    const p = anchorOf(id).clone().project(camera)
    return { x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H }
  }
  function updateLabel() {
    if (!labelEl) return
    const id = hovered || highlighted
    if (!id || selected) {
      labelEl.dataset.visible = 'false'
      return
    }
    const s = screenOf(id)
    labelEl.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`
    labelEl.dataset.visible = 'true'
    labelEl.dataset.zone = id
  }

  // ── sizing ────────────────────────────────────────────────
  function resize() {
    const r = container.getBoundingClientRect()
    W = Math.max(1, Math.round(r.width))
    H = Math.max(1, Math.round(r.height))
    renderer.setSize(W, H, false)
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    if (!introTween) {
      tween?.kill()
      Object.assign(view, selected ? zoneView(selected) : overviewView())
    }
    dirty = true
    renderNow()
  }
  const ro = new ResizeObserver(() => resize())
  ro.observe(container)

  // ── render loop (only while visible) ──────────────────────
  let raf = 0
  let visible = true
  let t = 0.6
  let last = performance.now()
  let frames = 0
  let slowFrames = 0
  let degraded = false
  function renderNow() {
    applyView()
    updateLabel()
    renderer.render(scene, camera)
  }
  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
    last = now
    if (!reduced) {
      t += dt
      world.update(t, dt)
      dirty = true
    }
    const px = par.x
    const py = par.y
    par.x += (par.tx - par.x) * 0.05
    par.y += (par.ty - par.y) * 0.05
    if (Math.abs(par.x - px) + Math.abs(par.y - py) > 1e-4) dirty = true
    if (!dirty) return
    dirty = false
    renderNow()
    // adaptive quality: drop pixel ratio once if the first seconds are slow
    if (!degraded && frames < 150) {
      frames++
      if (dt > 0.034) slowFrames++
      if (frames === 150 && slowFrames > 60) {
        degraded = true
        renderer.setPixelRatio(1)
        resize()
      }
    }
  }
  let paused = false
  function start() {
    if (raf || disposed || paused) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true
    visible && !document.hidden ? start() : stop()
  })
  io.observe(container)
  const onVis = () => (visible && !document.hidden ? start() : stop())
  document.addEventListener('visibilitychange', onVis)

  // ── intro ─────────────────────────────────────────────────
  resize()
  const intro = opts.intro !== false && !reduced
  if (intro) {
    Object.assign(view, zoneView('swimming', 0.62))
    view.az -= 26
    view.el -= 4
    applyView()
    introTween = gsap.to(view, {
      ...overviewView(),
      duration: 3.2,
      delay: 0.5,
      paused: !!opts.holdIntro, // startIntro() plays it once the park is on screen
      ease: 'power2.inOut',
      onUpdate: () => (dirty = true),
      onComplete: () => {
        introTween = null
        opts.onIntroEnd?.()
      },
    })
  } else {
    Object.assign(view, overviewView())
  }
  renderNow()
  start()
  requestAnimationFrame(() => onReady())

  function skipIntro() {
    if (!introTween) return
    const tw = introTween
    introTween = null
    tw.kill()
    tween?.kill()
    tween = gsap.to(view, { ...overviewView(), duration: reduced ? 0 : 0.7, ease: 'power2.out', onUpdate: () => (dirty = true) })
    opts.onIntroEnd?.()
  }

  // ── public API ────────────────────────────────────────────
  return {
    focus(id) {
      if (!zones[id]) return
      if (introTween) {
        introTween.kill()
        introTween = null
        opts.onIntroEnd?.()
      }
      selected = id
      refreshStates()
      tween?.kill()
      tween = gsap.to(view, { ...zoneView(id), duration: reduced ? 0 : 1.5, ease: 'power3.inOut', onUpdate: () => (dirty = true) })
    },
    reset() {
      selected = null
      refreshStates()
      tween?.kill()
      tween = gsap.to(view, { ...overviewView(), duration: reduced ? 0 : 1.3, ease: 'power3.inOut', onUpdate: () => (dirty = true) })
    },
    highlight(id) {
      highlighted = id || null
      refreshStates()
    },
    setInsets(next) {
      insets = { overview: { ...insets.overview, ...(next.overview || {}) }, focus: { ...insets.focus, ...(next.focus || {}) } }
      if (introTween) return
      tween?.kill()
      tween = gsap.to(view, { ...(selected ? zoneView(selected) : overviewView()), duration: reduced ? 0 : 0.6, ease: 'power2.out', onUpdate: () => (dirty = true) })
    },
    screenOf,
    startIntro() {
      if (!introTween?.paused()) return
      // end on the view that fits the current free area
      Object.assign(introTween.vars, overviewView())
      introTween.invalidate().play()
    },
    skipIntro,
    // pause / resume the render loop (e.g. while the page is covered by a modal)
    setPaused(v) {
      paused = !!v
      if (paused) stop()
      else if (visible && !document.hidden) start()
    },
    renderOnce() {
      applyView()
      renderNow()
    },
    get selected() {
      return selected
    },
    dispose() {
      disposed = true
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      introTween?.kill()
      tween?.kill()
      gsap.killTweensOf(view)
      Object.values(zones).forEach((z) => gsap.killTweensOf(z.group.position))
      Object.values(halos).forEach((h) => gsap.killTweensOf(h.material))
      const seen = new Set()
      scene.traverse((o) => {
        if (o.geometry && !seen.has(o.geometry)) {
          seen.add(o.geometry)
          o.geometry.dispose()
        }
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
        mats.forEach((m) => {
          if (seen.has(m)) return
          seen.add(m)
          for (const k of ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'emissiveMap']) if (m[k]) m[k].dispose()
          m.dispose()
        })
        if (o.isInstancedMesh) o.dispose()
      })
      hitList.forEach((m) => {
        m.geometry?.dispose()
        m.material?.dispose()
      })
      world.kit.dispose()
      envTex.dispose()
      pmrem.dispose()
      roomEnv.traverse?.((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
      })
      sun.shadow.map?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
