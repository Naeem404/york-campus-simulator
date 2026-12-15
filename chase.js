import * as T from 'three'
import {student} from './player.js'
import {elevation, blocked, box, tube, part} from './world.js'
import {sfx} from './sounds.js'

const GUARD_STYLES = [
  {Hoodie: '#1b2e4b', Hair: '#2d2021', Skin: '#f6caa7', Body: 'Broad', Gender: 'Man'},
  {Hoodie: '#9e1b26', Hair: '#603525', Skin: '#dfa072', Body: 'Average', Gender: 'Woman'},
  {Hoodie: '#213956', Hair: '#282633', Skin: '#b46d45', Body: 'Broad', Gender: 'Neutral'},
  {Hoodie: '#be202c', Hair: '#ac562a', Skin: '#79432e', Body: 'Average', Gender: 'Man'},
  {Hoodie: '#162839', Hair: '#e5b061', Skin: '#4c2c22', Body: 'Slim', Gender: 'Woman'}
]

const CAR_CANDIDATES = [
  [195, 16],   // near York University Station
  [18, 61],    // Vari Hall / Harry Arthurs Common
  [-33, 216],  // Second Student Centre
  [-286, 235]  // Bergeron / Stong Pond
]

const FALLBACK_PLAZAS = [
  [18, 61],
  [14, 17],
  [52, 21],
  [195, 16],
  [-33, 216],
  [-120, 296],
  [-286, 235],
  [285, 50],
  [0, 0],
  [25, 35]
]

function makeAlertTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 128, 128)
  ctx.beginPath()
  ctx.arc(64, 64, 52, 0, Math.PI * 2)
  ctx.fillStyle = '#d91e2a'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = '#fff9e9'
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 78px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('!', 64, 68)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function makeCarLabelTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 512, 128)
  const r = 24
  ctx.beginPath()
  ctx.moveTo(16 + r, 16)
  ctx.lineTo(496 - r, 16)
  ctx.quadraticCurveTo(496, 16, 496, 16 + r)
  ctx.lineTo(496, 112 - r)
  ctx.quadraticCurveTo(496, 112, 496 - r, 112)
  ctx.lineTo(16 + r, 112)
  ctx.quadraticCurveTo(16, 112, 16, 112 - r)
  ctx.lineTo(16, 16 + r)
  ctx.quadraticCurveTo(16, 16, 16 + r, 16)
  ctx.closePath()
  ctx.fillStyle = 'rgba(20, 26, 38, 0.88)'
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = '#ffd23f'
  ctx.stroke()
  ctx.fillStyle = '#ffd23f'
  ctx.font = '900 54px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('GETAWAY CAR', 256, 66)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function attachBroomHelmet(body) {
  const helm = new T.Group()
  helm.position.set(0, 1.85, 0)
  body.add(helm)

  // Metallic grey/gold Spartan helmet dome & face trim
  part(helm, new T.CylinderGeometry(0.255, 0.285, 0.22, 14), '#7c8691', 0, 0.0, 0)
  part(helm, new T.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#919ba6', 0, 0.1, 0)
  box(helm, '#d9a738', 0, -0.05, -0.245, 0.48, 0.075, 0.06)
  box(helm, '#d9a738', 0, -0.15, -0.255, 0.07, 0.17, 0.05)
  for (const s of [-1, 1]) {
    box(helm, '#6f7882', s * 0.24, -0.15, -0.04, 0.05, 0.21, 0.26)
  }
  // Gold crest mount ridge
  box(helm, '#d9a738', 0, 0.35, 0, 0.11, 0.08, 0.44)

  // Push-broom wooden head block along the Z axis
  box(helm, '#b97434', 0, 0.42, 0.03, 0.14, 0.09, 0.64)
  box(helm, '#c2242c', 0, 0.42, 0.03, 0.148, 0.035, 0.60)
  // Short angled broom-handle stub at the back
  const stub = tube(helm, '#d69952', 0, 0.5, 0.37, 0.03, 0.22, 8)
  stub.rotation.x = 0.72

  // Sweeping push-broom bristles fan along the Z axis (Spartan plume)
  const bristleCount = 9
  for (let i = 0; i < bristleCount; i++) {
    const frac = i / (bristleCount - 1) - 0.5 // -0.5 .. +0.5
    const z = 0.03 + frac * 0.58
    const tilt = frac * 0.78
    const height = 0.28 + (1 - Math.abs(frac) * 1.4) * 0.11
    const color = i % 3 === 1 ? '#cf2b2e' : (i % 2 === 0 ? '#e6b84c' : '#d49635')
    const tuft = box(helm, color, 0, 0.46 + height * 0.5, z, 0.115, height, 0.052)
    tuft.rotation.x = tilt
  }
}

