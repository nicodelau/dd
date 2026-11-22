<template>
  <div class="min-h-screen nocturnal-canvas text-zinc-100 relative overflow-x-clip">
    <!-- Subtle Pilotes World Map Atmospheric Watermark -->
    <div class="pointer-events-none fixed inset-0 flex items-start justify-end opacity-[0.07] mix-blend-luminosity overflow-hidden">
      <img
        src="/assets/maps/pilotes_world_map.jpg"
        alt=""
        class="w-[820px] max-w-[90vw] -mr-24 -mt-12 rounded-full object-cover [mask-image:radial-gradient(circle,black_30%,transparent_72%)]"
      />
    </div>

    <!-- Frosted Nocturnal Navigation Bar -->
    <header class="sticky top-0 z-30 h-14 border-b border-zinc-800/75 bg-zinc-950/75 backdrop-blur-md">
      <div class="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div class="h-8 w-8 rounded-full border border-rose-700/70 bg-rose-950/50 overflow-hidden flex items-center justify-center shrink-0">
            <img
              v-if="characters.length > 0 && characters[0].avatar"
              :src="characters[0].avatar"
              :alt="characters[0].characterName"
              class="h-full w-full object-cover object-top"
            />
            <span v-else class="font-display text-xs text-rose-200">{{ userInitials }}</span>
          </div>
          <span class="font-display text-sm sm:text-base tracking-[0.14em] text-zinc-100 truncate">
            PILOTES · VTT
          </span>
        </div>

        <nav class="hidden md:flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em]">
          <NuxtLink to="/cronicas" class="text-amber-300/90 hover:text-amber-200 transition-colors">
            Crónicas
          </NuxtLink>
          <NuxtLink to="/dice" class="text-zinc-400 hover:text-zinc-100 transition-colors">
            Mesa VTT
          </NuxtLink>
          <NuxtLink
            v-if="user?.role === 'DM' || user?.role === 'ADMIN'"
            to="/dashboard"
            class="text-rose-300/90 hover:text-rose-200 transition-colors"
          >
            Panel DM
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            class="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-900/70 hover:border-zinc-600 font-mono text-[11px] text-zinc-300 transition-colors"
            @click="toggleLanguage"
          >
            {{ language === 'en' ? 'ES' : 'EN' }}
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-950/80 hover:border-rose-700/70 font-mono text-[11px] text-zinc-400 hover:text-rose-300 transition-colors"
            @click="logout"
          >
            {{ t('logout') }}
          </button>
        </div>
      </div>
    </header>

    <main class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <!-- Editorial Welcome Hero -->
      <section class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-800/80">
        <div class="space-y-3 max-w-2xl">
          <div class="nocturnal-eyebrow flex items-center gap-2.5">
            <span class="w-6 h-px bg-amber-500/70" />
            <span>{{ user?.role?.toLowerCase() }} {{ t('accountRole') }} · Campaña de Pilotes</span>
          </div>
          <h1 class="font-display text-3xl sm:text-5xl text-zinc-50 tracking-wide leading-tight">
            {{ t('welcomeBack') }}, <span class="text-amber-200">{{ user?.username }}</span>
          </h1>
          <p class="font-editorial text-xl text-zinc-300/90 leading-relaxed">
            {{ t('selectCharacter') }} — entrá a la mesa táctica o recorré las crónicas de El Equipo Creativo.
          </p>
        </div>

        <!-- Compact Tabular KPI Strip -->
        <div class="grid grid-cols-3 gap-3 sm:gap-4 font-mono">
          <div class="nocturnal-panel px-4 py-3 text-center">
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-zinc-50">{{ characters.length }}</div>
            <div class="text-[10px] uppercase tracking-wider text-zinc-500 mt-0.5">{{ t('yourCharacters') }}</div>
          </div>
          <div class="nocturnal-panel px-4 py-3 text-center">
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-amber-300">{{ activeSessions }}</div>
            <div class="text-[10px] uppercase tracking-wider text-zinc-500 mt-0.5">{{ t('activeSessions') }}</div>
          </div>
          <div class="nocturnal-panel px-4 py-3 text-center">
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-rose-400">{{ diceRolledToday }}</div>
            <div class="text-[10px] uppercase tracking-wider text-zinc-500 mt-0.5">{{ t('diceRolledToday') }}</div>
          </div>
        </div>
      </section>

      <!-- Featured Destination Portals (Crónicas, Mesa VTT, Hoja de Personaje) -->
      <section class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <!-- Crónicas de Pilotes Portal -->
        <NuxtLink
          to="/cronicas"
          class="group relative rounded-lg border border-zinc-800/90 hover:border-amber-500/70 bg-zinc-950/90 overflow-hidden min-h-[190px] flex flex-col justify-end p-5 transition-all duration-300 shadow-xl"
        >
          <img
            src="/assets/lore/sessions/s01/cover_official.jpg"
            alt="Crónicas de Pilotes"
            class="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-55 group-hover:scale-105 transition-all duration-700"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#070609] via-[#070609]/70 to-transparent" />
          <div class="relative z-10 space-y-1.5">
            <span class="nocturnal-eyebrow">Archivo Vivo · Scrollytelling</span>
            <h2 class="font-display text-2xl text-zinc-50 group-hover:text-amber-200 transition-colors">
              Crónicas de Pilotes
            </h2>
            <p class="font-editorial text-base text-zinc-300">
              Sesiones ilustradas, fichas de El Equipo Creativo y Atlas de reinos.
            </p>
          </div>
        </NuxtLink>

        <!-- Mesa Táctica VTT Portal -->
        <NuxtLink
          to="/dice"
          class="group relative rounded-lg border border-zinc-800/90 hover:border-rose-500/70 bg-zinc-950/90 overflow-hidden min-h-[190px] flex flex-col justify-end p-5 transition-all duration-300 shadow-xl"
        >
          <img
            src="/assets/maps/scenario_palermo_plaza.jpg"
            alt="Mesa Táctica VTT"
            class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 group-hover:scale-105 transition-all duration-700"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#070609] via-[#070609]/75 to-transparent" />
          <div class="relative z-10 space-y-1.5">
            <span class="font-mono text-[10px] uppercase tracking-[0.24em] text-rose-400">
              Tiempo Real · Dados 3D
            </span>
            <h2 class="font-display text-2xl text-zinc-50 group-hover:text-rose-200 transition-colors">
              {{ t('diceRoom') }}
            </h2>
            <p class="font-editorial text-base text-zinc-300">
              Mapa táctico, combate autónomo, Fog of War y música sincronizada.
            </p>
          </div>
        </NuxtLink>

        <!-- Active Sheet / DM Dashboard Portal -->
        <NuxtLink
          :to="characters.length > 0 ? `/characters/${characters[0].id}` : (user?.role === 'DM' || user?.role === 'ADMIN' ? '/dashboard' : '/cronicas')"
          class="group relative rounded-lg border border-zinc-800/90 hover:border-sky-500/60 bg-zinc-950/90 overflow-hidden min-h-[190px] flex flex-col justify-end p-5 transition-all duration-300 shadow-xl"
        >
          <img
            src="/assets/lore/sessions/s01/pocion_verde_gigante_dormido.jpg"
            alt="Hoja de Personaje"
            class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 group-hover:scale-105 transition-all duration-700"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#070609] via-[#070609]/75 to-transparent" />
          <div class="relative z-10 space-y-1.5">
            <span class="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-400">
              {{ user?.role === 'DM' || user?.role === 'ADMIN' && characters.length === 0 ? 'Dirección de Campaña' : 'Hoja de Aventurero' }}
            </span>
            <h2 class="font-display text-2xl text-zinc-50 group-hover:text-sky-200 transition-colors">
              {{ characters.length > 0 ? characters[0].characterName : (user?.role === 'DM' || user?.role === 'ADMIN' ? t('dmDashboard') : t('characterSheet')) }}
            </h2>
            <p class="font-editorial text-base text-zinc-300">
              {{ characters.length > 0 ? t('viewEditCharDetails') : t('playerManagement') }}
            </p>
          </div>
        </NuxtLink>
      </section>

      <!-- Character Roster Panel -->
      <section class="nocturnal-panel overflow-hidden">
        <div class="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between gap-4">
          <div>
            <span class="nocturnal-eyebrow">Aventureros</span>
            <h2 class="font-display text-xl text-zinc-50">{{ t('yourCharacters') }}</h2>
          </div>
          <div class="flex items-center gap-2">
            <UButton
              v-if="user?.role === 'DM' || user?.role === 'ADMIN'"
              to="/dashboard"
              color="gray"
              variant="outline"
              size="xs"
            >
              {{ t('dmDashboard') }}
            </UButton>
            <UButton
              v-if="user?.role === 'DM' || user?.role === 'ADMIN'"
              to="/characters/create"
              color="rose"
              size="xs"
              icon="i-heroicons-plus"
            >
              {{ t('createCharacter') }}
            </UButton>
          </div>
        </div>

        <div v-if="pending" class="p-10 flex items-center justify-center">
          <UIcon name="i-heroicons-arrow-path" class="animate-spin h-7 w-7 text-rose-500" />
        </div>

        <div v-else-if="characters.length === 0" class="p-10 text-center">
          <div class="max-w-sm mx-auto space-y-2">
            <UIcon name="i-heroicons-user-plus" class="mx-auto h-10 w-10 text-zinc-600" />
            <h3 class="font-display text-base text-zinc-200">{{ t('noCharacters') }}</h3>
            <p class="text-xs text-zinc-500">
              <template v-if="user?.role === 'DM' || user?.role === 'ADMIN'">
                {{ t('createFirstCharacter') }}
              </template>
              <template v-else>
                {{ t('contactDM') }}
              </template>
            </p>
          </div>
        </div>

        <div v-else class="divide-y divide-zinc-800/80">
          <div
            v-for="character in characters"
            :key="character.id"
            class="px-6 py-4 hover:bg-zinc-900/60 transition-colors cursor-pointer group"
            @click="navigateTo(`/characters/${character.id}`)"
          >
            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-4 min-w-0">
                <div class="h-12 w-12 rounded-full bg-zinc-900 border border-zinc-700 group-hover:border-amber-500/70 transition-colors overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    v-if="character.avatar"
                    :src="character.avatar"
                    :alt="character.characterName"
                    class="h-full w-full object-cover object-top"
                  />
                  <span v-else class="font-display text-lg text-amber-300">{{ character.characterName?.charAt(0) || '?' }}</span>
                </div>
                <div class="min-w-0">
                  <h3 class="font-display text-lg text-zinc-100 group-hover:text-amber-200 transition-colors truncate">
                    {{ character.characterName }}
                  </h3>
                  <p class="font-mono text-xs text-zinc-400">
                    {{ t('level') }} {{ character.classLevel }} · {{ character.race }} {{ character.className }}
                  </p>
                </div>
              </div>
              <div class="text-right font-mono shrink-0">
                <p class="text-[10px] uppercase tracking-wider text-zinc-500">{{ t('lastUpdated') }}</p>
                <p class="text-xs text-zinc-300">
                  {{ formatDate(character.updatedAt) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
const { t, toggleLanguage, language } = useTranslations()
// Get authenticated user
const user = useState<any>('user')

// Fetch user's characters
const { data: charactersResponse, pending } = await useLazyFetch<any>('/api/characters', {
  query: {
    player: user.value?.id
  }
})

// Fetch user's dice stats
const { data: diceStatsResponse } = await useLazyFetch<any>(`/api/dice/stats/${user.value?.id}`, {
  query: {
    viewerUserId: user.value?.id,
    roomCode: 'default'
  },
  default: () => ({ success: false, stats: null })
})

const characters = computed(() => charactersResponse.value?.data || [])

// Computed properties
const userInitials = computed(() => {
  if (!user.value?.username) return '?'
  const names = user.value.username.split(' ')
  return names.map((name: string) => name.charAt(0).toUpperCase()).join('').slice(0, 2)
})

// Stats from dice API or defaults
const activeSessions = computed(() => {
  // This could be enhanced to track actual active sessions
  return 1 // Default to showing at least 1 session available
})

const diceRolledToday = computed(() => {
  const stats = diceStatsResponse.value?.stats
  if (!stats) return 0
  
  // Calculate today's rolls by checking rolls in last 24 hours
  const today = new Date()
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  
  return stats.rollHistory?.filter((roll: any) => {
    const rollDate = new Date(roll.timestamp)
    return rollDate >= yesterday
  }).length || 0
})

// Utility functions
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  })
}

