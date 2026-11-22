<template>
  <Transition name="fade-slide">
    <div
      v-if="visible && roll"
      class="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center p-4"
    >
      <div
        class="pointer-events-auto w-full max-w-4xl rounded-md border bg-zinc-950/92 backdrop-blur-md shadow-2xl overflow-hidden"
        :class="frameBorderClass"
      >
        <!-- Header Bar: Who rolled + Action + Dice Count Summary + Active Skin Badge -->
        <div class="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/80">
          <div class="min-w-0 flex items-center gap-2.5">
            <span class="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-100 truncate">
              {{ roll.userName }}
            </span>
            <span class="text-xs text-zinc-300 truncate font-medium">
              {{ roll.description }}
            </span>
            <span class="hidden sm:inline-flex px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 font-mono text-[11px] text-zinc-400">
              {{ diceCountLabel }}
            </span>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
              class="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-zinc-800 bg-zinc-950 text-[10px] font-mono text-zinc-300"
            >
              <span class="w-2.5 h-2.5 rounded-full border border-zinc-700" :style="{ background: activeSkinDef.swatchCss }" />
              {{ activeSkinDef.shortName }}
            </span>
            <button
              type="button"
              class="inline-flex items-center justify-center w-7 h-7 aspect-square shrink-0 p-0 leading-none rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              title="Cerrar"
              aria-label="Cerrar"
              @click="dismiss"
            >
              <UIcon name="i-heroicons-x-mark" class="w-4 h-4 block shrink-0" />
            </button>
          </div>
        </div>

        <!-- Three.js 3D Dice Stage -->
        <div class="bg-zinc-950/75 border-b border-zinc-800/80">
          <ClientOnly>
            <DiceStage3D
              :dice="normalizedDice"
              :skin="resolvedSkin"
              :roll-key="`${roll.id}_${resolvedSkin}`"
            />
          </ClientOnly>
        </div>

        <!-- Telemetry & Combat Outcome Footer -->
        <div class="px-4 py-3 bg-zinc-900/90 space-y-2">
          <!-- Compact per-die breakdown chips (kept cleanly below the 3D canvas, never covering dice!) -->
          <div v-if="normalizedDice.length > 0" class="flex flex-wrap items-center gap-1 font-mono text-[11px] tabular-nums">
            <span
              v-for="die in normalizedDice"
              :key="die.id"
              class="px-1.5 py-0.5 rounded border"
              :class="!die.kept
                ? 'bg-zinc-950 border-zinc-800 text-zinc-500 line-through'
                : die.isCritSuccess
                  ? 'bg-emerald-950/70 border-emerald-600 text-emerald-300 font-bold'
                  : die.isCritFailure
                    ? 'bg-rose-950/70 border-rose-600 text-rose-300 font-bold'
                    : die.role === 'damage'
                      ? 'bg-rose-950/40 border-rose-800/70 text-rose-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-200'"
            >
              {{ die.type }}:{{ die.result }}
            </span>
          </div>

          <!-- Roll Mode / Advantage / Disadvantage / Debuffs chips -->
          <div
            v-if="showModifiersRow"
            class="flex flex-wrap items-center gap-1.5 text-[11px] font-mono"
          >
            <span
              v-if="effectiveRollMode === 'advantage'"
              class="px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-700/60 text-emerald-300"
            >
              VENTAJA
            </span>
            <span
              v-else-if="effectiveRollMode === 'disadvantage'"
              class="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-700/60 text-amber-300"
            >
              DESVENTAJA
            </span>
            <span
              v-else-if="advantageSources.length > 0 && disadvantageSources.length > 0"
              class="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300"
            >
              VENT + DESV = NORMAL
            </span>

            <span
              v-for="src in advantageSources"
              :key="`adv_${src}`"
              class="px-1.5 py-0.5 rounded bg-emerald-950/40 border border-emerald-900/60 text-emerald-400"
            >
              + {{ src }}
            </span>
            <span
              v-for="src in disadvantageSources"
              :key="`dis_${src}`"
              class="px-1.5 py-0.5 rounded bg-amber-950/40 border border-amber-900/60 text-amber-400"
            >
              - {{ src }}
            </span>
            <span
              v-for="cond in appliedConditions"
              :key="`cond_${cond}`"
              class="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300"
            >
              {{ cond }}
            </span>
          </div>

          <!-- Combat Hit / Damage Summary OR Standard Total -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0 flex-1 space-y-0.5">
              <div
                v-for="(line, i) in breakdownLines"
                :key="i"
                class="text-[11px] font-mono text-zinc-400 truncate"
              >
                {{ line }}
              </div>
            </div>

            <div class="flex items-center gap-3 shrink-0 font-mono tabular-nums">
              <template v-if="roll.combatContext">
                <div v-if="roll.combatContext.attackTotal !== undefined" class="text-right">
                  <div class="text-[10px] uppercase tracking-wider text-zinc-500">
                    Impacto{{ roll.combatContext.targetAc ? ` vs CA ${roll.combatContext.targetAc}` : '' }}
                  </div>
                  <div class="flex items-center gap-2 justify-end">
                    <span class="text-2xl font-bold text-zinc-50">
                      {{ roll.combatContext.attackTotal }}
                    </span>
                    <span
                      class="px-2 py-0.5 rounded text-xs font-bold uppercase border"
                      :class="hitOutcomeClass"
                    >
                      {{ hitOutcomeLabel }}
                    </span>
                  </div>
                </div>

                <div
                  v-if="roll.combatContext.damageTotal > 0"
                  class="pl-3 border-l border-zinc-800 text-right"
                >
                  <div class="text-[10px] uppercase tracking-wider text-rose-400">
                    Daño {{ roll.combatContext.damageApplied > 0 ? 'Aplicado' : 'Calculado' }}
                  </div>
                  <div class="text-2xl font-bold text-rose-400 leading-none">
                    {{ roll.combatContext.damageTotal }}
                  </div>
                  <div class="text-[10px] text-zinc-400 mt-0.5">
                    {{ roll.combatContext.damageByType.map(d => `${d.finalAmount} ${d.damageType}`).join(' + ') }}
                  </div>
                </div>
              </template>

              <template v-else>
                <div class="text-right">
                  <div class="text-[10px] uppercase tracking-wider text-zinc-500">Total</div>
                  <div
                    class="text-3xl font-bold leading-none"
                    :class="roll.isCritical ? (roll.criticalType === 'success' ? 'text-emerald-400' : 'text-rose-400') : 'text-zinc-50'"
                  >
                    {{ roll.total }}
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import type { DiceSkinId, IndividualDieRoll, VttDiceRollEvent } from '~/types/vtt'
import { normalizeDieType } from '~/utils/diceFormula'
import { DEFAULT_DICE_SKIN, getDiceSkinById } from '~/utils/diceSkins'
import DiceStage3D from './DiceStage3D.vue'

