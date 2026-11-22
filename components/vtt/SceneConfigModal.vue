<template>
  <UModal v-model="open" :ui="{ width: 'sm:max-w-xl' }">
    <div class="bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/90">
        <h3 class="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <UIcon name="i-heroicons-map" class="w-4 h-4 text-sky-400" />
          {{ mode === 'create' ? 'Nueva Escena / Mapa' : 'Configurar Escena, Tamaño y Grilla' }}
        </h3>
        <UButton color="gray" variant="ghost" size="xs" icon="i-heroicons-x-mark" @click="open = false" />
      </div>

      <div class="p-4 space-y-4 text-xs max-h-[82vh] overflow-y-auto">
        <div>
          <label class="block text-zinc-400 mb-1">Nombre de la escena</label>
          <UInput v-model="form.name" placeholder="Ej. Bosque de Pilotes, Mazmorra Nivel 1..." size="sm" />
        </div>

        <!-- Map Upload or URL -->
        <div class="space-y-2 p-3 rounded border border-zinc-800 bg-zinc-900/50">
          <div class="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Imagen de Mapa</div>
          <input
            type="file"
            accept="image/*"
            class="block w-full text-xs text-zinc-400 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-zinc-700 file:bg-zinc-800 file:text-zinc-200 file:text-xs cursor-pointer"
            @change="handleMapUpload"
          />
          <UInput v-model="form.mapImageUrl" placeholder="O pegá una URL de imagen de mapa (o /assets/maps/pilotes_map.png)" size="sm" />
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span class="text-zinc-500">Mapas de Pilotes:</span>
              <button
                v-for="p in pilotesPresets"
                :key="p.key"
                type="button"
                class="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 hover:border-sky-500/70 text-sky-300 transition-colors"
                @click="applyPilotesMapPreset(p)"
              >
                {{ p.district }}
              </button>
            </div>
            <div class="flex items-center justify-between gap-2 font-mono text-[11px]">
              <div class="flex items-center gap-1.5">
                <span class="text-zinc-500">Imagen:</span>
                <USelect
                  v-model="form.mapFit"
                  :options="[
                    { label: 'Ajustar a ancho/largo', value: 'fill' },
                    { label: 'Mantener proporción', value: 'contain' }
                  ]"
                  size="2xs"
                  class="w-40"
                />
              </div>
              <span v-if="isUploading" class="text-[11px] text-amber-400 font-mono">Subiendo imagen...</span>
            </div>
          </div>
        </div>

        <!-- Map Dimensions (Width & Length in pixels AND cells!) -->
        <div class="space-y-2.5 p-3 rounded border border-zinc-800 bg-zinc-900/50">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Dimensiones del Mapa (Ancho × Largo)
            </span>
            <span class="font-mono text-[11px] text-sky-300 tabular-nums">
              {{ gridCols }}×{{ gridRows }} casillas · {{ boardMetersW }}×{{ boardMetersH }} m
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Casillas ancho</label>
              <UInput
                :model-value="gridCols"
                type="number"
                min="6"
                max="120"
                size="xs"
                @update:model-value="setByCols(Number($event))"
              />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Casillas largo</label>
              <UInput
                :model-value="gridRows"
                type="number"
                min="6"
                max="120"
                size="xs"
                @update:model-value="setByRows(Number($event))"
              />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Ancho (px)</label>
              <UInput v-model.number="form.mapWidth" type="number" min="480" max="6400" step="64" size="xs" />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Largo (px)</label>
              <UInput v-model.number="form.mapHeight" type="number" min="480" max="6400" step="64" size="xs" />
            </div>
          </div>

          <!-- Quick Board Size Presets -->
          <div class="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[10px]">
            <span class="text-zinc-500">Presets:</span>
            <button
              v-for="preset in sizePresets"
              :key="preset.label"
              type="button"
              class="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 hover:border-sky-500/70 text-zinc-300"
              @click="applySizePreset(preset.cols, preset.rows)"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>

        <!-- Grid Configuration (Metric!) -->
        <div class="space-y-3 p-3 rounded border border-zinc-800 bg-zinc-900/50">
          <div class="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Grilla Táctica (Métrico)</div>

          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="block text-zinc-400 mb-1">Tipo</label>
              <USelect
                v-model="form.gridType"
                :options="[
                  { label: 'Cuadrada', value: 'square' },
                  { label: 'Hexagonal', value: 'hex' },
                  { label: 'Sin grilla', value: 'none' }
                ]"
                size="xs"
              />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1">Tamaño celda (px)</label>
              <UInput v-model.number="form.cellSize" type="number" min="24" max="160" size="xs" class="font-mono" />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1">Metros / celda</label>
              <UInput v-model.number="form.metersPerCell" type="number" min="0.5" max="30" step="0.5" size="xs" class="font-mono" />
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 font-mono">
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Opacidad ({{ Math.round(form.opacity * 100) }}%)</label>
              <input v-model.number="form.opacity" type="range" min="0.05" max="0.8" step="0.05" class="w-full accent-sky-500" />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Offset X</label>
              <UInput v-model.number="form.offsetX" type="number" size="xs" />
            </div>
            <div>
              <label class="block text-zinc-400 mb-1 font-sans">Offset Y</label>
              <UInput v-model.number="form.offsetY" type="number" size="xs" />
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-4 pt-1">
            <label class="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
              <UCheckbox v-model="form.gridVisible" />
              <span>Mostrar grilla</span>
            </label>
            <label class="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
              <UCheckbox v-model="form.gridSnap" />
              <span>Snap a la cuadrícula</span>
            </label>
            <label class="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
              <UCheckbox v-model="form.fogEnabled" />
              <span>Niebla de Guerra</span>
            </label>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-zinc-800">
          <UButton color="gray" variant="ghost" size="xs" @click="open = false">Cancelar</UButton>
          <UButton
            color="white"
            size="xs"
            :loading="isUploading"
            @click="submit"
          >
            {{ mode === 'create' ? 'Crear y activar escena' : 'Guardar cambios' }}
          </UButton>
        </div>
      </div>
    </div>
  </UModal>