function buildGetawayCar(labelTex) {
  const car = new T.Group()

  // Chassis & sporty amber/gold hatchback body
  box(car, '#1f242e', 0, 0.42, 0, 2.04, 0.26, 4.12)
  box(car, '#f2a922', 0, 0.74, 0, 2.14, 0.52, 4.24)
  box(car, '#c2242c', 0, 0.74, 0, 2.17, 0.11, 4.26)
  // Hood & rear bumper accents
  box(car, '#262c38', 0, 0.48, -2.14, 2.06, 0.22, 0.12)
  box(car, '#262c38', 0, 0.48, 2.14, 2.06, 0.22, 0.12)

  // Hatchback greenhouse & dark tinted windows
  box(car, '#f2a922', 0, 1.24, 0.22, 1.88, 0.54, 2.26)
  const frontGlass = box(car, '#1a2536', 0, 1.21, -0.92, 1.74, 0.48, 0.1)
  frontGlass.rotation.x = 0.38
  const rearGlass = box(car, '#1a2536', 0, 1.21, 1.35, 1.72, 0.46, 0.1)
  rearGlass.rotation.x = -0.34
  box(car, '#1a2536', 0, 1.24, 0.22, 1.92, 0.39, 1.92)

  // Roof rack
  for (const s of [-1, 1]) {
    box(car, '#2d3442', s * 0.74, 1.56, 0.22, 0.08, 0.08, 1.86)
  }
  for (const z of [-0.36, 0.8]) {
    box(car, '#434d5e', 0, 1.59, z, 1.58, 0.06, 0.08)
  }

  // 4 wheels
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tire = tube(car, '#1d2028', sx * 1.07, 0.37, sz * 1.32, 0.37, 0.24, 18)
      tire.rotation.z = Math.PI / 2
      const rim = tube(car, '#c5cdd6', sx * 1.09, 0.37, sz * 1.32, 0.19, 0.25, 12)
      rim.rotation.z = Math.PI / 2
    }
  }

  // Headlights
  const headMat = new T.MeshBasicMaterial({color: '#fff6c7'})
  for (const sx of [-1, 1]) {
    const hl = new T.Mesh(new T.BoxGeometry(0.38, 0.16, 0.06), headMat)
    hl.position.set(sx * 0.68, 0.78, -2.14)
    car.add(hl)
  }

  // Flashing red/orange hazard lights (front & rear corners + roof strobe)
  const hazardMatA = new T.MeshBasicMaterial({color: '#ff3b2f'})
  const hazardMatB = new T.MeshBasicMaterial({color: '#ff8c1a'})
  const hazardGeo = new T.BoxGeometry(0.26, 0.14, 0.08)
  for (const sx of [-1, 1]) {
    const frontHaz = new T.Mesh(hazardGeo, sx < 0 ? hazardMatA : hazardMatB)
    frontHaz.position.set(sx * 0.92, 0.72, -2.14)
    car.add(frontHaz)
    const rearHaz = new T.Mesh(hazardGeo, sx < 0 ? hazardMatB : hazardMatA)
    rearHaz.position.set(sx * 0.84, 0.78, 2.14)
    car.add(rearHaz)
  }

  // Tall translucent 40m golden beacon cylinder
  const beaconOuterMat = new T.MeshBasicMaterial({
    color: '#ffd23f',
    transparent: true,
    opacity: 0.24,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    depthWrite: false
  })
  const beaconOuter = new T.Mesh(new T.CylinderGeometry(1.15, 2.05, 40, 18, 1, true), beaconOuterMat)
  beaconOuter.position.y = 20
  car.add(beaconOuter)

  const beaconInnerMat = new T.MeshBasicMaterial({
    color: '#fff1a8',
    transparent: true,
    opacity: 0.34,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    depthWrite: false
  })
  const beaconInner = new T.Mesh(new T.CylinderGeometry(0.42, 0.72, 40, 12, 1, true), beaconInnerMat)
  beaconInner.position.y = 20
  car.add(beaconInner)

  // Floating "GETAWAY CAR" sprite label
  const labelMat = new T.SpriteMaterial({map: labelTex, transparent: true, depthWrite: false})
  const label = new T.Sprite(labelMat)
  label.position.set(0, 3.8, 0)
  label.scale.set(4.8, 1.2, 1)
  car.add(label)

  return {
    group: car,
    beaconOuter,
    beaconOuterMat,
    beaconInner,
    beaconInnerMat,
    hazardMatA,
    hazardMatB,
    label
  }
}

function findClearSpotNear(cx, cz, pad, maxRadius = 18) {
  if (!blocked(cx, cz, pad)) return {x: cx, z: cz}
  for (let r = 3; r <= maxRadius; r += 3) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const x = cx + Math.cos(a) * r
      const z = cz + Math.sin(a) * r
      if (!blocked(x, z, pad)) return {x, z}
    }
  }
  return null
}

function pickGetawaySpot(playerPos) {
  const valid = []
  for (const [cx, cz] of CAR_CANDIDATES) {
    const spot = findClearSpotNear(cx, cz, 2.2, 15)
    if (spot) {
      const dist = Math.hypot(spot.x - playerPos.x, spot.z - playerPos.z)
      valid.push({...spot, dist})
    }
  }
  const preferred = valid.filter(c => c.dist >= 140 && c.dist <= 320)
  const pool = preferred.length ? preferred : valid
  if (pool.length) {
    pool.sort((a, b) => b.dist - a.dist)
    retur
