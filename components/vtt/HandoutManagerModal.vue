<template>
  <UModal v-model="open" :ui="{ width: 'sm:max-w-2xl' }">
    <div class="bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/90">
        <div class="flex items-center gap-2">
          <UIcon name="i-heroicons-photo" class="w-4 h-4 text-rose-500" />
          <h3 class="text-sm font-semibold text-zinc-100">Imágenes / Handouts para Jugadores</h3>
        </div>
        <UButton color="gray" variant="ghost" size="xs" icon="i-heroicons-x-mark" @click="open = false" />
      </div>

      <div class="p-4 space-y-5 max-h-[78vh] overflow-y-auto">
        <!-- New Handout Form -->
        <div class="space-y-3 p-3.5 rounded-md border border-zinc-800 bg-zinc-900/50">
          <div class="text-xs font-mono uppercase tracking-wider text-zinc-400">
            Nueva imagen / escena
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-zinc-400 mb-1">Título</label>
              <UInput v-model="title" placeholder="Ej. Cartel de Se Busca, NPC, Cueva..." size="sm" />
            </div>
            <div>
              <label class="block text-xs text-zinc-400 mb-1">Descripción / Epígrafe (opcional)</label>
              <UInput v-model="caption" placeholder="Texto breve que verán los jugadores" size="sm" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label class="block text-xs text-zinc-400 mb-1">Subir archivo de imagen</label>
              <input
                type="file"
                accept="image/*"
                class="block w-full text-xs text-zinc-400 file:mr-2 file:py-1.5 file:px-3 file:rounded file:border file:border-zinc-700 file:bg-zinc-800 file:text-zinc-200 file:text-xs hover:file:bg-zinc-700 cursor-pointer"
                @change="handleFileSelect"
              />
            </div>
            <div>
              <label class="block text-xs text-zinc-400 mb-1">O pegar URL directa</label>
              <UInput v-model="imageUrl" placeholder="https://..." size="sm" />
            </div>
          </div>

          <div v-if="imageUrl" class="flex items-center gap-3 p-2 rounded border border-zinc-800 bg-zinc-950">
            <img :src="imageUrl" alt="Preview" class="w-20 h-14 object-cover rounded border border-zinc-800" />
            <div class="flex-1 min-w-0">
              <div class="text-xs font-medium text-zinc-200 truncate">{{ title || 'Sin título' }}</div>
              <div class="text-[11px] text-zinc-500 truncate font-mono">{{ imageUrl }}</div>
            </div>
            <UButton
              color="rose"
              size="xs"
              icon="i-heroicons-eye"
              :loading="isUploading || isSubmitting"
              @click="submitHandout(true)"
            >
              Mostrar a todos
            </UButton>
            <UButton
              color="gray"
              variant="outline"
              size="xs"
              :loading="isUploading || isSubmitting"
              @click="submitHandout(false)"
            >
              Solo guardar
            </UButton>
          </div>
        </div>

        <!-- Saved Gallery -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Biblioteca de la sala ({{ handouts.length }})
            </span>
            <UButton
              v-if="activeHandout"
              color="gray"
              variant="soft"
              size="2xs"
              icon="i-heroicons-eye-slash"
              @click="$emit('hideAll')"
            >
              Ocultar proyección activa
            </UButton>
          </div>

          <div v-if="handouts.length === 0" class="text-center py-6 border border-dashed border-zinc-800 rounded text-xs text-zinc-500 font-mono">
            Todavía no compartiste imágenes en esta sala.
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div
              v-for="h in handouts"
              :key="h.id"
              class="flex items-center gap-2.5 p-2 rounded border transition-colors"
              :class="h.isVisibleToAll ? 'border-rose-500/70 bg-rose-950/20' : 'border-zinc-800 bg-zinc-900/50'"
            >
              <img :src="h.imageUrl" :alt="h.title" class="w-16 h-12 object-cover rounded border border-zinc-800 shrink-0" />
              <div class="min-w-0 flex-1">
                <div class="text-xs font-semibold text-zinc-100 truncate">{{ h.title }}</div>
                <div v-if="h.caption" class="text-[11px] text-zinc-400 truncate">{{ h.caption }}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <UButton
                  :color="h.isVisibleToAll ? 'rose' : 'white'"
                  :variant="h.isVisibleToAll ? 'solid' : 'soft'"
                  size="2xs"
                  icon="i-heroicons-eye"
                  @click="$emit('showHandout', h.id)"
                >
                  {{ h.isVisibleToAll ? 'En vivo' : 'Mostrar' }}
                </UButton>
                <UButton
                  color="gray"
                  variant="ghost"
                  size="2xs"
                  icon="i-heroicons-trash"
                  @click="$emit('deleteHandout', h.id)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </UModal>
</template>

<script setup lang="ts">
import type { DmHandout } from '~/types/vtt'

interface Props {
  modelValue: boolean
  handouts: DmHandout[]
  activeHandout: DmHandout | null
  uploadFn: (file: File) => Promise<string>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  addHandout: [payload: { title: string; imageUrl: string; caption?: string; showNow: boolean }]
  showHandout: [handoutId: string]
  hideAll: []
  deleteHandout: [handoutId: string]
}>()

const toast = useToast()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const title = ref('')
const caption = ref('')
const imageUrl = ref('')
const isUploading = ref(false)
const isSubmitting = ref(false)

async function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  isUploading.value = true
  try {
    const url = await props.uploadFn(file)
    imageUrl.value = url
    if (!title.value) {
      title.value = file.name.replace(/\.[^/.]+$/, '')
    }
  } catch (err: any) {
    toast.add({
      title: 'Error subiendo imagen',
      description: err?.data?.statusMessage || err?.message || 'Intentá nuevamente',
      color: 'rose'
    })
  } finally {
    isUploading.value = false
  }
}

function submitHandout(showNow: boolean) {
  if (!imageUrl.value.trim()) return
  emit('addHandout', {
    title: title.value.trim() || 'Imagen del DM',
    imageUrl: imageUrl.value.trim(),
    caption: caption.value.trim(),
    showNow
  })
  title.value = ''
  caption.value = ''
  imageUrl.value = ''
  if (showNow) open.value = false
}
</script>
