// ─────────────────────────────────────────────────────────────
// Court & surface textures, drawn at runtime on <canvas>.
// No image files to download; crisp line work at any zoom.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { PALETTE } from './kit.js'

const LINE = '#ffffff'

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function toTexture(canvas, anisotropy = 4) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = anisotropy
  t.needsUpdate = true
  return t
}

// Football pitch: mown stripes + full markings. Long axis = canvas width.
export function footballTexture(aniso) {
  const W = 1024
  const H = 680
  const [c, g] = makeCanvas(W, H)
  for (let i = 0; i < 12; i++) {
    g.fillStyle = i % 2 ? '#5fbf4f' : '#6cc95a'
    g.fillRect((W / 12) * i, 0, W / 12 + 1, H)
  }
  const m = 34
  g.strokeStyle = LINE
  g.lineWidth = 7
  g.strokeRect(m, m, W - 2 * m, H - 2 * m)
  g.beginPath()
  g.moveTo(W / 2, m)
  g.lineTo(W / 2, H - m)
  g.stroke()
  g.beginPath()
  g.arc(W / 2, H / 2, 78, 0, Math.PI * 2)
  g.stroke()
  g.fillStyle = LINE
  g.beginPath()
  g.arc(W / 2, H / 2, 7, 0, Math.PI * 2)
  g.fill()
  for (const side of [0, 1]) {
    const x0 = side ? W - m : m
    const dir = side ? -1 : 1
    g.strokeRect(side ? x0 - 150 : x0, H / 2 - 170, 150, 340)
    g.strokeRect(side ? x0 - 56 : x0, H / 2 - 80, 56, 160)
    g.beginPath()
    g.arc(x0 + dir * 108, H / 2, 6, 0, Math.PI * 2)
    g.fill()
    g.beginPath()
    g.arc(x0 + dir * 108, H / 2, 78, side ? Math.PI * 0.72 : -Math.PI * 0.28, side ? Math.PI * 1.28 : Math.PI * 0.28)
    g.stroke()
  }
  return toTexture(c, aniso)
}

