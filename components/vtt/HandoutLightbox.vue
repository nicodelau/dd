<template>
  <Transition name="fade">
    <div
      v-if="handout"
      class="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      @click.self="$emit('closeLocal')"
    >
      <div class="relative max-w-5xl w-full rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <!-- Top Header -->
        <div class="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/90">
          <div class="min-w-0">
            <h3 class="text-sm font-semibold text-zinc-100 truncate">{{ handout.title }}</h3>
            <p v-if="handout.caption" class="text-xs text-zinc-400 truncate">{{ handout.caption }}</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <UButton
              v-if="isDm"
              color="rose"
              variant="soft"
              size="xs"
              icon="i-heroicons-eye-slash"
              @click="$emit('hideForAll')"
            >
              Ocultar para todos
            </UButton>
            <UButton
              color="gray"
              variant="ghost"
              size="xs"
              icon="i-heroicons-x-mark"
              @click="$emit('closeLocal')"
            >
              Cerrar
            </UButton>
          </div>
        </div>

        <!-- Image Viewport -->
        <div class="flex-1 min-h-0 bg-black flex items-center justify-center overflow-auto p-2">
          <img
            :src="handout.imageUrl"
            :alt="handout.title"
            class="max-w-full max-h-[76vh] object-contain rounded"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import type { DmHandout } from '~/types/vtt'

interface Props {
  handout: DmHandout | null
  isDm: boolean
}

defineProps<Props>()
defineEmits<{
  closeLocal: []
  hideForAll: []
}>()
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
