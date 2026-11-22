<template>
  <div class="chronicle-root relative min-h-screen bg-[#070609] text-zinc-100 overflow-x-clip">
    <!-- Three.js WebGL Scroll-Reactive Nocturnal Atmosphere -->
    <ChronicleAtmosphere3D
      :mood="activeMood"
      :accent-hex="activeAccentHex"
      :scroll-ratio="scrollRatio"
    />

    <!-- Floating Minimal Top Navigation Bar -->
    <header class="fixed top-0 inset-x-0 z-40 h-14 border-b border-zinc-800/70 bg-zinc-950/75 backdrop-blur-md">
      <div class="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
            <span class="hidden sm:inline">Inicio</span>
          </NuxtLink>
          <span class="h-4 w-px bg-zinc-800" />
          <span class="chronicle-display text-sm sm:text-base tracking-[0.16em] text-zinc-100 truncate">
            CRÓNICAS DE PILOTES
          </span>
        </div>

        <nav class="hidden md:flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em]">
          <button
            type="button"
            class="transition-colors"
            :class="activeSection === 'cronica' ? 'text-amber-300' : 'text-zinc-400 hover:text-zinc-100'"
            @click="scrollToSection('cronica')"
          >
            La Crónica
          </button>
          <button
            type="button"
            class="transition-colors"
            :class="activeSection === 'equipo' ? 'text-rose-300' : 'text-zinc-400 hover:text-zinc-100'"
            @click="scrollToSection('equipo')"
          >
            El Equipo Creativo
          </button>
          <button
            type="button"
            class="transition-colors"
            :class="activeSection === 'atlas' ? 'text-amber-300' : 'text-zinc-400 hover:text-zinc-100'"
            @click="scrollToSection('atlas')"
          >
            Atlas &amp; NPCs
          </button>
        </nav>

        <div class="flex items-center gap-2 shrink-0">
          <button
            v-if="isDmOrAdmin"
            type="button"
            class="px-2.5 py-1 rounded border border-amber-700/70 bg-amber-950/40 hover:bg-amber-900/50 font-mono text-[11px] text-amber-200 transition-colors flex items-center gap-1.5"
            title="Importar o modificar una sesión desde el formato de mail"
            @click="showMailImport = true"
          >
            <UIcon name="i-heroicons-envelope-open" class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">Importar Mail</span>
          </button>
          <span class="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-950/80 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            <span
              class="w-1.5 h-1.5 rounded-full transition-colors duration-500"
              :style="{ backgroundColor: activeAccentHex }"
            />
            {{ moodLabel }}
          </span>
          <NuxtLink
            to="/dice"
            class="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-900/80 hover:border-rose-600/70 font-mono text-[11px] text-zinc-200 hover:text-rose-200 transition-colors"
          >
            Mesa VTT
          </NuxtLink>
        </div>
      </div>
    </header>

    <!-- Right-Edge Vertical Scroll Progress Needle -->
    <aside
      class="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-4"
      aria-label="Progreso de lectura"
    >
      <div class="relative w-px h-44 bg-zinc-800 overflow-hidden">
        <div
          class="absolute top-0 inset-x-0 bg-gradient-to-b from-rose-500 via-amber-400 to-zinc-100 transition-all duration-150"
          :style="{ height: `${Math.round(scrollRatio * 100)}%` }"
        />
      </div>
      <span class="font-mono text-[10px] tabular-nums text-zinc-500">
        {{ String(Math.round(scrollRatio * 100)).padStart(2, '0') }}%
      </span>
    </aside>

    <!-- ACTO 0: FULL-VIEWPORT CINEMATIC HERO -->
    <section
      id="hero"
      class="relative z-10 min-h-screen flex flex-col justify-center pt-20 pb-16 overflow-hidden"
    >
      <!-- Subtle parallaxed Pilotes Map Watermark -->
      <div
        class="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.14] mix-blend-luminosity"
        :style="{ transform: `translateY(${Math.round(scrollRatio * 160)}px) scale(1.06)` }"
      >
        <img
          src="/assets/maps/pilotes_world_map.jpg"
          alt=""
          class="w-[920px] max-w-[92vw] rounded-full object-cover [mask-image:radial-gradient(circle,black_38%,transparent_72%)]"
        />
      </div>

      <div class="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-8">
        <div class="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-rose-900/70 bg-rose-950/35 backdrop-blur font-mono text-[11px] uppercase tracking-[0.28em] text-rose-200/90">
          <span class="w-1.5 h-1.5 rounded-full bg-rose-500" />
          <span>Archivo Vivo de Campaña · Pilotes</span>
        </div>

        <h1 class="chronicle-display text-4xl sm:text-6xl lg:text-7xl text-zinc-50 tracking-[0.06em] leading-[1.08]">
          Las Crónicas de<br />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-zinc-50 to-rose-300">
            El Equipo Creativo
          </span>
        </h1>

        <p class="chronicle-prose text-xl sm:text-2xl text-zinc-300/95 max-w-2xl mx-auto leading-relaxed">
          Reclutados en las sombras para hacerse cargo de los platos sucios de un rey elfo;
          forjados entre tabernas, sacrificios prohibidos, ventiscas enanas y la ceniza eterna de Puente Gris.
        </p>

        <!-- Party Mini Portrait Strip -->
        <div class="flex items-center justify-center -space-x-2.5 pt-2">
          <button
            v-for="member in partyMembers"
            :key="member.id"
            type="button"
            class="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-zinc-900 hover:border-amber-400 hover:z-20 hover:scale-110 transition-all duration-300 bg-zinc-900 shadow-lg"
            :title="member.name"
            @click="openEntityDossier(member)"
          >
            <img
              v-if="member.image"
              :src="member.image"
              :alt="member.name"
              class="w-full h-full object-cover object-top"
            />
          </button>
        </div>

        <!-- Primary Actions -->
        <div class="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            type="button"
            class="px-6 py-3 rounded border border-rose-600/80 bg-rose-950/70 hover:bg-rose-900/80 text-zinc-50 font-mono text-xs uppercase tracking-[0.22em] transition-colors flex items-center gap-2.5"
            @click="scrollToSection('cronica')"
          >
            <span>{{ sessions.length > 1 ? 'Leer Crónica' : 'Leer Sesión 01' }}</span>
            <UIcon name="i-heroicons-arrow-down" class="w-4 h-4" />
          </button>
          <button
            v-if="latestSession && sessions.length > 1"
            type="button"
            class="px-6 py-3 rounded border border-amber-600/70 bg-amber-950/45 hover:bg-amber-900/55 text-amber-100 font-mono text-xs uppercase tracking-[0.22em] transition-colors"
            @click="scrollToSession(latestSession.id)"
          >
            Última · Sesión {{ String(latestSession.number || sessions.length).padStart(2, '0') }}
          </button>
          <button
            type="button"
            class="px-6 py-3 rounded border border-zinc-700 bg-zinc-950/75 hover:border-amber-500/70 text-zinc-200 hover:text-amber-200 font-mono text-xs uppercase tracking-[0.22em] transition-colors"
            @click="scrollToSection('equipo')"
          >
            Fichas del Equipo ({{ partyMembers.length }})
          </button>
        </div>

        <!-- Telemetry Footer Strip -->
        <div class="pt-10 grid grid-cols-2 sm:grid-cols-4 max-w-2xl mx-auto gap-4 border-t border-zinc-800/70 font-mono">
          <div>
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-amber-200">{{ String(sessions.length).padStart(2, '0') }}</div>
            <div class="text-[10px] uppercase tracking-widest text-zinc-500">Sesiones</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-zinc-100">{{ partyMembers.length }}</div>
            <div class="text-[10px] uppercase tracking-widest text-zinc-500">Protagonistas</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-zinc-100">{{ entities.length }}</div>
            <div class="text-[10px] uppercase tracking-widest text-zinc-500">Fichas de Lore</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold tabular-nums text-zinc-100">{{ places.length }}</div>
            <div class="text-[10px] uppercase tracking-widest text-zinc-500">Reinos &amp; Lugares</div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION I: STICKY SCROLLYTELLING STORY -->
    <ChronicleStoryScroll
      :sessions="sessions"
      @mood-change="handleMoodChange"
      @open-entity="openEntityDossier"
    />

    <!-- SECTION II: EL EQUIPO CREATIVO SCROLL SHOWCASE -->
    <CharacterScrollShowcase
      :members="partyMembers"
      :playable-characters="playableCharacters"
      @mood-change="handleMoodChange"
      @open-entity="openEntityDossier"
    />

    <!-- SECTION III: ATLAS OF NPCS, FACTIONS & PLACES -->
    <ChronicleAtlas
      :entities="entities"
      :places="places"
      @open-entity="openEntityDossier"
    />

    <!-- Editorial Footer -->
    <footer class="relative z-10 border-t border-zinc-800/80 py-14 text-center px-4">
      <div class="max-w-xl mx-auto space-y-3">
        <div class="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
          Crónica en curso · Próximas sesiones en redacción
        </div>
        <p class="chronicle-prose text-lg italic text-zinc-400">
          “La historia de Pilotes sigue escribiéndose sesión a sesión.”
        </p>
        <div class="pt-2">
          <button
            type="button"
            class="px-4 py-1.5 rounded border border-zinc-800 bg-zinc-950/80 hover:border-zinc-600 font-mono text-xs text-zinc-300 transition-colors"
            @click="scrollToSection('hero')"
          >
            Volver al inicio ↑
          </button>
        </div>
      </div>
    </footer>

    <!-- Cross-Linked Entity Dossier Modal -->
    <EntityDossierModal
      :entity="selectedEntity"
      @close="selectedEntity = null"
      @select-entity="selectedEntity = $event"
    />

    <!-- DM Mail-Format Session Importer Modal -->
    <SessionMailImportModal
      v-model="showMailImport"
      :existing-sessions="sessions"
      @updated="handleSessionsUpdated"
    />
  </div>
