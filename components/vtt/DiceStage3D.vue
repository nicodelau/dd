<template>
  <div ref="containerRef" class="relative w-full overflow-hidden select-none" :style="{ height: `${stageHeightPx}px` }">
    <canvas ref="canvasRef" class="w-full h-full block" />

    <div
      v-if="webglError"
      class="absolute inset-0 flex items-center justify-center bg-zinc-950/80 text-xs font-mono text-zinc-400"
    >
      WebGL no disponible en este navegador.
    </div>
  </div>
</template>

<script setup lang="ts">
import * as THREE from 'three'
import type { DiceSkinId, IndividualDieRoll } from '~/types/vtt'
import { DEFAULT_DICE_SKIN } from '~/utils/diceSkins'
import {
  DiceAssetCache,
  buildStyledDieWithFaceNumbers,
  computeTargetDieQuaternion,
  type DiePhysicsMotion
} from '~/utils/threeDiceFactory'

interface Props {
  dice: IndividualDieRoll[]
  rollKey: string
  skin?: DiceSkinId
}

const props = withDefaults(defineProps<Props>(), {
  skin: DEFAULT_DICE_SKIN
})

const containerRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const webglError = ref(false)

// Dynamically expand stage height slightly when rolling large pools (e.g. Fireball 8d6+)
const stageHeightPx = computed(() => {
  const n = props.dice.length
  if (n > 12) return 360
  if (n > 6) return 310
  return 270
})

interface AnimatedDieEntry {
  die: IndividualDieRoll
  group: THREE.Group
  startPos: THREE.Vector3
  targetPos: THREE.Vector3
  startQuat: THREE.Quaternion
  spinAxis: THREE.Vector3
  spinTotalRad: number
  targetQuat: THREE.Quaternion
  delay: number
  duration: number
  prevY: number
  updateEffect?: (timeSec: number, deltaSec: number, motion?: DiePhysicsMotion) => void
}

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let rafId: number | null = null
let activeMeshes: AnimatedDieEntry[] = []
let animStartTime = 0
const assetCache = new DiceAssetCache()

function initThree() {
  if (!canvasRef.value || !containerRef.value) return
  try {
    const width = containerRef.value.clientWidth || 720
    const height = containerRef.value.clientHeight || stageHeightPx.value

    renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.value,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 150)

    const ambient = new THREE.AmbientLight(0xffffff, 1.2)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.85)
    keyLight.position.set(6, 14, 9)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 1024
    keyLight.shadow.mapSize.height = 1024
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.9)
    rimLight.position.set(-8, 7, -6)
    scene.add(rimLight)

    const fillLight = new THREE.PointLight(0xfde68a, 0.65, 40)
    fillLight.position.set(0, 6, 8)
    scene.add(fillLight)

    const planeGeo = new THREE.PlaneGeometry(80, 50)
    const planeMat = new THREE.ShadowMaterial({ opacity: 0.4 })
    const plane = new THREE.Mesh(planeGeo, planeMat)
    plane.rotation.x = -Math.PI / 2
    plane.position.y = -0.98
    plane.receiveShadow = true
    scene.add(plane)
  } catch (err) {
    console.warn('🎲 Three.js WebGL init failed:', err)
    webglError.value = true
  }
}

function clearDiceMeshes() {
  if (!scene) return
  for (const item of activeMeshes) {
    scene.remove(item.group)
    item.group.traverse((obj: any) => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m: any) => m.dispose())
        else obj.material.dispose()
      }
    })
  }
  activeMeshes = []
}

function fitCameraToPool(cols: number, rows: number, spacingX: number, spacingZ: number) {
  if (!camera || !containerRef.value || !renderer) return
  const width = containerRef.value.clientWidth || 720
  const height = containerRef.value.clientHeight || stageHeightPx.value
  const aspect = Math.max(1.1, width / Math.max(1, height))

  camera.aspect = aspect
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)

  // Total world bounding box of all dice + generous margin so ZERO dice ever clip
  const totalWidth = Math.max(2.8, (cols - 1) * spacingX + 2.75)
  const totalDepth = Math.max(2.8, (rows - 1) * spacingZ + 2.75)

  const vFov = THREE.MathUtils.degToRad(camera.fov)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)

  const distForWidth = (totalWidth / 2) / Math.tan(hFov / 2)
  const distForDepth = (totalDepth / 2) / Math.tan(vFov / 2)
  const fitDist = Math.max(6.8, distForWidth, distForDepth) * 1.18

  const elev = THREE.MathUtils.degToRad(44)
  camera.position.set(0, Math.sin(elev) * fitDist, Math.cos(elev) * fitDist)
  camera.lookAt(0, 0, 0)
}

