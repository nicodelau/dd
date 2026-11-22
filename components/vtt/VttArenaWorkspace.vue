<template>
  <div class="h-screen w-screen overflow-hidden bg-[#070609] text-zinc-100 flex flex-col">
    <!-- Top Tactical Bar (h-12) -->
    <header class="h-12 shrink-0 border-b border-zinc-800/85 bg-[#070609]/95 backdrop-blur-md px-3 flex items-center justify-between gap-2 z-30">
      <!-- Left: Brand / Room Code / Active Scene / Turn Pill -->
      <div class="flex items-center gap-2 min-w-0">
        <NuxtLink
          to="/"
          class="text-zinc-400 hover:text-zinc-100 p-1 rounded hover:bg-zinc-900 transition-colors"
          title="Volver al Inicio"
        >
          <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
        </NuxtLink>

        <NuxtLink
          to="/cronicas"
          class="hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-800/90 bg-zinc-950 hover:border-amber-500/60 font-mono text-[10px] uppercase tracking-wider text-amber-300/90 transition-colors"
          title="Abrir Crónicas de Pilotes"
        >
          <UIcon name="i-heroicons-book-open" class="w-3.5 h-3.5" />
          <span>Crónicas</span>
        </NuxtLink>

        <!-- Room Code Copy Pill -->
        <button
          type="button"
          class="flex items-center gap-1.5 px-2 py-1 rounded border border-zinc-800 bg-zinc-900/80 hover:border-amber-500/60 font-mono text-xs text-zinc-200 transition-colors"
          title="Copiar código de sala"
          @click="$emit('copyRoomCode')"
        >
          <span
            class="w-2 h-2 rounded-full"
            :class="isConnected ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'"
          />
          <span class="font-bold tracking-wider">{{ roomCode }}</span>
          <UIcon name="i-heroicons-clipboard-document" class="w-3.5 h-3.5 text-zinc-500" />
        </button>

        <!-- Role Badge -->
        <span
          class="hidden sm:inline-flex px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase border"
          :class="isDm ? 'bg-rose-950/60 border-rose-700/70 text-rose-300' : 'bg-sky-950/60 border-sky-700/70 text-sky-300'"
        >
          {{ isDm ? 'DM' : 'Jugador' }}
        </span>

        <!-- Active Scene Pill -->
        <button
          v-if="arena.activeScene.value"
          type="button"
          class="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded border border-zinc-800 bg-zinc-900/60 text-xs text-zinc-200 hover:border-amber-500/60 max-w-[190px] truncate transition-colors"
          :title="isDm ? 'Configurar escena actual' : arena.activeScene.value.name"
          @click="isDm && openSceneModal('edit')"
        >
          <UIcon name="i-heroicons-map" class="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span class="font-display truncate">{{ arena.activeScene.value.name }}</span>
        </button>

        <!-- Active Turn Indicator -->
        <div
          v-if="arena.battleState.value?.isActive && arena.currentTurnParticipant.value"
          class="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded border text-xs font-mono"
          :class="arena.isMyTurn.value
            ? 'bg-emerald-950/50 border-emerald-500/70 text-emerald-200'
            : 'bg-amber-950/40 border-amber-600/60 text-amber-200'"
        >
          <span>R{{ arena.battleState.value.round }}</span>
          <span class="text-zinc-500">·</span>
          <span class="font-sans font-semibold truncate max-w-[140px]">
            {{ arena.isMyTurn.value ? '¡Tu turno!' : `Turno: ${arena.currentTurnParticipant.value.name}` }}
          </span>
        </div>
      </div>

      <!-- Right: YouTube Music Mini-Player + Handouts + 3D/2D Dice Switcher + Dock Toggle + Leave -->
      <div class="flex items-center gap-2 shrink-0">
        <!-- Real Synchronized YouTube Audio Engine -->
        <YouTubeAudioEngine
          :music-state="arena.musicState.value"
          :is-dm="isDm"
          @control="handleMusicControl"
        />

        <!-- DM Handouts Trigger OR Player Re-open Active Handout -->
        <button
          v-if="isDm"
          type="button"
          class="flex items-center gap-1 px-2 py-1 rounded border border-zinc-800 bg-zinc-900 hover:border-zinc-700 text-xs text-zinc-200"
          title="Mostrar imágenes / handouts a todos los jugadores"
          @click="showHandoutManager = true"
        >
          <UIcon name="i-heroicons-photo" class="w-3.5 h-3.5 text-rose-400" />
          <span class="hidden xl:inline">Imágenes</span>
        </button>
        <button
          v-else-if="arena.activeHandout.value"
          type="button"
          class="flex items-center gap-1 px-2 py-1 rounded border border-zinc-800 bg-zinc-900 hover:border-rose-500/70 text-xs text-zinc-200"
          title="Ver la última imagen compartida por el DM"
          @click="arena.reopenActiveHandout"
        >
          <UIcon name="i-heroicons-photo" class="w-3.5 h-3.5 text-rose-400" />
          <span class="hidden xl:inline">Ver Imagen</span>
        </button>

        <!-- 3D Dice Skin Configurator + Test Trigger -->
        <div class="flex items-center rounded border border-zinc-800 bg-zinc-900 p-0.5 text-[11px] font-mono">
          <button
            type="button"
            class="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-zinc-800 text-zinc-200 transition-colors"
            title="Configurar aspecto de tus dados 3D"
            @click="showDiceSkinModal = true"
          >
            <span
              class="w-3 h-3 rounded-full border border-zinc-600 shrink-0"
              :style="{ background: currentDiceSkinDef.swatchCss }"
            />
            <span class="hidden sm:inline max-w-[96px] truncate">{{ currentDiceSkinDef.shortName }}</span>
          </button>
          <button
            type="button"
            class="px-1.5 py-0.5 border-l border-zinc-800 text-amber-300 hover:text-amber-200"
            title="Probar tirada de dados 3D"
            @click="triggerDemoDiceRoll"
          >
            Test
          </button>
        </div>

        <!-- Toggle Right Dock -->
        <button
          type="button"
          class="p-1.5 rounded border border-zinc-800 bg-zinc-900 hover:border-zinc-700 text-zinc-300"
          :title="isDockOpen ? 'Ocultar panel derecho' : 'Mostrar panel derecho'"
          @click="isDockOpen = !isDockOpen"
        >
          <UIcon :name="isDockOpen ? 'i-heroicons-chevron-double-right' : 'i-heroicons-chevron-double-left'" class="w-4 h-4" />
        </button>

        <!-- Leave Room -->
        <button
          type="button"
          class="p-1.5 rounded border border-zinc-800 bg-zinc-900 hover:border-rose-700 text-rose-400 hover:text-rose-300"
          title="Salir de la sala"
          @click="$emit('leaveRoom')"
        >
          <UIcon name="i-heroicons-arrow-right-on-rectangle" class="w-4 h-4" />
        </button>
      </div>
    </header>

    <!-- Main Workbench Area -->
    <div class="flex-1 min-h-0 flex overflow-hidden">
      <!-- Left Owlbear-Style Tool Rail -->
      <MapToolRail
        v-model:active-tool="arena.activeTool.value"
        :is-dm="isDm"
        :draw-color="arena.drawColor.value"
        :aoe-color="arena.aoeColor.value"
        @update-color="handleUpdateColor"
        @open-scene-config="openSceneModal('edit')"
        @open-add-enemy="showAddEnemyModal = true"
      />

      <!-- Center: Tactical Map + Floating Dice Overlay + Bottom Player Action Bar -->
      <div class="flex-1 min-w-0 flex flex-col relative overflow-hidden">
        <div class="flex-1 min-h-0 relative flex">
          <TacticalMapCanvas
            :scene="arena.activeScene.value"
            :battle-state="arena.battleState.value"
            :room-users="arena.roomUsers.value"
            :focus-point="arena.focusPointRequest.value"
            :active-tool="arena.activeTool.value"
            :is-dm="isDm"
            :current-user-id="userId"
            :selected-target-id="arena.selectedTargetId.value"
            :draw-color="arena.drawColor.value"
            :draw-width="arena.drawWidth.value"
            :aoe-color="arena.aoeColor.value"
            :pings="arena.pings.value"
            @select-target="arena.selectedTargetId.value = $event"
            @token-drag="arena.emitTokenDrag"
            @token-move="arena.commitTokenMove"
            @toggle-grid-snap="handleToggleGridSnap"
            @add-fog-shape="arena.addFogShape"
            @reset-fog="arena.resetFog"
            @add-drawing="arena.addDrawingStroke"
            @remove-drawing="arena.removeDrawingStroke"
            @clear-drawings="arena.clearDrawings"
            @add-template="arena.addAoETemplate"
            @remove-template="arena.removeAoETemplate"
            @clear-templates="arena.clearAoETemplates"
            @ping="arena.sendMapPing"
          />

          <!-- Synchronized 3D Three.js Dice Animation Overlay -->
          <DiceAnimationOverlay
            :roll="arena.activeDiceRoll.value"
            :default-skin="arena.diceSkin.value"
          />
        </div>

        <!-- Bottom Player Autonomous Combat Bar -->
        <PlayerActionBar
          :is-dm="isDm"
          :character="activeCharacter"
          :battle-state="arena.battleState.value"
          :my-participant="arena.myParticipant.value"
          :selected-target="arena.selectedTarget.value"
          :is-my-turn="arena.isMyTurn.value"
          :is-busy="arena.isBusy.value"
          @execute-attack="handleExecuteAttack"
          @roll-own-initiative="arena.battleAction('roll_initiative', { participantId: arena.myParticipant.value?.id })"
          @join-battle="handlePlayerJoinBattle"
          @end-turn="arena.battleAction('next_turn')"
          @clear-target="arena.selectedTargetId.value = null"
          @adjust-self-hp="arena.battleAction('adjust_hp', { targetId: arena.myParticipant.value?.id, ...$event })"
          @open-self-conditions="arena.myParticipant.value && openConditionPicker(arena.myParticipant.value)"
          @remove-self-condition="arena.myParticipant.value && arena.removeCondition(arena.myParticipant.value.id, $event)"
          @quick-d20="handleQuickD20"
        />
      </div>

      <!-- Right Collapsible Tactical Dock -->
      <CombatControlDock
        v-if="isDockOpen"
        :is-dm="isDm"
        :current-user-id="userId"
        :room-users="arena.roomUsers.value"
        :active-scene="arena.activeScene.value"
        :battle-state="arena.battleState.value"
        :selected-target-id="arena.selectedTargetId.value"
        :selected-target="arena.selectedTarget.value"
        :active-character="activeCharacter"
        :user-characters="userCharacters"
        :roll-history="rollHistory"
        :music-state="arena.musicState.value"
        :scenes="arena.scenes.value"
        :is-busy="arena.isBusy.value"
        @select-target="arena.selectedTargetId.value = $event"
        @select-character="$emit('selectCharacter', $event)"
        @focus-token="arena.focusOnToken"
        @sync-players-to-map="handleSyncPlayersToMap"
        @battle-action="arena.battleAction"
        @execute-dm-attack="handleExecuteAttack"
        @open-add-enemy="showAddEnemyModal = true"
        @open-conditions="openConditionPicker"
        @roll-ability="(label, mod) => handleRollCheck('Prueba', label, mod)"
        @roll-save="(label, mod) => handleRollCheck('Salvación', label, mod)"
        @roll-skill="(name, mod) => handleRollCheck('Habilidad', name, mod)"
        @roll-custom-dice="handleRollCustomDice"
        @clear-history="$emit('clearHistory')"
        @import-you-tube="handleImportYouTube"
        @music-control="handleMusicControl"
        @create-scene="openSceneModal('create')"
        @edit-active-scene="openSceneModal('edit')"
        @activate-scene="arena.activateScene"
        @delete-scene="arena.deleteScene"
        @load-pilotes-pack="handleLoadPilotesPack"
        @spawn-scenario-encounter="handleSpawnScenarioEncounter"
      />
    </div>

    <!-- DM & Tactical Modals -->
    <AddEnemyModal
      v-model="showAddEnemyModal"
      @add-enemy="arena.battleAction('add_enemy', $event)"
    />

    <ConditionPickerModal
      v-model="showConditionModal"
      :target-id="conditionTarget?.id || null"
      :target-name="conditionTarget?.name || ''"
      @apply="(targetId, payload) => arena.addCondition(targetId, payload)"
    />

    <SceneConfigModal
      v-model="showSceneModal"
      :mode="sceneModalMode"
      :scene="arena.activeScene.value"
      :upload-fn="arena.uploadImageFile"
      @save="handleSaveScene"
    />

    <HandoutManagerModal
      v-model="showHandoutManager"
      :handouts="arena.handouts.value"
      :active-handout="arena.activeHandout.value"
      :upload-fn="arena.uploadImageFile"
      @add-handout="arena.addAndShowHandout"
      @show-handout="arena.showHandout"
      @hide-all="arena.hideHandoutForAll"
      @delete-handout="arena.deleteHandout"
    />

    <!-- 3D Dice Skin Picker Modal -->
    <DiceSkinPickerModal
      v-model="showDiceSkinModal"
      :model-skin="arena.diceSkin.value"
      @select-skin="arena.setDiceSkin"
      @preview-roll="triggerDemoDiceRoll"
    />

    <!-- Global DM Handout Lightbox for All Players -->
    <HandoutLightbox
      :handout="arena.visibleHandoutToShow.value"
      :is-dm="isDm"
      @close-local="arena.dismissHandoutLocally"
      @hide-for-all="arena.hideHandoutForAll"
    />
  </div>
