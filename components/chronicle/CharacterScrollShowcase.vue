<template>
  <section id="equipo" class="relative z-10 py-24 lg:py-32 border-t border-zinc-800/80">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
      <!-- Header -->
      <div class="max-w-3xl mb-12 lg:mb-16 space-y-4">
        <div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-rose-400">
          <span class="w-8 h-px bg-rose-500/70" />
          <span>Protagonistas · Fichas en Scroll</span>
        </div>
        <h2 class="chronicle-display text-3xl sm:text-5xl text-zinc-50 tracking-wide">
          El Equipo Creativo
        </h2>
        <p class="chronicle-prose text-lg sm:text-xl text-zinc-300/90 leading-relaxed">
          Reclutados en secreto por encargo del Rey Bennardi para los platos sucios de Pilotes —
          y convertidos en la fuerza más impredecible del continente. Deslizá para inspeccionar
          cada ficha o tocá un retrato para saltar directo.
        </p>
      </div>

      <!-- Sticky Quick-Jump Portrait Bar -->
      <div class="sticky top-14 z-20 -mx-4 px-4 py-3 mb-10 bg-zinc-950/85 backdrop-blur-md border-y border-zinc-800/80">
        <div
          ref="stripContainerRef"
          class="flex items-center gap-2 overflow-x-auto scrollbar-none scroll-smooth"
        >
          <button
            v-for="(member, idx) in members"
            :key="member.id"
            :ref="el => registerPillEl(member.id, el as HTMLElement | null)"
            type="button"
            :aria-current="activeMemberId === member.id ? 'true' : undefined"
            class="shrink-0 flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs font-mono transition-all"
            :class="activeMemberId === member.id
              ? 'border-zinc-400 bg-zinc-900 text-zinc-50 scale-[1.02]'
              : 'border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'"
            :style="activeMemberId === member.id ? { borderColor: member.accentHex } : undefined"
            @click="scrollToMember(member.id)"
          >
            <img
              v-if="member.image"
              :src="member.image"
              :alt="member.name"
              class="w-6 h-6 rounded-full object-cover border border-zinc-700"
            />
            <span class="text-[10px] text-zinc-500">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span>{{ member.name.split(' ')[0] }}</span>
          </button>
        </div>
      </div>

      <!-- 2-Column Sticky Portrait Showcase + Scrolling Full Character Sheets -->
      <div class="lg:grid lg:grid-cols-12 lg:gap-12 items-start">
        <!-- STICKY PORTRAIT MONUMENT (Desktop) -->
        <div class="hidden lg:block lg:col-span-5 lg:sticky lg:top-32">
          <div
            class="relative h-[calc(100vh-10.5rem)] max-h-[720px] rounded-lg border border-zinc-800 bg-zinc-950/90 overflow-hidden shadow-2xl"
            @pointermove="handlePortraitTilt"
            @pointerleave="resetPortraitTilt"
          >
            <!-- Essence aura behind portrait -->
            <div
              class="absolute inset-0 transition-all duration-700 opacity-50 pointer-events-none"
              :style="activeAuraStyle"
            />

            <div
              class="relative w-full h-full transition-transform duration-300 ease-out will-change-transform"
              :style="portraitTiltStyle"
            >
              <Transition name="portrait-morph" mode="out-in">
                <div :key="activeMember.id" class="relative w-full h-full">
                  <img
                    v-if="activeMember.image"
                    :src="activeMember.image"
                    :alt="activeMember.name"
                    class="w-full h-full object-cover object-top"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                </div>
              </Transition>
            </div>

            <!-- Corner index + status stamp -->
            <div class="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <span class="px-2.5 py-1 rounded bg-zinc-950/85 backdrop-blur border border-zinc-800 font-mono text-[11px] tabular-nums text-zinc-300">
                {{ String(activeMemberIndex + 1).padStart(2, '0') }} / {{ String(members.length).padStart(2, '0') }}
              </span>
              <span
                class="px-2.5 py-1 rounded backdrop-blur border font-mono text-[10px] uppercase tracking-wider"
                :class="statusBadgeClass(activeMember.status)"
              >
                {{ activeMember.statusLabel }}
              </span>
            </div>

            <!-- Portrait Bottom Nameplate -->
            <div class="absolute bottom-0 inset-x-0 p-6 space-y-2 pointer-events-none">
              <div
                class="w-12 h-0.5 transition-colors duration-500"
                :style="{ backgroundColor: activeMember.accentHex }"
              />
              <div class="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                {{ activeMember.race }} · {{ activeMember.roleClass }}
              </div>
              <h3 class="chronicle-display text-3xl text-zinc-50 leading-none">
                {{ activeMember.name }}
              </h3>
              <p v-if="activeMember.quote" class="chronicle-prose text-base italic text-zinc-300/90 pt-1">
                “{{ activeMember.quote }}”
              </p>
            </div>
          </div>
        </div>

        <!-- SCROLLING CHARACTER SHEETS -->
        <div class="lg:col-span-7 space-y-16 lg:space-y-24">
          <article
            v-for="(member, idx) in members"
            :id="`member-${member.id}`"
            :key="member.id"
            :ref="el => registerMemberEl(member.id, el as HTMLElement | null)"
            :data-member-id="member.id"
            class="scroll-mt-32 lg:min-h-[76vh] flex flex-col justify-center rounded-lg border bg-zinc-950/80 backdrop-blur-sm p-6 sm:p-8 transition-all duration-500"
            :class="activeMemberId === member.id
              ? 'border-zinc-700 opacity-100 shadow-xl'
              : 'border-zinc-800/80 lg:opacity-50 lg:hover:opacity-85'"
            :style="activeMemberId === member.id ? { borderColor: `${member.accentHex}75` } : undefined"
            @click="activateMember(member)"
          >
            <!-- Mobile Portrait Header -->
            <div class="lg:hidden relative rounded-md overflow-hidden border border-zinc-800 mb-6 aspect-[3/4] max-h-96 bg-zinc-950">
              <img
                v-if="member.image"
                :src="member.image"
                :alt="member.name"
                class="w-full h-full object-cover object-top"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
              <span
                class="absolute top-3 right-3 px-2 py-0.5 rounded border font-mono text-[10px] uppercase"
                :class="statusBadgeClass(member.status)"
              >
                {{ member.statusLabel }}
              </span>
            </div>

            <!-- Sheet Top Row -->
            <div class="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-800/90">
              <div class="space-y-1.5">
                <div class="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
                  <span :style="{ color: member.accentHex }">Ficha {{ String(idx + 1).padStart(2, '0') }}</span>
                  <span v-if="member.alias">· Alias “{{ member.alias }}”</span>
                </div>
                <h3 class="chronicle-display text-3xl sm:text-4xl text-zinc-50">
                  {{ member.name }}
                </h3>
                <p class="font-mono text-xs text-zinc-400">
                  {{ member.title }}
                </p>
              </div>

              <!-- Direct link to playable D&D character sheet if matched -->
              <NuxtLink
                v-if="matchedPlayableChar(member)"
                :to="`/characters/${matchedPlayableChar(member)!.id}`"
                class="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-zinc-700 bg-zinc-900 hover:border-amber-500 text-xs font-mono text-zinc-100 hover:text-amber-200 transition-colors"
                @click.stop
              >
                <UIcon name="i-heroicons-document-text" class="w-4 h-4 text-amber-400" />
                <span>Ficha de Juego</span>
                <span v-if="matchedPlayableChar(member)?.classLevel" class="text-[10px] text-zinc-400 tabular-nums">
                  Nv.{{ matchedPlayableChar(member)!.classLevel }}
                </span>
              </NuxtLink>
            </div>

            <!-- Core Metadata Strip -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 py-4 border-b border-zinc-800/70 font-mono text-xs">
              <div>
                <span class="block text-[10px] uppercase tracking-wider text-zinc-500">Raza</span>
                <span class="text-zinc-200">{{ member.race }}</span>
              </div>
              <div>
                <span class="block text-[10px] uppercase tracking-wider text-zinc-500">Clase / Rol</span>
                <span class="text-zinc-200">{{ member.roleClass }}</span>
              </div>
              <div v-if="member.deityOrPatron" class="col-span-2 sm:col-span-1">
                <span class="block text-[10px] uppercase tracking-wider text-zinc-500">Devoción / Vínculo</span>
                <span class="text-amber-200/95">{{ member.deityOrPatron }}</span>
              </div>
            </div>

            <!-- Signature Powers -->
            <div v-if="member.signaturePowers?.length" class="flex flex-wrap gap-1.5 pt-4">
              <span
                v-for="power in member.signaturePowers"
                :key="power"
                class="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 font-mono text-[11px] text-zinc-200"
              >
                {{ power }}
              </span>
            </div>

            <!-- Story Paragraphs -->
            <div class="space-y-3.5 py-5">
              <p
                v-for="(para, pIdx) in member.fullStory"
                :key="pIdx"
                class="chronicle-prose text-lg sm:text-[19px] text-zinc-200/95 leading-[1.7]"
              >
                {{ para }}
              </p>
            </div>

            <!-- Highlights -->
            <div v-if="member.highlights.length" class="pt-4 border-t border-zinc-800/70 space-y-2">
              <div class="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                Hitos y Rasgos Clave
              </div>
              <ul class="space-y-1.5 text-sm text-zinc-300">
                <li v-for="(h, hi) in member.highlights" :key="hi" class="flex items-start gap-2">
                  <span
                    class="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    :style="{ backgroundColor: member.accentHex }"
                  />
                  <span>{{ h }}</span>
                </li>
              </ul>
            </div>

            <!-- Clickable Cross-Linked Relations -->
            <div v-if="resolvedRelations(member).length" class="pt-5 mt-4 border-t border-zinc-800/70 space-y-2">
              <div class="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                Vínculos en la Campaña
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="rel in resolvedRelations(member)"
                  :key="rel.target.id"
                  type="button"
                  class="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/70 hover:border-amber-500/70 transition-colors text-xs"
                  @click.stop="$emit('openEntity', rel.target)"
                >
                  <img
                    v-if="rel.target.image"
                    :src="rel.target.image"
                    :alt="rel.target.name"
                    class="w-5 h-5 rounded-full object-cover border border-zinc-700"
                  />
                  <span class="text-zinc-100 font-medium">{{ rel.target.name }}</span>
                  <span class="text-[10px] font-mono text-zinc-500">· {{ rel.label }}</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { AtmosphereMood, ChronicleEntity, EntityStatus } from '~/types/chronicle'
