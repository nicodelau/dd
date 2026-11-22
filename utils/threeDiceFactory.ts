import * as THREE from 'three'
import type { DiceSkinId, DieType, IndividualDieRoll } from '../types/vtt'
import { DEFAULT_DICE_SKIN } from './diceSkins'

export interface PolyhedronFace {
  center: THREE.Vector3
  normal: THREE.Vector3
  inscribedRadius: number
}

export interface DiePhysicsMotion {
  /** World-space linear velocity / bounce impulse (used for fur inertia drag) */
  linearVelY: number
  /** Current angular spin intensity (radians/sec approx) */
  angularSpeed: number
  /** Local-space approximate spin axis for hair trailing */
  spinDirX: number
  spinDirY: number
}

export interface StyledDieBuild {
  group: THREE.Group
  winningNormal: THREE.Vector3
  /** Called each animation frame to animate fluid flow, lava pulse, bubbles, aura & fur physics */
  updateEffect?: (timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => void
}

// ==========================================
// Geometry Builders
// ==========================================

/**
 * Builds an exact 10-face pentagonal bipyramid (classic d10 / d100 polyhedron)
 * as non-indexed outward-facing triangles with clean UVs and zero internal caps.
 */
export function createD10Geometry(radius: number): THREE.BufferGeometry {
  const halfH = radius * 1.12
  const sides = 5
  const positions: number[] = []
  const uvs: number[] = []

  const ring: Array<[number, number, number]> = []
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2
    ring.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius])
  }

  const topApex: [number, number, number] = [0, halfH, 0]
  const botApex: [number, number, number] = [0, -halfH, 0]

  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides
    const p1 = ring[i]
    const p2 = ring[next]

    positions.push(...topApex, ...p2, ...p1)
    uvs.push(0.5, 1, 1, 0, 0, 0)

    positions.push(...botApex, ...p1, ...p2)
    uvs.push(0.5, 0, 0, 1, 1, 1)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.computeVertexNormals()
  return geo
}

export function createDieGeometry(type: DieType, scale: number = 1): THREE.BufferGeometry {
  switch (type) {
    case 'd4':
      return new THREE.TetrahedronGeometry(0.95 * scale, 0)
    case 'd6':
      return new THREE.BoxGeometry(1.18 * scale, 1.18 * scale, 1.18 * scale)
    case 'd8':
      return new THREE.OctahedronGeometry(0.94 * scale, 0)
    case 'd10':
    case 'd100':
      return createD10Geometry(0.88 * scale)
    case 'd12':
      return new THREE.DodecahedronGeometry(0.9 * scale, 0)
    case 'd20':
    default:
      return new THREE.IcosahedronGeometry(0.96 * scale, 0)
  }
}

/**
 * Extracts every unique flat polygonal face (centroid, outward unit normal, inscribed radius)
 * of any convex polyhedron by grouping coplanar triangles with matching normals.
 */
export function extractPolyhedronFaces(geo: THREE.BufferGeometry): PolyhedronFace[] {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo
  const pos = nonIndexed.attributes.position
  const triCount = Math.floor(pos.count / 3)

  const groups: Array<{
    normal: THREE.Vector3
    vertices: THREE.Vector3[]
    centroidSum: THREE.Vector3
    areaSum: number
  }> = []

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const ab = new THREE.Vector3()
  const ac = new THREE.Vector3()
  const cross = new THREE.Vector3()

  for (let t = 0; t < triCount; t++) {
    a.fromBufferAttribute(pos, t * 3)
    b.fromBufferAttribute(pos, t * 3 + 1)
    c.fromBufferAttribute(pos, t * 3 + 2)

    ab.subVectors(b, a)
    ac.subVectors(c, a)
    cross.crossVectors(ab, ac)
    const area = cross.length() * 0.5
    if (area < 1e-6) continue

    const normal = cross.clone().normalize()
    const triCenter = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3)
    if (normal.dot(triCenter) < 0) {
      normal.negate()
    }

    const planeDist = normal.dot(triCenter)
    let matched = groups.find(
      g => g.normal.dot(normal) > 0.985 && Math.abs(g.normal.dot(g.vertices[0]) - planeDist) < 0.08
    )

    if (!matched) {
      matched = {
        normal: normal.clone(),
        vertices: [],
        centroidSum: new THREE.Vector3(),
        areaSum: 0
      }
      groups.push(matched)
    }

    matched.vertices.push(a.clone(), b.clone(), c.clone())
    matched.centroidSum.addScaledVector(triCenter, area)
    matched.areaSum += area
  }

  if (nonIndexed !== geo) {
    nonIndexed.dispose()
  }

  return groups.map((g) => {
    const center = g.centroidSum.divideScalar(Math.max(1e-6, g.areaSum))
    let minDist = Infinity
    for (const v of g.vertices) {
      const d = v.distanceTo(center)
      if (d < minDist) minDist = d
    }
    const inscribedRadius = Number.isFinite(minDist) ? minDist * 0.78 : 0.35
    return {
      center,
      normal: g.normal.normalize(),
      inscribedRadius
    }
  })
}

/**
 * Generates ordered face labels where index 0 is ALWAYS the target winning result.
 */
export function buildFaceNumbersForDie(type: DieType, winningResult: number, faceCount: number): string[] {
  const formatNum = (n: number): string => {
    if (type === 'd100') {
      const tens = Math.floor((n % 100) / 10) * 10
      return tens === 0 ? '00' : String(tens)
    }
    return String(n)
  }

  const sides =
    type === 'd4' ? 4
      : type === 'd6' ? 6
        : type === 'd8' ? 8
          : type === 'd10' ? 10
            : type === 'd12' ? 12
              : type === 'd20' ? 20
                : 100

  const resultLabel = String(winningResult)
  const labels: string[] = [resultLabel]

  if (type === 'd100') {
    const tensPool = ['10', '20', '30', '40', '50', '60', '70', '80', '90', '00']
    for (const t of tensPool) {
      if (labels.length >= faceCount) break
      if (t !== resultLabel) labels.push(t)
    }
  } else {
    for (let n = 1; n <= sides && labels.length < faceCount; n++) {
      const str = formatNum(n)
      if (str !== resultLabel) {
        labels.push(str)
      }
    }
  }

  while (labels.length < faceCount) {
    labels.push(String(labels.length + 1))
  }
  return labels
}

