<template>
  <div class="space-y-2">
    <!-- Interactive 3D Preview Viewport -->
    <div
      ref="containerRef"
      class="relative w-full h-56 rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <canvas ref="canvasRef" class="w-full h-full block" />

      <!-- Top-Left Skin Label -->
      <div class="pointer-events-none absolute top-2.5 left-3 flex items-center gap-2">
        <span class="px-2 py-0.5 rounded bg-zinc-950/85 border border-zinc-800 font-mono text-[11px] font-semibold text-zinc-100">
          {{ skinName }}
        </span>
      </div>

      <!-- Bottom-Right Drag Hint -->
      <div class="pointer-events-none absolute bottom-2 right-3 text-[10px] font-mono text-zinc-500">
        Arrastrá para girar el dado en 3D
      </div>
    </div>

    <!-- Die Shape Selector Pills (inspect any die individually OR the full 6-die set!) -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-1 font-mono text-[11px]">
        <button
          v-for="opt in shapeOptions"
          :key="opt.value"
          type="button"
          class="px-2 py-0.5 rounded border transition-colors"
          :class="selectedShape === opt.value
            ? 'bg-zinc-800 border-amber-500/80 text-amber-300 font-semibold'
            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'"
          @click="selectedShape = opt.value"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as THREE from 'three'
import type { DiceSkinId, DieType } from '~/types/vtt'
import { getDiceSkinById } from '~/utils/diceSkins'
import { DiceAssetCache, buildStyledDieWithFaceNumbers, type DiePhysicsMotion } from '~/utils/threeDiceFactory'

interface Props {
  skin: DiceSkinId
}

const props = defineProps<Props>()

const containerRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const selectedShape = ref<DieType | 'all'>('d20')

const shapeOptions: Array<{ label: string; value: DieType | 'all' }> = [
  { label: 'd20', value: 'd20' },
  { label: 'd12', value: 'd12' },
  { label: 'd10', value: 'd10' },
  { label: 'd8', value: 'd8' },
  { label: 'd6', value: 'd6' },
  { label: 'd4', value: 'd4' },
  { label: 'Todos', value: 'all' }
]

const skinName = computed(() => getDiceSkinById(props.skin).name)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let rafId: number | null = null
let rootGroup: THREE.Group | null = null
let activeUpdaters: Array<(timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => void> = []
const assetCache = new DiceAssetCache()

const isDragging = ref(false)
let lastX = 0
let lastY = 0
let dragVelX = 0
let dragVelY = 0
let userRotX = 0.28
let userRotY = 0.45

function onPointerDown(e: PointerEvent) {
  isDragging.value = true
  lastX = e.clientX
  lastY = e.clientY
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging.value) return
  const dx = e.clientX - lastX
  const dy = e.clientY - lastY
  lastX = e.clientX
  lastY = e.clientY
  dragVelX = dx
  dragVelY = dy
  userRotY += dx * 0.012
  userRotX = Math.max(-1.4, Math.min(1.4, userRotX + dy * 0.012))
}

function onPointerUp() {
  isDragging.value = false
}

function initThree() {
  if (!canvasRef.value || !containerRef.value) return
  const width = containerRef.value.clientWidth || 520
  const height = containerRef.value.clientHeight || 224

  renderer = new THREE.WebGLRenderer({
    canvas: canvasRef.value,
    alpha: true,
    antialias: true
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height, false)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
  camera.position.set(0, 1.4, 5.2)
  camera.lookAt(0, 0, 0)

  scene.add(new THREE.AmbientLight(0xffffff, 1.25))

  const key = new THREE.DirectionalLight(0xfffbeb, 1.9)
  key.position.set(4, 7, 6)
  scene.add(key)

  const rim = new THREE.DirectionalLight(0x7dd3fc, 1.0)
  rim.position.set(-5, 3, -4)
  scene.add(rim)

  const fill = new THREE.PointLight(0xfde68a, 0.65, 20)
  fill.position.set(0, -2, 4)
  scene.add(fill)

  rootGroup = new THREE.Group()
  scene.add(rootGroup)
}

function clearPreview() {
  if (!rootGroup) return
  while (rootGroup.children.length > 0) {
    const child = rootGroup.children[0]
    rootGroup.remove(child)
    child.traverse((obj: any) => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m: any) => m.dispose())
        else obj.material.dispose()
      }
    })
  }
  activeUpdaters = []
}