import {
  computeCenteredHorizontalScrollLeft,
  getRelatedEntities,
  matchPlayableCharacterId
} from '~/utils/chronicleHelpers'

interface PlayableCharSummary {
  id: string
  characterName?: string
  name?: string
  classLevel?: number
}

interface Props {
  members: ChronicleEntity[]
  playableCharacters?: PlayableCharSummary[]
}

const props = withDefaults(defineProps<Props>(), {
  playableCharacters: () => []
})

const emit = defineEmits<{
  moodChange: [mood: AtmosphereMood, accentHex?: string]
  openEntity: [entity: ChronicleEntity]
}>()

const activeMemberId = ref<string>(props.members[0]?.id || '')
const activeMemberIndex = computed(() =>
  Math.max(0, props.members.findIndex(m => m.id === activeMemberId.value))
)
const activeMember = computed(() => props.members[activeMemberIndex.value] || props.members[0])

const activeAuraStyle = computed(() => {
  const c1 = activeMember.value?.accentHex || '#9f1239'
  const c2 = activeMember.value?.secondaryHex || '#18181b'
  return {
    background: `radial-gradient(circle at 25% 20%, ${c1}66 0%, transparent 55%), radial-gradient(circle at 80% 80%, ${c2}44 0%, transparent 55%)`
  }
})

