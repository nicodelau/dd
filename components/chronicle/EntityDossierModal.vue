<template>
  <Teleport to="body">
    <Transition name="dossier-fade">
      <div
        v-if="entity"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/85 backdrop-blur-md"
        @click.self="$emit('close')"
      >
        <div
          class="relative w-full max-w-4xl max-h-[88vh] rounded-lg border border-zinc-700/90 bg-zinc-950 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
        >
          <!-- Close Button -->
          <button
            type="button"
            class="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 aspect-square shrink-0 p-0 leading-none rounded-full bg-zinc-950/85 border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
            title="Cerrar dossier (Esc)"
            aria-label="Cerrar dossier"
            @click="$emit('close')"
          >
            <UIcon name="i-heroicons-x-mark" class="w-4 h-4 block shrink-0" />
          </button>

          <!-- Left Portrait Panel -->
          <div class="md:col-span-5 relative bg-zinc-900 min-h-[260px] md:min-h-full">
            <div
              v-if="entity.imageFit === 'contain'"
              class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(235,224,205,0.22)_0%,rgba(24,24,27,0.98)_100%)]"
            />
            <img
              v-if="entity.image"
              :src="entity.image"
              :alt="entity.name"
              class="w-full h-full max-h-[42vh] md:max-h-none"
              :class="entity.imageFit === 'contain' ? 'object-contain p-6 pb-16' : 'object-cover object-top'"
            />
            <div
              v-else
              class="w-full h-full flex items-center justify-center chronicle-display text-6xl text-zinc-700"
            >
              {{ entity.name.charAt(0) }}
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
            <div class="absolute bottom-4 left-4 right-4 space-y-1">
              <span
                class="inline-block px-2 py-0.5 rounded bg-zinc-950/90 border border-zinc-700 font-mono text-[10px] uppercase tracking-wider text-zinc-200"
              >
                {{ entity.statusLabel }}
              </span>
              <p v-if="entity.quote" class="chronicle-prose text-base italic text-zinc-200/95">
                “{{ entity.quote }}”
              </p>
            </div>
          </div>

          <!-- Right Narrative Content -->
          <div class="md:col-span-7 p-6 sm:p-8 overflow-y-auto max-h-[52vh] md:max-h-[88vh] space-y-5">
            <div class="space-y-1.5 pr-8">
              <div class="font-mono text-[11px] uppercase tracking-[0.22em]" :style="{ color: entity.accentHex }">
                {{ entity.race }} · {{ entity.roleClass }}
              </div>
              <h3 class="chronicle-display text-3xl text-zinc-50 leading-tight">
                {{ entity.name }}
              </h3>
              <p class="font-mono text-xs text-zinc-400">
                {{ entity.title }}<span v-if="entity.alias"> · Alias “{{ entity.alias }}”</span>
              </p>
            </div>

            <div class="space-y-3">
              <p
                v-for="(para, i) in entity.fullStory"
                :key="i"
                class="chronicle-prose text-lg text-zinc-200/95 leading-[1.68]"
              >
                {{ para }}
              </p>
            </div>

            <div v-if="entity.highlights.length" class="pt-4 border-t border-zinc-800 space-y-2">
              <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                Datos Clave
              </div>
              <ul class="space-y-1.5 text-xs text-zinc-300">
                <li v-for="(h, hi) in entity.highlights" :key="hi" class="flex items-start gap-2">
                  <span class="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" :style="{ backgroundColor: entity.accentHex }" />
                  <span>{{ h }}</span>
                </li>
              </ul>
            </div>

            <div v-if="related.length" class="pt-4 border-t border-zinc-800 space-y-2">
              <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                Relaciones
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="rel in related"
                  :key="rel.target.id"
                  type="button"
                  class="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-zinc-800 bg-zinc-900 hover:border-amber-500/70 transition-colors text-xs"
                  @click="$emit('selectEntity', rel.target)"
                >
                  <img
                    v-if="rel.target.image"
                    :src="rel.target.image"
                    :alt="rel.target.name"
                    class="w-5 h-5 rounded-full object-cover border border-zinc-700"
                  />
                  <span class="text-zinc-100">{{ rel.target.name }}</span>
                  <span class="text-[10px] font-mono text-zinc-500">· {{ rel.label }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { ChronicleEntity } from '~/types/chronicle'
import { getRelatedEntities } from '~/utils/chronicleHelpers'

interface Props {
  entity: ChronicleEntity | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  selectEntity: [entity: ChronicleEntity]
}>()

const related = computed(() => (props.entity ? getRelatedEntities(props.entity) : []))

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.entity) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.dossier-fade-enter-active,
.dossier-fade-leave-active {
  transition: opacity 0.25s ease;
}
.dossier-fade-enter-from,
.dossier-fade-leave-to {
  opacity: 0;
}
</style>
