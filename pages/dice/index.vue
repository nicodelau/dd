<template>
  <!-- ACTIVE ROOM: Full-Viewport Tactical VTT Arena -->
  <VttArenaWorkspace
    v-if="isInRoom && currentRoom"
    :room-code="currentRoom.code"
    :user-role="userRole"
    :user-id="userId"
    :user-name="userName"
    :is-connected="isConnected"
    :active-character="activeCharacter"
    :user-characters="[...userCharacters]"
    :roll-history="rollHistory"
    @copy-room-code="copyRoomCode"
    @leave-room="leaveRoom"
    @select-character="handleSelectCharacter"
    @send-dice-roll="rollDice"
    @clear-history="clearHistory"
  />

  <!-- LOBBY VIEW: Setup Identity, Role & Create / Join Room -->
  <div v-else class="min-h-screen nocturnal-canvas text-zinc-100 flex flex-col relative overflow-x-clip">
    <DiceRoomHeader
      :room-info="currentRoom"
      :is-connected="isConnected"
      :is-offline-mode="isOfflineMode"
      :is-offline-mode-preference="isOfflineModePreference"
      :connected-users="connectedUsers"
      :language="language"
      :user="user"
      @copy-room-code="copyRoomCode"
      @toggle-language="toggleLanguage"
      @toggle-offline-mode="toggleOfflineMode"
    />

    <main class="relative z-10 flex-1 max-w-2xl w-full mx-auto px-4 py-10 flex flex-col justify-center">
      <ConnectionBanners
        :is-offline-mode="isOfflineMode"
        :is-in-room="isInRoom"
        :is-connected="isConnected"
        :is-auto-joining="isAutoJoining"
        :current-room-code="currentRoom?.code"
        :joining-room-code="joiningRoomCode"
        :reconnect-attempts="0"
      />

      <div class="nocturnal-panel p-6 sm:p-8 space-y-6 shadow-2xl">
        <div class="border-b border-zinc-800/80 pb-5 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="nocturnal-eyebrow flex items-center gap-2">
              <span class="w-5 h-px bg-rose-500/70" />
              <span>Pilotes · Arena en Tiempo Real</span>
            </span>
            <NuxtLink
              to="/cronicas"
              class="font-mono text-[11px] text-amber-300/90 hover:text-amber-200 transition-colors"
            >
              Ver Crónicas →
            </NuxtLink>
          </div>
          <h2 class="font-display text-2xl sm:text-3xl text-zinc-50 flex items-center gap-2.5">
            <UIcon name="i-heroicons-map" class="w-6 h-6 text-rose-500 shrink-0" />
            <span>Mesa Táctica VTT &amp; Combate</span>
          </h2>
          <p class="font-editorial text-lg text-zinc-400">
            Mapa interactivo, combate autónomo con cálculo de daño y debuffs, dados 3D personalizables, música de YouTube sincronizada e imágenes del DM.
          </p>
        </div>

        <!-- Name & Role -->
        <div class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-zinc-300 mb-1">
              {{ t('yourName') }}
            </label>
            <UInput
              v-model="inputUserName"
              :placeholder="t('enterYourName')"
              size="md"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-zinc-300 mb-2">
              {{ t('selectRole') }}
            </label>
            <div class="grid grid-cols-2 gap-3">
              <button
                type="button"
                class="flex items-center justify-center gap-2 p-3 rounded-md border text-xs font-semibold transition-colors"
                :class="userRole === 'Player' ? 'bg-zinc-800 border-sky-500/70 text-zinc-50' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'"
                @click="userRole = 'Player'"
              >
                <UIcon name="i-heroicons-user" class="w-4 h-4 text-sky-400" />
                {{ t('player') }}
              </button>
              <button
                type="button"
                class="flex items-center justify-center gap-2 p-3 rounded-md border text-xs font-semibold transition-colors"
                :class="userRole === 'DM' ? 'bg-zinc-800 border-rose-500/70 text-zinc-50' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'"
                @click="userRole = 'DM'"
              >
                <UIcon name="i-heroicons-shield-check" class="w-4 h-4 text-rose-500" />
                {{ t('dungeonMaster') }}
              </button>
            </div>
          </div>

          <div v-if="userRole === 'Player' && userCharacters.length > 0">
            <label class="block text-xs font-medium text-zinc-300 mb-1">
              Personaje Asignado
            </label>
            <USelect
              v-model="selectedCharacterId"
              :options="characterOptions"
              size="sm"
            />
          </div>
        </div>

        <!-- Room Actions -->
        <div class="pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <span class="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider">
              Nueva Mesa
            </span>
            <UButton
              color="rose"
              variant="solid"
              block
              size="md"
              class="font-semibold"
              icon="i-heroicons-plus"
              @click="handleCreateRoom"
            >
              {{ t('createRoom') }}
            </UButton>
          </div>

          <div class="space-y-2">
            <span class="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider">
              Unirse a Mesa
            </span>
            <div class="flex gap-2">
              <UInput
                v-model="joinRoomCode"
                placeholder="CÓDIGO"
                class="font-mono uppercase flex-1"
                size="md"
                maxlength="8"
                @keyup.enter="handleJoinRoom"
              />
              <UButton
                color="gray"
                variant="solid"
                size="md"
                icon="i-heroicons-arrow-right"
                @click="handleJoinRoom"
              >
                {{ t('join') }}
              </UButton>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useDiceRoom } from '~/composables/useDiceRoom'
