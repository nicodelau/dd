<template>
  <div
    v-if="!isDm"
    class="border-t border-zinc-800 bg-zinc-950/95 backdrop-blur px-3 py-2 flex flex-col gap-2 z-20"
  >
    <!-- Row 1: Vital Stats + Target + Roll Mode + Turn Actions -->
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <!-- Left: Character Vitals -->
      <div class="flex flex-wrap items-center gap-2 font-mono tabular-nums">
        <span class="font-sans font-semibold text-zinc-100 text-xs">
          {{ characterDisplayName }}
        </span>

        <!-- HP Pill with quick self +/- -->
        <div class="flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">
          <span class="text-[10px] text-zinc-400">HP</span>
          <span class="font-bold" :class="hpTextClass">
            {{ currentHp }}/{{ maxHp }}
          </span>
          <span v-if="tempHp > 0" class="text-sky-400 text-[10px]">+{{ tempHp }}t</span>
          <button
            v-if="myParticipant"
            type="button"
            class="ml-1 px-1 text-rose-400 hover:bg-zinc-800 rounded"
            title="-1 HP"
            @click="$emit('adjustSelfHp', { damage: 1 })"
          >
            -
          </button>
          <button
            v-if="myParticipant"
            type="button"
            class="px-1 text-emerald-400 hover:bg-zinc-800 rounded"
            title="+1 HP"
            @click="$emit('adjustSelfHp', { healing: 1 })"
          >
            +
          </button>
        </div>

        <!-- AC & Speed & Stamina -->
        <span class="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-200">
          CA {{ armorClass }}
        </span>
        <span class="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
          {{ speedMetersLabel }}
        </span>
        <span
          v-if="character?.maxStamina"
          class="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-amber-400"
        >
          ST {{ character.stamina ?? 0 }}/{{ character.maxStamina }}
        </span>

        <!-- Self conditions + add self-buff button -->
        <div class="flex items-center gap-1">
          <span
            v-for="cond in myParticipant?.conditions || []"
            :key="cond.id"
            class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] border"
            :class="cond.kind === 'buff'
              ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300'
              : 'bg-rose-950/70 border-rose-700/60 text-rose-300'"
          >
            {{ cond.name }}
            <button
              type="button"
              class="hover:text-white"
              title="Quitar estado"
              @click="$emit('removeSelfCondition', cond.id)"
            >
              ×
            </button>
          </span>
          <button
            v-if="myParticipant"
            type="button"
            class="px-1.5 py-0.5 rounded border border-zinc-800 bg-zinc-900 hover:border-zinc-700 text-[10px] text-zinc-400 hover:text-zinc-200"
            title="Añadir estado/buff propio"
            @click="$emit('openSelfConditions')"
          >
            + Estado
          </button>
        </div>
      </div>

      <!-- Right: Selected Target + Roll Mode + Initiative / End Turn -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Target Pill -->
        <div
          class="flex items-center gap-1.5 px-2 py-0.5 rounded border text-xs font-mono"
          :class="selectedTarget
            ? 'bg-rose-950/40 border-rose-600/60 text-rose-200'
            : 'bg-zinc-900 border-zinc-800 text-zinc-500'"
        >
          <UIcon name="i-heroicons-viewfinder-circle" class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate max-w-[140px]">
            {{ selectedTarget ? selectedTarget.name : 'Click en un enemigo' }}
          </span>
          <button
            v-if="selectedTarget"
            type="button"
            class="text-zinc-400 hover:text-white"
            @click="$emit('clearTarget')"
          >
            ×
          </button>
        </div>

        <!-- Manual Advantage / Disadvantage Override + Live Effective Preview -->
        <div class="flex items-center rounded border border-zinc-800 bg-zinc-900 p-0.5 font-mono text-[11px]">
          <button
            v-for="mode in rollModes"
            :key="mode.value"
            type="button"
            class="px-2 py-0.5 rounded transition-colors"
            :class="manualRollMode === mode.value
              ? mode.activeClass
              : 'text-zinc-400 hover:text-zinc-200'"
            @click="manualRollMode = mode.value"
          >
            {{ mode.label }}
          </button>
        </div>

        <!-- Effective Mode Preview Badge (when conditions override normal!) -->
        <span
          v-if="effectiveModePreview.effectiveMode !== manualRollMode || effectiveModePreview.advantageSources.length > 0 || effectiveModePreview.disadvantageSources.length > 0"
          class="px-1.5 py-0.5 rounded border font-mono text-[10px]"
          :class="effectiveModePreview.effectiveMode === 'advantage'
            ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
            : effectiveModePreview.effectiveMode === 'disadvantage'
              ? 'bg-amber-950/60 border-amber-700 text-amber-300'
              : 'bg-zinc-900 border-zinc-700 text-zinc-300'"
          :title="[...effectiveModePreview.advantageSources.map(s => `+ ${s}`), ...effectiveModePreview.disadvantageSources.map(s => `- ${s}`)].join('\n')"
        >
          Efectivo: {{ effectiveModePreview.effectiveMode === 'advantage' ? 'VENT' : effectiveModePreview.effectiveMode === 'disadvantage' ? 'DESV' : 'NORM' }}
        </span>

        <!-- Roll Own Initiative CTA -->
        <UButton
          v-if="battleState?.phase === 'rolling_initiative' && myParticipant && !myParticipant.hasRolledInitiative"
          color="amber"
          size="xs"
          icon="i-heroicons-cube"
          :loading="isBusy"
          @click="$emit('rollOwnInitiative')"
        >
          Tirar Iniciativa
        </UButton>

        <!-- Join Ongoing Battle CTA if player wasn't in setup -->
        <UButton
          v-else-if="battleState && battleState.phase !== 'ended' && !myParticipant"
          color="sky"
          variant="soft"
          size="xs"
          icon="i-heroicons-user-plus"
          :loading="isBusy"
          @click="$emit('joinBattle')"
        >
          Entrar al Combate
        </UButton>

        <!-- End Own Turn CTA -->
        <UButton
          v-if="isMyTurn"
          color="emerald"
          size="xs"
          icon="i-heroicons-check"
          :loading="isBusy"
          @click="$emit('endTurn')"
        >
          Terminar Turno
        </UButton>
      </div>
    </div>

    <!-- Row 2: One-Click Attacks, Skills & Quick Actions -->
    <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
      <template v-if="evaluatedAttacks.length > 0">
        <button
          v-for="item in evaluatedAttacks"
          :key="item.attack.id || item.attack.name"
          type="button"
          :disabled="isBusy"
          class="shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded border text-left transition-colors disabled:opacity-50"
          :class="selectedTarget
            ? 'bg-zinc-900 border-zinc-700 hover:border-rose-500/80 hover:bg-zinc-800/90'
            : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'"
          :title="item.evaluated.appliedSources.length ? `Modificadores: ${item.evaluated.appliedSources.join(', ')}` : item.attack.notes || item.attack.name"
          @click="triggerAttack(item.attack, item.evaluated)"
        >
          <UIcon
            :name="item.attack.isMagic ? 'i-heroicons-sparkles' : item.attack.attackForm === 'distancia' ? 'i-heroicons-arrow-up-right' : 'i-heroicons-bolt'"
            class="w-3.5 h-3.5 shrink-0"
            :class="item.attack.isMagic ? 'text-sky-400' : 'text-rose-400'"
          />
          <div class="leading-tight">
            <div class="text-xs font-semibold text-zinc-100 max-w-[130px] truncate">
              {{ item.attack.name }}
            </div>
            <div class="text-[10px] font-mono tabular-nums text-zinc-400 flex items-center gap-1.5">
              <span class="text-emerald-400">
                {{ item.evaluated.totalAttackBonus >= 0 ? '+' : '' }}{{ item.evaluated.totalAttackBonus }}
              </span>
              <span v-if="item.evaluated.totalDamageFormula" class="text-rose-300">
                {{ item.evaluated.totalDamageFormula }}
              </span>
            </div>
          </div>
        </button>
      </template>

      <div
        v-else
        class="text-xs font-mono text-zinc-500 flex items-center gap-2 py-1"
      >
        <span>Sin ataques cargados en tu personaje.</span>
        <button
          type="button"
          class="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-rose-500"
          @click="triggerQuickStrike"
        >
          Golpe Desarmado (+2 · 1d4+2)
        </button>
      </div>

      <!-- Quick d20 Roll Button right on action bar -->
      <button
        type="button"
        class="ml-auto shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-zinc-800 bg-zinc-900 hover:border-amber-500/70 text-xs font-mono text-amber-300 transition-colors"
        @click="$emit('quickD20', manualRollMode)"
      >
        <UIcon name="i-heroicons-cube" class="w-3.5 h-3.5" />
        <span>1d20</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RollMode, VttBattleParticipant, VttBattleState } from '~/types/vtt'