</template>

<script setup lang="ts">
import type { AtmosphereMood, ChronicleEntity, ChronicleSession } from '~/types/chronicle'
import {
  CHRONICLE_ENTITIES,
  CHRONICLE_PLACES,
  CHRONICLE_SESSIONS
} from '~/data/pilotesChronicle'
import { getPartyMembers } from '~/utils/chronicleHelpers'
import ChronicleAtmosphere3D from '~/components/chronicle/ChronicleAtmosphere3D.vue'
import ChronicleStoryScroll from '~/components/chronicle/ChronicleStoryScroll.vue'
import CharacterScrollShowcase from '~/components/chronicle/CharacterScrollShowcase.vue'
import ChronicleAtlas from '~/components/chronicle/ChronicleAtlas.vue'
import EntityDossierModal from '~/components/chronicle/EntityDossierModal.vue'
import SessionMailImportModal from '~/components/chronicle/SessionMailImportModal.vue'

useHead({
  title: 'Crónicas de Pilotes — El Equipo Creativo'
})

const entities = CHRONICLE_ENTITIES
const partyMembers = getPartyMembers()
const places = CHRONICLE_PLACES

const { data: sessionsRes } = await useLazyFetch<{ success: boolean; sessions: ChronicleSession[] }>(
  '/api/chronicle/sessions',
  { default: () => ({ success: true, sessions: CHRONICLE_SESSIONS }) }
)
const liveSessions = ref<ChronicleSession[] | null>(null)
const sessions = computed<ChronicleSession[]>(() =>
  liveSessions.value || sessionsRes.value?.sessions || CHRONICLE_SESSIONS
)
const latestSession = computed<ChronicleSession | null>(() =>
  sessions.value.length > 0 ? sessions.value[sessions.value.length - 1] : null
)