</template>

<script setup lang="ts">
import type { GridType, VttScene } from '~/types/vtt'
import { PILOTES_SCENARIOS, type PilotesScenarioPreset } from '~/utils/pilotesScenarios'

interface Props {
  modelValue: boolean
  mode: 'create' | 'edit'
  scene: VttScene | null
  uploadFn: (file: File) => Promise<string>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  save: [mode: 'create' | 'edit', payload: any]
}>()

const toast = useToast()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isUploading = ref(false)
const pilotesPresets = PILOTES_SCENARIOS

function applyPilotesMapPreset(preset: PilotesScenarioPreset) {
  form.name = preset.name
  form.mapImageUrl = preset.mapImageUrl
  form.mapWidth = preset.mapWidth
  form.mapHeight = preset.mapHeight
  form.metersPerCell = preset.grid.metersPerCell || 1.5
  form.cellSize = preset.grid.cellSize || 64
  form.gridVisible = preset.grid.visible
  form.gridSnap = preset.grid.snap
  form.mapFit = preset.grid.mapFit || 'fill'
  form.fogEnabled = preset.fogEnabled
  form.fogBaseCovered = preset.fogBaseCovered
}

const sizePresets = [
  { label: 'Compacto 20×14', cols: 20, rows: 14 },
  { label: 'Estándar 30×20', cols: 30, rows: 20 },
  { label: 'Amplio 40×28', cols: 40, rows: 28 },
  { label: 'Pasillo 48×18', cols: 48, rows: 18 }
]

const form = reactive({
  name: 'Nueva Escena',
  mapImageUrl: '',
  mapWidth: 1920,
  mapHeight: 1280,
  gridType: 'square' as GridType,
  cellSize: 64,
  metersPerCell: 1.5,
  gridVisible: true,
  gridSnap: true,
  opacity: 0.2,
  offsetX: 0,
  offsetY: 0,
  mapFit: 'fill' as 'fill' | 'contain',
  fogEnabled: false,
  fogBaseCovered: false
})