function rebuildPreview() {
  if (!rootGroup || !camera || !containerRef.value || !renderer) return
  clearPreview()

  const width = containerRef.value.clientWidth || 520
  const height = containerRef.value.clientHeight || 224
  const aspect = Math.max(1.2, width / Math.max(1, height))
  camera.aspect = aspect
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)

  if (selectedShape.value === 'all') {
    const types: Array<{ type: DieType; result: number }> = [
      { type: 'd4', result: 4 },
      { type: 'd6', result: 6 },
      { type: 'd8', result: 8 },
      { type: 'd10', result: 10 },
      { type: 'd12', result: 12 },
      { type: 'd20', result: 20 }
    ]
    const spacing = 2.15
    types.forEach((item, idx) => {
      const built = buildStyledDieWithFaceNumbers(
        { type: item.type, result: item.result, kept: true },
        props.skin,
        0.78,
        assetCache
      )
      built.group.position.x = (idx - (types.length - 1) / 2) * spacing
      rootGroup!.add(built.group)
      if (built.updateEffect) activeUpdaters.push(built.updateEffect)
    })

    const totalW = (types.length - 1) * spacing + 2.4
    const vFov = THREE.MathUtils.degToRad(camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
    const dist = Math.max(6.4, (totalW / 2) / Math.tan(hFov / 2) * 1.15)
    camera.position.set(0, 1.8, dist)
    camera.lookAt(0, 0, 0)
  } else {
    const maxMap: Record<DieType, number> = { d4: 4, d6: 6, d8: 8, d10: 10, d12: 12, d20: 20, d100: 100 }
    const built = buildStyledDieWithFaceNumbers(
      { type: selectedShape.value, result: maxMap[selectedShape.value], kept: true },
      props.skin,
      1.32,
      assetCache
    )
    rootGroup.add(built.group)
    if (built.updateEffect) activeUpdaters.push(built.updateEffect)
    camera.position.set(0, 0.9, 5.1)
    camera.lookAt(0, 0, 0)
  }
}

function startLoop() {
  if (rafId !== null) cancelAnimationFrame(rafId)
  const startMs = performance.now()
  let prevMs = startMs

  const tick = (now: number) => {
    if (!renderer || !scene || !camera || !rootGroup) return

    const dt = Math.min(0.05, Math.max(0.004, (now - prevMs) / 1000))
    prevMs = now
    const elapsedSec = (now - startMs) / 1000

    if (!isDragging.value) {
      userRotY += 0.0085
      dragVelX *= 0.85
      dragVelY *= 0.85
    }

    if (selectedShape.value === 'all') {
      rootGroup.rotation.set(0, 0, 0)
      rootGroup.children.forEach((child, i) => {
        child.rotation.x = userRotX
        child.rotation.y = userRotY + i * 0.45
      })
    } else {
      rootGroup.rotation.set(userRotX, userRotY, 0)
    }

    const motion: DiePhysicsMotion = {
      linearVelY: dragVelY * 0.25,
      angularSpeed: isDragging.value ? Math.min(12, Math.hypot(dragVelX, dragVelY) * 0.35) : 0.7,
      spinDirX: Math.sign(dragVelX) || 0.4,
      spinDirY: Math.sign(dragVelY) || 0.2
    }

    for (const fn of activeUpdaters) {
      fn(elapsedSec, dt, motion)
    }

    renderer.render(scene, camera)
    rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
}

onMounted(() => {
  initThree()
  nextTick(() => {
    rebuildPreview()
    startLoop()
  })
})

watch(() => [props.skin, selectedShape.value], () => {
  nextTick(() => rebuildPreview())
})

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  clearPreview()
  assetCache.dispose()
  if (renderer) {
    renderer.dispose()
    renderer = null
  }
})
</script>
