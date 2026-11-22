<template>
  <aside class="w-12 shrink-0 bg-zinc-950 border-r border-zinc-800 flex flex-col items-center py-2 gap-1 z-20 select-none">
    <!-- Core Navigation / Selection Tools -->
    <button
      v-for="tool in coreTools"
      :key="tool.id"
      type="button"
      class="w-9 h-9 rounded flex items-center justify-center border transition-colors"
      :class="activeTool === tool.id
        ? 'bg-zinc-800 border-sky-500/80 text-sky-300'
        : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'"
      :title="tool.label"
      @click="$emit('update:activeTool', tool.id)"
    >
      <UIcon :name="tool.icon" class="w-4 h-4" />
    </button>

    <div class="w-6 border-t border-zinc-800 my-1" />

    <!-- AoE Templates -->
    <button
      v-for="tool in aoeTools"
      :key="tool.id"
      type="button"
      class="w-9 h-9 rounded flex items-center justify-center border transition-colors"
      :class="activeTool === tool.id
        ? 'bg-zinc-800 border-rose-500/80 text-rose-300'
        : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'"
      :title="tool.label"
      @click="$emit('update:activeTool', tool.id)"
    >
      <UIcon :name="tool.icon" class="w-4 h-4" />
    </button>

    <div class="w-6 border-t border-zinc-800 my-1" />

    <!-- Drawing & Eraser -->
    <button
      v-for="tool in drawTools"
      :key="tool.id"
      type="button"
      class="w-9 h-9 rounded flex items-center justify-center border transition-colors"
      :class="activeTool === tool.id
        ? 'bg-zinc-800 border-amber-500/80 text-amber-300'
        : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'"
      :title="tool.label"
      @click="$emit('update:activeTool', tool.id)"
    >
      <UIcon :name="tool.icon" class="w-4 h-4" />
    </button>

    <!-- Active color dot when drawing / AoE -->
    <div v-if="isColorTool" class="pt-1 flex flex-col items-center gap-1">
      <button
        v-for="c in swatches"
        :key="c"
        type="button"
        class="w-4 h-4 rounded-full border transition-transform"
        :class="currentColor === c ? 'border-white scale-110' : 'border-zinc-700 opacity-75 hover:opacity-100'"
        :style="{ backgroundColor: c }"
        @click="$emit('updateColor', c)"
      />
    </div>

    <!-- DM Only: Fog of War & Map Settings -->
    <template v-if="isDm">
      <div class="w-6 border-t border-zinc-800 my-1" />

      <button
        v-for="tool in fogTools"
        :key="tool.id"
        type="button"
        class="w-9 h-9 rounded flex items-center justify-center border transition-colors"
        :class="activeTool === tool.id
          ? 'bg-zinc-800 border-emerald-500/80 text-emerald-300'
          : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'"
        :title="tool.label"
        @click="$emit('update:activeTool', tool.id)"
      >
        <UIcon :name="tool.icon" class="w-4 h-4" />
      </button>

      <div class="mt-auto flex flex-col items-center gap-1 pt-2 border-t border-zinc-800 w-full">
        <button
          type="button"
          class="w-9 h-9 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors"
          title="Configurar mapa, grilla y niebla"
          @click="$emit('openSceneConfig')"
        >
          <UIcon name="i-heroicons-cog-6-tooth" class="w-4 h-4" />
        </button>
        <button
          type="button"
          class="w-9 h-9 rounded flex items-center justify-center text-rose-400 hover:text-rose-200 hover:bg-zinc-900 transition-colors"
          title="Añadir enemigo al tablero"
          @click="$emit('openAddEnemy')"
        >
          <UIcon name="i-heroicons-plus-circle" class="w-4 h-4" />
        </button>
      </div>
    </template>
  </aside>
</template>

<script setup lang="ts">
import type { MapTool } from '~/types/vtt'

interface Props {
  activeTool: MapTool
  isDm: boolean
  drawColor: string
  aoeColor: string
}

const props = defineProps<Props>()
defineEmits<{
  'update:activeTool': [tool: MapTool]
  updateColor: [color: string]
  openSceneConfig: []
  openAddEnemy: []
}>()

const swatches = ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8', '#a855f7', '#fafafa']

const coreTools: Array<{ id: MapTool; label: string; icon: string }> = [
  { id: 'select', label: 'Seleccionar / Mover token (V)', icon: 'i-heroicons-cursor-arrow-rays' },
  { id: 'pan', label: 'Mover cámara / Mapa (H)', icon: 'i-heroicons-hand-raised' },
  { id: 'ruler', label: 'Regla de distancia en metros (M)', icon: 'i-heroicons-arrows-right-left' },
  { id: 'ping', label: 'Ping táctico en el mapa (P)', icon: 'i-heroicons-signal' }
]

const aoeTools: Array<{ id: MapTool; label: string; icon: string }> = [
  { id: 'aoe_circle', label: 'Área de efecto: Círculo / Esfera', icon: 'i-heroicons-stop-circle' },
  { id: 'aoe_cone', label: 'Área de efecto: Cono', icon: 'i-heroicons-funnel' },
  { id: 'aoe_line', label: 'Área de efecto: Línea / Rayo', icon: 'i-heroicons-minus' },
  { id: 'aoe_square', label: 'Área de efecto: Cubo / Cuadrado', icon: 'i-heroicons-square-2-stack' }
]

const drawTools: Array<{ id: MapTool; label: string; icon: string }> = [
  { id: 'draw', label: 'Dibujo libre sobre el mapa (D)', icon: 'i-heroicons-pencil' },
  { id: 'erase', label: 'Borrador (click en trazos o áreas)', icon: 'i-heroicons-backspace' }
]

const fogTools: Array<{ id: MapTool; label: string; icon: string }> = [
  { id: 'fog_reveal_rect', label: 'Niebla de Guerra: Revelar rectángulo (DM)', icon: 'i-heroicons-eye' },
  { id: 'fog_hide_rect', label: 'Niebla de Guerra: Cubrir rectángulo (DM)', icon: 'i-heroicons-eye-slash' },
  { id: 'fog_reveal_circle', label: 'Niebla de Guerra: Revelar círculo (DM)', icon: 'i-heroicons-sun' }
]

const isColorTool = computed(() =>
  props.activeTool === 'draw' || props.activeTool.startsWith('aoe_')
)

const currentColor = computed(() =>
  props.activeTool === 'draw' ? props.drawColor : props.aoeColor
)
</script>