const gridCols = computed(() => Math.max(1, Math.round(form.mapWidth / Math.max(16, form.cellSize || 64))))
const gridRows = computed(() => Math.max(1, Math.round(form.mapHeight / Math.max(16, form.cellSize || 64))))
const boardMetersW = computed(() => Math.round(gridCols.value * (form.metersPerCell || 1.5) * 10) / 10)
const boardMetersH = computed(() => Math.round(gridRows.value * (form.metersPerCell || 1.5) * 10) / 10)

function setByCols(cols: number) {
  if (!Number.isFinite(cols) || cols < 4) return
  form.mapWidth = Math.min(6400, Math.max(320, Math.round(cols * Math.max(16, form.cellSize || 64))))
}

function setByRows(rows: number) {
  if (!Number.isFinite(rows) || rows < 4) return
  form.mapHeight = Math.min(6400, Math.max(320, Math.round(rows * Math.max(16, form.cellSize || 64))))
}

function applySizePreset(cols: number, rows: number) {
  setByCols(cols)
  setByRows(rows)
}

function syncFormFromScene() {
  if (props.mode === 'edit' && props.scene) {
    form.name = props.scene.name
    form.mapImageUrl = props.scene.mapImageUrl || ''
    form.mapWidth = props.scene.mapWidth || 1920
    form.mapHeight = props.scene.mapHeight || 1280
    form.gridType = props.scene.grid?.type || 'square'
    form.cellSize = props.scene.grid?.cellSize || 64
    form.metersPerCell = props.scene.grid?.metersPerCell || 1.5
    form.gridVisible = props.scene.grid?.visible !== false
    form.gridSnap = props.scene.grid?.snap !== false
    form.opacity = props.scene.grid?.opacity ?? 0.2
    form.offsetX = props.scene.grid?.offsetX || 0
    form.offsetY = props.scene.grid?.offsetY || 0
    form.mapFit = props.scene.grid?.mapFit || 'fill'
    form.fogEnabled = Boolean(props.scene.fogEnabled)
    form.fogBaseCovered = Boolean(props.scene.fogBaseCovered)
  } else {
    form.name = 'Nueva Escena'
    form.mapImageUrl = ''
    form.mapWidth = 1920
    form.mapHeight = 1280
    form.gridType = 'square'
    form.cellSize = 64
    form.metersPerCell = 1.5
    form.gridVisible = true
    form.gridSnap = true
    form.opacity = 0.2
    form.offsetX = 0
    form.offsetY = 0
    form.mapFit = 'fill'
    form.fogEnabled = false
    form.fogBaseCovered = false
  }
}

watch(() => [props.modelValue, props.mode, props.scene?.id], ([isOpen]) => {
  if (isOpen) syncFormFromScene()
})

async function handleMapUpload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  isUploading.value = true
  try {
    const imgUrlLocal = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      form.mapWidth = Math.max(640, Math.min(4096, img.naturalWidth || 1920))
      form.mapHeight = Math.max(480, Math.min(4096, img.naturalHeight || 1280))
      URL.revokeObjectURL(imgUrlLocal)
    }
    img.src = imgUrlLocal

    const uploadedUrl = await props.uploadFn(file)
    form.mapImageUrl = uploadedUrl
    if (form.name === 'Nueva Escena') {
      form.name = file.name.replace(/\.[^/.]+$/, '')
    }
  } catch (err: any) {
    toast.add({
      title: 'Error subiendo mapa',
      description: err?.data?.statusMessage || err?.message || 'Error al subir archivo',
      color: 'rose'
    })
  } finally {
    isUploading.value = false
  }
}

function submit() {
  emit('save', props.mode, {
    name: form.name.trim() || 'Escena',
    mapImageUrl: form.mapImageUrl.trim() || null,
    mapWidth: form.mapWidth,
    mapHeight: form.mapHeight,
    fogEnabled: form.fogEnabled,
    fogBaseCovered: form.fogBaseCovered,
    grid: {
      type: form.gridType,
      cellSize: form.cellSize,
      metersPerCell: form.metersPerCell,
      feetPerCell: Math.round((form.metersPerCell / 1.5) * 5),
      visible: form.gridVisible,
      snap: form.gridSnap,
      opacity: form.opacity,
      offsetX: form.offsetX,
      offsetY: form.offsetY,
      mapFit: form.mapFit
    }
  })
  open.value = false
}
</script>
