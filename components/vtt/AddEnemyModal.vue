<template>
  <UModal v-model="open" :ui="{ width: 'sm:max-w-lg' }">
    <div class="bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/90">
        <h3 class="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <UIcon name="i-heroicons-shield-exclamation" class="w-4 h-4 text-rose-500" />
          Añadir Enemigo al Combate y Mapa
        </h3>
        <UButton color="gray" variant="ghost" size="xs" icon="i-heroicons-x-mark" @click="open = false" />
      </div>

      <div class="p-4 space-y-4 text-xs">
        <!-- Quick Pilotes Bestiary Presets -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            <span>Bestiario de Pilotes (Presets 1-click)</span>
            <button
              v-if="form.avatar"
              type="button"
              class="text-zinc-400 hover:text-rose-300"
              @click="form.avatar = ''"
            >
              Quitar token
            </button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="preset in pilotesBestiary"
              :key="preset.name"
              type="button"
              class="inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] font-mono transition-colors"
              :class="form.name === preset.name
                ? 'border-rose-500/80 bg-rose-950/50 text-rose-100'
                : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-amber-500/60 hover:text-amber-200'"
              @click="applyPreset(preset)"
            >
              <img
                v-if="preset.avatar"
                :src="preset.avatar"
                :alt="preset.name"
                class="w-4 h-4 rounded-full object-cover border border-zinc-700"
              />
              <span>{{ preset.label }}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-zinc-400 mb-1">Nombre del enemigo</label>
            <UInput v-model="form.name" placeholder="Ej. El Coco, Duende del Bosque, Guardia Real..." size="sm" />
          </div>
          <div>
            <label class="block text-zinc-400 mb-1">Cantidad</label>
            <UInput v-model.number="form.count" type="number" min="1" max="10" size="sm" class="font-mono" />
          </div>
        </div>

        <div class="grid grid-cols-4 gap-3 font-mono">
          <div>
            <label class="block text-zinc-400 mb-1 font-sans">HP Máx</label>
            <UInput v-model.number="form.hpMax" type="number" min="1" size="sm" />
          </div>
          <div>
            <label class="block text-zinc-400 mb-1 font-sans">CA</label>
            <UInput v-model.number="form.armorClass" type="number" min="1" size="sm" />
          </div>
          <div>
            <label class="block text-zinc-400 mb-1 font-sans">Iniciativa</label>
            <UInput v-model.number="form.initiative" type="number" size="sm" />
          </div>
          <div>
            <label class="block text-zinc-400 mb-1 font-sans">Tamaño</label>
            <USelect
              v-model.number="form.tokenSize"
              :options="[
                { label: '1x1 (Med)', value: 1 },
                { label: '2x2 (Grd)', value: 2 },
                { label: '3x3 (Enor)', value: 3 },
                { label: '4x4 (Garg)', value: 4 }
              ]"
              size="sm"
            />
          </div>
        </div>

        <!-- Damage Resistances & Vulnerabilities -->
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-zinc-400 mb-1">Resistencias (separadas por coma)</label>
            <UInput v-model="resistancesText" placeholder="ej. fuego, cortante" size="sm" />
          </div>
          <div>
            <label class="block text-zinc-400 mb-1">Vulnerabilidades (coma)</label>
            <UInput v-model="vulnerabilitiesText" placeholder="ej. radiante, frio" size="sm" />
          </div>
        </div>

        <!-- Token Color & Hidden toggle -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-zinc-800">
          <div class="flex items-center gap-1.5">
            <span class="text-zinc-400 mr-1">Color token:</span>
            <button
              v-for="color in tokenColors"
              :key="color"
              type="button"
              class="w-5 h-5 rounded-full border transition-transform"
              :class="form.tokenColor === color ? 'border-white scale-110' : 'border-zinc-700'"
              :style="{ backgroundColor: color }"
              @click="form.tokenColor = color"
            />
          </div>

          <label class="flex items-center gap-2 cursor-pointer text-zinc-300">
            <UCheckbox v-model="form.isHiddenFromPlayers" />
            <span>Oculto para jugadores (emboscada)</span>
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-zinc-800">
          <UButton color="gray" variant="ghost" size="xs" @click="open = false">Cancelar</UButton>
          <UButton
            color="rose"
            size="xs"
            icon="i-heroicons-plus"
            :disabled="!form.name.trim() || form.hpMax < 1"
            @click="submit"
          >
            Añadir {{ form.count > 1 ? `(${form.count})` : '' }}
          </UButton>
        </div>
      </div>
    </div>
  </UModal>
</template>

<script setup lang="ts">
interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  addEnemy: [payload: any]
}>()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const tokenColors = ['#f43f5e', '#ea580c', '#eab308', '#8b5cf6', '#06b6d4', '#71717a']

interface BestiaryPreset {
  label: string
  name: string
  hpMax: number
  armorClass: number
  initiative: number
  tokenSize: number
  tokenColor: string
  avatar?: string
  resistances?: string[]
  vulnerabilities?: string[]
}

