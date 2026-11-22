<template>
  <UModal v-model="open" :ui="{ width: 'sm:max-w-2xl' }">
    <div class="bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/90">
        <div>
          <h3 class="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <UIcon name="i-heroicons-cube" class="w-4 h-4 text-amber-400" />
            Aspecto de tus Dados 3D
          </h3>
          <p class="text-[11px] text-zinc-400 mt-0.5">
            Inspeccioná cada dado en 3D real. Todos en la mesa verán tus tiradas con este aspecto.
          </p>
        </div>
        <UButton color="gray" variant="ghost" size="xs" icon="i-heroicons-x-mark" @click="open = false" />
      </div>

      <div class="p-4 space-y-4 max-h-[85vh] overflow-y-auto">
        <!-- Live Interactive 3D Dice Preview Stage -->
        <ClientOnly>
          <DiceSkinPreview3D v-if="open" :skin="modelSkin" />
        </ClientOnly>

        <!-- 6 Skin Selector Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            v-for="skin in skins"
            :key="skin.id"
            type="button"
            class="flex items-start gap-3 p-2.5 rounded-md border text-left transition-colors"
            :class="modelSkin === skin.id
              ? 'bg-zinc-900 border-amber-500/80 ring-1 ring-amber-500/30'
              : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/70'"
            @click="selectSkin(skin.id)"
          >
            <div
              class="w-10 h-10 rounded-md border border-zinc-700 shrink-0 shadow-inner"
              :style="{ background: skin.swatchCss }"
            />
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1">
                <span class="text-xs font-semibold text-zinc-100 truncate">{{ skin.name }}</span>
                <UIcon
                  v-if="modelSkin === skin.id"
                  name="i-heroicons-check-circle"
                  class="w-4 h-4 text-amber-400 shrink-0"
                />
              </div>
              <p class="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                {{ skin.description }}
              </p>
            </div>
          </button>
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-zinc-800">
          <UButton
            color="amber"
            variant="soft"
            size="xs"
            icon="i-heroicons-play"
            @click="previewCurrentSkin"
          >
            Probar tirada completa en mesa
          </UButton>
          <UButton color="white" size="xs" @click="open = false">
            Listo
          </UButton>
        </div>
      </div>
    </div>
  </UModal>
</template>

<script setup lang="ts">
import type { DiceSkinId } from '~/types/vtt'
import { DICE_SKINS } from '~/utils/diceSkins'
import DiceSkinPreview3D from './DiceSkinPreview3D.vue'

interface Props {
  modelValue: boolean
  modelSkin: DiceSkinId
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  selectSkin: [skin: DiceSkinId]
  previewRoll: []
}>()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const skins = DICE_SKINS

function selectSkin(id: DiceSkinId) {
  emit('selectSkin', id)
}

function previewCurrentSkin() {
  open.value = false
  emit('previewRoll')
}
</script>