const logout = async () => {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await navigateTo('/auth/login')
  } catch (error) {
    console.error('Logout failed:', error)
  }
}

// SEO
useHead({
  title: computed(() => t('dashboardTitle')),
  meta: [
    { name: 'description', content: computed(() => t('dashboardDesc')) }
  ]
})

// Socket.IO for Lobby Presence & Invites
const { connect: socketConnect, disconnect: socketDisconnect, on: socketOn } = useSocketIO()
const router = useRouter()
const toast = useToast()

// Heartbeat for dashboard presence
const dashboardRoomCode = ref('default')
const { startHeartbeat, stopHeartbeat } = useHeartbeat(dashboardRoomCode)

onMounted(async () => {
  if (user.value) {
    // Connect to default room to be "online"
    socketConnect({
      userId: user.value.id,
      userName: user.value.username || user.value.firstName || 'User',
      role: user.value.role,
      roomCode: 'default'
    })

    // Listen for invites via Socket.IO
    socketOn('room:invite', (data: any) => {
      handleInvite(data)
    })

    // Start heartbeat to maintain "Online" status while active
    startHeartbeat()
  }
})

onUnmounted(() => {
  socketDisconnect()
  stopHeartbeat()
})

const handleInvite = (data: any) => {
  if (data) {
     toast.add({
      title: '🎲 Game Invitation',
      description: `${data.senderName} invited you to join Room ${data.targetRoomCode}`,
      icon: 'i-heroicons-envelope-open',
      color: 'green',
      timeout: 10000,
      actions: [{
        label: 'Join',
        click: () => {
          router.push(`/dice/${data.targetRoomCode}`)
        }
      }, {
        label: 'Dismiss',
        click: () => {}
      }]
    })
  }
}
</script>
