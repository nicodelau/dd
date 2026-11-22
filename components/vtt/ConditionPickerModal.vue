<template>
  <UModal v-model="open" :ui="{ width: 'sm:max-w-xl' }">
    <div class="bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/90">
        <div>
          <h3 class="text-sm font-semibold text-zinc-100">
            Condiciones y Buffs / Debuffs — {{ targetName }}
          </h3>
          <p class="text-[11px] text-zinc-400">
            Se aplican automáticamente a ventaja/desventaja, tiradas de ataque, CA y daño.
          </p>
        </div>
        <UButton color="gray" variant="ghost" size="xs" icon="i-heroicons-x-mark" @click="open = false" />
      </div>

      <div class="p-4 space-y-4 max-h-[78vh] overflow-y-auto text-xs">
        <!-- Preset Duration -->
        <div class="flex items-center justify-between gap-3 p-2.5 rounded border border-zinc-800 bg-zinc-900/50">
          <span class="text-zinc-300">Duración (rondas, vacío = hasta quitar manualmente):</span>
          <UInput
            v-model.number="durationRounds"
            type="number"
            min="1"
            max="100"
            placeholder="∞"
            size="xs"
            class="w-20 font-mono"
          />
        </div>

        <!-- Preset Debuffs -->
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-2">
            Debuffs / Condiciones D&D 5e
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            <button
              v-for="preset in debuffPresets"
              :key="preset.conditionId"
              type="button"
              class="text-left p-2 rounded border border-zinc-800 bg-zinc-900/70 hover:border-rose-500/70 hover:bg-rose-950/20 transition-colors"
              :title="preset.description"
              @click="applyPreset(preset.conditionId)"
            >
              <div class="font-semibold text-zinc-100">{{ preset.name }}</div>
              <div class="text-[10px] text-zinc-400 line-clamp-2 mt-0.5">{{ preset.description }}</div>
            </button>
          </div>
        </div>

        <!-- Preset Buffs -->
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2">
            Buffs / Estados Positivos
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            <button
              v-for="preset in buffPresets"
              :key="preset.conditionId"
              type="button"
              class="text-left p-2 rounded border border-zinc-800 bg-zinc-900/70 hover:border-emerald-500/70 hover:bg-emerald-950/20 transition-colors"
              :title="preset.description"
              @click="applyPreset(preset.conditionId)"
            >
              <div class="font-semibold text-zinc-100">{{ preset.name }}</div>
              <div class="text-[10px] text-zinc-400 line-clamp-2 mt-0.5">{{ preset.description }}</div>
            </button>
          </div>
        </div>

        <!-- Custom Buff / Debuff Builder -->
        <div class="p-3 rounded border border-zinc-800 bg-zinc-900/40 space-y-2.5">
          <div class="text-[11px] font-mono uppercase tracking-wider text-amber-400">
            Buff / Debuff Personalizado
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <UInput v-model="custom.name" placeholder="Nombre (ej. Maldición)" size="xs" />
            <USelect
              v-model="custom.kind"
              :options="[
                { label: 'Debuff', value: 'debuff' },
                { label: 'Buff', value: 'buff' }
              ]"
              size="xs"
            />
            <USelect
              v-model="custom.rollModeEffect"
              :options="[
                { label: 'Tirada: Sin cambio', value: '' },
                { label: 'Da Ventaja al atacar', value: 'advantage' },
                { label: 'Da Desventaja al atacar', value: 'disadvantage' }
              ]"
              size="xs"
            />
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
            <UInput v-model.number="custom.attackRollMod" type="number" placeholder="Mod Ataque (ej -2)" size="xs" />
            <UInput v-model="custom.attackRollDice" placeholder="Dado Atq (ej -1d4)" size="xs" />
            <UInput v-model.number="custom.damageBonus" type="number" placeholder="Mod Daño (ej +2)" size="xs" />
            <UInput v-model="custom.damageDice" placeholder="Dado Daño (ej 1d6)" size="xs" />
          </div>
          <div class="flex justify-end">
            <UButton
              color="amber"
              variant="soft"
              size="xs"
              :disabled="!custom.name.trim()"
              @click="applyCustom"
            >
              Aplicar efecto personalizado
            </UButton>
          </div>
        </div>
      </div>
    </div>
  </UModal>
</template>

<script setup lang="ts">
import { CONDITION_PRESETS } from '~/utils/combatEngine'
import type { ConditionId } from '~/types/vtt'

interface Props {
  modelValue: boolean
  targetId: string | null
  targetName: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  apply: [targetId: string, payload: Record<string, any>]
}>()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const durationRounds = ref<number | undefined>(undefined)

const debuffPresets = CONDITION_PRESETS.filter(p => p.kind === 'debuff')
const buffPresets = CONDITION_PRESETS.filter(p => p.kind === 'buff' || p.kind === 'neutral')

const custom = reactive({
  name: '',
  kind: 'debuff' as 'buff' | 'debuff',
  rollModeEffect: '',
  attackRollMod: undefined as number | undefined,
  attackRollDice: '',
  damageBonus: undefined as number | undefined,
  damageDice: ''
})

function applyPreset(conditionId: ConditionId) {
  if (!props.targetId) return
  emit('apply', props.targetId, {
    conditionId,
    durationRounds: durationRounds.value || null
  })
  open.value = false
}

function applyCustom() {
  if (!props.targetId || !custom.name.trim()) return
  emit('apply', props.targetId, {
    conditionId: 'custom',
    name: custom.name.trim(),
    kind: custom.kind,
    durationRounds: durationRounds.value || null,
    rollModeEffect: custom.rollModeEffect || undefined,
    attackRollMod: custom.attackRollMod || undefined,
    attackRollDice: custom.attackRollDice.trim() || undefined,
    damageBonus: custom.damageBonus || undefined,
    damageDice: custom.damageDice.trim() || undefined
  })
  custom.name = ''
  custom.attackRollMod = undefined
  custom.attackRollDice = ''
  custom.damageBonus = undefined
  custom.damageDice = ''
  open.value = false
}
</script>
