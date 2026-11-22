<template>
  <section id="atlas" class="relative z-10 py-24 lg:py-32 border-t border-zinc-800/80">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div class="max-w-2xl space-y-3">
          <div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-amber-400/90">
            <span class="w-8 h-px bg-amber-500/60" />
            <span>Dramatis Personae & Geografía</span>
          </div>
          <h2 class="chronicle-display text-3xl sm:text-5xl text-zinc-50 tracking-wide">
            Atlas de Pilotes
          </h2>
          <p class="chronicle-prose text-lg text-zinc-300/90">
            Reyes, rebeldes, herreros legendarios, amenazas ancestrales y los reinos que marcaron el camino.
          </p>
        </div>

        <!-- View Mode Switcher -->
        <div class="inline-flex rounded border border-zinc-800 bg-zinc-950/90 p-1 font-mono text-xs self-start">
          <button
            type="button"
            class="px-3.5 py-1.5 rounded transition-colors"
            :class="viewMode === 'entities' ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'"
            @click="viewMode = 'entities'"
          >
            Personajes y Facciones ({{ nonPartyEntities.length }})
          </button>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded transition-colors"
            :class="viewMode === 'places' ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'"
            @click="viewMode = 'places'"
          >
            Reinos y Lugares ({{ places.length }})
          </button>
        </div>
      </div>

      <!-- ENTITIES DIRECTORY -->
      <div v-if="viewMode === 'entities'" class="space-y-6">
        <!-- Filter Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="cat in categoryFilters"
              :key="cat.value"
              type="button"
              class="px-2.5 py-1 rounded border font-mono text-[11px] transition-colors"
              :class="selectedGroup === cat.value
                ? 'border-rose-500/80 bg-rose-950/50 text-rose-200'
                : 'border-zinc-800 bg-zinc-950/75 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'"
              @click="selectedGroup = cat.value"
            >
              {{ cat.label }}
            </button>
          </div>

          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar NPC, facción o título..."
            class="w-full sm:w-64 px-3 py-1.5 rounded bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
          />
        </div>

        <!-- Portrait Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <button
            v-for="entity in filteredEntities"
            :key="entity.id"
            type="button"
            class="group text-left rounded-lg border border-zinc-800/90 bg-zinc-950/85 overflow-hidden hover:border-zinc-600 transition-all duration-300 flex flex-col"
            @click="$emit('openEntity', entity)"
          >
            <div class="relative aspect-[4/5] w-full bg-zinc-900 overflow-hidden">
              <div
                v-if="entity.imageFit === 'contain'"
                class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(235,224,205,0.22)_0%,rgba(24,24,27,0.96)_100%)]"
              />
              <img
                v-if="entity.image"
                :src="entity.image"
                :alt="entity.name"
                class="w-full h-full transition-transform duration-700 group-hover:scale-105"
                :class="entity.imageFit === 'contain' ? 'object-contain p-4 pb-12' : 'object-cover object-top'"
                loading="lazy"
              />
              <div
                v-else
                class="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-600 chronicle-display text-4xl"
              >
                {{ entity.name.charAt(0) }}
              </div>
              <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

              <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-zinc-950/85 border border-zinc-800 font-mono text-[10px] text-zinc-300">
                {{ entity.statusLabel }}
              </span>

              <div class="absolute bottom-2.5 left-3 right-3">
                <div class="font-mono text-[10px] uppercase tracking-wider text-amber-400/90 truncate">
                  {{ groupLabel(entity.group) }}
                </div>
                <h3 class="chronicle-display text-xl text-zinc-50 group-hover:text-amber-200 transition-colors truncate">
                  {{ entity.name }}
                </h3>
              </div>
            </div>

            <div class="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
              <p class="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                {{ entity.shortSummary }}
              </p>
              <div class="pt-2 border-t border-zinc-800/70 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                <span class="truncate">{{ entity.race }}</span>
                <span class="text-zinc-300 group-hover:text-amber-300 shrink-0">Ver dossier →</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- PLACES & KINGDOMS ATLAS -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article
          v-for="place in places"
          :key="place.id"
          class="rounded-lg border border-zinc-800/90 bg-zinc-950/85 overflow-hidden flex flex-col"
        >
          <div class="relative aspect-[16/9] bg-zinc-900 overflow-hidden">
            <img
              :src="place.image"
              :alt="place.name"
              class="w-full h-full object-cover"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/25 to-transparent" />
            <div class="absolute bottom-3 left-4 right-4">
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
                {{ place.region }}
              </span>
              <h3 class="chronicle-display text-2xl text-zinc-50">
                {{ place.name }}
              </h3>
            </div>
          </div>

          <div class="p-5 space-y-4 flex-1 flex flex-col justify-between">
            <div class="space-y-3">
              <p class="chronicle-prose text-lg text-zinc-200/95 leading-relaxed">
                {{ place.description }}
              </p>
              <ul class="space-y-1.5 text-xs text-zinc-400">
                <li v-for="(fact, fi) in place.keyFacts" :key="fi" class="flex items-start gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500/80 mt-1.5 shrink-0" />
                  <span>{{ fact }}</span>
                </li>
              </ul>
            </div>

            <div v-if="resolvePlaceEntities(place.relatedEntityIds).length" class="pt-3 border-t border-zinc-800/80 flex flex-wrap gap-1.5">
              <button
                v-for="ent in resolvePlaceEntities(place.relatedEntityIds)"
                :key="ent.id"
                type="button"
                class="px-2 py-1 rounded border border-zinc-800 bg-zinc-900/70 hover:border-amber-500/70 font-mono text-[11px] text-zinc-200 transition-colors"
                @click="$emit('openEntity', ent)"
              >
                {{ ent.name }}
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ChronicleEntity, ChroniclePlace, EntityRoleGroup } from '~/types/chronicle'
import { findChronicleEntityById } from '~/utils/chronicleHelpers'

