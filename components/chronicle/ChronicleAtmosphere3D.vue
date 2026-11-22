<template>
  <div class="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
    <canvas ref="canvasRef" class="w-full h-full block" />
    <!-- Subtle editorial vignette & nocturnal crimson wash -->
    <div
      class="absolute inset-0 transition-opacity duration-1000"
      :style="vignetteStyle"
    />
    <!-- Ultra-light tactile film grain -->
    <div class="chronicle-grain absolute inset-0 opacity-[0.045] mix-blend-overlay" />
  </div>
</template>

<script setup lang="ts">
import * as THREE from 'three'
import type { AtmosphereMood } from '~/types/chronicle'

interface Props {
  mood: AtmosphereMood
  accentHex?: string
  scrollRatio: number
}

const props = withDefaults(defineProps<Props>(), {
  accentHex: '#9f1239'
})

const canvasRef = ref<HTMLCanvasElement | null>(null)

interface MoodPalette {
  bg: string
  fogA: string
  fogB: string
  particle: string
  particleVy: number
  particleVx: number
}

const MOOD_PALETTES: Record<AtmosphereMood, MoodPalette> = {
  prologue: {
    bg: '#070609',
    fogA: '#541422',
    fogB: '#7a5422',
    particle: '#e5b869',
    particleVy: 0.24,
    particleVx: 0.04
  },
  tavern: {
    bg: '#0a0706',
    fogA: '#6b2a14',
    fogB: '#4a121b',
    particle: '#f59e0b',
    particleVy: 0.34,
    particleVx: 0.05
  },
  abyss: {
    bg: '#050408',
    fogA: '#690f24',
    fogB: '#2b0f47',
    particle: '#e11d48',
    particleVy: 0.28,
    particleVx: -0.04
  },
  frost: {
    bg: '#050911',
    fogA: '#133d5c',
    fogB: '#5c2112',
    particle: '#bae6fd',
    particleVy: -0.32,
    particleVx: 0.16
  },
  ash: {
    bg: '#09090b',
    fogA: '#33333b',
    fogB: '#471d18',
    particle: '#a1a1aa',
    particleVy: -0.18,
    particleVx: 0.08
  }
}

const vignetteStyle = computed(() => {
  const accent = props.accentHex || MOOD_PALETTES[props.mood].fogA
  return {
    background: `radial-gradient(ellipse 75% 60% at 50% 42%, transparent 28%, rgba(6, 6, 9, 0.72) 82%, rgba(5, 5, 7, 0.96) 100%), radial-gradient(circle at 22% 18%, ${accent}24 0%, transparent 48%)`
  }
})

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let rafId: number | null = null
let bgMaterial: THREE.ShaderMaterial | null = null
let particleMaterial: THREE.PointsMaterial | null = null
let particleGeometry: THREE.BufferGeometry | null = null
let particleSpriteTexture: THREE.CanvasTexture | null = null
let bgGeometry: THREE.PlaneGeometry | null = null

const currentBg = new THREE.Color(MOOD_PALETTES.prologue.bg)
const currentFogA = new THREE.Color(MOOD_PALETTES.prologue.fogA)
const currentFogB = new THREE.Color(MOOD_PALETTES.prologue.fogB)
const currentParticle = new THREE.Color(MOOD_PALETTES.prologue.particle)

const targetBg = new THREE.Color(MOOD_PALETTES.prologue.bg)
const targetFogA = new THREE.Color(MOOD_PALETTES.prologue.fogA)
const targetFogB = new THREE.Color(MOOD_PALETTES.prologue.fogB)
const targetParticle = new THREE.Color(MOOD_PALETTES.prologue.particle)

let targetVy = MOOD_PALETTES.prologue.particleVy
let targetVx = MOOD_PALETTES.prologue.particleVx
let currentVy = targetVy
let currentVx = targetVx

const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

function syncTargetMood() {
  const pal = MOOD_PALETTES[props.mood] || MOOD_PALETTES.prologue
  targetBg.set(pal.bg)
  targetFogA.set(props.accentHex || pal.fogA)
  targetFogB.set(pal.fogB)
  targetParticle.set(pal.particle)
  targetVy = pal.particleVy
  targetVx = pal.particleVx
}

watch(() => [props.mood, props.accentHex], syncTargetMood, { immediate: true })

function createSoftParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.65)')
  g.addColorStop(0.75, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

function onPointerMove(e: PointerEvent) {
  pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
  pointer.ty = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1
}

function onResize() {
  if (!renderer || !camera) return
  const w = window.innerWidth
  const h = window.innerHeight
  camera.aspect = w / Math.max(1, h)
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
  if (bgMaterial) {
    bgMaterial.uniforms.uResolution.value.set(w, h)
  }
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance'
    })
  } catch {
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setSize(window.innerWidth, window.innerHeight)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100)
  camera.position.z = 12

  // 1. Flowing Nocturnal Shader Veil (Active Theory / Santioni liquid smoke aesthetic)
  bgGeometry = new THREE.PlaneGeometry(34, 22, 1, 1)
  bgMaterial = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uColorBg: { value: currentBg.clone() },
      uColorA: { value: currentFogA.clone() },
      uColorB: { value: currentFogB.clone() }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uScroll;
      uniform vec2 uMouse;
      uniform vec3 uColorBg;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.04 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 drift = vec2(uTime * 0.032 + uMouse.x * 0.08, -uScroll * 1.45 + uTime * 0.02 + uMouse.y * 0.05);
        float q = fbm(uv * 2.3 + drift);
        float r = fbm(uv * 3.1 + vec2(q * 1.4, -q * 1.1) - drift * 0.65);

        float ribbonA = smoothstep(0.36, 0.86, r);
        float ribbonB = smoothstep(0.45, 0.92, q * 0.6 + r * 0.45);

        vec3 col = uColorBg;
        col = mix(col, uColorA, ribbonA * 0.44);
        col = mix(col, uColorB, ribbonB * 0.32);

        // Soft top-center dramatic stage spotlight
        float spot = 1.0 - smoothstep(0.15, 0.95, length((uv - vec2(0.5 + uMouse.x * 0.06, 0.52)) * vec2(1.3, 1.0)));
        col += uColorA * spot * 0.14;

        gl_FragColor = vec4(col, 1.0);
      }
    `
  })
  const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial)
  bgMesh.position.z = -5
  scene.add(bgMesh)

  // 2. Dynamic 3D Embers / Snow / Volcanic Ash Particles
  const COUNT = reducedMotion ? 70 : 210
  const positions = new Float32Array(COUNT * 3)
  const seeds = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8
    seeds[i] = Math.random() * Math.PI * 2
  }
  particleGeometry = new THREE.BufferGeometry()
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particleSpriteTexture = createSoftParticleTexture()
  particleMaterial = new THREE.PointsMaterial({
    size: 0.17,
    map: particleSpriteTexture,
    color: currentParticle.clone(),
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
  const particles = new THREE.Points(particleGeometry, particleMaterial)
  scene.add(particles)

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })

  let prev = performance.now()
  let elapsed = 0

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate)
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000))
    prev = now
    if (!reducedMotion) elapsed += dt

    const lerpRate = Math.min(1, dt * 2.4)
    currentBg.lerp(targetBg, lerpRate)
    currentFogA.lerp(targetFogA, lerpRate)
    currentFogB.lerp(targetFogB, lerpRate)
    currentParticle.lerp(targetParticle, lerpRate)
    currentVy += (targetVy - currentVy) * lerpRate
    currentVx += (targetVx - currentVx) * lerpRate
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3.5)
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3.5)

    if (bgMaterial) {
      bgMaterial.uniforms.uTime.value = elapsed
      bgMaterial.uniforms.uScroll.value = props.scrollRatio
      bgMaterial.uniforms.uMouse.value.set(pointer.x, pointer.y)
      bgMaterial.uniforms.uColorBg.value.copy(currentBg)
      bgMaterial.uniforms.uColorA.value.copy(currentFogA)
      bgMaterial.uniforms.uColorB.value.copy(currentFogB)
    }

    if (particleMaterial && particleGeometry) {
      particleMaterial.color.copy(currentParticle)
      const posAttr = particleGeometry.getAttribute('position') as THREE.BufferAttribute
      const arr = posAttr.array as Float32Array
      if (!reducedMotion) {
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3
          const s = seeds[i]
          arr[i3] += (currentVx + Math.sin(elapsed * 0.7 + s) * 0.14) * dt
          arr[i3 + 1] += currentVy * (0.75 + (s % 0.6)) * dt
          if (arr[i3 + 1] > 8.5) arr[i3 + 1] = -8.5
          if (arr[i3 + 1] < -8.5) arr[i3 + 1] = 8.5
          if (arr[i3] > 13.5) arr[i3] = -13.5
          if (arr[i3] < -13.5) arr[i3] = 13.5
        }
        posAttr.needsUpdate = true
      }
      particles.rotation.y = pointer.x * 0.06
      particles.rotation.x = -pointer.y * 0.04
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera)
    }
  }

  rafId = requestAnimationFrame(animate)
})

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('resize', onResize)
  bgGeometry?.dispose()
  bgMaterial?.dispose()
  particleGeometry?.dispose()
  particleMaterial?.dispose()
  particleSpriteTexture?.dispose()
  renderer?.dispose()
  renderer = null
})
</script>

<style scoped>
.chronicle-grain {
  background-image: radial-gradient(rgba(255, 255, 255, 0.22) 1px, transparent 0);
  background-size: 3px 3px;
}
</style>