// Basketball court in the school's red & green, with the skating lane colour around it.
export function basketballTexture(aniso) {
  const W = 1024
  const H = 640
  const [c, g] = makeCanvas(W, H)
  g.fillStyle = '#e46a52'
  g.fillRect(0, 0, W, H)
  const m = 40
  // keys + centre circle in green, like the real court
  g.fillStyle = '#3aa877'
  g.fillRect(m, H / 2 - 92, 210, 184)
  g.fillRect(W - m - 210, H / 2 - 92, 210, 184)
  g.beginPath()
  g.arc(W / 2, H / 2, 82, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = LINE
  g.lineWidth = 6
  g.strokeRect(m, m, W - 2 * m, H - 2 * m)
  g.beginPath()
  g.moveTo(W / 2, m)
  g.lineTo(W / 2, H - m)
  g.stroke()
  g.beginPath()
  g.arc(W / 2, H / 2, 82, 0, Math.PI * 2)
  g.stroke()
  for (const side of [0, 1]) {
    const x0 = side ? W - m : m
    const dir = side ? -1 : 1
    g.strokeRect(side ? x0 - 210 : x0, H / 2 - 92, 210, 184)
    g.beginPath()
    g.arc(x0 + dir * 210, H / 2, 70, side ? Math.PI / 2 : -Math.PI / 2, side ? Math.PI * 1.5 : Math.PI / 2)
    g.stroke()
    // three-point line
    const r = H / 2 - m - 40
    const cx3 = x0 + dir * 60
    g.beginPath()
    g.moveTo(x0, H / 2 - r)
    g.lineTo(cx3, H / 2 - r)
    g.arc(cx3, H / 2, r, -Math.PI / 2, Math.PI / 2, side === 1)
    g.lineTo(x0, H / 2 + r)
    g.stroke()
  }
  // yellow inner lines from the photo
  g.strokeStyle = '#f5d24b'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(m + 260, m)
  g.lineTo(m + 260, H - m)
  g.moveTo(W - m - 260, m)
  g.lineTo(W - m - 260, H - m)
  g.stroke()
  return toTexture(c, aniso)
}

// Two badminton courts side by side on the green hall floor.
export function badmintonTexture(aniso) {
  const W = 1024
  const H = 768
  const [c, g] = makeCanvas(W, H)
  g.fillStyle = '#2f9e68'
  g.fillRect(0, 0, W, H)
  g.strokeStyle = LINE
  g.lineWidth = 5
  const court = (x, y, w, h) => {
    g.strokeRect(x, y, w, h)
    g.strokeRect(x + 22, y, w - 44, h)
    g.beginPath()
    g.moveTo(x, y + h / 2)
    g.lineTo(x + w, y + h / 2)
    g.moveTo(x, y + h / 2 - 70)
    g.lineTo(x + w, y + h / 2 - 70)
    g.moveTo(x, y + h / 2 + 70)
    g.lineTo(x + w, y + h / 2 + 70)
    g.moveTo(x + w / 2, y)
    g.lineTo(x + w / 2, y + h / 2 - 70)
    g.moveTo(x + w / 2, y + h / 2 + 70)
    g.lineTo(x + w / 2, y + h)
    g.moveTo(x, y + 26)
    g.lineTo(x + w, y + 26)
    g.moveTo(x, y + h - 26)
    g.lineTo(x + w, y + h - 26)
    g.stroke()
  }
  court(70, 60, 380, H - 120)
  court(W - 450, 60, 380, H - 120)
  return toTexture(c, aniso)
}

// Two pickleball courts: blue playing area, orange kitchen, green surround.
export function pickleballTexture(aniso) {
  const W = 1024
  const H = 820
  const [c, g] = makeCanvas(W, H)
  g.fillStyle = '#3f9160'
  g.fillRect(0, 0, W, H)
  const court = (x, y, w, h) => {
    g.fillStyle = '#2f6fbd'
    g.fillRect(x, y, w, h)
    g.fillStyle = '#e07a50'
    g.fillRect(x, y + h / 2 - 70, w, 140)
    g.strokeStyle = LINE
    g.lineWidth = 6
    g.strokeRect(x, y, w, h)
    g.beginPath()
    g.moveTo(x, y + h / 2 - 70)
    g.lineTo(x + w, y + h / 2 - 70)
    g.moveTo(x, y + h / 2 + 70)
    g.lineTo(x + w, y + h / 2 + 70)
    g.moveTo(x + w / 2, y)
    g.lineTo(x + w / 2, y + h / 2 - 70)
    g.moveTo(x + w / 2, y + h / 2 + 70)
    g.lineTo(x + w / 2, y + h)
    g.stroke()
  }
  court(70, 60, 400, H - 120)
  court(W - 470, 60, 400, H - 120)
  return toTexture(c, aniso)
}

// Cricket practice strip: artificial turf, crease lines, darker run-ups.
export function cricketTexture(aniso) {
  const W = 300
  const H = 1024
  const [c, g] = makeCanvas(W, H)
  g.fillStyle = '#4fae4c'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#7fd06a'
  g.fillRect(70, 120, W - 140, H - 240)
  g.strokeStyle = LINE
  g.lineWidth = 5
  for (const y of [190, H - 190]) {
    g.beginPath()
    g.moveTo(50, y)
    g.lineTo(W - 50, y)
    g.stroke()
  }
  for (const y of [150, H - 150]) {
    g.beginPath()
    g.moveTo(90, y)
    g.lineTo(W - 90, y)
    g.stroke()
  }
  return toTexture(c, aniso)
}

// Plaza paving: soft cream rings with a star in the middle.
export function plazaTexture(aniso) {
  const S = 1024
  const [c, g] = makeCanvas(S, S)
  g.fillStyle = '#f4ead6'
  g.fillRect(0, 0, S, S)
  const cx = S / 2
  for (let r = 470; r > 60; r -= 70) {
    g.strokeStyle = r % 140 === 50 ? '#e5d6b8' : '#ecdfc5'
    g.lineWidth = 26
    g.beginPath()
    g.arc(cx, cx, r, 0, Math.PI * 2)
    g.stroke()
  }
  g.strokeStyle = '#dccaa6'
  g.lineWidth = 4
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2
    g.beginPath()
    g.moveTo(cx + Math.cos(ang) * 170, cx + Math.sin(ang) * 170)
    g.lineTo(cx + Math.cos(ang) * 500, cx + Math.sin(ang) * 500)
    g.stroke()
  }
  g.fillStyle = PALETTE.gold
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 60 : 140
    const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2
    g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * r, cx + Math.sin(ang) * r)
  }
  g.closePath()
  g.fill()
  return toTexture(c, aniso)
}