// ==========================================
// Procedural Textures & Skull/Engraved Face Numbers
// ==========================================

function drawCarvedSkullBackdrop(ctx: CanvasRenderingContext2D) {
  ctx.save()

  // Stylized skull cranium + cheekbones + jaw centered at (128, 128)
  ctx.beginPath()
  ctx.arc(128, 108, 72, Math.PI * 0.88, Math.PI * 2.12, false)
  // Right cheekbone & jaw
  ctx.quadraticCurveTo(192, 152, 168, 174)
  ctx.lineTo(160, 214)
  ctx.quadraticCurveTo(128, 228, 96, 214)
  ctx.lineTo(88, 174)
  // Left cheekbone
  ctx.quadraticCurveTo(64, 152, 62, 134)
  ctx.closePath()

  const skullGrad = ctx.createRadialGradient(120, 96, 12, 128, 128, 95)
  skullGrad.addColorStop(0, 'rgba(248, 242, 224, 0.96)')
  skullGrad.addColorStop(0.65, 'rgba(218, 202, 168, 0.95)')
  skullGrad.addColorStop(1, 'rgba(154, 132, 98, 0.95)')
  ctx.fillStyle = skullGrad
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = 'rgba(52, 38, 24, 0.88)'
  ctx.stroke()

  // Deep hollow eye sockets
  ctx.fillStyle = 'rgba(34, 24, 16, 0.86)'
  ctx.beginPath()
  ctx.ellipse(100, 122, 17, 20, -0.15, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(156, 122, 17, 20, 0.15, 0, Math.PI * 2)
  ctx.fill()

  // Nasal cavity (inverted heart/triangle)
  ctx.beginPath()
  ctx.moveTo(128, 138)
  ctx.lineTo(118, 162)
  ctx.lineTo(138, 162)
  ctx.closePath()
  ctx.fill()

  // Teeth grooves along jaw
  ctx.strokeStyle = 'rgba(42, 30, 19, 0.8)'
  ctx.lineWidth = 4
  for (let tx = 104; tx <= 152; tx += 12) {
    ctx.beginPath()
    ctx.moveTo(tx, 184)
    ctx.lineTo(tx, 212)
    ctx.stroke()
  }

  ctx.restore()
}

export class DiceAssetCache {
  private skinTextures = new Map<string, { map?: THREE.CanvasTexture; bump?: THREE.CanvasTexture; emissive?: THREE.CanvasTexture }>()
  private numberTextures = new Map<string, THREE.CanvasTexture>()

  private createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    return [canvas, ctx]
  }

  getNumberTexture(
    text: string,
    skin: DiceSkinId,
    options: { isCritSuccess?: boolean; isCritFailure?: boolean; discarded?: boolean } = {}
  ): THREE.CanvasTexture {
    const key = `${text}|${skin}|${options.isCritSuccess ? 'cs' : ''}|${options.isCritFailure ? 'cf' : ''}|${options.discarded ? 'd' : ''}`
    const cached = this.numberTextures.get(key)
    if (cached) return cached

    const [c, ctx] = this.createCanvas(256)
    ctx.clearRect(0, 0, 256, 256)

    // For Bone skin: draw an unmistakable carved skull right where the number rests!
    if (skin === 'bone') {
      drawCarvedSkullBackdrop(ctx)
    }

    let fill = '#fafafa'
    let stroke = 'rgba(9, 9, 11, 0.94)'

    if (options.isCritSuccess) {
      fill = '#34d399'
      stroke = 'rgba(2, 44, 34, 0.96)'
    } else if (options.isCritFailure) {
      fill = '#fb7185'
      stroke = 'rgba(76, 5, 25, 0.96)'
    } else if (skin === 'bone') {
      fill = '#fef3c7'
      stroke = 'rgba(28, 18, 10, 0.98)'
    } else if (skin === 'white_fur') {
      fill = '#18181b'
      stroke = 'rgba(255, 255, 255, 0.95)'
    } else if (skin === 'cosmic_blood_milk') {
      fill = '#fffbeb'
      stroke = 'rgba(42, 4, 24, 0.96)'
    } else if (skin === 'fire_ice') {
      fill = '#ffffff'
      stroke = 'rgba(12, 18, 32, 0.96)'
    } else if (skin === 'beer_liquid') {
      fill = '#fffbeb'
      stroke = 'rgba(69, 26, 3, 0.96)'
    } else if (skin === 'crystal_sky') {
      fill = '#f0f9ff'
      stroke = 'rgba(8, 47, 73, 0.96)'
    }

    const baseSize = skin === 'bone' ? 0.84 : 1.0
    const fontSize = Math.round((text.length >= 3 ? 104 : text.length === 2 ? 124 : 144) * baseSize)
    const yPos = skin === 'bone' ? 114 : 128
    ctx.font = `900 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = skin === 'bone' ? 20 : 18
    ctx.strokeStyle = stroke
    ctx.strokeText(text, 128, yPos)
    ctx.fillStyle = fill
    ctx.fillText(text, 128, yPos)

    if (text === '6' || text === '9') {
      const lineY = skin === 'bone' ? 168 : 198
      ctx.lineWidth = 12
      ctx.beginPath()
      ctx.moveTo(88, lineY)
      ctx.lineTo(168, lineY)
      ctx.strokeStyle = stroke
      ctx.stroke()
      ctx.lineWidth = 6
      ctx.strokeStyle = fill
      ctx.stroke()
    }

    if (options.discarded) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.92)'
      ctx.lineWidth = 16
      ctx.beginPath()
      ctx.moveTo(42, 206)
      ctx.lineTo(214, 50)
      ctx.stroke()
    }

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    this.numberTextures.set(key, tex)
    return tex
  }

  getSkinTextures(skin: DiceSkinId): { map?: THREE.CanvasTexture; bump?: THREE.CanvasTexture; emissive?: THREE.CanvasTexture } {
    const cached = this.skinTextures.get(skin)
    if (cached) return cached

    let result: { map?: THREE.CanvasTexture; bump?: THREE.CanvasTexture; emissive?: THREE.CanvasTexture } = {}

    if (skin === 'cosmic_blood_milk') {
      // Fluid marbled violet cosmic liquid, glossy dark blood currents, and flowing dense cream milk ribbons
      const [c, ctx] = this.createCanvas(512)
      const bg = ctx.createLinearGradient(0, 0, 512, 512)
      bg.addColorStop(0, '#240542')
      bg.addColorStop(0.35, '#581c87')
      bg.addColorStop(0.65, '#3b0724')
      bg.addColorStop(1, '#240542')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 512, 512)

      // Fluid cosmic purple plumes
      for (let i = 0; i < 18; i++) {
        const gx = (i * 97) % 512
        const gy = (i * 151) % 512
        const rad = 85 + (i % 4) * 35
        const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, rad)
        g.addColorStop(0, 'rgba(147, 51, 234, 0.52)')
        g.addColorStop(0.55, 'rgba(76, 29, 149, 0.35)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 512, 512)
      }

      // Flowing dark crimson blood liquid currents (tileable horizontally/vertically!)
      for (let s = 0; s < 16; s++) {
        ctx.beginPath()
        const baseY = (s * 34) % 512
        for (let x = -16; x <= 528; x += 16) {
          const theta = (x / 512) * Math.PI * 2
          const y = baseY + Math.sin(theta * 2 + s * 0.9) * 38 + Math.cos(theta * 3 - s) * 20
          if (x === -16) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = s % 2 === 0 ? 'rgba(82, 6, 18, 0.92)' : 'rgba(128, 12, 28, 0.82)'
        ctx.lineWidth = 18 + (s % 4) * 7
        ctx.lineCap = 'round'
        ctx.stroke()
      }

      // Silky dense liquid milk swirls floating inside the blood & cosmos
      for (let m = 0; m < 13; m++) {
        ctx.beginPath()
        const baseY = (m * 42 + 12) % 512
        for (let x = -16; x <= 528; x += 16) {
          const theta = (x / 512) * Math.PI * 2
          const y = baseY + Math.cos(theta * 2 + m * 1.1) * 32 + Math.sin(theta * 3 + m) * 22
          if (x === -16) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = m % 3 === 0 ? 'rgba(255, 252, 245, 0.94)' : 'rgba(244, 234, 220, 0.78)'
        ctx.lineWidth = 7 + (m % 4) * 4
        ctx.lineCap = 'round'
        ctx.stroke()
      }

      // Liquid specular bubbles & star glints
      for (let p = 0; p < 110; p++) {
        const px = (p * 173 + 29) % 512
        const py = (p * 241 + 67) % 512
        ctx.fillStyle = p % 3 === 0 ? 'rgba(255, 250, 245, 0.88)' : 'rgba(216, 180, 254, 0.72)'
        ctx.beginPath()
        ctx.arc(px, py, p % 7 === 0 ? 2.6 : 1.3, 0, Math.PI * 2)
        ctx.fill()
      }

      const map = new THREE.CanvasTexture(c)
      map.colorSpace = THREE.SRGBColorSpace
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      result = { map }
    } else if (skin === 'fire_ice') {
      // Molten volcanic LAVA colliding with flowing aquatic WATER + caustics & steam seam!
      const [c, ctx] = this.createCanvas(512)
      const [ec, ectx] = this.createCanvas(512)

      ectx.fillStyle = '#000000'
      ectx.fillRect(0, 0, 512, 512)

      // Base split: volcanic basalt/magma on left-top, deep flowing ocean/aqua water on right-bottom
      const base = ctx.createLinearGradient(0, 0, 512, 512)
      base.addColorStop(0, '#1c0a06')
      base.addColorStop(0.24, '#7f1d1d')
      base.addColorStop(0.42, '#ea580c')
      base.addColorStop(0.49, '#fef08a') // incandescent steam boundary
      base.addColorStop(0.55, '#a5f3fc') // frothy water foam
      base.addColorStop(0.72, '#0284c7')
      base.addColorStop(1, '#082f49')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, 512, 512)

      // Dark cooled basalt plates floating over molten lava rivers
      for (let i = 0; i < 24; i++) {
        const px = (i * 61) % 300
        const py = (i * 83) % 340
        if (px + py > 460) continue
        ctx.fillStyle = 'rgba(24, 18, 16, 0.85)'
        ctx.beginPath()
        ctx.ellipse(px, py, 24 + (i % 4) * 9, 15 + (i % 3) * 7, i * 0.6, 0, Math.PI * 2)
        ctx.fill()
      }

      // Glowing molten lava veins (both diffuse and emissiveMap!)
      for (let v = 0; v < 22; v++) {
        ctx.beginPath()
        ectx.beginPath()
        const startX = (v * 37) % 280
        const startY = (v * 53) % 280
        ctx.moveTo(startX, startY)
        ectx.moveTo(startX, startY)
        let cx = startX
        let cy = startY
        for (let s = 0; s < 5; s++) {
          cx += 22 + ((v * s) % 22)
          cy += ((s % 2 === 0 ? 1 : -1) * 18) + 12
          if (cx + cy > 505) break
          ctx.lineTo(cx, cy)
          ectx.lineTo(cx, cy)
        }
        ctx.strokeStyle = v % 3 === 0 ? '#fde047' : '#f97316'
        ctx.lineWidth = 4.5 + (v % 3) * 2
        ctx.lineCap = 'round'
        ctx.stroke()

        ectx.strokeStyle = v % 3 === 0 ? '#fef08a' : '#ff4d00'
        ectx.lineWidth = 6
        ectx.lineCap = 'round'
        ectx.stroke()
      }

      // Flowing translucent water ripples & luminous cyan caustics on the water side
      for (let w = 0; w < 28; w++) {
        ctx.beginPath()
        const baseY = 230 + ((w * 29) % 280)
        for (let x = 180; x <= 528; x += 18) {
          const y = baseY + Math.sin((x / 512) * Math.PI * 4 + w) * 16
          if (x + y < 520) continue
          if (x === 180) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = w % 3 === 0 ? 'rgba(224, 242, 254, 0.72)' : 'rgba(56, 189, 248, 0.55)'
        ctx.lineWidth = 3 + (w % 4) * 2
        ctx.lineCap = 'round'
        ctx.stroke()
      }

      // Frothy boiling steam bubbles along diagonal lava-water clash seam
      for (let b = 0; b < 45; b++) {
        const t = b / 45
        const sx = t * 512 + Math.sin(b * 2.1) * 16
        const sy = (1 - t) * 512 + Math.cos(b * 1.7) * 16
        ctx.fillStyle = 'rgba(240, 249, 255, 0.75)'
        ctx.beginPath()
        ctx.arc(sx, sy, 4 + (b % 6), 0, Math.PI * 2)
        ctx.fill()
      }

      const map = new THREE.CanvasTexture(c)
      map.colorSpace = THREE.SRGBColorSpace
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      const emissive = new THREE.CanvasTexture(ec)
      emissive.colorSpace = THREE.SRGBColorSpace
      emissive.wrapS = emissive.wrapT = THREE.RepeatWrapping
      result = { map, emissive }
    } else if (skin === 'bone') {
      // Interlocking skeletal bones (femurs, ribs, joints, dark marrow recesses) + deep bumpMap
      const [c, ctx] = this.createCanvas(512)
      const [bc, bctx] = this.createCanvas(512)

      // Dark ossuary recess backdrop
      ctx.fillStyle = '#3d2f20'
      ctx.fillRect(0, 0, 512, 512)
      bctx.fillStyle = '#262626'
      bctx.fillRect(0, 0, 512, 512)

      // Draw dense overlapping sculpted bones (shaft + twin condyle epiphysis knobs at each end!)
      const drawBone = (x: number, y: number, len: number, thick: number, angle: number, tint: string) => {
        ctx.save()
        bctx.save()
        ctx.translate(x, y)
        bctx.translate(x, y)
        ctx.rotate(angle)
        bctx.rotate(angle)

        const half = len / 2
        const drawShape = (g: CanvasRenderingContext2D) => {
          g.beginPath()
          g.roundRect(-half, -thick * 0.5, len, thick, thick * 0.4)
          g.arc(-half, -thick * 0.45, thick * 0.58, 0, Math.PI * 2)
          g.arc(-half, thick * 0.45, thick * 0.58, 0, Math.PI * 2)
          g.arc(half, -thick * 0.45, thick * 0.58, 0, Math.PI * 2)
          g.arc(half, thick * 0.45, thick * 0.58, 0, Math.PI * 2)
        }

        drawShape(ctx)
        ctx.fillStyle = tint
        ctx.fill()
        ctx.lineWidth = 2.5
        ctx.strokeStyle = 'rgba(54, 40, 25, 0.8)'
        ctx.stroke()

        // Highlight ridge along bone shaft
        ctx.strokeStyle = 'rgba(255, 252, 240, 0.45)'
        ctx.lineWidth = thick * 0.22
        ctx.beginPath()
        ctx.moveTo(-half * 0.75, -thick * 0.1)
        ctx.lineTo(half * 0.75, -thick * 0.1)
        ctx.stroke()

        drawShape(bctx)
        bctx.fillStyle = '#d8d8d8'
        bctx.fill()
        bctx.lineWidth = 3
        bctx.strokeStyle = '#181818'
        bctx.stroke()

        ctx.restore()
        bctx.restore()
      }

      const boneTints = ['#eee6d2', '#e0d2b4', '#d2c09b', '#e7dcc2']
      for (let i = 0; i < 48; i++) {
        const bx = (i * 97 + 23) % 512
        const by = (i * 131 + 41) % 512
        const len = 85 + (i % 5) * 24
        const thick = 16 + (i % 3) * 5
        const ang = (i * 0.77) % (Math.PI * 2)
        drawBone(bx, by, len, thick, ang, boneTints[i % boneTints.length])
      }

      // Fine aging cracks & marrow pores over the bundled bones
      for (let i = 0; i < 350; i++) {
        const px = (i * 197 + 13) % 512
        const py = (i * 311 + 47) % 512
        ctx.fillStyle = 'rgba(72, 54, 34, 0.25)'
        ctx.beginPath()
        ctx.arc(px, py, 1.1, 0, Math.PI * 2)
        ctx.fill()
      }

      const map = new THREE.CanvasTexture(c)
      map.colorSpace = THREE.SRGBColorSpace
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      const bump = new THREE.CanvasTexture(bc)
      bump.wrapS = bump.wrapT = THREE.RepeatWrapping
      result = { map, bump }
    } else if (skin === 'beer_liquid') {
      const [c, ctx] = this.createCanvas(512)
      const grad = ctx.createLinearGradient(0, 0, 0, 512)
      grad.addColorStop(0, '#fffef7')
      grad.addColorStop(0.22, '#fef3c7')
      grad.addColorStop(0.30, '#fbbf24')
      grad.addColorStop(0.55, '#f59e0b')
      grad.addColorStop(0.85, '#d97706')
      grad.addColorStop(1, '#92400e')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 512, 512)

      for (let i = 0; i < 160; i++) {
        const fx = (i * 131 + 17) % 512
        const fy = (i * 47) % 145
        const r = 4 + (i % 9)
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(254, 243, 199, 0.75)'
        ctx.beginPath()
        ctx.arc(fx, fy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      for (let b = 0; b < 220; b++) {
        const bx = (b * 193 + 31) % 512
        const by = 145 + ((b * 97) % 360)
        ctx.fillStyle = 'rgba(254, 249, 195, 0.55)'
        ctx.beginPath()
        ctx.arc(bx, by, 1.5 + (b % 3), 0, Math.PI * 2)
        ctx.fill()
      }

      const map = new THREE.CanvasTexture(c)
      map.colorSpace = THREE.SRGBColorSpace
      result = { map }
    } else if (skin === 'crystal_sky') {
      const [c, ctx] = this.createCanvas(512)
      const grad = ctx.createLinearGradient(0, 0, 512, 512)
      grad.addColorStop(0, '#e0f2fe')
      grad.addColorStop(0.35, '#7dd3fc')
      grad.addColorStop(0.7, '#38bdf8')
      grad.addColorStop(1, '#0ea5e9')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 512, 512)

      for (let i = 0; i < 24; i++) {
        ctx.beginPath()
        const sx = (i * 63) % 512
        ctx.moveTo(sx, 0)
        ctx.lineTo(sx + 120, 512)
        ctx.strokeStyle = 'rgba(240, 249, 255, 0.35)'
        ctx.lineWidth = 4 + (i % 5) * 2
        ctx.stroke()
      }

      const map = new THREE.CanvasTexture(c)
      map.colorSpace = THREE.SRGBColorSpace
      result = { map }
    } else if (skin === 'white_fur') {
      const [c, ctx] = this.createCanvas(512)
      const [bc, bctx] = this.createCanvas(512)

      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(0, 0, 512, 512)
      bctx.fillStyle = '#707070'
      bctx.fillRect(0, 0, 512, 512)

      for (let i = 0; i < 3200; i++) {
        const sx = (i * 157 + (i % 19) * 23) % 512
        const sy = (i * 263 + (i % 13) * 17) % 512
        const len = 18 + (i % 22)
        const angle = -0.35 + ((i % 11) - 5) * 0.08
        const ex = sx + Math.cos(angle) * len
        const ey = sy + Math.sin(angle) * len

        const shade = i % 5
        ctx.strokeStyle =
          shade === 0 ? '#ffffff'
            : shade === 1 ? '#f8fafc'
              : shade === 2 ? '#e2e8f0'
                : shade === 3 ? '#fafaf9' : '#cbd5e1'
        ctx.lineWidth = 1.6 + (i % 2) * 0.7
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(ex, ey)
        ctx.stroke()

        bctx.strokeStyle = shade <= 1 ? '#ffffff' : shade === 4 ? '#282828' : '#bcbcbc'
        bctx.lineWidth = 2.0
        bctx.beginPath()
        bctx.moveTo(sx, sy)
        bctx.lineTo(ex, ey)
        bctx.stroke()
      }

      const map = new THREE.CanvasTexture(c)
      map.colorSpace = THREE.SRGBColorSpace
      const bump = new THREE.CanvasTexture(bc)
      result = { map, bump }
    }

    this.skinTextures.set(skin, result)
    return result
  }

  dispose(): void {
    for (const entry of this.skinTextures.values()) {
      entry.map?.dispose()
      entry.bump?.dispose()
      entry.emissive?.dispose()
    }
    this.skinTextures.clear()
    for (const tex of this.numberTextures.values()) {
      tex.dispose()
    }
    this.numberTextures.clear()
  }
}

/**
 * Dense 3D white fur strands with secondary spring-inertia physics!
 * Each strand bends opposite to spin/drop velocity and softly sways with spring damping.
 */
interface DynamicFurSystem {
  mesh: THREE.LineSegments
  update: (timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => void
}

function createDynamicFurSystem(sourceGeo: THREE.BufferGeometry, scale: number): DynamicFurSystem {
  const nonIndexed = sourceGeo.index ? sourceGeo.toNonIndexed() : sourceGeo.clone()
  const pos = nonIndexed.attributes.position
  const triCount = Math.floor(pos.count / 3)
  // Dense plush coverage (~900–1200 individual 3D white hairs per die!)
  const hairsPerTri = Math.max(24, Math.min(72, Math.floor(960 / Math.max(1, triCount))))

  const roots: number[] = []
  const normals: number[] = []
  const tangents: number[] = []
  const lengths: number[] = []
  const phases: number[] = []
  const segments: number[] = []

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const ab = new THREE.Vector3()
  const ac = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  const pt = new THREE.Vector3()

  for (let t = 0; t < triCount; t++) {
    a.fromBufferAttribute(pos, t * 3)
    b.fromBufferAttribute(pos, t * 3 + 1)
    c.fromBufferAttribute(pos, t * 3 + 2)
    ab.subVectors(b, a)
    ac.subVectors(c, a)
    normal.crossVectors(ab, ac).normalize()
    tangent.copy(ab).normalize()

    for (let h = 0; h < hairsPerTri; h++) {
      // Quasi-random uniform coverage across each triangle face + edges
      const r1 = ((t * 47 + h * 73 + 11) % 199) / 199
      const r2 = ((t * 83 + h * 41 + 29) % 197) / 197
      const s = r1 + r2 > 1 ? 1 - r1 : r1
      const u = r1 + r2 > 1 ? 1 - r2 : r2
      const v = 1 - s - u

      pt.set(
        a.x * v + b.x * s + c.x * u,
        a.y * v + b.y * s + c.y * u,
        a.z * v + b.z * s + c.z * u
      )

      const hairLen = (0.21 + ((h * 19 + t * 7) % 11) * 0.017) * scale
      const phase = (h * 0.71 + t * 1.13) % (Math.PI * 2)

      roots.push(pt.x, pt.y, pt.z)
      normals.push(normal.x, normal.y, normal.z)
      tangents.push(tangent.x, tangent.y, tangent.z)
      lengths.push(hairLen)
      phases.push(phase)

      segments.push(
        pt.x, pt.y, pt.z,
        pt.x + normal.x * hairLen,
        pt.y + normal.y * hairLen,
        pt.z + normal.z * hairLen
      )
    }
  }

  nonIndexed.dispose()

  const hairGeo = new THREE.BufferGeometry()
  const posArray = new Float32Array(segments)
  const posAttr = new THREE.BufferAttribute(posArray, 3)
  hairGeo.setAttribute('position', posAttr)

  const hairMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.86
  })
  const mesh = new THREE.LineSegments(hairGeo, hairMat)

  // Damped spring state for global fur inertia lag (X, Y, Z)
  let springLagX = 0
  let springLagY = 0
  let springLagZ = 0
  let springVelX = 0
  let springVelY = 0
  let springVelZ = 0

  const count = lengths.length

  const update = (timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => {
    const dt = Math.min(0.05, Math.max(0.004, deltaSec || 0.016))
    const ang = motion?.angularSpeed || 0
    const linY = motion?.linearVelY || 0

    // Target deflection opposite to spin & vertical velocity
    const targetX = -(motion?.spinDirX || 0) * Math.min(0.28, ang * 0.032)
    const targetY = -Math.max(-0.26, Math.min(0.26, linY * 0.045))
    const targetZ = -(motion?.spinDirY || 0) * Math.min(0.28, ang * 0.032)

    // Spring-damper integration (stiffness = 78, damping = 8.5 -> lively plush bounce!)
    const k = 78
    const d = 8.5
    springVelX += ((targetX - springLagX) * k - springVelX * d) * dt
    springVelY += ((targetY - springLagY) * k - springVelY * d) * dt
    springVelZ += ((targetZ - springLagZ) * k - springVelZ * d) * dt
    springLagX += springVelX * dt
    springLagY += springVelY * dt
    springLagZ += springVelZ * dt

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const tipIdx = i * 6 + 3
      const rx = roots[i3]
      const ry = roots[i3 + 1]
      const rz = roots[i3 + 2]
      const nx = normals[i3]
      const ny = normals[i3 + 1]
      const nz = normals[i3 + 2]
      const tx = tangents[i3]
      const ty = tangents[i3 + 1]
      const tz = tangents[i3 + 2]
      const len = lengths[i]
      const ph = phases[i]

      // Gentle ambient plush breeze + spin centrifugal fluff + spring inertia lag
      const wave = Math.sin(timeSec * 3.8 + ph) * 0.038 * scale
      const wave2 = Math.cos(timeSec * 2.9 + ph * 1.4) * 0.025 * scale

      // Tangential trailing during rotation: cross(spin, root) approximated cleanly
      const spinTrailX = -rz * ang * 0.022
      const spinTrailZ = rx * ang * 0.022

      posArray[tipIdx] = rx + nx * len + tx * wave + springLagX * scale + spinTrailX
      posArray[tipIdx + 1] = ry + ny * len + ty * wave + wave2 + springLagY * scale
      posArray[tipIdx + 2] = rz + nz * len + tz * wave + springLagZ * scale + spinTrailZ
    }
    posAttr.needsUpdate = true
  }

  return { mesh, update }
}

function getEdgeAccentColor(die: Partial<IndividualDieRoll>, skin: DiceSkinId): number {
  if (die.kept === false) return 0x52525b
  if (die.isCritSuccess) return 0x34d399
  if (die.isCritFailure) return 0xfb7185

  switch (skin) {
    case 'cosmic_blood_milk': return 0x9f1239
    case 'fire_ice': return 0x7dd3fc
    case 'bone': return 0x574530
    case 'beer_liquid': return 0xfef3c7
    case 'crystal_sky': return 0xe0f2fe
    case 'white_fur': return 0xe2e8f0
    default: return 0xa1a1aa
  }
}

/**
 * Builds a complete styled 3D die mesh with real numbers stamped directly on EVERY polyhedron face,
 * plus per-skin animated fluid/lava/aura/bubbles/fur-physics updater!
 */
export function buildStyledDieWithFaceNumbers(
  die: {
    type: DieType
    result: number
    kept?: boolean
    isCritSuccess?: boolean
    isCritFailure?: boolean
  },
  skin: DiceSkinId = DEFAULT_DICE_SKIN,
  scale: number = 1,
  cache: DiceAssetCache
): StyledDieBuild {
  const group = new THREE.Group()
  const geo = createDieGeometry(die.type, scale)
  const kept = die.kept !== false
  const textures = cache.getSkinTextures(skin)
  const edgeColor = getEdgeAccentColor(die, skin)
  const updaters: Array<(timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => void> = []

  if (skin === 'cosmic_blood_milk') {
    // 1. Animated inner liquid core (violet cosmos + dark blood + dense milk swirling continuously!)
    const liquidTex = textures.map ? textures.map.clone() : undefined
    if (liquidTex) {
      liquidTex.needsUpdate = true
      liquidTex.wrapS = liquidTex.wrapT = THREE.RepeatWrapping
    }
    const innerGeo = geo.clone()
    innerGeo.scale(0.86, 0.86, 0.86)
    const innerMat = new THREE.MeshStandardMaterial({
      map: liquidTex,
      roughness: 0.14,
      metalness: 0.1,
      emissive: new THREE.Color(0x3b0416),
      emissiveIntensity: 0.35,
      transparent: !kept,
      opacity: kept ? 0.95 : 0.35
    })
    group.add(new THREE.Mesh(innerGeo, innerMat))

    // 2. Swirling suspended dark-blood & milk micro-droplets inside the liquid
    const dropCount = 24
    const dPos = new Float32Array(dropCount * 3)
    const maxR = 0.54 * scale
    for (let i = 0; i < dropCount; i++) {
      const a = (i * 2.399) % (Math.PI * 2)
      const r = ((i * 41) % 100) / 100 * maxR
      dPos[i * 3] = Math.cos(a) * r
      dPos[i * 3 + 1] = (((i * 59) % 100) / 100 - 0.5) * maxR * 1.5
      dPos[i * 3 + 2] = Math.sin(a) * r
    }
    const dropGeo = new THREE.BufferGeometry()
    dropGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3))
    const dropMat = new THREE.PointsMaterial({
      color: 0xfde8ef,
      size: 0.075 * scale,
      transparent: true,
      opacity: kept ? 0.82 : 0.25
    })
    const drops = new THREE.Points(dropGeo, dropMat)
    group.add(drops)

    // 3. Outer liquid glass/resin glossy shell
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x581c87,
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: kept ? 0.34 : 0.15,
      depthWrite: false
    })
    const shellMesh = new THREE.Mesh(geo, shellMat)
    shellMesh.castShadow = true
    group.add(shellMesh)

    // 4. Subtle pulsing burgundy/bordó aura around the die
    const auraGeo = geo.clone()
    auraGeo.scale(1.13, 1.13, 1.13)
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x881337,
      transparent: true,
      opacity: kept ? 0.2 : 0.05,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
    const auraMesh = new THREE.Mesh(auraGeo, auraMat)
    group.add(auraMesh)

    // Soft outer burgundy mist halo
    const auraOuterGeo = geo.clone()
    auraOuterGeo.scale(1.22, 1.22, 1.22)
    const auraOuterMat = new THREE.MeshBasicMaterial({
      color: 0x6b0f26,
      transparent: true,
      opacity: kept ? 0.1 : 0.02,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
    const auraOuterMesh = new THREE.Mesh(auraOuterGeo, auraOuterMat)
    group.add(auraOuterMesh)

    updaters.push((t) => {
      if (liquidTex) {
        liquidTex.offset.x = (t * 0.08) % 1
        liquidTex.offset.y = Math.sin(t * 0.7) * 0.08
      }
      drops.rotation.y = t * 0.65
      drops.rotation.x = Math.sin(t * 0.5) * 0.3
      if (kept) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.8)
        auraMat.opacity = 0.16 + pulse * 0.11
        auraOuterMat.opacity = 0.07 + pulse * 0.06
        const s = 1.12 + pulse * 0.045
        auraMesh.scale.set(s, s, s)
      }
    })
  } else if (skin === 'fire_ice') {
    // Flowing molten LAVA + translucent aquatic WATER colliding inside a glossy shell!
    const lavaWaterTex = textures.map ? textures.map.clone() : undefined
    const lavaEmissiveTex = textures.emissive ? textures.emissive.clone() : undefined
    if (lavaWaterTex) {
      lavaWaterTex.needsUpdate = true
      lavaWaterTex.wrapS = lavaWaterTex.wrapT = THREE.RepeatWrapping
    }
    if (lavaEmissiveTex) {
      lavaEmissiveTex.needsUpdate = true
      lavaEmissiveTex.wrapS = lavaEmissiveTex.wrapT = THREE.RepeatWrapping
    }

    const coreGeo = geo.clone()
    coreGeo.scale(0.92, 0.92, 0.92)
    const coreMat = new THREE.MeshPhysicalMaterial({
      map: lavaWaterTex,
      emissiveMap: lavaEmissiveTex,
      emissive: new THREE.Color(0xff5500),
      emissiveIntensity: 0.75,
      roughness: 0.12,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: !kept,
      opacity: kept ? 0.96 : 0.35
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    coreMesh.castShadow = true
    group.add(coreMesh)

    // Thin glossy wet-water outer refraction shell
    const waterShellMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: kept ? 0.22 : 0.1,
      depthWrite: false
    })
    group.add(new THREE.Mesh(geo, waterShellMat))

    // Steam & ember micro-sparks rising along the lava-water clash
    const sparkCount = 18
    const sPos = new Float32Array(sparkCount * 3)
    for (let i = 0; i < sparkCount; i++) {
      const a = (i * 2.4) % (Math.PI * 2)
      const r = 0.25 + ((i * 29) % 50) / 100 * 0.45
      sPos[i * 3] = Math.cos(a) * r * scale
      sPos[i * 3 + 1] = (((i * 47) % 100) / 100 - 0.5) * 0.8 * scale
      sPos[i * 3 + 2] = Math.sin(a) * r * scale
    }
    const sparkGeo = new THREE.BufferGeometry()
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3))
    const sparkMat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.07 * scale,
      transparent: true,
      opacity: kept ? 0.85 : 0.2
    })
    const sparks = new THREE.Points(sparkGeo, sparkMat)
    group.add(sparks)

    updaters.push((t) => {
      if (lavaWaterTex) {
        lavaWaterTex.offset.x = (t * 0.06) % 1
        lavaWaterTex.offset.y = (t * 0.04) % 1
      }
      if (lavaEmissiveTex) {
        lavaEmissiveTex.offset.x = (t * 0.06) % 1
        lavaEmissiveTex.offset.y = (t * 0.04) % 1
      }
      coreMat.emissiveIntensity = 0.55 + Math.sin(t * 3.4) * 0.25
      const attr = sparkGeo.attributes.position as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let i = 0; i < attr.count; i++) {
        let y = arr[i * 3 + 1] + 0.007
        if (y > 0.46 * scale) y = -0.46 * scale
        arr[i * 3 + 1] = y
      }
      attr.needsUpdate = true
    })
  } else if (skin === 'beer_liquid') {
    const innerGeo = geo.clone()
    innerGeo.scale(0.84, 0.84, 0.84)
    const innerMat = new THREE.MeshStandardMaterial({
      map: textures.map,
      roughness: 0.25,
      metalness: 0.05,
      emissive: new THREE.Color(0x92400e),
      emissiveIntensity: 0.22,
      transparent: !kept,
      opacity: kept ? 0.94 : 0.35
    })
    group.add(new THREE.Mesh(innerGeo, innerMat))

    const bubbleCount = 30
    const bPos = new Float32Array(bubbleCount * 3)
    const maxR = 0.52 * scale
    for (let i = 0; i < bubbleCount; i++) {
      const angle = (i * 2.399) % (Math.PI * 2)
      const rad = ((i * 37) % 100) / 100 * maxR
      bPos[i * 3] = Math.cos(angle) * rad
      bPos[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * maxR * 1.6
      bPos[i * 3 + 2] = Math.sin(angle) * rad
    }
    const bubbleGeo = new THREE.BufferGeometry()
    bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3))
    const bubbleMat = new THREE.PointsMaterial({
      color: 0xfffbeb,
      size: 0.095 * scale,
      transparent: true,
      opacity: kept ? 0.92 : 0.3
    })
    const bubbles = new THREE.Points(bubbleGeo, bubbleMat)
    group.add(bubbles)

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: kept ? 0.34 : 0.16,
      depthWrite: false
    })
    const shellMesh = new THREE.Mesh(geo, shellMat)
    shellMesh.castShadow = true
    group.add(shellMesh)

    updaters.push(() => {
      const attr = bubbleGeo.attributes.position as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let b = 0; b < attr.count; b++) {
        let y = arr[b * 3 + 1] + 0.0085
        if (y > 0.45 * scale) y = -0.45 * scale
        arr[b * 3 + 1] = y
      }
      attr.needsUpdate = true
    })
  } else if (skin === 'crystal_sky') {
    const coreGeo = geo.clone()
    coreGeo.scale(0.56, 0.56, 0.56)
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: kept ? 0.24 : 0.1,
      depthWrite: false
    })
    group.add(new THREE.Mesh(coreGeo, coreMat))

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      map: textures.map,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: kept ? 0.52 : 0.22,
      depthWrite: false
    })
    const crystalMesh = new THREE.Mesh(geo, crystalMat)
    crystalMesh.castShadow = true
    group.add(crystalMesh)
  } else if (skin === 'white_fur') {
    const furMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.map,
      bumpMap: textures.bump,
      bumpScale: 0.085,
      roughness: 0.96,
      metalness: 0.0,
      transparent: !kept,
      opacity: kept ? 1 : 0.35
    })
    const furMesh = new THREE.Mesh(geo, furMat)
    furMesh.castShadow = true
    group.add(furMesh)

    // Layered plush downy shells
    const haloGeo = geo.clone()
    haloGeo.scale(1.06, 1.06, 1.06)
    const haloMat = new THREE.MeshLambertMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: kept ? 0.26 : 0.08,
      depthWrite: false
    })
    group.add(new THREE.Mesh(haloGeo, haloMat))

    const outerDownGeo = geo.clone()
    outerDownGeo.scale(1.12, 1.12, 1.12)
    const outerDownMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: kept ? 0.12 : 0.04,
      depthWrite: false
    })
    group.add(new THREE.Mesh(outerDownGeo, outerDownMat))

    // Dense 3D white fur strands with secondary spring-inertia physics!
    if (kept) {
      const furSystem = createDynamicFurSystem(geo, scale)
      group.add(furSystem.mesh)
      updaters.push((t, dt, motion) => furSystem.update(t, dt, motion))
    }
  } else {
    // Bone (bundled skeletal bones texture + strong bump relief)
    const mat = new THREE.MeshPhysicalMaterial({
      map: textures.map,
      bumpMap: textures.bump,
      bumpScale: 0.065,
      roughness: 0.82,
      metalness: 0.04,
      clearcoat: 0.08,
      flatShading: true,
      transparent: !kept,
      opacity: kept ? 1 : 0.35
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.castShadow = true
    group.add(mesh)
  }

  // Crisp edge outline
  const edges = new THREE.EdgesGeometry(geo)
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: !kept ? 0.35 : skin === 'white_fur' ? 0.25 : 0.88
  })
  group.add(new THREE.LineSegments(edges, lineMat))

  // Stamp real numbers (and skull medallions for Bone!) onto EVERY flat face of the polyhedron
  const faces = extractPolyhedronFaces(geo)
  const faceNumbers = buildFaceNumbersForDie(die.type, die.result, faces.length)
  const zAxis = new THREE.Vector3(0, 0, 1)
  const surfaceOffset = skin === 'white_fur' ? 0.095 * scale : 0.018 * scale

  faces.forEach((face, idx) => {
    const labelStr = faceNumbers[idx] || String(idx + 1)
    const isWinningFace = idx === 0
    const decalTex = cache.getNumberTexture(labelStr, skin, {
      isCritSuccess: isWinningFace && die.isCritSuccess,
      isCritFailure: isWinningFace && die.isCritFailure,
      discarded: isWinningFace && !kept
    })

    const sizeFactor =
      skin === 'bone'
        ? (die.type === 'd6' ? 1.62 : 1.52)
        : (die.type === 'd6' ? 1.5 : die.type === 'd20' ? 1.38 : 1.32)
    const decalSize = Math.max(0.34 * scale, face.inscribedRadius * sizeFactor)
    const decalGeo = new THREE.PlaneGeometry(decalSize, decalSize)
    const decalMat = new THREE.MeshBasicMaterial({
      map: decalTex,
      transparent: true,
      opacity: kept ? 0.99 : 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    })
    const decal = new THREE.Mesh(decalGeo, decalMat)
    decal.position.copy(face.center).addScaledVector(face.normal, surfaceOffset)
    decal.quaternion.setFromUnitVectors(zAxis, face.normal)
    decal.renderOrder = 4
    group.add(decal)
  })

  const winningNormal = faces[0]?.normal?.clone() || new THREE.Vector3(0, 1, 0)
  const updateEffect = updaters.length > 0
    ? (timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => {
        for (const fn of updaters) fn(timeSec, deltaSec, motion)
      }
    : undefined

  return { group, winningNormal, updateEffect }
}

/**
 * Computes the exact target Quaternion that rotates a die's winning face normal
 * straight toward the camera while keeping the numeral upright!
 */
export function computeTargetDieQuaternion(
  winningNormal: THREE.Vector3,
  cameraDir: THREE.Vector3
): THREE.Quaternion {
  const dir = cameraDir.clone().normalize()
  const alignNormal = new THREE.Quaternion().setFromUnitVectors(winningNormal.clone().normalize(), dir)

  const decalLocalQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), winningNormal.clone().normalize())
  const decalLocalUp = new THREE.Vector3(0, 1, 0).applyQuaternion(decalLocalQ)
  const worldDecalUp = decalLocalUp.clone().applyQuaternion(alignNormal)

  const desiredUp = new THREE.Vector3(0, 1, 0)
  desiredUp.addScaledVector(dir, -desiredUp.dot(dir))
  if (desiredUp.lengthSq() < 1e-4) {
    desiredUp.set(0, 0, -1)
  } else {
    desiredUp.normalize()
  }

  worldDecalUp.addScaledVector(dir, -worldDecalUp.dot(dir))
  if (worldDecalUp.lengthSq() < 1e-4) {
    return alignNormal
  }
  worldDecalUp.normalize()

  const dot = Math.max(-1, Math.min(1, worldDecalUp.dot(desiredUp)))
  const cross = new THREE.Vector3().crossVectors(worldDecalUp, desiredUp)
  const signedAngle = Math.atan2(cross.dot(dir), dot)
  const twist = new THREE.Quaternion().setFromAxisAngle(dir, signedAngle)

  return twist.multiply(alignNormal)
}