interface Props {
  roll: VttDiceRollEvent | null
  defaultSkin: DiceSkinId
}

const props = defineProps<Props>()

const visible = ref(false)
let hideTimer: ReturnType<typeof setTimeout> | null = null

const resolvedSkin = computed<DiceSkinId>(() =>
  props.roll?.diceSkin || props.defaultSkin || DEFAULT_DICE_SKIN
)

const activeSkinDef = computed(() => getDiceSkinById(resolvedSkin.value))

const normalizedDice = computed<IndividualDieRoll[]>(() => {
  if (!props.roll) return []
  if (props.roll.animatedDice && props.roll.animatedDice.length > 0) {
    return props.roll.animatedDice
  }

  const results = props.roll.diceResults || []
  if (results.length > 0) {
    return results.map((r, idx) => {
      const sides = parseInt(String(r.type).replace(/[^\d]/g, ''), 10) || 20
      return {
        id: `d_${props.roll!.id}_${idx}`,
        type: normalizeDieType(sides),
        sides,
        result: r.result,
        kept: r.isSelectedDie !== false,
        role: 'generic',
        isCritSuccess: sides === 20 && r.result === 20,
        isCritFailure: sides === 20 && r.result === 1
      }
    })
  }

  return []
})

const diceCountLabel = computed(() => {
  const counts = new Map<string, number>()
  for (const d of normalizedDice.value) {
    counts.set(d.type, (counts.get(d.type) || 0) + 1)
  }
  const parts = Array.from(counts.entries()).map(([type, c]) => `${c}${type}`)
  const totalCount = normalizedDice.value.length
  return `${totalCount} ${totalCount === 1 ? 'dado' : 'dados'} (${parts.join(' + ')})`
})

const effectiveRollMode = computed(() => {
  return props.roll?.combatContext?.effectiveRollMode || props.roll?.rollType || 'normal'
})

const advantageSources = computed(() => {
  return props.roll?.combatContext?.advantageSources || props.roll?.advantageSources || []
})

const disadvantageSources = computed(() => {
  return props.roll?.combatContext?.disadvantageSources || props.roll?.disadvantageSources || []
})

const appliedConditions = computed(() => {
  return props.roll?.combatContext?.appliedConditions || props.roll?.appliedConditions || []
})

const showModifiersRow = computed(() => {
  return (
    effectiveRollMode.value !== 'normal' ||
    advantageSources.value.length > 0 ||
    disadvantageSources.value.length > 0 ||
    appliedConditions.value.length > 0
  )
})

const breakdownLines = computed(() => {
  if (props.roll?.combatContext?.breakdown?.length) {
    return props.roll.combatContext.breakdown.slice(0, 4)
  }
  return (props.roll?.details || []).map(String).slice(0, 3)
})

const frameBorderClass = computed(() => {
  const outcome = props.roll?.combatContext?.hitOutcome
  if (outcome === 'crit_hit' || props.roll?.criticalType === 'success') {
    return 'border-emerald-500/80'
  }
  if (outcome === 'crit_miss' || props.roll?.criticalType === 'failure') {
    return 'border-rose-500/80'
  }
  if (outcome === 'hit') return 'border-sky-500/70'
  return 'border-zinc-700'
})

const hitOutcomeLabel = computed(() => {
  switch (props.roll?.combatContext?.hitOutcome) {
    case 'crit_hit': return 'CRÍTICO'
    case 'hit': return 'IMPACTA'
    case 'miss': return 'FALLA'
    case 'crit_miss': return 'PIFIA'
    default: return 'AUTO'
  }
})

const hitOutcomeClass = computed(() => {
  switch (props.roll?.combatContext?.hitOutcome) {
    case 'crit_hit': return 'bg-emerald-950 border-emerald-500 text-emerald-300'
    case 'hit': return 'bg-sky-950 border-sky-500 text-sky-300'
    case 'miss': return 'bg-zinc-900 border-zinc-700 text-zinc-400'
    case 'crit_miss': return 'bg-rose-950 border-rose-500 text-rose-300'
    default: return 'bg-zinc-800 border-zinc-600 text-zinc-200'
  }
})

function dismiss() {
  visible.value = false
  if (hideTimer) clearTimeout(hideTimer)
}

watch(
  () => props.roll?.id,
  (newId) => {
    if (!newId) return
    visible.value = true
    if (hideTimer) clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
      visible.value = false
    }, 6500)
  }
)

onBeforeUnmount(() => {
  if (hideTimer) clearTimeout(hideTimer)
})
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}
</style>