function spawnDice() {
  if (!scene || !camera || !renderer || !containerRef.value) return
  clearDiceMeshes()

  const displayDice = props.dice
  const count = displayDice.length
  if (count === 0) return

  const width = containerRef.value.clientWidth || 720
  const height = containerRef.value.clientHeight || stageHeightPx.value
  const aspect = Math.max(1.1, width / Math.max(1, height))

  // Compute optimal grid so EVERY die fits comfortably with zero clipping
  const cols = count <= 5 ? count : Math.max(3, Math.ceil(Math.sqrt(count * aspect * 1.08)))
  const rows = Math.ceil(count / cols)
  const spacingX = 2.45
  const spacingZ = 2.45

  fitCameraToPool(cols, rows, spacingX, spacingZ)

  const camDir = camera.position.clone().normalize()

  displayDice.forEach((die, idx) => {
    const row = Math.floor(idx / cols)
    const col = idx % cols
    const itemsInRow = row === rows - 1 ? count - row * cols : cols

    const targetX = (col - (itemsInRow - 1) / 2) * spacingX
    const targetZ = (row - (rows - 1) / 2) * spacingZ

    const built = buildStyledDieWithFaceNumbers(
      die,
      props.skin || DEFAULT_DICE_SKIN,
      1.0,
      assetCache
    )

    // Compute exact quaternion that brings the rolled number face straight toward the camera!
    const targetQuat = computeTargetDieQuaternion(built.winningNormal, camDir)
    const spinAxis = new THREE.Vector3(
      ((idx % 3) - 1) * 0.7 + 0.6,
      1.0,
      ((idx % 2 === 0 ? 1 : -1) * 0.65)
    ).normalize()
    const spinTotalRad = Math.PI * (3.2 + (idx % 3) * 0.85)
    const startQuat = new THREE.Quaternion()
      .setFromAxisAngle(spinAxis, -spinTotalRad)
      .multiply(targetQuat)

    const sideSign = idx % 2 === 0 ? -1 : 1
    const startPos = new THREE.Vector3(
      targetX + sideSign * (2.2 + (idx % 3) * 0.5),
      3.8 + (idx % 4) * 0.4,
      targetZ - 2.2
    )
    const targetPos = new THREE.Vector3(targetX, 0, targetZ)

    built.group.position.copy(startPos)
    built.group.quaternion.copy(startQuat)
    scene!.add(built.group)

    activeMeshes.push({
      die,
      group: built.group,
      updateEffect: built.updateEffect,
      startPos,
      targetPos,
      startQuat,
      spinAxis,
      spinTotalRad,
      targetQuat,
      delay: Math.min(idx * 0.035, 0.35),
      duration: 0.92 + (idx % 3) * 0.07,
      prevY: startPos.y
    })
  })

  animStartTime = performance.now()
  startLoop()
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function startLoop() {
  if (rafId !== null) cancelAnimationFrame(rafId)

  const tempSpinQ = new THREE.Quaternion()
  const idleQ = new THREE.Quaternion()
  const yAxis = new THREE.Vector3(0, 1, 0)
  let prevNow = performance.now()

  const tick = (now: number) => {
    if (!renderer || !scene || !camera) return

    const dt = Math.min(0.05, Math.max(0.004, (now - prevNow) / 1000))
    prevNow = now
    const elapsedSec = (now - animStartTime) / 1000

    activeMeshes.forEach((item, idx) => {
      const localT = Math.max(0, elapsedSec - item.delay)
      const progress = Math.min(1, localT / item.duration)
      const eased = easeOutCubic(progress)

      item.group.position.x = THREE.MathUtils.lerp(item.startPos.x, item.targetPos.x, eased)
      item.group.position.z = THREE.MathUtils.lerp(item.startPos.z, item.targetPos.z, eased)

      let angularSpeed = 0
      if (progress < 1) {
        const bounce = Math.abs(Math.sin(progress * Math.PI * 2.5)) * (1 - progress) * 2.0
        const drop = THREE.MathUtils.lerp(item.startPos.y, 0, Math.min(1, progress * 1.45))
        item.group.position.y = Math.max(0, drop + bounce)

        const remainingAngle = item.spinTotalRad * Math.pow(1 - progress, 2.2)
        angularSpeed = (item.spinTotalRad * 2.2 * Math.pow(1 - progress, 1.2)) / item.duration
        tempSpinQ.setFromAxisAngle(item.spinAxis, -remainingAngle)
        item.group.quaternion.copy(tempSpinQ).multiply(item.targetQuat)
      } else {
        const idleT = elapsedSec - (item.delay + item.duration)
        item.group.position.y = Math.sin(idleT * 2.1 + idx) * 0.035
        idleQ.setFromAxisAngle(yAxis, Math.sin(idleT * 1.1 + idx) * 0.06)
        item.group.quaternion.copy(idleQ).multiply(item.targetQuat)
      }

      const linearVelY = (item.group.position.y - item.prevY) / dt
      item.prevY = item.group.position.y

      if (item.updateEffect) {
        item.updateEffect(elapsedSec, dt, {
          linearVelY,
          angularSpeed,
          spinDirX: item.spinAxis.x,
          spinDirY: item.spinAxis.z
        })
      }
    })

    renderer.render(scene, camera)
    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
}

function handleResize() {
  if (!activeMeshes.length) return
  nextTick(() => spawnDice())
}

onMounted(() => {
  initThree()
  nextTick(() => spawnDice())
  window.addEventListener('resize', handleResize)
})

watch(() => [props.rollKey, props.skin, props.dice.length], () => {
  nextTick(() => spawnDice())
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (rafId !== null) cancelAnimationFrame(rafId)
  clearDiceMeshes()
  assetCache.dispose()
  if (renderer) {
    renderer.dispose()
    renderer = null
  }
})
</script>
