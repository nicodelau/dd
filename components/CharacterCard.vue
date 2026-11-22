<template>
  <div class="group rounded-lg border border-zinc-800/90 bg-zinc-950/85 backdrop-blur-md hover:border-amber-500/50 transition-all duration-300 p-5 flex flex-col justify-between shadow-lg">
    <div>
      <!-- Character Header -->
      <div class="flex items-start justify-between gap-3 pb-4 border-b border-zinc-800/80 mb-4">
        <div class="flex items-center gap-3 min-w-0">
          <div class="h-12 w-12 rounded-full overflow-hidden border border-zinc-700 group-hover:border-amber-500/70 transition-colors bg-zinc-900 shrink-0 flex items-center justify-center">
            <img
              v-if="character.avatar"
              :src="character.avatar"
              :alt="character.characterName"
              class="w-full h-full object-cover object-top"
            />
            <span v-else class="font-display text-lg text-amber-300">
              {{ character.characterName?.charAt(0) || '?' }}
            </span>
          </div>
          <div class="min-w-0">
            <h3 class="font-display text-lg text-zinc-50 group-hover:text-amber-200 transition-colors truncate">
              {{ character.characterName }}
            </h3>
            <p class="font-mono text-[11px] text-zinc-400 truncate">
              {{ character.race }} · {{ character.className || character.characterClass }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <UButton
            v-if="isDM"
            color="rose"
            variant="ghost"
            icon="i-heroicons-eye"
            size="xs"
            @click="showDetailModal = true"
          />
          <UDropdown :items="menuItems" :popper="{ placement: 'bottom-end' }">
            <UButton
              color="gray"
              variant="ghost"
              icon="i-heroicons-ellipsis-vertical"
              size="xs"
            />
          </UDropdown>
        </div>
      </div>

      <!-- Core Stats Strip -->
      <div class="space-y-3 mb-4 font-mono">
        <div class="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-wider">
          <span
            v-if="character.race"
            class="px-2 py-0.5 rounded border border-rose-900/70 bg-rose-950/40 text-rose-200"
          >
            {{ character.race }}
          </span>
          <span
            v-if="character.className || character.characterClass"
            class="px-2 py-0.5 rounded border border-zinc-800 bg-zinc-900 text-zinc-300 tabular-nums"
          >
            {{ character.className || character.characterClass }} Nv.{{ character.classLevel || character.level || 1 }}
          </span>
        </div>

        <div v-if="character.background" class="flex justify-between text-xs">
          <span class="text-zinc-500">{{ t('background') }}</span>
          <span class="text-zinc-200 truncate max-w-[60%] text-right">{{ character.background }}</span>
        </div>

        <!-- HP & AC -->
        <div v-if="character.currentHp !== undefined && character.maxHp" class="space-y-1.5 pt-1">
          <div class="flex items-center justify-between text-xs tabular-nums">
            <span class="flex items-center gap-1.5 text-zinc-300">
              <UIcon name="i-heroicons-heart" class="h-3.5 w-3.5 text-rose-500" />
              {{ character.currentHp }}/{{ character.maxHp }} HP
            </span>
            <span v-if="character.armorClass" class="flex items-center gap-1 text-zinc-300">
              <UIcon name="i-heroicons-shield-check" class="h-3.5 w-3.5 text-amber-400" />
              CA {{ character.armorClass }}
            </span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden border border-zinc-800/80">
            <div
              class="h-full transition-all duration-300"
              :class="healthPercentage <= 25 ? 'bg-rose-500' : healthPercentage <= 50 ? 'bg-amber-500' : 'bg-emerald-500'"
              :style="{ width: `${Math.max(0, Math.min(100, healthPercentage))}%` }"
            />
          </div>
        </div>
      </div>
    </div>

    <div>
      <!-- Assignment Status -->
      <div class="flex items-center justify-between pt-3 border-t border-zinc-800/70 mb-4 font-mono text-[11px]">
        <div v-if="character.user" class="flex items-center gap-2 min-w-0">
          <span class="h-1.5 w-1.5 bg-emerald-400 rounded-full shrink-0" />
          <span class="text-zinc-400 truncate">
            {{ t('assignedTo') }} <span class="text-zinc-100">{{ character.user.username }}</span>
          </span>
        </div>
        <div v-else class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 bg-amber-400 rounded-full shrink-0" />
          <span class="text-zinc-500">{{ t('unassigned') }}</span>
        </div>

        <span v-if="character.createdAt" class="text-[10px] text-zinc-600 shrink-0">
          {{ formatDate(character.createdAt) }}
        </span>
      </div>

      <!-- Action Button -->
      <button
        type="button"
        class="w-full py-2 px-3 rounded border border-zinc-800 bg-zinc-900/75 hover:border-amber-500/70 hover:text-amber-200 font-mono text-xs uppercase tracking-[0.16em] text-zinc-200 transition-colors"
        @click="$emit('view', character)"
      >
        {{ t('viewSheet') }} →
      </button>
    </div>

    <!-- Character Detail Modal -->
    <CharacterDetailModal
      v-model="showDetailModal"
      :character="character"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useTranslations()

interface Character {
  id: number
  playerName?: string
  characterName: string
  race?: string
  className?: string
  characterClass?: string  // alias for className
  classLevel?: number
  level?: number  // alias for classLevel
  background?: string
  currentHp?: number
  maxHp?: number
  armorClass?: number
  createdAt?: string
  avatar?: string
  strength?: number
  dexterity?: number
  constitution?: number
  intelligence?: number
  wisdom?: number
  charisma?: number
  user?: {
    id: number
    username: string
  }
  userId?: number
}

interface Props {
  character: Character
}

const props = defineProps<Props>()

const emit = defineEmits<{
  view: [character: Character]
  edit: [character: Character]
  delete: [character: Character]
  assign: [character: Character]
}>()

// Check if current user is DM
const user = useState('user')
const isDM = computed(() => {
  const userRole = (user.value as any)?.role
  return userRole === 'DM' || userRole === 'ADMIN'
})

// Modal state
const showDetailModal = ref(false)

// Computed properties
const healthPercentage = computed(() => {
  if (!props.character.maxHp || props.character.maxHp === 0) return 0
  return Math.round(((props.character.currentHp || 0) / props.character.maxHp) * 100)
})

const healthColor = computed(() => {
  const percentage = healthPercentage.value
  if (percentage === 0) return 'red'
  if (percentage <= 25) return 'red'
  if (percentage <= 50) return 'yellow'
  return 'green'
})

const isUnconscious = computed(() => (props.character.currentHp || 0) === 0)
const isLowHealth = computed(() => healthPercentage.value <= 25 && healthPercentage.value > 0)
const isHealthy = computed(() => healthPercentage.value > 75)

const menuItems = computed(() => [
  [
    {
      label: t('viewDetails'),
      icon: 'i-heroicons-eye',
      click: () => emit('view', props.character)
    },
    {
      label: t('editCharacter'),
      icon: 'i-heroicons-pencil',
      click: () => emit('edit', props.character)
    }
  ],
  ...(isDM.value ? [[
    {
      label: props.character.user ? t('reassign') : t('assign'),
      icon: 'i-heroicons-user-plus',
      click: () => emit('assign', props.character)
    }
  ]] : []),
  [
    {
      label: t('deleteCharacter'),
      icon: 'i-heroicons-trash',
      click: () => emit('delete', props.character)
    }
  ]
])

// Utility functions
function formatDate(dateString?: string) {
  if (!dateString) return t('unknown')
  
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return t('today')
  if (diffDays === 2) return t('yesterday')
  if (diffDays <= 7) return `${diffDays - 1} ${t('daysAgo')}`
  if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} ${t('weeksAgo')}`
  if (diffDays <= 365) return `${Math.ceil(diffDays / 30)} ${t('monthsAgo')}`
  return `${Math.ceil(diffDays / 365)} ${t('yearsAgo')}`
}
</script>