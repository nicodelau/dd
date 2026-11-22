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
        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-zinc-400 mb-1">Nombre del enemigo</label>
            <UInput v-model="form.name" placeholder="Ej. Goblin Arquero, Ogro..." size="sm" />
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

const form = reactive({
  name: '',
  count: 1,
  hpMax: 20,
  armorClass: 13,
  initiative: 1,
  tokenSize: 1,
  tokenColor: '#f43f5e',
  isHiddenFromPlayers: false
})

const resistancesText = ref('')
const vulnerabilitiesText = ref('')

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
    resistances: parseList(resistancesText.value),
    vulnerabilities: parseList(vulnerabilitiesText.value)
  })
  form.name = ''
  form.count = 1
  resistancesText.value = ''
  vulnerabilitiesText.value = ''
  open.value = false
}
</script>