// Pool floor: tiles with dark-blue lane markings (lanes run along canvas width).
export function poolFloorTexture(lanes, aniso) {
  const W = 1024
  const H = 640
  const [c, g] = makeCanvas(W, H)
  g.fillStyle = '#5cc4ea'
  g.fillRect(0, 0, W, H)
  g.strokeStyle = 'rgba(255,255,255,0.18)'
  g.lineWidth = 2
  for (let x = 0; x < W; x += 32) {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, H)
    g.stroke()
  }
  for (let y = 0; y < H; y += 32) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(W, y)
    g.stroke()
  }
  g.fillStyle = '#1f4f9c'
  const lh = H / lanes
  for (let i = 0; i < lanes; i++) {
    const y = lh * i + lh / 2
    g.fillRect(70, y - 7, W - 140, 14)
    g.fillRect(70, y - 26, 14, 52)
    g.fillRect(W - 84, y - 26, 14, 52)
  }
  return toTexture(c, aniso)
}

// Pool hall mural (the swimmer on the real pool wall), stylised.
export function muralTexture(aniso) {
  const W = 512
  const H = 256
  const [c, g] = makeCanvas(W, H)
  const grd = g.createLinearGradient(0, 0, W, 0)
  grd.addColorStop(0, PALETTE.burgundy)
  grd.addColorStop(0.5, PALETTE.gold)
  grd.addColorStop(1, PALETTE.burgundy)
  g.fillStyle = grd
  g.fillRect(0, 0, W, H)
  g.fillStyle = PALETTE.ink
  for (let i = 0; i < 4; i++) g.fillRect(14 + i * 18, 0, 8, H)
  for (let i = 0; i < 4; i++) g.fillRect(W - 82 + i * 18, 0, 8, H)
  g.fillStyle = '#7cc2f2'
  g.beginPath()
  g.ellipse(W / 2, H * 0.72, 150, 34, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = PALETTE.ink
  g.beginPath()
  g.ellipse(W / 2, H * 0.48, 34, 30, 0, 0, Math.PI * 2)
  g.fill()
  g.lineWidth = 22
  g.lineCap = 'round'
  g.strokeStyle = PALETTE.ink
  g.beginPath()
  g.moveTo(W / 2 - 150, H * 0.3)
  g.quadraticCurveTo(W / 2 - 60, H * 0.62, W / 2, H * 0.6)
  g.quadraticCurveTo(W / 2 + 60, H * 0.62, W / 2 + 150, H * 0.3)
  g.stroke()
  return toTexture(c, aniso)
}

// Net mesh (alpha): used for goals, cricket nets and court nets.
export function netTexture(cells = 16) {
  const S = 256
  const [c, g] = makeCanvas(S, S)
  g.clearRect(0, 0, S, S)
  g.strokeStyle = 'rgba(255,255,255,1)'
  g.lineWidth = 3
  const step = S / cells
  for (let i = 0; i <= cells; i++) {
    g.beginPath()
    g.moveTo(i * step, 0)
    g.lineTo(i * step, S)
    g.moveTo(0, i * step)
    g.lineTo(S, i * step)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// BOMIS flag face.
export function flagTexture(aniso) {
  const W = 256
  const H = 160
  const [c, g] = makeCanvas(W, H)
  g.fillStyle = PALETTE.gold
  g.fillRect(0, 0, W, H)
  g.fillStyle = PALETTE.ink
  g.font = '900 54px "BOMIS Display", "Arial Black", Arial, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('BOMIS', W / 2, H / 2 + 2)
  g.fillStyle = PALETTE.crimson
  g.fillRect(0, H - 16, W, 16)
  return toTexture(c, aniso)
}

// Corrugated red wall panels of the real pool hall.
export function corrugatedTexture(aniso) {
  const W = 256
  const H = 128
  const [c, g] = makeCanvas(W, H)
  for (let x = 0; x < W; x += 16) {
    g.fillStyle = PALETTE.crimson
    g.fillRect(x, 0, 10, H)
    g.fillStyle = PALETTE.crimsonDeep
    g.fillRect(x + 10, 0, 6, H)
  }
  const t = toTexture(c, aniso)
  t.wrapS = THREE.RepeatWrapping
  return t
}
