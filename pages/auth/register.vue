<template>
  <div class="min-h-screen flex nocturnal-canvas text-zinc-100">
    <!-- Left side - Nocturnal Pilotes Cinematic Backdrop -->
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden border-r border-zinc-800/80">
      <img
        src="/assets/lore/18_reino_enano.webp"
        alt="Reino Enano"
        class="absolute inset-0 w-full h-full object-cover opacity-40"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-[#070609] via-[#070609]/65 to-[#070609]/35" />

      <!-- Content -->
      <div class="relative z-10 flex flex-col justify-end px-14 py-16 text-zinc-100 max-w-xl">
        <div class="space-y-5">
          <div class="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-amber-800/70 bg-amber-950/35 font-mono text-[10px] uppercase tracking-[0.24em] text-amber-200">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Unirse a la Campaña</span>
          </div>

          <h1 class="font-display text-5xl leading-tight text-zinc-50 tracking-wide">
            {{ t('beginJourney') }}
          </h1>

          <p class="font-editorial text-2xl text-zinc-300/95 leading-relaxed">
            {{ t('journeyDescription') }}
          </p>

          <div class="pt-4 border-t border-zinc-800/80 space-y-2.5 font-mono text-xs text-zinc-300">
            <div class="flex items-center gap-3">
              <span class="w-1.5 h-1.5 bg-rose-500 rounded-full" />
              <span>{{ t('featureRole') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-1.5 h-1.5 bg-amber-400 rounded-full" />
              <span>{{ t('featureUnlimited') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-1.5 h-1.5 bg-sky-400 rounded-full" />
              <span>{{ t('featureJoin') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right side - Frosted Nocturnal Register Form -->
    <div class="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-[#09080c]/95 backdrop-blur-md">
      <div class="mx-auto w-full max-w-sm lg:w-96">
        <!-- Mobile hero header -->
        <div class="lg:hidden mb-8 text-center space-y-2">
          <span class="nocturnal-eyebrow">Pilotes VTT</span>
          <h2 class="font-display text-3xl text-zinc-50">{{ t('joinAdventure') }}</h2>
        </div>

        <div class="hidden lg:block space-y-2">
          <span class="nocturnal-eyebrow">Nuevo Registro</span>
          <h2 class="font-display text-3xl text-zinc-50">
            {{ t('createAccountTitle') }}
          </h2>
          <p class="text-sm text-zinc-400">
            {{ t('or') }}
            <NuxtLink to="/auth/login" class="font-medium text-amber-300 hover:text-amber-200 transition-colors">
              {{ t('signInExisting') }}
            </NuxtLink>
          </p>
        </div>

        <div class="mt-8">
          <form class="space-y-6" @submit.prevent="handleRegister">
            <div class="space-y-4">
              <div>
                <label for="username" class="block text-sm font-medium text-zinc-300 mb-2">
                  {{ t('username') }}
                </label>
                <UInput
                  id="username"
                  v-model="form.username"
                  type="text"
                  :placeholder="t('chooseUsername')"
                  size="lg"
                  :class="{ 'border-red-500': errors.username }"
                  class="transition-all duration-200"
                  required
                />
                <p v-if="errors.username" class="mt-2 text-sm text-red-600">{{ errors.username }}</p>
              </div>
              
              <div>
                <label for="email" class="block text-sm font-medium text-zinc-300 mb-2">
                  {{ t('emailAddress') }}
                </label>
                <UInput
                  id="email"
                  v-model="form.email"
                  type="email"
                  :placeholder="t('enterEmail')"
                  size="lg"
                  :class="{ 'border-red-500': errors.email }"
                  class="transition-all duration-200"
                  required
                />
                <p v-if="errors.email" class="mt-2 text-sm text-red-600">{{ errors.email }}</p>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label for="firstName" class="block text-sm font-medium text-zinc-300 mb-2">
                    {{ t('firstName') }}
                  </label>
                  <UInput
                    id="firstName"
                    v-model="form.firstName"
                    type="text"
                    :placeholder="t('firstName')"
                    size="lg"
                    :class="{ 'border-red-500': errors.firstName }"
                    class="transition-all duration-200"
                  />
                  <p v-if="errors.firstName" class="mt-2 text-sm text-red-600">{{ errors.firstName }}</p>
                </div>
                
                <div>
                  <label for="lastName" class="block text-sm font-medium text-zinc-300 mb-2">
                    {{ t('lastName') }}
                  </label>
                  <UInput
                    id="lastName"
                    v-model="form.lastName"
                    type="text"
                    :placeholder="t('lastName')"
                    size="lg"
                    :class="{ 'border-red-500': errors.lastName }"
                    class="transition-all duration-200"
                  />
                  <p v-if="errors.lastName" class="mt-2 text-sm text-red-600">{{ errors.lastName }}</p>
                </div>
              </div>
              
              <div>
                <label for="password" class="block text-sm font-medium text-zinc-300 mb-2">
                  {{ t('password') }}
                </label>
                <UInput
                  id="password"
                  v-model="form.password"
                  type="password"
                  :placeholder="t('enterPassword')"
                  size="lg"
                  :class="{ 'border-red-500': errors.password }"
                  class="transition-all duration-200"
                  required
                />
                <p v-if="errors.password" class="mt-2 text-sm text-red-600">{{ errors.password }}</p>
              </div>
              
              <div>
                <label for="confirmPassword" class="block text-sm font-medium text-zinc-300 mb-2">
                  {{ t('confirmPassword') }}
                </label>
                <UInput
                  id="confirmPassword"
                  v-model="form.confirmPassword"
                  type="password"
                  :placeholder="t('confirmPasswordPlaceholder')"
                  size="lg"
                  :class="{ 'border-red-500': errors.confirmPassword }"
                  class="transition-all duration-200"
                  required
                />
                <p v-if="errors.confirmPassword" class="mt-2 text-sm text-red-600">{{ errors.confirmPassword }}</p>
              </div>
              
              <div>
                <label for="role" class="block text-sm font-medium text-zinc-300 mb-2">
                  {{ t('iWantToBe') }}
                </label>
                <USelect
                  id="role"
                  v-model="form.role"
                  :options="roleOptions"
                  :placeholder="t('selectRole')"
                  size="lg"
                  :class="{ 'border-red-500': errors.role }"
                  class="transition-all duration-200"
                />
                <p class="mt-2 text-xs text-gray-500 text-zinc-400">
                  {{ t('roleDescription') }}
                </p>
                <p v-if="errors.role" class="mt-1 text-sm text-red-600">{{ errors.role }}</p>
              </div>
            </div>

            <div class="flex items-start">
              <div class="flex items-center h-5">
                <UCheckbox
                  id="agree-terms"
                  v-model="form.agreeToTerms"
                  :class="{ 'border-red-500': errors.agreeToTerms }"
                  required
                />
              </div>
              <div class="ml-3 text-sm">
                <label for="agree-terms" class="text-zinc-300">
                  {{ t('agreeTo') }} 
                  <NuxtLink to="/terms" class="font-medium text-red-500 hover:text-red-400 transition-colors">
                    {{ t('termsOfService') }}
                  </NuxtLink>
                  {{ t('and') }} 
                  <NuxtLink to="/privacy" class="font-medium text-red-500 hover:text-red-400 transition-colors">
                    {{ t('privacyPolicy') }}
                  </NuxtLink>
                </label>
              </div>
            </div>
            <p v-if="errors.agreeToTerms" class="text-sm text-red-600">{{ errors.agreeToTerms }}</p>

            <div>
              <UButton
                type="submit"
                :loading="loading"
                :disabled="loading"
                class="w-full"
                color="primary"
                size="lg"
                :ui="{ 
                  color: { 
                    primary: { 
                      solid: 'bg-red-600 hover:bg-red-500 text-white font-medium transition-colors' 
                    } 
                  } 
                }"
              >
                <span class="flex items-center justify-center">
                  <svg v-if="!loading" class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
                  </svg>
                  {{ loading ? t('creatingAccount') : t('createAccountBtn') }}
                </span>
              </UButton>
            </div>

            <div v-if="errors.general" class="mt-4">
              <UAlert
                :title="errors.general"
                color="red"
                variant="soft"
                :ui="{ wrapper: 'rounded-lg' }"
              />
            </div>
          </form>

          <!-- Mobile login link -->
          <div class="lg:hidden mt-6 text-center">
            <p class="text-sm text-zinc-400 text-zinc-400">
              {{ t('alreadyHaveAccount') }}
              <NuxtLink to="/auth/login" class="font-medium text-red-500 hover:text-red-400 transition-colors">
                {{ t('signInHere') }}
              </NuxtLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useTranslations()

interface RegisterForm {
  username: string
  email: string
  firstName: string
  lastName: string
  password: string
  confirmPassword: string
  role: 'PLAYER' | 'DM'
  agreeToTerms: boolean
}

interface RegisterErrors {
  username?: string
  email?: string
  firstName?: string
  lastName?: string
  password?: string
  confirmPassword?: string
  role?: string
  agreeToTerms?: string
  general?: string
}

const form = ref<RegisterForm>({
  username: '',
  email: '',
  firstName: '',
  lastName: '',
  password: '',
  confirmPassword: '',
  role: 'PLAYER',
  agreeToTerms: false
})

const errors = ref<RegisterErrors>({})
const loading = ref(false)

const roleOptions = [
  { label: 'Player - I want to create and manage my characters', value: 'PLAYER' },
  { label: 'Dungeon Master - I want to manage campaigns and players', value: 'DM' }
]

const toast = useToast()
const router = useRouter()

const validateForm = (): boolean => {
  errors.value = {}
  
  if (!form.value.username) {
    errors.value.username = 'Username is required'
  } else if (form.value.username.length < 3) {
    errors.value.username = 'Username must be at least 3 characters'
  } else if (!/^[a-zA-Z0-9_]+$/.test(form.value.username)) {
    errors.value.username = 'Username can only contain letters, numbers, and underscores'
  }
  
  if (!form.value.email) {
    errors.value.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    errors.value.email = 'Please enter a valid email address'
  }
  
  if (!form.value.password) {
    errors.value.password = 'Password is required'
  } else if (form.value.password.length < 6) {
    errors.value.password = 'Password must be at least 6 characters'
  }
  
  if (!form.value.confirmPassword) {
    errors.value.confirmPassword = 'Please confirm your password'
  } else if (form.value.password !== form.value.confirmPassword) {
    errors.value.confirmPassword = 'Passwords do not match'
  }
  
  if (!form.value.role) {
    errors.value.role = 'Please select your role'
  }
  
  if (!form.value.agreeToTerms) {
    errors.value.agreeToTerms = 'You must agree to the terms and conditions'
  }
  
  return Object.keys(errors.value).length === 0
}

const handleRegister = async () => {
  if (!validateForm()) {
    return
  }
  
  loading.value = true
  errors.value = {}
  
  try {
    const { data } = await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        username: form.value.username,
        email: form.value.email,
        firstName: form.value.firstName || null,
        lastName: form.value.lastName || null,
        password: form.value.password,
        role: form.value.role
      }
    })
    
    toast.add({
      title: 'Account created successfully',
      description: `Welcome to D&D Character Manager, ${data.user.firstName || data.user.username}!`,
      color: 'green'
    })
    
    // Redirect based on user role
    if (data.user.role === 'DM') {
      await router.push('/dashboard')
    } else {
      await router.push('/')
    }
    
  } catch (error: any) {
    console.error('Registration error:', error)
    
    if (error.statusCode === 409) {
      if (error.data?.field === 'email') {
        errors.value.email = 'This email address is already registered'
      } else if (error.data?.field === 'username') {
        errors.value.username = 'This username is already taken'
      } else {
        errors.value.general = 'An account with this email or username already exists'
      }
    } else if (error.statusCode === 400) {
      errors.value.general = error.data?.message || 'Please check your information and try again'
    } else {
      errors.value.general = 'An error occurred during registration. Please try again.'
    }
    
    toast.add({
      title: 'Registration failed',
      description: errors.value.general || 'Please check your information and try again',
      color: 'red'
    })
  } finally {
    loading.value = false
  }
}

// Meta for SEO
useSeoMeta({
  title: 'Create Account - D&D Character Manager',
  description: 'Create your D&D Character Manager account and start managing your characters'
})

// Redirect if already authenticated
onMounted(async () => {
  try {
    const { user } = await $fetch('/api/auth/me')
    if (user) {
      if (user.role === 'DM') {
        await router.push('/dashboard')
      } else {
        await router.push('/')
      }
    }
  } catch {
    // User not authenticated, stay on register page
  }
})
</script>