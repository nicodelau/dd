<template>
  <section id="cronica" class="relative z-10 py-20 lg:py-28">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
      <!-- Section Opening -->
      <div class="max-w-3xl mb-14 lg:mb-20 space-y-4">
        <div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-amber-400/90">
          <span class="w-8 h-px bg-amber-500/60" />
          <span>Libro de Sesiones · Scrollytelling</span>
        </div>
        <h2 class="chronicle-display text-3xl sm:text-5xl text-zinc-50 tracking-wide leading-tight">
          La Crónica de Pilotes
        </h2>
        <p class="chronicle-prose text-lg sm:text-xl text-zinc-300/90 leading-relaxed">
          Deslizá para recorrer cada capítulo. El escenario y la atmósfera mutan al ritmo de la historia,
          y podés tocar cualquier personaje mencionado para abrir su dossier.
        </p>

        <!-- Quick Session Jump Pills -->
        <div class="flex flex-wrap gap-2 pt-2">
          <button
            v-for="session in sessions"
            :key="session.id"
            type="button"
            class="px-3 py-1.5 rounded border text-xs font-mono transition-colors flex items-center gap-2"
            :class="activeSessionId === session.id
              ? 'border-amber-500/70 bg-amber-950/40 text-amber-200'
              : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'"
            @click="scrollToSession(session.id)"
          >
            <span
              class="w-1.5 h-1.5 rounded-full"
              :class="session.status === 'complete' ? 'bg-emerald-400' : 'bg-amber-500/70'"
            />
            <span>{{ session.number ? `Sesión ${session.number}` : `Acto ${session.actNumber}` }}</span>
          </button>
        </div>
      </div>

      <!-- 2-Column Santioni-Style Sticky Stage + Scrolling Narrative Beats -->
      <div class="lg:grid lg:grid-cols-12 lg:gap-12 items-start">
        <!-- STICKY VISUAL STAGE (Desktop) -->
        <div class="hidden lg:block lg:col-span-6 lg:sticky lg:top-24">
          <div
            class="relative h-[calc(100vh-8.5rem)] max-h-[760px] rounded-lg border border-zinc-800/90 bg-zinc-950/90 overflow-hidden shadow-2xl"
            @pointermove="handleStagePointerMove"
            @pointerleave="resetStageTilt"
          >
            <!-- Subtle animated 3D tilt wrapper -->
            <div
              class="w-full h-full transition-transform duration-300 ease-out will-change-transform"
              :style="stageTiltStyle"
            >
              <Transition name="chronicle-fade" mode="out-in">
                <div :key="activeBeat.id" class="relative w-full h-full">
                  <!-- Illuminated parchment/crimson studio glow when rendering transparent D&D cutouts -->
                  <div
                    v-if="activeBeat.imageFit === 'contain'"
                    class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(235,224,205,0.22)_0%,rgba(65,20,28,0.35)_52%,rgba(9,9,11,0.96)_100%)]"
                  />
                  <img
                    :src="activeBeat.image"
                    :alt="activeBeat.title"
                    class="w-full h-full"
                    :class="activeBeat.imageFit === 'contain'
                      ? 'object-contain p-8 pb-32 drop-shadow-[0_24px_48px_rgba(0,0,0,0.9)]'
                      : [
                          'object-cover chronicle-ken-burns',
                          activeBeat.imagePosition === 'top' ? 'object-top' : 'object-center'
                        ]"
                  />
                  <!-- Dark editorial gradient overlay for legibility -->
                  <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-zinc-950/20" />
                  <div class="absolute inset-0 ring-1 ring-inset ring-white/10" />
                </div>
              </Transition>
            </div>

            <!-- Stage Top Metadata Stamp -->
            <div class="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2.5 py-1 rounded bg-zinc-950/85 backdrop-blur border border-zinc-800 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
                {{ activeBeat.eyebrow }}
              </span>
              <span class="px-2.5 py-1 rounded bg-zinc-950/85 backdrop-blur border border-zinc-800 font-mono text-[10px] text-zinc-300 flex items-center gap-1.5">
                <UIcon name="i-heroicons-map-pin" class="w-3 h-3 text-rose-400" />
                {{ activeBeat.locationName }}
              </span>
            </div>

            <!-- Stage Bottom Editorial Caption -->
            <div class="absolute bottom-0 inset-x-0 p-6 space-y-2 pointer-events-none">
              <div class="w-12 h-px bg-rose-500/80" />
              <h3 class="chronicle-display text-2xl text-zinc-50 leading-snug">
                {{ activeBeat.title }}
              </h3>
              <p class="text-xs font-mono text-zinc-300/90 leading-relaxed">
                {{ activeBeat.imageCaption }}
              </p>
            </div>
          </div>
        </div>

        <!-- SCROLLING NARRATIVE STREAM -->
        <div class="lg:col-span-6 space-y-20">
          <div
            v-for="session in sessions"
            :id="`session-${session.id}`"
            :key="session.id"
            class="space-y-12"
          >
            <!-- Session Chapter Header + Optional Cover Plate -->
            <div class="pb-6 border-b border-zinc-800/90 space-y-4">
              <div
                v-if="session.coverImage"
                class="relative rounded-lg overflow-hidden border border-zinc-800/90 aspect-[16/10] bg-zinc-950 shadow-xl"
              >
                <img
                  :src="session.coverImage"
                  :alt="`Carátula ${session.title}`"
                  class="w-full h-full object-cover"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-transparent" />
                <div class="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.22em]">
                  <span class="text-amber-300">{{ session.dateLabel }}</span>
                  <span class="text-zinc-300">{{ session.beats.length }} escenas</span>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.22em]">
                <span class="text-rose-400">{{ session.actTitle }}</span>
                <span
                  class="px-2 py-0.5 rounded border text-[10px]"
                  :class="session.status === 'complete'
                    ? 'border-emerald-700/70 bg-emerald-950/50 text-emerald-300'
                    : 'border-amber-700/60 bg-amber-950/40 text-amber-300'"
                >
                  {{ session.status === 'complete' ? 'Crónica Completa' : 'Resumen General · Sumando Sesiones' }}
                </span>
              </div>

              <h3 class="chronicle-display text-2xl sm:text-4xl text-zinc-50 leading-tight">
                {{ session.title }}
              </h3>

              <p class="chronicle-prose text-lg text-zinc-400 italic leading-relaxed">
                {{ session.subtitle }}
              </p>
            </div>

            <!-- Session Beats -->
            <article
              v-for="beat in session.beats"
              :key="beat.id"
              :ref="el => registerBeatEl(beat.id, el as HTMLElement | null)"
              :data-beat-id="beat.id"
              class="lg:min-h-[60vh] flex flex-col justify-center transition-all duration-500 py-4"
              :class="activeBeatId === beat.id ? 'opacity-100 translate-y-0' : 'lg:opacity-45 lg:hover:opacity-80'"
              @click="activateBeatManually(beat)"
            >
              <!-- Mobile Inline Artwork -->
              <div class="lg:hidden relative rounded-lg overflow-hidden border border-zinc-800 mb-5 aspect-[4/3] bg-zinc-950">
                <div
                  v-if="beat.imageFit === 'contain'"
                  class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(235,224,205,0.2)_0%,rgba(9,9,11,0.95)_100%)]"
                />
                <img
                  :src="beat.image"
                  :alt="beat.title"
                  class="w-full h-full"
                  :class="beat.imageFit === 'contain'
                    ? 'object-contain p-4 pb-10'
                    : ['object-cover', beat.imagePosition === 'top' ? 'object-top' : 'object-center']"
                  loading="lazy"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-transparent" />
                <span class="absolute bottom-2.5 left-3 right-3 text-[11px] font-mono text-zinc-300">
                  {{ beat.imageCaption }}
                </span>
              </div>

              <div class="space-y-4">
                <div class="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-400/90">
                  <span>{{ beat.eyebrow }}</span>
                  <span class="text-zinc-700">·</span>
                  <span class="text-zinc-400">{{ beat.locationName }}</span>
                </div>

                <h4 class="chronicle-display text-2xl sm:text-3xl text-zinc-100 leading-snug">
                  {{ beat.title }}
                </h4>

                <div class="space-y-4">
                  <p
                    v-for="(para, pIdx) in beat.narrative"
                    :key="pIdx"
                    class="chronicle-prose text-xl text-zinc-200/95 leading-[1.72]"
                  >
                    {{ para }}
                  </p>
                </div>

                <!-- Dramatic Quote Block -->
                <blockquote
                  v-if="beat.quote"
                  class="my-5 pl-4 py-2 border-l-2 border-rose-500/80 bg-zinc-950/60 rounded-r space-y-1"
                >
                  <p class="chronicle-prose text-xl italic text-rose-100">
                    “{{ beat.quote.text }}”
                  </p>
                  <footer class="font-mono text-[11px] text-zinc-400">
                    — {{ beat.quote.speaker }}
                  </footer>
                </blockquote>

                <!-- Clickable Protagonists / Entities Chips -->
                <div v-if="beat.featuredEntityIds.length > 0" class="pt-3 space-y-2">
                  <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    Protagonistas en esta escena
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="entity in resolveEntities(beat.featuredEntityIds)"
                      :key="entity.id"
                      type="button"
                      class="group inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-950/85 hover:border-amber-500/70 hover:bg-zinc-900 transition-colors text-xs text-zinc-200"
                      @click.stop="$emit('openEntity', entity)"
                    >
                      <img
                        v-if="entity.image"
                        :src="entity.image"
                        :alt="entity.name"
                        class="w-5 h-5 rounded-full object-cover border border-zinc-700"
                      />
                      <span
                        v-else
                        class="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center font-mono text-[10px] text-zinc-300"
                      >
                        {{ entity.name.charAt(0) }}
                      </span>
                      <span class="group-hover:text-amber-200 transition-colors">{{ entity.name }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <!-- Next Session Coming Soon Card -->
          <div class="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/70 p-6 sm:p-8 space-y-2">
            <div class="font-mono text-[10px] uppercase tracking-[0.24em] text-amber-400/90">
              Continúa próximamente
            </div>
            <h4 class="chronicle-display text-xl sm:text-2xl text-zinc-200">
              Sesión {{ String(sessions.length + 1).padStart(2, '0') }} — En preparación
            </h4>
            <p class="chronicle-prose text-lg text-zinc-400">
              Las próximas entregas de la crónica de El Equipo Creativo se irán incorporando sesión por sesión a este archivo vivo.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { AtmosphereMood, ChronicleBeat, ChronicleEntity, ChronicleSession } from '~/types/chronicle'
import { findChronicleEntityById } from '~/utils/chronicleHelpers'

interface Props {
  sessions: ChronicleSession[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  moodChange: [mood: AtmosphereMood, accentHex?: string]
  openEntity: [entity: ChronicleEntity]
}>()

const allBeats = computed(() =>
  props.sessions.flatMap(s => s.beats.map(b => ({ ...b, sessionId: s.id })))
)

const activeBeatId = ref<string>(allBeats.value[0]?.id || '')
const activeBeat = computed(() =>
  allBeats.value.find(b => b.id === activeBeatId.value) || allBeats.value[0]
)
const activeSessionId = computed(() => activeBeat.value?.sessionId || props.sessions[0]?.id || '')

// 3D delicate hover tilt on sticky artwork
const tilt = reactive({ rx: 0, ry: 0 })
const stageTiltStyle = computed(() => ({
  transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.015)`
}))

function handleStagePointerMove(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  tilt.ry = nx * 5.5
  tilt.rx = -ny * 4.5
}

function resetStageTilt() {
  tilt.rx = 0
  tilt.ry = 0
}

function resolveEntities(ids: string[]): ChronicleEntity[] {
  return ids
    .map(id => findChronicleEntityById(id))
    .filter((e): e is ChronicleEntity => Boolean(e))
}

function activateBeatManually(beat: ChronicleBeat) {
  activeBeatId.value = beat.id
  emit('moodChange', beat.mood)
}

function scrollToSession(sessionId: string) {
  const target = document.getElementById(`session-${sessionId}`)
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// IntersectionObserver to drive active sticky beat & WebGL mood smoothly on scroll
const beatElements = new Map<string, HTMLElement>()
let observer: IntersectionObserver | null = null

function registerBeatEl(id: string, el: HTMLElement | null) {
  if (el) {
    beatElements.set(id, el)
    observer?.observe(el)
  } else {
    const existing = beatElements.get(id)
    if (existing) observer?.unobserve(existing)
    beatElements.delete(id)
  }
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      let best: IntersectionObserverEntry | null = null
      for (const entry of entries) {
        if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
          best = entry
        }
      }
      if (best) {
        const id = (best.target as HTMLElement).dataset.beatId
        if (id && id !== activeBeatId.value) {
          activeBeatId.value = id
          const found = allBeats.value.find(b => b.id === id)
          if (found) emit('moodChange', found.mood)
        }
      }
    },
    {
      rootMargin: '-32% 0px -38% 0px',
      threshold: [0.1, 0.35, 0.6]
    }
  )

  for (const el of beatElements.values()) {
    observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<style scoped>
.chronicle-fade-enter-active,
.chronicle-fade-leave-active {
  transition: opacity 0.55s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}
.chronicle-fade-enter-from {
  opacity: 0;
  transform: scale(1.04);
}
.chronicle-fade-leave-to {
  opacity: 0;
  transform: scale(0.985);
}

@keyframes kenBurnsSlow {
  0% {
    transform: scale(1.0);
  }
  100% {
    transform: scale(1.07);
  }
}

.chronicle-ken-burns {
  animation: kenBurnsSlow 18s ease-out forwards;
}
</style>