const pilotesBestiary: BestiaryPreset[] = [
  {
    label: 'Araña Gigante del Nido (3×3)',
    name: 'Araña Gigante del Nido',
    hpMax: 105,
    armorClass: 15,
    initiative: 2,
    tokenSize: 3,
    tokenColor: '#8b5cf6',
    avatar: '/assets/lore/sessions/s03/arana-gigante.png',
    resistances: ['veneno'],
    vulnerabilities: ['fuego']
  },
  {
    label: 'Araña de la Cabaña (2×2)',
    name: 'Araña de la Cabaña (Señora)',
    hpMax: 52,
    armorClass: 14,
    initiative: 3,
    tokenSize: 2,
    tokenColor: '#15803d',
    avatar: '/assets/lore/sessions/s03/senora_arana.jpg',
    resistances: ['veneno'],
    vulnerabilities: ['fuego']
  },
  {
    label: 'Orco de la Cueva (2×2)',
    name: 'Orco de la Cueva',
    hpMax: 72,
    armorClass: 16,
    initiative: 1,
    tokenSize: 2,
    tokenColor: '#3f6212',
    avatar: '/assets/lore/sessions/s04/maleantes-cueva.jpg'
  },
  {
    label: 'Mago Élfico',
    name: 'Mago Élfico',
    hpMax: 40,
    armorClass: 13,
    initiative: 3,
    tokenSize: 1,
    tokenColor: '#2563eb',
    avatar: '/assets/lore/sessions/s04/maleantes-cueva.jpg'
  },
  {
    label: 'Mujer de Negro',
    name: 'Mujer de Negro',
    hpMax: 58,
    armorClass: 14,
    initiative: 4,
    tokenSize: 1,
    tokenColor: '#111827',
    avatar: '/assets/lore/sessions/s04/mujer_humo_dagas.jpg'
  },
  {
    label: 'El Coco (2×2)',
    name: 'El Coco',
    hpMax: 55,
    armorClass: 15,
    initiative: 2,
    tokenSize: 2,
    tokenColor: '#ea580c',
    avatar: '/assets/lore/sessions/s02/coco.png'
  },
  {
    label: 'Duende del Bosque',
    name: 'Duende del Bosque',
    hpMax: 11,
    armorClass: 13,
    initiative: 2,
    tokenSize: 1,
    tokenColor: '#65a30d',
    avatar: '/assets/lore/sessions/s02/micho-tito.png'
  },
  {
    label: 'Guardia Real',
    name: 'Guardia Real de Bennardi',
    hpMax: 26,
    armorClass: 16,
    initiative: 1,
    tokenSize: 1,
    tokenColor: '#e11d48'
  },
  {
    label: 'Zombie de Lafe',
    name: 'Zombie de Lafe',
    hpMax: 22,
    armorClass: 10,
    initiative: -2,
    tokenSize: 1,
    tokenColor: '#10b981',
    avatar: '/assets/lore/sessions/s01/zombies.webp',
    resistances: ['veneno']
  },
  {
    label: 'Mirno Mutado (2×2)',
    name: 'Mirno Transformado',
    hpMax: 68,
    armorClass: 15,
    initiative: 3,
    tokenSize: 2,
    tokenColor: '#8b5cf6',
    avatar: '/assets/lore/sessions/s01/mirno_convertido.webp',
    resistances: ['veneno']
  },
  {
    label: 'Gruta Helado (2×2)',
    name: 'Gruta',
    hpMax: 84,
    armorClass: 17,
    initiative: 2,
    tokenSize: 2,
    tokenColor: '#06b6d4',
    avatar: '/assets/lore/21_gruta.webp',
    resistances: ['frio', 'cortante', 'perforante', 'contundente'],
    vulnerabilities: ['winterflame']
  }
]

const form = reactive({
  name: '',
  count: 1,
  hpMax: 20,
  armorClass: 13,
  initiative: 1,
  tokenSize: 1,
  tokenColor: '#f43f5e',
  avatar: '',
  isHiddenFromPlayers: false
})

const resistancesText = ref('')
const vulnerabilitiesText = ref('')

function applyPreset(preset: BestiaryPreset) {
  form.name = preset.name
  form.hpMax = preset.hpMax
  form.armorClass = preset.armorClass
  form.initiative = preset.initiative
  form.tokenSize = preset.tokenSize
  form.tokenColor = preset.tokenColor
  form.avatar = preset.avatar || ''
  resistancesText.value = (preset.resistances || []).join(', ')
  vulnerabilitiesText.value = (preset.vulnerabilities || []).join(', ')
}

function parseList(raw: string): string[] {
  return raw
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean)
}

function submit() {
  if (!form.name.trim()) return
  emit('addEnemy', {
    ...form,
    avatar: form.avatar || undefined,
    resistances: parseList(resistancesText.value),
    vulnerabilities: parseList(vulnerabilitiesText.value)
  })
  form.name = ''
  form.count = 1
  form.avatar = ''
  resistancesText.value = ''
  vulnerabilitiesText.value = ''
  open.value = false
}
</script>