</template>

<script setup lang="ts">
import type { DiceRoll } from '~/types/dice'
import type { DieType, IndividualDieRoll, RollMode, VttBattleParticipant, VttDiceRollEvent } from '~/types/vtt'
import { useVttArena } from '~/composables/useVttArena'
import { rollDie } from '~/utils/diceFormula'
import { getDiceSkinById } from '~/utils/diceSkins'
import MapToolRail from './MapToolRail.vue'
import TacticalMapCanvas from './TacticalMapCanvas.vue'
import PlayerActionBar from './PlayerActionBar.vue'
import CombatControlDock from './CombatControlDock.vue'
import DiceAnimationOverlay from './DiceAnimationOverlay.vue'
import DiceSkinPickerModal from './DiceSkinPickerModal.vue'
import YouTubeAudioEngine from './YouTubeAudioEngine.vue'
import HandoutLightbox from './HandoutLightbox.vue'
import HandoutManagerModal from './HandoutManagerModal.vue'
import AddEnemyModal from './AddEnemyModal.vue'
import ConditionPickerModal from './ConditionPickerModal.vue'
import SceneConfigModal from './SceneConfigModal.vue'

interface Props {
  roomCode: string
  userRole: 'DM' | 'Player'
  userId: string
  userName: string
  isConnected: boolean
  activeCharacter: any | null
  userCharacters: any[]
  rollHistory: readonly DiceRoll[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  copyRoomCode: []
  leaveRoom: []
  selectCharacter: [characterId: string]
  sendDiceRoll: [payload: any]
  clearHistory: []
}>()

const toast = useToast()

const roomCodeRef = computed(() => props.roomCode)
const userRoleRef = computed(() => props.userRole)
const userIdRef = computed(() => props.userId)
const isDm = computed(() => props.userRole === 'DM')

const arena = useVttArena(roomCodeRef, userRoleRef, userIdRef)

const isDockOpen = ref(true)
const showAddEnemyModal = ref(false)
const showConditionModal = ref(false)
const conditionTarget = ref<VttBattleParticipant | null>(null)
const showSceneModal = ref(false)
const sceneModalMode = ref<'create' | 'edit'>('edit')
const showHandoutManager = ref(false)
const showDiceSkinModal = ref(false)

const currentDiceSkinDef = computed(() => getDiceSkinById(arena.diceSkin.value))

/**
 * Authoritative name displayed when rolling dice:
 * - For DM: always uses the DM's own name (never accidentally falls back to a player's character like Sieghart).
 * - For Player: uses their active assigned character name, falling back to their username.
 */
const effectiveRollerName = computed(() => {
  if (isDm.value) return props.userName || 'DM'
  return props.activeCharacter?.characterName || props.activeCharacter?.name || props.userName || 'Jugador'
})

// Keep the player's tactical map token synced with their active character's name & portrait
watch(
  [() => props.activeCharacter, () => props.isConnected, isDm],
  ([char, connected, dm]) => {
    if (!connected || dm || !char) return
    const charName = char.characterName || char.name
    if (charName) {
      arena.syncPlayerCharacter(charName, char.avatar || undefined)
    }
  },
  { immediate: true }
)

async function handleSyncPlayersToMap(targetUserId?: string) {
  try {
    await arena.syncPlayersToMap(targetUserId)
    toast.add({
      title: 'Jugadores ubicados en el mapa',
      description: 'Las fichas de los jugadores de la sala ya están visibles en la escena actual.',
      color: 'sky'
    })
  } catch (err: any) {
    toast.add({ title: 'Error', description: err?.data?.statusMessage || err?.message, color: 'rose' })
  }
}

async function handleToggleGridSnap(snap: boolean) {
  if (!isDm.value) return
  try {
    await arena.updateActiveScene({ grid: { snap } })
  } catch (err: any) {
    toast.add({ title: 'Error', description: err?.data?.statusMessage || err?.message, color: 'rose' })
  }
}

function openSceneModal(mode: 'create' | 'edit') {
  sceneModalMode.value = mode
  showSceneModal.value = true
}

function openConditionPicker(participant: VttBattleParticipant) {
  conditionTarget.value = participant
  showConditionModal.value = true
}

function handleUpdateColor(color: string) {
  if (arena.activeTool.value === 'draw') {
    arena.drawColor.value = color
  } else {
    arena.aoeColor.value = color
  }
}

async function handleSaveScene(mode: 'create' | 'edit', payload: any) {
  try {
    if (mode === 'create') {
      await arena.createScene(payload)
      toast.add({ title: 'Escena creada', description: payload.name, color: 'emerald' })
    } else {
      await arena.updateActiveScene(payload)
      toast.add({ title: 'Escena actualizada', description: payload.name, color: 'sky' })
    }
  } catch (err: any) {
    toast.add({ title: 'Error', description: err?.data?.statusMessage || err?.message, color: 'rose' })
  }
}

async function handleLoadPilotesPack() {
  try {
    const res = await arena.loadPilotesPack() as any
    toast.add({
      title: 'Escenarios de Pilotes cargados',
      description: `${res.count} escenas disponibles (Palermo, Opus, Puerto, Lafe, Castillo y Mapa General)`,
      color: 'emerald'
    })
  } catch (err: any) {
    toast.add({ title: 'Error', description: err?.data?.statusMessage || err?.message, color: 'rose' })
  }
}

async function handleSpawnScenarioEncounter() {
  try {
    const res = await arena.spawnScenarioEncounter() as any
    toast.add({
      title: 'Encuentro cargado en el mapa',
      description: `Se agregaron ${res.spawned} enemigos temáticos listos para combatir`,
      color: 'rose'
    })
  } catch (err: any) {
    toast.add({ title: 'Atención', description: err?.data?.statusMessage || err?.message, color: 'amber' })
  }
}

async function handleExecuteAttack(payload: any) {
  await arena.executeAttack(payload)
}

async function handlePlayerJoinBattle() {
  const c = props.activeCharacter
  await arena.battleAction('add_player', {
    userId: props.userId,
    name: c?.characterName || c?.name || props.userName,
    characterId: c?.id,
    avatar: c?.avatar,
    hpCurrent: c?.currentHp ?? c?.hitPoints ?? 20,
    hpMax: c?.maxHp ?? c?.maxHitPoints ?? 20,
    tempHp: c?.tempHp ?? 0,
    armorClass: c?.armorClass ?? 12,
    initiative: c?.initiative ?? Math.floor(((c?.dexterity || 10) - 10) / 2),
    speed: c?.speed ?? 30
  })
}

async function handleImportYouTube(url: string, replaceQueue: boolean) {
  try {
    const res = await arena.importYouTubeMusic(url, { replaceQueue, playImmediately: true }) as any
    toast.add({
      title: 'Música importada',
      description: `${res.addedCount} ${res.addedCount === 1 ? 'track añadido' : 'tracks añadidos'} y sincronizados`,
      color: 'emerald'
    })
  } catch (err: any) {
    toast.add({
      title: 'Error importando YouTube',
      description: err?.data?.statusMessage || err?.message || 'Verificá el link de YouTube',
      color: 'rose'
    })
  }
}

async function handleMusicControl(payload: Record<string, any>) {
  try {
    await arena.controlMusic(payload)
  } catch (err: any) {
    toast.add({ title: 'Error música', description: err?.data?.statusMessage || err?.message, color: 'rose' })
  }
}

function buildManualRollAndEmit(
  dicePool: Partial<Record<DieType, number>>,
  modifier: number,
  rollMode: RollMode,
  description: string,
  rollerNameOverride?: string
) {
  const sidesMap: Record<DieType, number> = { d4: 4, d6: 6, d8: 8, d10: 10, d12: 12, d20: 20, d100: 100 }
  const animatedDice: IndividualDieRoll[] = []
  const diceRolled: { type: string; count: number; results: number[] }[] = []
  const diceResults: any[] = []
  let sum = 0

  for (const [typeKey, count] of Object.entries(dicePool)) {
    const type = typeKey as DieType
    const qty = Number(count) || 0
    if (qty <= 0) continue
    const sides = sidesMap[type] || 20
    const results: number[] = []

    for (let i = 0; i < qty; i++) {
      if (type === 'd20' && (rollMode === 'advantage' || rollMode === 'disadvantage')) {
        const r1 = rollDie(20)
        const r2 = rollDie(20)
        const firstKept = rollMode === 'advantage' ? r1 >= r2 : r1 <= r2
        const keptVal = firstKept ? r1 : r2
        sum += keptVal
        results.push(keptVal)

        animatedDice.push(
          {
            id: `man_${Date.now()}_${i}_a`,
            type: 'd20',
            sides: 20,
            result: r1,
            kept: firstKept,
            role: 'generic',
            isCritSuccess: firstKept && r1 === 20,
            isCritFailure: firstKept && r1 === 1
          },
          {
            id: `man_${Date.now()}_${i}_b`,
            type: 'd20',
            sides: 20,
            result: r2,
            kept: !firstKept,
            role: 'generic',
            isCritSuccess: !firstKept && r2 === 20,
            isCritFailure: !firstKept && r2 === 1
          }
        )
        diceResults.push(
          { type: 'd20', result: r1, isAdvantageDisadvantage: true, isSelectedDie: firstKept },
          { type: 'd20', result: r2, isAdvantageDisadvantage: true, isSelectedDie: !firstKept }
        )
      } else {
        const val = rollDie(sides)
        sum += val
        results.push(val)
        animatedDice.push({
          id: `man_${Date.now()}_${type}_${i}`,
          type,
          sides,
          result: val,
          kept: true,
          role: 'generic',
          isCritSuccess: type === 'd20' && val === 20,
          isCritFailure: type === 'd20' && val === 1
        })
        diceResults.push({ type, result: val, isSelectedDie: true })
      }
    }
    diceRolled.push({ type, count: qty, results })
  }

  const total = sum + modifier
  const keptD20 = animatedDice.find(d => d.type === 'd20' && d.kept)
  const isSingleD20 = diceRolled.length === 1 && diceRolled[0].type === 'd20' && diceRolled[0].count === 1

  emit('sendDiceRoll', {
    userName: rollerNameOverride || effectiveRollerName.value,
    diceRolled,
    diceResults,
    animatedDice,
    diceSkin: arena.diceSkin.value,
    total,
    modifier,
    rollType: rollMode,
    description,
    details: [`Dados: ${sum}${modifier ? (modifier > 0 ? ` + ${modifier}` : ` - ${Math.abs(modifier)}`) : ''} = ${total}`],
    isCritical: isSingleD20 && (keptD20?.result === 20 || keptD20?.result === 1),
    criticalType: isSingleD20 && keptD20?.result === 20 ? 'success' : isSingleD20 && keptD20?.result === 1 ? 'failure' : undefined
  })
}

function handleRollCustomDice(payload: { dice: Record<DieType, number>; modifier: number; rollMode: RollMode; reason: string }) {
  buildManualRollAndEmit(payload.dice, payload.modifier, payload.rollMode, payload.reason)
}

function handleQuickD20(mode: RollMode) {
  buildManualRollAndEmit({ d20: 1 }, 0, mode, 'Tirada rápida 1d20')
}

function handleRollCheck(prefix: string, name: string, mod: number) {
  const sheetOwner = props.activeCharacter?.characterName || effectiveRollerName.value
  buildManualRollAndEmit({ d20: 1 }, mod, 'normal', `${prefix}: ${name}`, sheetOwner)
}

// Live 3D Dice Skin preview roll
function triggerDemoDiceRoll() {
  const r1 = rollDie(20)
  const r2 = rollDie(20)
  const firstKept = r1 >= r2
  const chosen = firstKept ? r1 : r2
  const dmg1 = rollDie(8)
  const dmg2 = rollDie(6)
  const bless = rollDie(4)
  const atkTotal = chosen + 6 + bless
  const dmgTotal = dmg1 + dmg2 + 4

  const demo: VttDiceRollEvent = {
    id: `demo_${Date.now()}`,
    userName: effectiveRollerName.value,
    userId: props.userId,
    timestamp: new Date().toISOString(),
    description: `Prueba 3D — ${currentDiceSkinDef.value.name}`,
    total: atkTotal,
    details: [
      `Ataque (Ventaja): [${r1}, ${r2}] → ${chosen} + 6 + Bless(${bless}) = ${atkTotal}`,
      `Daño: 1d8[${dmg1}] + 4 cortante + 1d6[${dmg2}] fuego = ${dmgTotal}`
    ],
    diceRolled: [
      { type: 'd20', count: 2, results: [r1, r2] },
      { type: 'd4', count: 1, results: [bless] },
      { type: 'd8', count: 1, results: [dmg1] },
      { type: 'd6', count: 1, results: [dmg2] }
    ],
    diceResults: [
      { type: 'd20', result: r1, isSelectedDie: firstKept },
      { type: 'd20', result: r2, isSelectedDie: !firstKept },
      { type: 'd4', result: bless, isSelectedDie: true },
      { type: 'd8', result: dmg1, isSelectedDie: true },
      { type: 'd6', result: dmg2, isSelectedDie: true }
    ],
    animatedDice: [
      { id: `demo_a_${Date.now()}`, type: 'd20', sides: 20, result: r1, kept: firstKept, role: 'attack', isCritSuccess: firstKept && r1 === 20, isCritFailure: firstKept && r1 === 1 },
      { id: `demo_b_${Date.now()}`, type: 'd20', sides: 20, result: r2, kept: !firstKept, role: 'attack', isCritSuccess: !firstKept && r2 === 20, isCritFailure: !firstKept && r2 === 1 },
      { id: `demo_c_${Date.now()}`, type: 'd4', sides: 4, result: bless, kept: true, role: 'bonus', label: 'Bendecido' },
      { id: `demo_d_${Date.now()}`, type: 'd8', sides: 8, result: dmg1, kept: true, role: 'damage', damageType: 'cortante' },
      { id: `demo_e_${Date.now()}`, type: 'd6', sides: 6, result: dmg2, kept: true, role: 'damage', damageType: 'fuego' }
    ],
    diceSkin: arena.diceSkin.value,
    modifier: 6,
    rollType: 'advantage',
    isCritical: chosen === 20 || chosen === 1,
    criticalType: chosen === 20 ? 'success' : chosen === 1 ? 'failure' : undefined,
    isOwn: true,
    combatContext: {
      actionName: 'Espada Flamígera',
      attackerName: effectiveRollerName.value,
      targetName: 'Objetivo de Prueba',
      hitOutcome: chosen === 20 ? 'crit_hit' : chosen === 1 ? 'crit_miss' : 'hit',
      attackTotal: atkTotal,
      targetAc: 15,
      targetAcHidden: false,
      effectiveRollMode: 'advantage',
      advantageSources: ['Objetivo Derribado (cuerpo a cuerpo)'],
      disadvantageSources: [],
      appliedConditions: ['Bendecido (+1d4)', 'Anillo Ígneo (+1d6 fuego)'],
      damageTotal: dmgTotal,
      damageApplied: dmgTotal,
      damageByType: [
        { damageType: 'cortante', rawAmount: dmg1 + 4, finalAmount: dmg1 + 4 },
        { damageType: 'fuego', rawAmount: dmg2, finalAmount: dmg2 }
      ],
      breakdown: [
        `Ataque (Ventaja): [${r1}, ${r2}] → ${chosen} + 6 + Bless(${bless}) = ${atkTotal}`,
        `Daño: 1d8[${dmg1}] + 4 cortante + 1d6[${dmg2}] fuego = ${dmgTotal}`
      ]
    }
  }
  arena.triggerLocalTestDiceRoll(demo)
}

// Keyboard shortcuts (ignored while typing in inputs)
function handleKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return
  const key = e.key.toLowerCase()
  if (key === 'v') arena.activeTool.value = 'select'
  else if (key === 'h') arena.activeTool.value = 'pan'
  else if (key === 'm') arena.activeTool.value = 'ruler'
  else if (key === 'p') arena.activeTool.value = 'ping'
  else if (key === 'd') arena.activeTool.value = 'draw'
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>
