<template>
  <div
    ref="viewportRef"
    class="relative flex-1 h-full overflow-hidden bg-zinc-950 select-none touch-none"
    :class="cursorClass"
    @wheel.prevent="handleWheel"
    @pointerdown="handleViewportPointerDown"
    @pointermove="handleViewportPointerMove"
    @pointerup="handleViewportPointerUp"
    @pointercancel="handleViewportPointerUp"
  >
    <!-- Transformed Tactical World Canvas -->
    <div
      class="absolute top-0 left-0 origin-top-left will-change-transform"
      :style="worldTransformStyle"
    >
      <!-- Base Board Surface -->
      <div
        class="relative border border-zinc-800/80 shadow-2xl"
        :style="{
          width: `${worldWidth}px`,
          height: `${worldHeight}px`,
          backgroundColor: '#0e0e11'
        }"
      >
        <!-- Battle Map Background Image -->
        <img
          v-if="scene?.mapImageUrl"
          :src="scene.mapImageUrl"
          alt="Mapa Táctico"
          class="absolute inset-0 w-full h-full pointer-events-none select-none"
          :class="scene.grid?.mapFit === 'contain' ? 'object-contain' : 'object-fill'"
          draggable="false"
        />

        <!-- Empty board subtle hint for DM -->
        <div
          v-else
          class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-40"
        >
          <UIcon name="i-heroicons-map" class="w-16 h-16 text-zinc-700 mb-2" />
          <span class="font-mono text-xs text-zinc-500 uppercase tracking-widest">
            {{ isDm ? 'Tablero táctico vacío — cargá un mapa en Escenas o Configuración' : 'Esperando mapa del DM' }}
          </span>
        </div>

        <!-- Grid Overlay (Square or Pointy-Top Hex) -->
        <svg
          v-if="scene?.grid?.visible && scene.grid.type !== 'none'"
          class="absolute inset-0 w-full h-full pointer-events-none"
          :width="worldWidth"
          :height="worldHeight"
        >
          <defs>
            <pattern
              v-if="scene.grid.type === 'square'"
              :id="squarePatternId"
              :width="cellSize"
              :height="cellSize"
              :x="scene.grid.offsetX || 0"
              :y="scene.grid.offsetY || 0"
              patternUnits="userSpaceOnUse"
            >
              <path
                :d="`M ${cellSize} 0 L 0 0 0 ${cellSize}`"
                fill="none"
                :stroke="scene.grid.color || '#ffffff'"
                :stroke-opacity="scene.grid.opacity ?? 0.18"
                stroke-width="1"
              />
            </pattern>

            <pattern
              v-else-if="scene.grid.type === 'hex'"
              :id="hexPatternId"
              :width="hexPatternWidth"
              :height="hexPatternHeight"
              :x="scene.grid.offsetX || 0"
              :y="scene.grid.offsetY || 0"
              patternUnits="userSpaceOnUse"
            >
              <path
                :d="hexPatternPath"
                fill="none"
                :stroke="scene.grid.color || '#ffffff'"
                :stroke-opacity="scene.grid.opacity ?? 0.2"
                stroke-width="1"
              />
            </pattern>
          </defs>

          <rect
            width="100%"
            height="100%"
            :fill="scene.grid.type === 'square' ? `url(#${squarePatternId})` : `url(#${hexPatternId})`"
          />
        </svg>

        <!-- AoE Spell Templates Layer -->
        <svg
          class="absolute inset-0 w-full h-full"
          :class="activeTool === 'erase' ? 'pointer-events-auto' : 'pointer-events-none'"
          :width="worldWidth"
          :height="worldHeight"
        >
          <g
            v-for="tpl in allTemplatesToRender"
            :key="tpl.id"
            :class="activeTool === 'erase' ? 'cursor-pointer hover:opacity-60' : ''"
            @click.stop="activeTool === 'erase' && !tpl.isPreview && $emit('removeTemplate', tpl.id)"
          >
            <!-- Circle / Sphere -->
            <circle
              v-if="tpl.kind === 'circle'"
              :cx="tpl.originX"
              :cy="tpl.originY"
              :r="Math.max(12, Math.hypot(tpl.targetX - tpl.originX, tpl.targetY - tpl.originY))"
              :fill="tpl.color"
              fill-opacity="0.22"
              :stroke="tpl.color"
              stroke-width="2"
              stroke-dasharray="6 4"
            />

            <!-- Cone (53° D&D 5e standard cone) -->
            <path
              v-else-if="tpl.kind === 'cone'"
              :d="buildConePath(tpl)"
              :fill="tpl.color"
              fill-opacity="0.24"
              :stroke="tpl.color"
              stroke-width="2"
              stroke-dasharray="6 4"
            />

            <!-- Line / Beam -->
            <polygon
              v-else-if="tpl.kind === 'line'"
              :points="buildLinePoints(tpl)"
              :fill="tpl.color"
              fill-opacity="0.24"
              :stroke="tpl.color"
              stroke-width="2"
              stroke-dasharray="6 4"
            />

            <!-- Cube / Square -->
            <rect
              v-else-if="tpl.kind === 'square'"
              :x="Math.min(tpl.originX, tpl.targetX)"
              :y="Math.min(tpl.originY, tpl.targetY)"
              :width="Math.max(12, Math.abs(tpl.targetX - tpl.originX))"
              :height="Math.max(12, Math.abs(tpl.targetY - tpl.originY))"
              :fill="tpl.color"
              fill-opacity="0.22"
              :stroke="tpl.color"
              stroke-width="2"
              stroke-dasharray="6 4"
            />

            <!-- Distance Label (Metric) -->
            <g :transform="`translate(${(tpl.originX + tpl.targetX) / 2}, ${(tpl.originY + tpl.targetY) / 2})`">
              <rect x="-34" y="-11" width="68" height="20" rx="3" fill="#09090b" fill-opacity="0.88" :stroke="tpl.color" stroke-width="1" />
              <text
                x="0"
                y="3"
                text-anchor="middle"
                fill="#fafafa"
                font-size="11"
                font-family="ui-monospace, monospace"
                font-weight="700"
              >
                {{ formatTemplateDistance(tpl) }}
              </text>
            </g>
          </g>
        </svg>

        <!-- Freehand Drawings Layer -->
        <svg
          class="absolute inset-0 w-full h-full"
          :class="activeTool === 'erase' ? 'pointer-events-auto' : 'pointer-events-none'"
          :width="worldWidth"
          :height="worldHeight"
        >
          <polyline
            v-for="stroke in allDrawingsToRender"
            :key="stroke.id"
            :points="stroke.points.map(p => `${p.x},${p.y}`).join(' ')"
            fill="none"
            :stroke="stroke.color"
            :stroke-width="stroke.width"
            stroke-linecap="round"
            stroke-linejoin="round"
            :class="activeTool === 'erase' ? 'cursor-pointer hover:opacity-50' : ''"
            @click.stop="activeTool === 'erase' && stroke.id !== '__preview__' && $emit('removeDrawing', stroke.id)"
          />
        </svg>

        <!-- Tokens Layer (z-10..30; strictly below Fog of War z-40!) -->
        <div class="absolute inset-0 z-10 pointer-events-none">
          <div
            v-for="token in visibleTokens"
            :key="token.id"
            class="absolute pointer-events-auto group"
            :style="tokenContainerStyle(token)"
            @pointerdown.stop="handleTokenPointerDown($event, token)"
          >
            <!-- Active Turn Halo -->
            <div
              v-if="isTokenCurrentTurn(token)"
              class="absolute -inset-1.5 rounded-full border-2 border-amber-400 animate-pulse pointer-events-none"
            />

            <!-- Selected Target Crosshair Reticle -->
            <div
              v-if="isTokenTargeted(token)"
              class="absolute -inset-2 rounded-full border-2 border-dashed border-rose-500 pointer-events-none"
            />

            <!-- Own Player Token Subtle Ring -->
            <div
              v-if="token.type === 'player' && token.ownerUserId === currentUserId && !isTokenCurrentTurn(token)"
              class="absolute -inset-1 rounded-full border border-sky-400/75 pointer-events-none"
            />

            <!-- Token Disc -->
            <div
              class="relative w-full h-full rounded-full border-2 overflow-hidden flex items-center justify-center shadow-lg transition-transform"
              :class="[
                token.hidden ? 'opacity-45 border-dashed' : '',
                canDragToken(token) && activeTool === 'select' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
                isTokenTargeted(token) ? 'scale-105' : 'group-hover:scale-105'
              ]"
              :style="{
                borderColor: isTokenCurrentTurn(token) ? '#f59e0b' : isTokenTargeted(token) ? '#f43f5e' : token.color,
                backgroundColor: '#18181b'
              }"
              :title="tokenTooltip(token)"
            >
              <img
                v-if="token.imageUrl"
                :src="token.imageUrl"
                :alt="token.label"
                class="w-full h-full object-cover pointer-events-none"
                draggable="false"
              />
              <span
                v-else
                class="font-mono font-bold text-zinc-50 select-none"
                :style="{ fontSize: `${Math.max(12, Math.round(tokenPixelSize(token) * 0.34))}px` }"
              >
                {{ tokenInitials(token.label) }}
              </span>

              <!-- Defeated X Overlay -->
              <div
                v-if="participantForToken(token)?.isDefeated"
                class="absolute inset-0 bg-zinc-950/75 flex items-center justify-center"
              >
                <UIcon name="i-heroicons-x-mark" class="w-8 h-8 text-rose-500" />
              </div>

              <!-- DM-only hidden indicator -->
              <div
                v-if="token.hidden && isDm"
                class="absolute top-0.5 right-0.5 bg-zinc-950/90 rounded-full p-0.5 border border-zinc-700"
                title="Oculto para jugadores"
              >
                <UIcon name="i-heroicons-eye-slash" class="w-3 h-3 text-zinc-300" />
              </div>
            </div>

            <!-- Live Room Presence Dot on Player Tokens -->
            <span
              v-if="token.type === 'player' && token.ownerUserId"
              class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-zinc-950 pointer-events-none"
              :class="isPlayerTokenOnline(token) ? 'bg-emerald-400' : 'bg-zinc-600'"
              :title="isPlayerTokenOnline(token) ? 'Conectado en sala' : 'Desconectado'"
            />

            <!-- Compact HP Micro-Bar (Top of Token) -->
            <div
              v-if="participantForToken(token)"
              class="absolute -top-2.5 left-1/2 -translate-x-1/2 w-[88%] h-1.5 rounded-full bg-zinc-950 border border-zinc-700 overflow-hidden pointer-events-none"
            >
              <div
                class="h-full transition-all duration-300"
                :class="hpBarColor(participantForToken(token)!)"
                :style="{ width: `${hpPercent(participantForToken(token)!)}%` }"
              />
            </div>

            <!-- Nameplate + Conditions (Bottom of Token) -->
            <div class="absolute -bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none whitespace-nowrap">
              <span
                class="px-1.5 py-0.5 rounded bg-zinc-950/90 border border-zinc-800 text-[10px] font-mono font-semibold leading-none"
                :class="isTokenTargeted(token) ? 'text-rose-300 border-rose-600/70' : isTokenCurrentTurn(token) ? 'text-amber-300 border-amber-600/70' : 'text-zinc-200'"
              >
                {{ token.label }}
              </span>

              <!-- Active Conditions Micro-Pills -->
              <div
                v-if="participantForToken(token)?.conditions?.length"
                class="flex items-center gap-0.5 mt-0.5"
              >
                <span
                  v-for="cond in participantForToken(token)!.conditions.slice(0, 3)"
                  :key="cond.id"
                  class="px-1 py-0.2 rounded text-[8px] font-mono font-bold uppercase border"
                  :class="cond.kind === 'buff'
                    ? 'bg-emerald-950/90 border-emerald-600/70 text-emerald-300'
                    : cond.kind === 'debuff'
                      ? 'bg-rose-950/90 border-rose-600/70 text-rose-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-300'"
                >
                  {{ cond.name.slice(0, 5) }}
                </span>
                <span
                  v-if="participantForToken(token)!.conditions.length > 3"
                  class="px-1 rounded bg-zinc-900 border border-zinc-700 text-[8px] font-mono text-zinc-300"
                >
                  +{{ participantForToken(token)!.conditions.length - 3 }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Fog of War Layer (z-40 ABOVE tokens! 100% opaque for players, translucent for DM) -->
        <svg
          v-if="scene?.fogEnabled"
          class="absolute inset-0 z-40 w-full h-full pointer-events-none"
          :width="worldWidth"
          :height="worldHeight"
        >
          <defs>
            <mask :id="fogMaskId">
              <!-- White = fogged (visible mask), Black = revealed (transparent hole) -->
              <rect
                width="100%"
                height="100%"
                :fill="scene.fogBaseCovered ? 'white' : 'black'"
              />
              <template v-for="shape in allFogShapesToRender" :key="shape.id">
                <rect
                  v-if="shape.shape === 'rect'"
                  :x="shape.x || 0"
                  :y="shape.y || 0"
                  :width="shape.width || 0"
                  :height="shape.height || 0"
                  :fill="shape.mode === 'hide' ? 'white' : 'black'"
                />
                <circle
                  v-else-if="shape.shape === 'circle'"
                  :cx="shape.x || 0"
                  :cy="shape.y || 0"
                  :r="shape.radius || 0"
                  :fill="shape.mode === 'hide' ? 'white' : 'black'"
                />
              </template>
            </mask>
          </defs>

          <rect
            width="100%"
            height="100%"
            fill="#09090b"
            :fill-opacity="isDm ? 0.56 : 0.99"
            :mask="`url(#${fogMaskId})`"
          />
        </svg>

        <!-- Fog Preview Outline for DM while dragging -->
        <svg
          v-if="fogPreview"
          class="absolute inset-0 z-[45] w-full h-full pointer-events-none"
          :width="worldWidth"
          :height="worldHeight"
        >
          <rect
            v-if="fogPreview.shape === 'rect'"
            :x="fogPreview.x"
            :y="fogPreview.y"
            :width="fogPreview.width"
            :height="fogPreview.height"
            fill="none"
            :stroke="fogPreview.mode === 'reveal' ? '#10b981' : '#f43f5e'"
            stroke-width="2"
            stroke-dasharray="6 4"
          />
          <circle
            v-else-if="fogPreview.shape === 'circle'"
            :cx="fogPreview.x"
            :cy="fogPreview.y"
            :r="fogPreview.radius"
            fill="none"
            :stroke="fogPreview.mode === 'reveal' ? '#10b981' : '#f43f5e'"
            stroke-width="2"
            stroke-dasharray="6 4"
          />
        </svg>

        <!-- Active Ruler OR Token Drag Movement Distance Line (Metric) -->
        <svg
          v-if="distanceMeasureLine"
          class="absolute inset-0 z-50 w-full h-full pointer-events-none"
          :width="worldWidth"
          :height="worldHeight"
        >
          <line
            :x1="distanceMeasureLine.x1"
            :y1="distanceMeasureLine.y1"
            :x2="distanceMeasureLine.x2"
            :y2="distanceMeasureLine.y2"
            :stroke="distanceMeasureLine.exceedsSpeed ? '#f59e0b' : '#38bdf8'"
            stroke-width="2.5"
            stroke-dasharray="6 4"
          />
          <circle :cx="distanceMeasureLine.x1" :cy="distanceMeasureLine.y1" r="4" fill="#38bdf8" />
          <circle :cx="distanceMeasureLine.x2" :cy="distanceMeasureLine.y2" r="4" :fill="distanceMeasureLine.exceedsSpeed ? '#f59e0b' : '#38bdf8'" />
          <g :transform="`translate(${(distanceMeasureLine.x1 + distanceMeasureLine.x2) / 2}, ${(distanceMeasureLine.y1 + distanceMeasureLine.y2) / 2 - 14})`">
            <rect x="-54" y="-12" width="108" height="22" rx="4" fill="#09090b" fill-opacity="0.92" :stroke="distanceMeasureLine.exceedsSpeed ? '#f59e0b' : '#38bdf8'" stroke-width="1" />
            <text
              x="0"
              y="3"
              text-anchor="middle"
              :fill="distanceMeasureLine.exceedsSpeed ? '#fcd34d' : '#f8fafc'"
              font-size="11"
              font-family="ui-monospace, monospace"
              font-weight="700"
            >
              {{ formatMeters(distanceMeasureLine.meters) }} ({{ distanceMeasureLine.cells }}c)
            </text>
          </g>
        </svg>

        <!-- Local Focus Pulse Ring (when clicking a player in the room roster) -->
        <div
          v-if="localFocusRing"
          class="absolute z-50 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          :style="{ left: `${localFocusRing.x}px`, top: `${localFocusRing.y}px` }"
        >
          <div class="w-20 h-20 rounded-full border-2 border-sky-400 animate-ping" />
        </div>

        <!-- Synchronized Pings Layer -->
        <div class="absolute inset-0 z-50 pointer-events-none">
          <div
            v-for="ping in pings"
            :key="ping.id"
            class="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            :style="{ left: `${ping.x}px`, top: `${ping.y}px` }"
          >
            <div
              class="w-12 h-12 rounded-full border-2 animate-ping"
              :style="{ borderColor: ping.color }"
            />
            <span
              class="mt-1 px-1.5 py-0.5 rounded bg-zinc-950/90 border text-[10px] font-mono text-zinc-100"
              :style="{ borderColor: ping.color }"
            >
              {{ ping.userName }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating Bottom-Left Camera Controls + Snap Toggle + Fog Quick Bar -->
    <div class="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
      <div class="flex items-center rounded border border-zinc-800 bg-zinc-950/90 backdrop-blur px-1 py-0.5 text-xs font-mono text-zinc-300">
        <button
          type="button"
          class="px-1.5 py-0.5 hover:text-white"
          title="Alejar"
          @click="zoomBy(-0.15)"
        >
          -
        </button>
        <span class="px-1.5 tabular-nums text-[11px] text-zinc-400">
          {{ Math.round(camera.zoom * 100) }}%
        </span>
        <button
          type="button"
          class="px-1.5 py-0.5 hover:text-white"
          title="Acercar"
          @click="zoomBy(0.15)"
        >
          +
        </button>
        <button
          type="button"
          class="px-1.5 py-0.5 border-l border-zinc-800 hover:text-white text-[11px]"
          title="Ajustar mapa a pantalla"
          @click="fitToScreen"
        >
          Ajustar
        </button>
      </div>

      <!-- Quick 1-Click Snap-to-Grid Toggle -->
      <button
        type="button"
        class="flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-mono transition-colors"
        :class="effectiveSnap
          ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
          : 'border-zinc-800 bg-zinc-950/90 text-zinc-400 hover:text-zinc-200'"
        title="Activar o desactivar ajuste automático de tokens a la cuadrícula"
        @click="toggleSnap"
      >
        <UIcon name="i-heroicons-squares-2x2" class="w-3.5 h-3.5" />
        <span>Snap: {{ effectiveSnap ? 'ON' : 'OFF' }}</span>
      </button>

      <!-- DM quick clear tools when drawing/AoE/fog active -->
      <div
        v-if="isDm && (activeTool.startsWith('fog_') || scene?.fogEnabled)"
        class="flex items-center gap-1 rounded border border-zinc-800 bg-zinc-950/90 backdrop-blur px-2 py-1 text-[11px] font-mono"
      >
        <span class="text-zinc-500">Niebla:</span>
        <button
          type="button"
          class="px-1.5 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
          @click="$emit('resetFog', true, true)"
        >
          Cubrir todo
        </button>
        <button
          type="button"
          class="px-1.5 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-emerald-300 border border-zinc-700"
          @click="$emit('resetFog', false, false)"
        >
          Revelar todo
        </button>
      </div>

      <button
        v-if="isDm && (scene?.drawings?.length || 0) > 0 && (activeTool === 'draw' || activeTool === 'erase')"
        type="button"
        class="px-2 py-1 rounded border border-zinc-800 bg-zinc-950/90 text-[11px] font-mono text-amber-300 hover:bg-zinc-900"
        @click="$emit('clearDrawings')"
      >
        Limpiar trazos
      </button>

      <button
        v-if="(scene?.templates?.length || 0) > 0 && (activeTool.startsWith('aoe_') || activeTool === 'erase')"
        type="button"
        class="px-2 py-1 rounded border border-zinc-800 bg-zinc-950/90 text-[11px] font-mono text-rose-300 hover:bg-zinc-900"
        @click="$emit('clearTemplates')"
      >
        Limpiar áreas
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  AoETemplate,
  AoETemplateKind,
  DrawingStroke,
  FogPoint,
  FogShape,
  MapPing,
  MapToken,
  MapTool,
  VttBattleParticipant,
  VttBattleState,
  VttScene
} from '~/types/vtt'
import type { RoomRosterUser } from '~/composables/useVttArena'
import { feetToMeters, formatMeters, isPointCoveredByFog, measureGridDistance, snapPointToGrid } from '~/utils/combatEngine'

interface Props {
  scene: VttScene | null
  battleState: VttBattleState | null
  roomUsers?: RoomRosterUser[]
  focusPoint?: { x: number; y: number; label?: string; ts: number } | null
  activeTool: MapTool
  isDm: boolean
  currentUserId: string
  selectedTargetId: string | null
  drawColor: string
  drawWidth: number
  aoeColor: string
  pings: MapPing[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  selectTarget: [participantId: string | null]
  tokenDrag: [tokenId: string, x: number, y: number]
  tokenMove: [tokenId: string, x: number, y: number]
  toggleGridSnap: [snap: boolean]
  addFogShape: [shape: Omit<FogShape, 'id'>]
  resetFog: [covered: boolean, enabled: boolean]
  addDrawing: [stroke: Omit<DrawingStroke, 'id' | 'authorId'>]
  removeDrawing: [strokeId: string]
  clearDrawings: []
  addTemplate: [template: Omit<AoETemplate, 'id' | 'authorId'>]
  removeTemplate: [templateId: string]
  clearTemplates: []
  ping: [x: number, y: number]
}>()

const viewportRef = ref<HTMLElement | null>(null)
const uid = Math.random().toString(36).slice(2, 7)
const squarePatternId = `vtt-grid-sq-${uid}`
const hexPatternId = `vtt-grid-hex-${uid}`
const fogMaskId = `vtt-fog-mask-${uid}`

const camera = reactive({
  x: 40,
  y: 40,
  zoom: 0.85
})

const worldWidth = computed(() => props.scene?.mapWidth || 1920)
const worldHeight = computed(() => props.scene?.mapHeight || 1280)
const cellSize = computed(() => Math.max(16, props.scene?.grid?.cellSize || 64))

// Hex pattern math (pointy-top)
const hexPatternWidth = computed(() => cellSize.value)
const hexPatternHeight = computed(() => Math.round(cellSize.value * Math.sqrt(3)))
const hexPatternPath = computed(() => {
  const w = hexPatternWidth.value
  const h = hexPatternHeight.value
  const r = w / Math.sqrt(3)
  return `M ${w / 2} 0 L ${w} ${r / 2} L ${w} ${r * 1.5} L ${w / 2} ${r * 2} L 0 ${r * 1.5} L 0 ${r / 2} Z M ${w / 2} ${r * 2} L ${w / 2} ${h}`
})

const worldTransformStyle = computed(() => ({
  transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`
}))

const cursorClass = computed(() => {
  if (isPanning.value || props.activeTool === 'pan') return 'cursor-grab active:cursor-grabbing'
  if (props.activeTool === 'ruler' || props.activeTool === 'ping' || props.activeTool.startsWith('aoe_') || props.activeTool.startsWith('fog_')) {
    return 'cursor-crosshair'
  }
  if (props.activeTool === 'draw') return 'cursor-crosshair'
  return 'cursor-default'
})

// Interaction states
const isPanning = ref(false)
const panStart = { x: 0, y: 0, camX: 0, camY: 0 }

const draggingToken = ref<{
  token: MapToken
  originX: number
  originY: number
  offsetX: number
  offsetY: number
  currentX: number
  currentY: number
  moved: boolean
} | null>(null)
let lastDragEmitAt = 0

const rulerState = ref<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
const drawingPreview = ref<FogPoint[] | null>(null)
const aoePreview = ref<(AoETemplate & { isPreview?: boolean }) | null>(null)
const fogPreview = ref<FogShape | null>(null)

// Helpers
function screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
  const rect = viewportRef.value?.getBoundingClientRect()
  if (!rect) return { x: 0, y: 0 }
  return {
    x: (clientX - rect.left - camera.x) / camera.zoom,
    y: (clientY - rect.top - camera.y) / camera.zoom
  }
}

function participantForToken(token: MapToken): VttBattleParticipant | null {
  if (!token.participantId || !props.battleState?.participants) return null
  return props.battleState.participants.find(p => p.id === token.participantId) || null
}

function isTokenCurrentTurn(token: MapToken): boolean {
  if (!props.battleState?.isActive || !token.participantId) return false
  const active = props.battleState.initiativeOrder[props.battleState.currentTurnIndex]
  return active?.id === token.participantId
}

function isTokenTargeted(token: MapToken): boolean {
  return Boolean(props.selectedTargetId && token.participantId === props.selectedTargetId)
}

function canDragToken(token: MapToken): boolean {
  if (props.isDm) return true
  return !token.locked && token.ownerUserId === props.currentUserId
}

function tokenPixelSize(token: MapToken): number {
  return Math.max(32, Math.round((token.sizeCells || 1) * cellSize.value * 0.92))
}

function tokenContainerStyle(token: MapToken) {
  const px = tokenPixelSize(token)
  const x = draggingToken.value?.token.id === token.id ? draggingToken.value.currentX : token.x
  const y = draggingToken.value?.token.id === token.id ? draggingToken.value.currentY : token.y
  return {
    left: `${x - px / 2}px`,
    top: `${y - px / 2}px`,
    width: `${px}px`,
    height: `${px}px`,
    zIndex: draggingToken.value?.token.id === token.id ? 30 : isTokenCurrentTurn(token) ? 20 : 10
  }
}

function tokenInitials(label: string): string {
  const parts = (label || '?').trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return label.slice(0, 2).toUpperCase()
}

function isPlayerTokenOnline(token: MapToken): boolean {
  if (!token.ownerUserId || !props.roomUsers?.length) return true
  const u = props.roomUsers.find(ru => ru.userId === token.ownerUserId)
  if (!u) return false
  return u.isOnline !== false
}

function tokenTooltip(token: MapToken): string {
  const cs = cellSize.value
  const col = Math.max(1, Math.floor(token.x / cs) + 1)
  const row = Math.max(1, Math.floor(token.y / cs) + 1)
  const status = token.type === 'player'
    ? (isPlayerTokenOnline(token) ? ' · En sala' : ' · Desconectado')
    : ''
  return `${token.label} · Casilla (${col}, ${row})${status}`
}

const localFocusRing = ref<{ x: number; y: number } | null>(null)
let focusRingTimer: ReturnType<typeof setTimeout> | null = null

function centerCameraOnPoint(worldX: number, worldY: number) {
  const rect = viewportRef.value?.getBoundingClientRect()
  if (!rect) return
  camera.zoom = Math.max(camera.zoom, 0.95)
  camera.x = rect.width / 2 - worldX * camera.zoom
  camera.y = rect.height / 2 - worldY * camera.zoom

  localFocusRing.value = { x: worldX, y: worldY }
  if (focusRingTimer) clearTimeout(focusRingTimer)
  focusRingTimer = setTimeout(() => {
    localFocusRing.value = null
  }, 1600)
}

watch(() => props.focusPoint, (fp) => {
  if (!fp) return
  centerCameraOnPoint(fp.x, fp.y)
})

function hpPercent(p: VttBattleParticipant): number {
  if (!p.hitPoints.max) return 0
  return Math.max(0, Math.min(100, (p.hitPoints.current / p.hitPoints.max) * 100))
}

function hpBarColor(p: VttBattleParticipant): string {
  const pct = hpPercent(p)
  if (pct <= 25) return 'bg-rose-500'
  if (pct <= 55) return 'bg-amber-500'
  return p.type === 'enemy' ? 'bg-rose-500' : 'bg-emerald-500'
}

const allTemplatesToRender = computed(() => {
  const base = (props.scene?.templates || []).map(t => ({ ...t, isPreview: false }))
  if (aoePreview.value) base.push({ ...aoePreview.value, isPreview: true })
  return base
})

const allDrawingsToRender = computed(() => {
  const base = [...(props.scene?.drawings || [])]
  if (drawingPreview.value && drawingPreview.value.length > 1) {
    base.push({
      id: '__preview__',
      authorId: props.currentUserId,
      color: props.drawColor,
      width: props.drawWidth,
      points: drawingPreview.value
    })
  }
  return base
})

const allFogShapesToRender = computed(() => {
  const base = [...(props.scene?.fogShapes || [])]
  if (fogPreview.value) base.push(fogPreview.value)
  return base
})

const localSnapOverride = ref<boolean | null>(null)
const effectiveSnap = computed(() => {
  if (localSnapOverride.value !== null) return localSnapOverride.value
  return props.scene?.grid?.snap !== false
})

function toggleSnap() {
  const next = !effectiveSnap.value
  localSnapOverride.value = next
  if (props.isDm) {
    emit('toggleGridSnap', next)
  }
}

watch(() => props.scene?.grid?.snap, () => {
  localSnapOverride.value = null
})

/**
 * Tokens visible to current viewer:
 * - DM sees all tokens (with hidden ones dimmed).
 * - Players NEVER see hidden tokens OR enemy/NPC tokens positioned inside Fog of War.
 */
const visibleTokens = computed<MapToken[]>(() => {
  const list = props.scene?.tokens || []
  if (props.isDm) return list

  return list.filter(token => {
    if (token.hidden) return false
    // Always keep player's own token visible; hide enemies/NPCs covered by Fog of War!
    if (token.type !== 'player' && isPointCoveredByFog(token.x, token.y, props.scene)) {
      return false
    }
    return true
  })
})

function formatTemplateDistance(tpl: AoETemplate): string {
  const meters = tpl.radiusMeters !== undefined ? tpl.radiusMeters : feetToMeters(tpl.radiusFeet)
  return formatMeters(meters)
}

const distanceMeasureLine = computed(() => {
  if (!props.scene) return null
  if (rulerState.value) {
    const d = measureGridDistance(
      rulerState.value.x1,
      rulerState.value.y1,
      rulerState.value.x2,
      rulerState.value.y2,
      props.scene.grid
    )
    return { ...rulerState.value, meters: d.meters, cells: d.cells, exceedsSpeed: false }
  }
  if (draggingToken.value && draggingToken.value.moved) {
    const d = measureGridDistance(
      draggingToken.value.originX,
      draggingToken.value.originY,
      draggingToken.value.currentX,
      draggingToken.value.currentY,
      props.scene.grid
    )
    const p = participantForToken(draggingToken.value.token)
    const maxMeters = feetToMeters(p?.speed || 30)
    return {
      x1: draggingToken.value.originX,
      y1: draggingToken.value.originY,
      x2: draggingToken.value.currentX,
      y2: draggingToken.value.currentY,
      meters: d.meters,
      cells: d.cells,
      exceedsSpeed: d.meters > maxMeters
    }
  }
  return null
})

function buildConePath(tpl: AoETemplate): string {
  const dx = tpl.targetX - tpl.originX
  const dy = tpl.targetY - tpl.originY
  const len = Math.max(16, Math.hypot(dx, dy))
  const angle = Math.atan2(dy, dx)
  const halfAngle = (26.565 * Math.PI) / 180 // Standard D&D 5e cone (width = length)
  const x1 = tpl.originX + Math.cos(angle - halfAngle) * len
  const y1 = tpl.originY + Math.sin(angle - halfAngle) * len
  const x2 = tpl.originX + Math.cos(angle + halfAngle) * len
  const y2 = tpl.originY + Math.sin(angle + halfAngle) * len
  return `M ${tpl.originX} ${tpl.originY} L ${x1} ${y1} A ${len} ${len} 0 0 1 ${x2} ${y2} Z`
}

function buildLinePoints(tpl: AoETemplate): string {
  const dx = tpl.targetX - tpl.originX
  const dy = tpl.targetY - tpl.originY
  const len = Math.max(12, Math.hypot(dx, dy))
  const halfWidth = Math.max(10, (cellSize.value * 0.85) / 2)
  const nx = (-dy / len) * halfWidth
  const ny = (dx / len) * halfWidth
  return [
    `${tpl.originX + nx},${tpl.originY + ny}`,
    `${tpl.targetX + nx},${tpl.targetY + ny}`,
    `${tpl.targetX - nx},${tpl.targetY - ny}`,
    `${tpl.originX - nx},${tpl.originY - ny}`
  ].join(' ')
}

// ==========================================
// Pointer & Wheel Handlers
// ==========================================

function handleWheel(e: WheelEvent) {
  const rect = viewportRef.value?.getBoundingClientRect()
  if (!rect) return
  const mouseX = e.clientX - rect.left
  const mouseY = e.clientY - rect.top
  const worldBeforeX = (mouseX - camera.x) / camera.zoom
  const worldBeforeY = (mouseY - camera.y) / camera.zoom

  const factor = e.deltaY < 0 ? 1.1 : 0.9
  const nextZoom = Math.max(0.25, Math.min(2.8, camera.zoom * factor))
  camera.zoom = nextZoom
  camera.x = mouseX - worldBeforeX * nextZoom
  camera.y = mouseY - worldBeforeY * nextZoom
}

function zoomBy(delta: number) {
  const rect = viewportRef.value?.getBoundingClientRect()
  if (!rect) return
  const cx = rect.width / 2
  const cy = rect.height / 2
  const wx = (cx - camera.x) / camera.zoom
  const wy = (cy - camera.y) / camera.zoom
  camera.zoom = Math.max(0.25, Math.min(2.8, camera.zoom + delta))
  camera.x = cx - wx * camera.zoom
  camera.y = cy - wy * camera.zoom
}

function fitToScreen() {
  const rect = viewportRef.value?.getBoundingClientRect()
  if (!rect) return
  const pad = 32
  const scaleX = (rect.width - pad * 2) / worldWidth.value
  const scaleY = (rect.height - pad * 2) / worldHeight.value
  camera.zoom = Math.max(0.25, Math.min(1.4, Math.min(scaleX, scaleY)))
  camera.x = (rect.width - worldWidth.value * camera.zoom) / 2
  camera.y = (rect.height - worldHeight.value * camera.zoom) / 2
}

function handleTokenPointerDown(e: PointerEvent, token: MapToken) {
  if (e.button === 1 || props.activeTool === 'pan') {
    startPan(e)
    return
  }

  if (props.activeTool === 'ping' || e.shiftKey) {
    const pt = screenToWorld(e.clientX, e.clientY)
    emit('ping', pt.x, pt.y)
    return
  }

  if (props.activeTool !== 'select') return

  // Clicking a token selects it as target (if it represents a combat participant)
  if (token.participantId) {
    emit('selectTarget', token.participantId)
  }

  if (!canDragToken(token)) return

  const worldPt = screenToWorld(e.clientX, e.clientY)
  draggingToken.value = {
    token,
    originX: token.x,
    originY: token.y,
    offsetX: worldPt.x - token.x,
    offsetY: worldPt.y - token.y,
    currentX: token.x,
    currentY: token.y,
    moved: false
  }
}

function startPan(e: PointerEvent) {
  isPanning.value = true
  panStart.x = e.clientX
  panStart.y = e.clientY
  panStart.camX = camera.x
  panStart.camY = camera.y
}

function handleViewportPointerDown(e: PointerEvent) {
  const worldPt = screenToWorld(e.clientX, e.clientY)

  // Middle click or Pan tool or Select on empty space -> pan
  if (e.button === 1 || props.activeTool === 'pan' || (props.activeTool === 'select' && e.button === 0 && !e.shiftKey)) {
    startPan(e)
    return
  }

  if (props.activeTool === 'ping' || e.shiftKey) {
    emit('ping', worldPt.x, worldPt.y)
    return
  }

  if (props.activeTool === 'ruler') {
    rulerState.value = { x1: worldPt.x, y1: worldPt.y, x2: worldPt.x, y2: worldPt.y }
    return
  }

  if (props.activeTool === 'draw') {
    drawingPreview.value = [{ x: Math.round(worldPt.x), y: Math.round(worldPt.y) }]
    return
  }

  if (props.activeTool.startsWith('aoe_')) {
    const kind = props.activeTool.replace('aoe_', '') as AoETemplateKind
    aoePreview.value = {
      id: '__aoe_preview__',
      authorId: props.currentUserId,
      kind,
      originX: worldPt.x,
      originY: worldPt.y,
      targetX: worldPt.x,
      targetY: worldPt.y,
      radiusMeters: 1.5,
      radiusFeet: 5,
      color: props.aoeColor,
      persistent: true,
      isPreview: true
    }
    return
  }

  if (props.isDm && props.activeTool.startsWith('fog_')) {
    const isReveal = props.activeTool.includes('reveal')
    const isCircle = props.activeTool.includes('circle')
    fogPreview.value = {
      id: '__fog_preview__',
      mode: isReveal ? 'reveal' : 'hide',
      shape: isCircle ? 'circle' : 'rect',
      x: worldPt.x,
      y: worldPt.y,
      width: 0,
      height: 0,
      radius: 0,
      points: [{ x: worldPt.x, y: worldPt.y }]
    }
  }
}

function handleViewportPointerMove(e: PointerEvent) {
  if (isPanning.value) {
    camera.x = panStart.camX + (e.clientX - panStart.x)
    camera.y = panStart.camY + (e.clientY - panStart.y)
    return
  }

  const worldPt = screenToWorld(e.clientX, e.clientY)

  if (draggingToken.value) {
    const rawX = worldPt.x - draggingToken.value.offsetX
    const rawY = worldPt.y - draggingToken.value.offsetY
    if (Math.hypot(rawX - draggingToken.value.originX, rawY - draggingToken.value.originY) > 4) {
      draggingToken.value.moved = true
    }
    draggingToken.value.currentX = rawX
    draggingToken.value.currentY = rawY

    const now = performance.now()
    if (now - lastDragEmitAt > 45) {
      lastDragEmitAt = now
      emit('tokenDrag', draggingToken.value.token.id, rawX, rawY)
    }
    return
  }

  if (rulerState.value) {
    rulerState.value.x2 = worldPt.x
    rulerState.value.y2 = worldPt.y
    return
  }

  if (drawingPreview.value) {
    const last = drawingPreview.value[drawingPreview.value.length - 1]
    if (!last || Math.hypot(worldPt.x - last.x, worldPt.y - last.y) > 4) {
      drawingPreview.value.push({ x: Math.round(worldPt.x), y: Math.round(worldPt.y) })
    }
    return
  }

  if (aoePreview.value && props.scene) {
    aoePreview.value.targetX = worldPt.x
    aoePreview.value.targetY = worldPt.y
    const dist = measureGridDistance(
      aoePreview.value.originX,
      aoePreview.value.originY,
      worldPt.x,
      worldPt.y,
      props.scene.grid
    )
    aoePreview.value.radiusMeters = Math.max(1.5, dist.meters)
    aoePreview.value.radiusFeet = Math.max(5, dist.feet)
    return
  }

  if (fogPreview.value && fogPreview.value.points?.[0]) {
    const origin = fogPreview.value.points[0]
    if (fogPreview.value.shape === 'rect') {
      fogPreview.value.x = Math.min(origin.x, worldPt.x)
      fogPreview.value.y = Math.min(origin.y, worldPt.y)
      fogPreview.value.width = Math.abs(worldPt.x - origin.x)
      fogPreview.value.height = Math.abs(worldPt.y - origin.y)
    } else if (fogPreview.value.shape === 'circle') {
      fogPreview.value.x = origin.x
      fogPreview.value.y = origin.y
      fogPreview.value.radius = Math.hypot(worldPt.x - origin.x, worldPt.y - origin.y)
    }
  }
}

function handleViewportPointerUp() {
  if (isPanning.value) {
    isPanning.value = false
  }

  if (draggingToken.value) {
    const drag = draggingToken.value
    draggingToken.value = null
    if (drag.moved && props.scene) {
      const snapped = snapPointToGrid(
        drag.currentX,
        drag.currentY,
        { ...props.scene.grid, snap: effectiveSnap.value },
        drag.token.sizeCells
      )
      emit('tokenMove', drag.token.id, snapped.x, snapped.y)
    }
  }

  if (rulerState.value) {
    rulerState.value = null
  }

  if (drawingPreview.value) {
    const pts = drawingPreview.value
    drawingPreview.value = null
    if (pts.length > 2) {
      emit('addDrawing', {
        color: props.drawColor,
        width: props.drawWidth,
        points: pts
      })
    }
  }

  if (aoePreview.value) {
    const tpl = aoePreview.value
    aoePreview.value = null
    if (Math.hypot(tpl.targetX - tpl.originX, tpl.targetY - tpl.originY) > 10) {
      emit('addTemplate', {
        kind: tpl.kind,
        originX: Math.round(tpl.originX),
        originY: Math.round(tpl.originY),
        targetX: Math.round(tpl.targetX),
        targetY: Math.round(tpl.targetY),
        radiusMeters: tpl.radiusMeters,
        radiusFeet: tpl.radiusFeet,
        color: tpl.color,
        persistent: true
      })
    }
  }

  if (fogPreview.value) {
    const f = fogPreview.value
    fogPreview.value = null
    const valid =
      (f.shape === 'rect' && (f.width || 0) > 8 && (f.height || 0) > 8) ||
      (f.shape === 'circle' && (f.radius || 0) > 8)
    if (valid) {
      emit('addFogShape', {
        mode: f.mode,
        shape: f.shape,
        x: Math.round(f.x || 0),
        y: Math.round(f.y || 0),
        width: f.width ? Math.round(f.width) : undefined,
        height: f.height ? Math.round(f.height) : undefined,
        radius: f.radius ? Math.round(f.radius) : undefined
      })
    }
  }
}

onMounted(() => {
  nextTick(() => fitToScreen())
})

watch(() => props.scene?.id, () => {
  nextTick(() => fitToScreen())
})
</script>
