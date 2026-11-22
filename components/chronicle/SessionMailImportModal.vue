<template>
  <Teleport to="body">
    <Transition name="mail-modal-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md"
        @click.self="$emit('update:modelValue', false)"
      >
        <div class="w-full max-w-4xl max-h-[90vh] rounded-lg border border-zinc-700/90 bg-[#0b0a0e] shadow-2xl flex flex-col overflow-hidden">
          <!-- Header -->
          <div class="px-6 py-4 border-b border-zinc-800/90 flex items-center justify-between gap-4 bg-zinc-950/90">
            <div>
              <div class="font-mono text-[10px] uppercase tracking-[0.24em] text-amber-400">
                Ingesta de Crónica por Mail
              </div>
              <h3 class="font-display text-xl text-zinc-50">
                Importar o Modificar Sesión
              </h3>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="px-2.5 py-1 rounded border border-zinc-700 bg-zinc-900 hover:border-amber-500/70 font-mono text-[11px] text-zinc-300 hover:text-amber-200 transition-colors"
                @click="fillExampleTemplate"
              >
                Cargar plantilla
              </button>
              <button
                type="button"
                class="inline-flex items-center justify-center w-8 h-8 aspect-square shrink-0 p-0 leading-none rounded-full border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors"
                title="Cerrar"
                aria-label="Cerrar"
                @click="$emit('update:modelValue', false)"
              >
                <UIcon name="i-heroicons-x-mark" class="w-4 h-4 block shrink-0" />
              </button>
            </div>
          </div>

          <!-- Body: Left Editor + Right Live Preview -->
          <div class="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/90">
            <!-- Left: Mail Subject, Body & Attached Images Upload -->
            <div class="lg:col-span-7 p-5 space-y-4">
              <div class="space-y-1.5">
                <label class="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Asunto del Mail
                </label>
                <input
                  v-model="subject"
                  type="text"
                  placeholder="[Sesion 12][La cripta del Rey Sombrío]"
                  class="w-full px-3 py-2 rounded bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
                />
              </div>

              <div class="space-y-1.5">
                <label class="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Cuerpo del Mail (formato estándar)
                </label>
                <textarea
                  v-model="body"
                  rows="13"
                  placeholder="SESION: 2&#10;TITULO: ...&#10;ACCION: nueva&#10;&#10;INFORMACION DE LA SESION:&#10;...&#10;&#10;IMAGENES:&#10;- escena.png: descripción"
                  class="w-full px-3 py-2.5 rounded bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70 leading-relaxed resize-y"
                />
              </div>

              <!-- Image Attachments Uploader (auto-maps by filename!) -->
              <div class="p-3.5 rounded border border-zinc-800/90 bg-zinc-950/70 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
                      Adjuntar Imágenes del Mail
                    </div>
                    <p class="text-[11px] text-zinc-500">
                      Subí los archivos nombrados en <span class="font-mono text-zinc-300">IMAGENES:</span> (se vinculan automáticamente por nombre de archivo).
                    </p>
                  </div>
                  <label class="shrink-0 cursor-pointer px-3 py-1.5 rounded border border-zinc-700 bg-zinc-900 hover:border-amber-500/70 font-mono text-[11px] text-zinc-200 transition-colors">
                    <span>{{ uploadingImages ? 'Subiendo...' : '+ Subir archivos' }}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      class="hidden"
                      :disabled="uploadingImages"
                      @change="handleFileSelect"
                    />
                  </label>
                </div>

                <div v-if="Object.keys(imageUrlMap).length > 0" class="flex flex-wrap gap-1.5 pt-1">
                  <span
                    v-for="(url, fileName) in imageUrlMap"
                    :key="fileName"
                    class="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-950/50 border border-emerald-700/60 font-mono text-[10px] text-emerald-300"
                  >
                    <UIcon name="i-heroicons-check-circle" class="w-3.5 h-3.5" />
                    <span>{{ fileName }}</span>
                    <button
                      type="button"
                      class="text-zinc-400 hover:text-white ml-0.5"
                      @click="removeMappedImage(fileName)"
                    >
                      ×
                    </button>
                  </span>
                </div>
              </div>
            </div>

            <!-- Right: Real-Time Parsed Preview -->
            <div class="lg:col-span-5 p-5 bg-zinc-950/60 space-y-4">
              <div class="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                Vista Previa Interpretada
              </div>

              <div
                v-if="parsePreview.error"
                class="p-3.5 rounded border border-rose-900/70 bg-rose-950/30 text-xs font-mono text-rose-300 leading-relaxed"
              >
                {{ parsePreview.error }}
              </div>

              <div v-else-if="parsePreview.session" class="space-y-4">
                <div class="p-3.5 rounded border border-zinc-800 bg-zinc-900/50 space-y-2">
                  <div class="flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
                    <span class="text-amber-400">Sesión {{ parsePreview.parsed!.sessionNumber }}</span>
                    <span
                      class="px-1.5 py-0.5 rounded border"
                      :class="parsePreview.parsed!.action === 'modificar'
                        ? 'border-sky-700 bg-sky-950/60 text-sky-300'
                        : 'border-emerald-700 bg-emerald-950/60 text-emerald-300'"
                    >
                      {{ parsePreview.parsed!.action }}
                    </span>
                  </div>
                  <h4 class="font-display text-lg text-zinc-50 leading-snug">
                    {{ parsePreview.session.title }}
                  </h4>
                  <div class="font-mono text-[10px] text-zinc-400">
                    Clima WebGL detectado: <span class="text-zinc-200 uppercase">{{ parsePreview.session.mood }}</span> · {{ parsePreview.session.beats.length }} escenas
                  </div>
                </div>

                <!-- Images binding status -->
                <div v-if="parsePreview.parsed!.images.length > 0" class="space-y-1.5">
                  <div class="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Imágenes referenciadas
                  </div>
                  <div
                    v-for="img in parsePreview.parsed!.images"
                    :key="img.fileName"
                    class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border border-zinc-800 bg-zinc-950 text-[11px] font-mono"
                  >
                    <span class="truncate text-zinc-200">{{ img.fileName }}</span>
                    <span
                      v-if="isImageResolved(img.fileName)"
                      class="text-emerald-400 shrink-0"
                    >
                      Lista
                    </span>
                    <span v-else class="text-amber-400 shrink-0">
                      Falta subir
                    </span>
                  </div>
                </div>

                <!-- Detected beats preview -->
                <div class="space-y-2">
                  <div class="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Escenas generadas
                  </div>
                  <div
                    v-for="b in parsePreview.session.beats"
                    :key="b.id"
                    class="p-2.5 rounded border border-zinc-800/80 bg-zinc-950/80 space-y-1"
                  >
                    <div class="font-mono text-[10px] text-amber-300">{{ b.eyebrow }}</div>
                    <div class="text-xs font-semibold text-zinc-100">{{ b.title }}</div>
                    <p class="text-[11px] text-zinc-400 line-clamp-2">{{ b.narrative[0] }}</p>
                    <div v-if="b.featuredEntityIds.length" class="flex flex-wrap gap-1 pt-1">
                      <span
                        v-for="eid in b.featuredEntityIds"
                        :key="eid"
                        class="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[9px] text-zinc-300"
                      >
                        {{ eid }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="px-6 py-3.5 border-t border-zinc-800/90 bg-zinc-950/90 flex items-center justify-between gap-3">
            <span class="font-mono text-[10px] text-zinc-500 hidden sm:inline">
              API lista para automatización: POST /api/chronicle/sessions
            </span>
            <div class="flex items-center gap-2 ml-auto">
              <button
                type="button"
                class="px-3.5 py-1.5 rounded border border-zinc-800 text-xs font-mono text-zinc-300 hover:bg-zinc-900"
                @click="$emit('update:modelValue', false)"
              >
                Cancelar
              </button>
              <button
                type="button"
                class="px-4 py-1.5 rounded border border-rose-600/80 bg-rose-950/80 hover:bg-rose-900 text-xs font-mono uppercase tracking-wider text-zinc-50 disabled:opacity-45 transition-colors"
                :disabled="!parsePreview.session || isSubmitting"
                @click="submitMail"
              >
                {{ isSubmitting ? 'Aplicando...' : 'Aplicar a la Crónica' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { ChronicleSession } from '~/types/chronicle'
import { buildChronicleSessionFromMail, parseSessionMail, resolveMailImageUrl } from '~/utils/sessionMailParser'

interface Props {
  modelValue: boolean
  existingSessions: ChronicleSession[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  updated: [sessions: ChronicleSession[], session: ChronicleSession]
}>()

const toast = useToast()
const subject = ref('')
const body = ref('')
const imageUrlMap = reactive<Record<string, string>>({})
const uploadingImages = ref(false)
const isSubmitting = ref(false)

function fillExampleTemplate() {
  const nextNum = Math.max(1, ...props.existingSessions.map(s => s.number || 0)) + 1
  subject.value = `[Sesion ${nextNum}][Título de la Sesión]`
  body.value = `SESION: ${nextNum}
TITULO: Título de la Sesión
ACCION: nueva

INFORMACION DE LA SESION:
Primer párrafo narrando qué pasó al comenzar la sesión junto a Velyra, Sieghart, Olivar, Timor y Chiflo.

Segundo párrafo narrando el clímax del encuentro o el descubrimiento clave.

CAMBIOS (solo si ACCION es modificar):
- (qué cambiar)

IMAGENES:
- escena-1.png: descripción de la primera escena
- escena-2.jpg: descripción de la segunda escena`
}

function isImageResolved(fileName: string): boolean {
  return Boolean(resolveMailImageUrl(fileName, imageUrlMap))
}

async function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files || [])
  if (!files.length) return

  uploadingImages.value = true
  try {
    for (const file of files) {
      const form = new FormData()
      form.append('file', file)
      const res = await $fetch<{ url: string }>('/api/upload', {
        method: 'POST',
        body: form
      })
      imageUrlMap[file.name] = res.url
    }
    toast.add({
      title: 'Imágenes subidas',
      description: `${files.length} archivo(s) listos para vincular con la sesión.`,
      color: 'emerald'
    })
  } catch (err: any) {
    toast.add({
      title: 'Error subiendo imagen',
      description: err?.data?.statusMessage || err?.message || 'No se pudo subir el archivo',
      color: 'rose'
    })
  } finally {
    uploadingImages.value = false
    input.value = ''
  }
}

function removeMappedImage(fileName: string) {
  delete imageUrlMap[fileName]
}

const parsePreview = computed(() => {
  if (!subject.value.trim() && !body.value.trim()) {
    return { parsed: null, session: null, error: 'Pegá el asunto y el cuerpo del mail (o tocá "Cargar plantilla") para ver la vista previa en vivo.' }
  }
  try {
    const parsed = parseSessionMail({ subject: subject.value, body: body.value })
    const existing = props.existingSessions.find(s => s.number === parsed.sessionNumber) || null
    const session = buildChronicleSessionFromMail(parsed, {
      imageUrlMap: { ...imageUrlMap },
      existingSession: parsed.action === 'modificar' ? existing : null
    })
    return { parsed, session, error: null }
  } catch (err: any) {
    return { parsed: null, session: null, error: err?.message || 'Formato inválido' }
  }
})

async function submitMail() {
  if (!parsePreview.value.session) return
  isSubmitting.value = true
  try {
    const res = await $fetch<{ success: boolean; session: ChronicleSession; sessions: ChronicleSession[] }>('/api/chronicle/sessions', {
      method: 'POST',
      body: {
        subject: subject.value,
        body: body.value,
        imageUrlMap: { ...imageUrlMap }
      }
    })
    emit('updated', res.sessions, res.session)
    emit('update:modelValue', false)
    toast.add({
      title: 'Crónica actualizada',
      description: `Sesión ${res.session.number}: ${res.session.title}`,
      color: 'emerald'
    })
    subject.value = ''
    body.value = ''
  } catch (err: any) {
    toast.add({
      title: 'No se pudo publicar la sesión',
      description: err?.data?.statusMessage || err?.message || 'Error al guardar sesión',
      color: 'rose'
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.mail-modal-fade-enter-active,
.mail-modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.mail-modal-fade-enter-from,
.mail-modal-fade-leave-to {
  opacity: 0;
}
</style>