function scrollToSession(sessionId: string) {
  document.getElementById(`session-${sessionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const user = useState<any>('user')
const isDmOrAdmin = computed(() => user.value?.role === 'DM' || user.value?.role === 'ADMIN')
const showMailImport = ref(false)

function handleSessionsUpdated(updatedList: ChronicleSession[], saved: ChronicleSession) {
  liveSessions.value = updatedList
  nextTick(() => {
    document.getElementById(`session-${saved.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

const { data: charsRes } = await useLazyFetch<any>('/api/characters', {
  query: computed(() =>
    user.value?.role === 'DM' || user.value?.role === 'ADMIN'
      ? {}
      : { player: user.value?.id }
  ),
  default: () => ({ data: [] })
})
const playableCharacters = computed(() => charsRes.value?.data || [])

// Living scroll & atmosphere state
const scrollRatio = ref(0)
const activeMood = ref<AtmosphereMood>('prologue')
const activeAccentHex = ref<string>('#9f1239')
const activeSection = ref<'hero' | 'cronica' | 'equipo' | 'atlas'>('hero')
const selectedEntity = ref<ChronicleEntity | null>(null)

const MOOD_LABELS: Record<AtmosphereMood, string> = {
  prologue: 'Pilotes · Prólogo',
  tavern: 'Gigante Dormido',
  abyss: 'Sombras & Culto',
  frost: 'Montañas Heladas',
  ash: 'Ceniza de Puente Gris'
}
const moodLabel = computed(() => MOOD_LABELS[activeMood.value])

function handleMoodChange(mood: AtmosphereMood, accentHex?: string) {
  activeMood.value = mood
  if (accentHex) {
    activeAccentHex.value = accentHex
  } else {
    const defaults: Record<AtmosphereMood, string> = {
      prologue: '#9f1239',
      tavern: '#b45309',
      abyss: '#be123c',
      frost: '#0284c7',
      ash: '#71717a'
    }
    activeAccentHex.value = defaults[mood]
  }
}

function openEntityDossier(entity: ChronicleEntity) {
  selectedEntity.value = entity
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onScroll() {
  const doc = document.documentElement
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
  scrollRatio.value = Math.max(0, Math.min(1, window.scrollY / maxScroll))

  // Update active section indicator
  const sectionIds: Array<'hero' | 'cronica' | 'equipo' | 'atlas'> = ['atlas', 'equipo', 'cronica', 'hero']
  const mid = window.innerHeight * 0.35
  for (const id of sectionIds) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= mid) {
      activeSection.value = id
      if (id === 'hero') handleMoodChange('prologue', '#9f1239')
      break
    }
  }
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<style>
.chronicle-root .chronicle-display {
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
}

.chronicle-root .chronicle-prose {
  font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
}
</style>