interface Props {
  entities: ChronicleEntity[]
  places: ChroniclePlace[]
}

const props = defineProps<Props>()
defineEmits<{
  openEntity: [entity: ChronicleEntity]
}>()

const viewMode = ref<'entities' | 'places'>('entities')
const selectedGroup = ref<EntityRoleGroup | 'all'>('all')
const searchQuery = ref('')

const nonPartyEntities = computed(() =>
  props.entities.filter(e => !e.isPartyMember)
)

const categoryFilters: Array<{ value: EntityRoleGroup | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'rebellion', label: 'Rebelión & Pilotes' },
  { value: 'dwarf_kingdom', label: 'Reino Enano' },
  { value: 'goblin_kingdom', label: 'Reino Duende' },
  { value: 'puente_gris', label: 'Puente Gris' },
  { value: 'ally', label: 'Herreros & Aliados' },
  { value: 'antagonist', label: 'Antagonistas' },
  { value: 'deity', label: 'Dioses' }
]

const filteredEntities = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return nonPartyEntities.value.filter(entity => {
    if (selectedGroup.value !== 'all' && entity.group !== selectedGroup.value) return false
    if (!q) return true
    return (
      entity.name.toLowerCase().includes(q) ||
      (entity.alias?.toLowerCase().includes(q) ?? false) ||
      entity.title.toLowerCase().includes(q) ||
      entity.shortSummary.toLowerCase().includes(q)
    )
  })
})

function groupLabel(group: EntityRoleGroup): string {
  const labels: Record<EntityRoleGroup, string> = {
    party: 'El Equipo Creativo',
    rebellion: 'Rebelión de Pilotes',
    dwarf_kingdom: 'Reino Enano',
    goblin_kingdom: 'Reino Duende',
    puente_gris: 'Puente Gris',
    ally: 'Aliados',
    antagonist: 'Antagonista',
    deity: 'Deidad'
  }
  return labels[group] || group
}

function resolvePlaceEntities(ids: string[]): ChronicleEntity[] {
  return ids
    .map(id => findChronicleEntityById(id))
    .filter((e): e is ChronicleEntity => Boolean(e))
}
</script>