import { evaluateAttack } from '~/utils/modifierGraph'
import { feetToMeters, formatMeters, resolveEffectiveRollMode } from '~/utils/combatEngine'

interface Props {
  isDm: boolean
  character: any | null
  battleState: VttBattleState | null
  myParticipant: VttBattleParticipant | null
  selectedTarget: VttBattleParticipant | null
  isMyTurn: boolean
  isBusy: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  executeAttack: [payload: any]
  rollOwnInitiative: []
  joinBattle: []
  endTurn: []
  clearTarget: []
  adjustSelfHp: [payload: { damage?: number; healing?: number }]
  openSelfConditions: []
  removeSelfCondition: [conditionId: string]
  quickD20: [mode: RollMode]
}>()

const manualRollMode = ref<RollMode>('normal')

const rollModes: Array<{ label: string; value: RollMode; activeClass: string }> = [
  { label: 'Norm', value: 'normal', activeClass: 'bg-zinc-800 text-zinc-100 font-semibold' },
  { label: 'Vent', value: 'advantage', activeClass: 'bg-emerald-950 text-emerald-300 font-semibold' },
  { label: 'Desv', value: 'disadvantage', activeClass: 'bg-amber-950 text-amber-300 font-semibold' }
]

const characterDisplayName = computed(() =>
  props.character?.characterName || props.character?.name || props.myParticipant?.name || 'Jugador'
)