// Interactive 3D tilt on sticky portrait
const tilt = reactive({ rx: 0, ry: 0 })
const portraitTiltStyle = computed(() => ({
  transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.01)`
}))

function handlePortraitTilt(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  tilt.ry = nx * 6
  tilt.rx = -ny * 5
}

function resetPortraitTilt() {
  tilt.rx = 0
  tilt.ry = 0
}

function statusBadgeClass(status: EntityStatus): string {
  switch (status) {
    case 'active': return 'border-emerald-700/70 bg-emerald-950/80 text-emerald-300'
    case 'imprisoned': return 'border-amber-700/70 bg-amber-950/80 text-amber-300'
    case 'fallen': return 'border-rose-800/80 bg-rose-950/80 text-rose-300'
    case 'defeated': return 'border-zinc-700 bg-zinc-900/80 text-zinc-400'
    default: return 'border-sky-700/70 bg-sky-950/80 text-sky-300'
  }
}

function resolvedRelations(member: ChronicleEntity) {
  return getRelatedEntities(member)
}

function matchedPlayableChar(member: ChronicleEntity): PlayableCharSummary | null {
  const id = matchPlayableCharacterId(member, props.playableCharacters)
  if (!id) return null
  return props.playableCharacters.find(c => c.id === id) || null
}

const stripContainerRef = ref<HTMLElement | null>(null)
const pillEls = new Map<string, HTMLElement>()

function registerPillEl(id: string, el: HTMLElement | null) {
  if (el) {
    pillEls.set(id, el)
  } else {
    pillEls.delete(id)
  }
}

function centerActivePill(memberId: string, behavior: ScrollBehavior = 'smooth') {
  const container = stripContainerRef.value
  const pill = pillEls.get(memberId)
  if (!container || !pill) return

  const containerRect = container.getBoundingClientRect()
  const pillRect = pill.getBoundingClientRect()
  const targetLeft = computeCenteredHorizontalScrollLeft({
    currentScrollLeft: container.scrollLeft,
    containerLeft: containerRect.left,
    containerWidth: container.clientWidth,
    containerScrollWidth: container.scrollWidth,
    itemLeft: pillRect.left,
    itemWidth: pillRect.width
  })

  if (targetLeft === null) return

  if (typeof container.scrollTo === 'function') {
    container.scrollTo({ left: targetLeft, behavior })
  } else {
    pill.scrollIntoView({ behavior, inline: 'center', block: 'nearest' })
  }
}

watch(activeMemberId, (id) => {
  if (!id) return
  nextTick(() => centerActivePill(id, 'smooth'))
})

function activateMember(member: ChronicleEntity) {
  activeMemberId.value = member.id
  emit('moodChange', member.mood, member.accentHex)
}

function scrollToMember(memberId: string) {
  const found = props.members.find(m => m.id === memberId)
  if (found) {
    activeMemberId.value = found.id
    emit('moodChange', found.mood, found.accentHex)
  }
  const el = document.getElementById(`member-${memberId}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const memberEls = new Map<string, HTMLElement>()
let observer: IntersectionObserver | null = null

function registerMemberEl(id: string, el: HTMLElement | null) {
  if (el) {
    memberEls.set(id, el)
    observer?.observe(el)
  } else {
    const prev = memberEls.get(id)
    if (prev) observer?.unobserve(prev)
    memberEls.delete(id)
  }
}

onMounted(() => {
  nextTick(() => {
    if (activeMemberId.value) centerActivePill(activeMemberId.value, 'auto')
  })

  observer = new IntersectionObserver(
    (entries) => {
      let best: IntersectionObserverEntry | null = null
      let bestScore = -1
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        // Use visible pixel height so tall mobile character sheets trigger reliably
        const score = entry.intersectionRect.height || entry.intersectionRatio
        if (score > bestScore) {
          bestScore = score
          best = entry
        }
      }
      if (best) {
        const id = (best.target as HTMLElement).dataset.memberId
        if (id && id !== activeMemberId.value) {
          activeMemberId.value = id
          const found = props.members.find(m => m.id === id)
          if (found) emit('moodChange', found.mood, found.accentHex)
        }
      }
    },
    {
      rootMargin: '-28% 0px -36% 0px',
      threshold: [0, 0.05, 0.15, 0.35, 0.6]
    }
  )

  for (const el of memberEls.values()) {
    observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<style scoped>
.portrait-morph-enter-active,
.portrait-morph-leave-active {
  transition: opacity 0.45s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}
.portrait-morph-enter-from {
  opacity: 0;
  transform: scale(1.06);
}
.portrait-morph-leave-to {
  opacity: 0;
  transform: scale(0.97);
}
</style>