import { useCharacter } from '~/composables/useCharacter'
import { useTranslations } from '~/composables/useTranslations'
import DiceRoomHeader from '~/components/dice/DiceRoomHeader.vue'
import ConnectionBanners from '~/components/dice/ConnectionBanners.vue'
import VttArenaWorkspace from '~/components/vtt/VttArenaWorkspace.vue'

interface Props {
  roomCode?: string
  autoJoin?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  roomCode: '',
  autoJoin: false
})

const { t, currentLanguage: language, toggleLanguage } = useTranslations()
const user = useState<any>('user')
const route = useRoute()
const toast = useToast()

const {
  currentRoom,
  isInRoom,
  isAutoJoining,
  joinRoomCode,
  userRole,
  userName,
  userId,
  isConnected,
  isOfflineMode,
  isOfflineModePreference,
  connectedUsers,
  rollHistory,
  createRoom,
  joinExistingRoom,
  leaveRoom,
  rollDice,
  clearHistory,
  toggleOfflineMode,
  initializeFromRoute
} = useDiceRoom()

const {
  userCharacters,
  activeCharacterId,
  activeCharacter,
  loadUserCharacters,
  setActiveCharacter
} = useCharacter()

const inputUserName = ref(userName.value || '')
const joiningRoomCode = ref(props.roomCode || (route.params.roomCode as string) || '')

const selectedCharacterId = computed({
  get: () => activeCharacterId.value || '',
  set: (val: string) => {
    if (val) setActiveCharacter(val)
  }
})

const characterOptions = computed(() =>
  userCharacters.value.map(c => ({
    label: `${c.characterName} (${c.className || 'Clase'} ${c.classLevel || 1})`,
    value: c.id
  }))
)

function handleSelectCharacter(charId: string) {
  setActiveCharacter(charId)
}

async function handleCreateRoom() {
  if (!inputUserName.value.trim()) {
    toast.add({ title: 'Atención', description: 'Ingresá tu nombre para crear la sala', color: 'amber' })
    return
  }
  await createRoom()
}

async function handleJoinRoom() {
  if (!inputUserName.value.trim() || !joinRoomCode.value.trim()) {
    toast.add({ title: 'Atención', description: 'Ingresá tu nombre y el código de sala', color: 'amber' })
    return
  }
  await joinExistingRoom()
}

function copyRoomCode() {
  if (currentRoom.value?.code) {
    navigator.clipboard.writeText(currentRoom.value.code)
    toast.add({ title: 'Copiado', description: `Código ${currentRoom.value.code} copiado`, color: 'emerald' })
  }
}

onMounted(async () => {
  await loadUserCharacters()

  // Set default role from logged-in account
  if (user.value?.role === 'DM' || user.value?.role === 'ADMIN') {
    userRole.value = 'DM'
  } else if (userCharacters.value.length > 0) {
    userRole.value = 'Player'
  }

  const targetCode = props.roomCode || (route.params.roomCode as string)
  if (targetCode && targetCode !== 'index') {
    await initializeFromRoute(targetCode)
  }
})

useHead({
  title: computed(() => currentRoom.value ? `Mesa ${currentRoom.value.code} — D&D VTT` : 'Mesa Táctica VTT — D&D Tools'),
  meta: [{ name: 'description', content: 'Arena táctica VTT en tiempo real con mapa interactivo, combate autónomo, dados 3D/2D y música de YouTube' }]
})
</script>