const currentHp = computed(() =>
  props.myParticipant?.hitPoints?.current ?? props.character?.currentHp ?? props.character?.hitPoints ?? 10
)

const maxHp = computed(() =>
  props.myParticipant?.hitPoints?.max ?? props.character?.maxHp ?? props.character?.maxHitPoints ?? 10
)

const tempHp = computed(() =>
  props.myParticipant?.hitPoints?.temp ?? props.character?.tempHp ?? 0
)

const armorClass = computed(() =>
  props.myParticipant?.armorClass ?? props.character?.armorClass ?? 10
)

const speed = computed(() =>
  props.myParticipant?.speed ?? props.character?.speed ?? 30
)

const speedMetersLabel = computed(() => formatMeters(feetToMeters(speed.value)))

const hpTextClass = computed(() => {
  const pct = maxHp.value > 0 ? (currentHp.value / maxHp.value) * 100 : 100
  if (pct <= 25) return 'text-rose-400'
  if (pct <= 55) return 'text-amber-400'
  return 'text-emerald-400'
})

const characterModifiers = computed(() => {
  const notes = props.character?.notes
  if (!notes) return []
  const parsed = typeof notes === 'string' ? (() => { try { return JSON.parse(notes) } catch { return {} } })() : notes
  return Array.isArray(parsed?.modifierGraph?.modifiers) ? parsed.modifierGraph.modifiers : []
})

const equippedItemIds = computed<string[]>(() => {
  const inv = props.character?.inventory || []
  return inv.filter((i: any) => i.equipped).flatMap((i: any) => [i.id, i.name].filter(Boolean))
})

const evaluatedAttacks = computed(() => {
  const attacks = props.character?.attacks || []
  return attacks.map((attack: any) => {
    const damageStr = attack.damage || (attack.damageDice ? `${attack.damageDice}${attack.damageBonus ? (attack.damageBonus >= 0 ? `+${attack.damageBonus}` : attack.damageBonus) : ''}` : '')
    const evaluated = evaluateAttack(
      {
        id: attack.id,
        name: attack.name,
        attackBonus: attack.attackBonus ?? 0,
        damage: damageStr,
        damageType: attack.damageType,
        attackCategory: attack.attackCategory,
        attackForm: attack.attackForm,
        type: attack.type
      },
      characterModifiers.value,
      equippedItemIds.value
    )
    return { attack: { ...attack, damage: damageStr }, evaluated }
  })
})

const effectiveModePreview = computed(() =>
  resolveEffectiveRollMode(
    manualRollMode.value,
    props.myParticipant?.conditions || [],
    props.selectedTarget?.conditions || [],
    'melee'
  )
)

function triggerAttack(attack: any, evaluated: any) {
  emit('executeAttack', {
    attackerId: props.myParticipant?.id,
    attackerName: characterDisplayName.value,
    characterId: props.character?.id,
    attackName: attack.name,
    attackBonus: attack.attackBonus ?? 0,
    damageFormula: attack.damage || '',
    damageType: attack.damageType || 'cortante',
    attackCategory: attack.attackCategory || 'arma',
    attackForm: attack.attackForm || 'melee',
    attackType: attack.type || 'attack',
    autoHit: attack.attackBonus === null || attack.attackBonus === undefined ? (attack.type === 'skill' && !attack.attackBonus) : false,
    characterModifiers: characterModifiers.value,
    equippedItemIds: equippedItemIds.value,
    manualRollMode: manualRollMode.value,
    targetId: props.selectedTarget?.id || null
  })
}

function triggerQuickStrike() {
  emit('executeAttack', {
    attackerId: props.myParticipant?.id,
    attackerName: characterDisplayName.value,
    characterId: props.character?.id,
    attackName: 'Golpe Desarmado',
    attackBonus: 2,
    damageFormula: '1d4+2',
    damageType: 'contundente',
    attackForm: 'melee',
    manualRollMode: manualRollMode.value,
    targetId: props.selectedTarget?.id || null
  })
}
</script>
