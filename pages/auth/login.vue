<template>
  <div class="min-h-screen flex nocturnal-canvas text-zinc-100">
    <!-- Left side - Nocturnal Pilotes Cinematic Backdrop -->
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden border-r border-zinc-800/80">
      <img
        src="/assets/lore/sessions/s01/cover_lafe.jpg"
        alt="Pilotes"
        class="absolute inset-0 w-full h-full object-cover opacity-45"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-[#070609] via-[#070609]/65 to-[#070609]/35" />

      <!-- Content -->
      <div class="relative z-10 flex flex-col justify-end px-14 py-16 text-zinc-100 max-w-xl">
        <div class="space-y-5">
          <div class="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-rose-900/70 bg-rose-950/40 font-mono text-[10px] uppercase tracking-[0.24em] text-rose-200">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Reino de Pilotes · Mesa VTT &amp; Crónicas</span>
          </div>

          <h1 class="font-display text-5xl leading-tight text-zinc-50 tracking-wide">
            {{ t('welcomeToAdventure') }}
          </h1>

          <p class="font-editorial text-2xl text-zinc-300/95 leading-relaxed">
            {{ t('adventureDescription') }}
          </p>

          <div class="pt-4 border-t border-zinc-800/80 space-y-2.5 font-mono text-xs text-zinc-300">
            <div class="flex items-center gap-3">
              <span class="w-1.5 h-1.5 bg-rose-500 rounded-full" />
              <span>{{ t('featureCharacters') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-1.5 h-1.5 bg-amber-400 rounded-full" />
              <span>{{ t('featureCampaigns') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-1.5 h-1.5 bg-sky-400 rounded-full" />
              <span>{{ t('featureDice') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right side - Frosted Nocturnal Login Form -->
    <div class="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-[#09080c]/95 backdrop-blur-md">
      <div class="mx-auto w-full max-w-sm lg:w-96">
        <!-- Mobile hero header -->
        <div class="lg:hidden mb-8 text-center space-y-2">
          <span class="nocturnal-eyebrow">Pilotes VTT</span>
          <h2 class="font-display text-3xl text-zinc-50">{{ t('welcomeBack') }}</h2>
        </div>

        <div class="hidden lg:block space-y-2">
          <span class="nocturnal-eyebrow">Acceso a la Mesa</span>
          <h2 class="font-display text-3xl text-zinc-50">
            {{ t('signInTitle') }}
          </h2>
          <p class="text-sm text-zinc-400">
            {{ t('or') }}
            <NuxtLink to="/auth/register" class="font-medium text-amber-300 hover:text-amber-200 transition-colors">
              {{ t('createAccount') }}
            </NuxtLink>
          </p>
        </div>

        <div class="mt-8">
          <form class="space-y-6" @submit.prevent="handleLogin">
            <div class="space-y-4">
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
            </div>

            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <UCheckbox
                  id="remember-me"
                  v-model="form.rememberMe"
                  :label="t('rememberMe')"
                  class="text-sm"
                />
              </div>
            </div>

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
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
                  </svg>
                  {{ loading ? t('signingIn') : t('signIn') }}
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

          <!-- Mobile register link -->
          <div class="lg:hidden mt-6 text-center">
            <p class="text-sm text-zinc-400">
              {{ t('dontHaveAccount') }}
              <NuxtLink to="/auth/register" class="font-medium text-red-500 hover:text-red-400 transition-colors">
                {{ t('signUpHere') }}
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

interface LoginForm {
  email: string
  password: string
  rememberMe: boolean
}

interface LoginErrors {
  email?: string
  password?: string
  general?: string
}

const form = ref<LoginForm>({
  email: '',
  password: '',
  rememberMe: false
})

const errors = ref<LoginErrors>({})
const loading = ref(false)

const toast = useToast()
const router = useRouter()

const validateForm = (): boolean => {
  errors.value = {}
  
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
  
  return Object.keys(errors.value).length === 0
}

const handleLogin = async () => {
  if (!validateForm()) {
    return
  }
  
  loading.value = true
  errors.value = {}
  
  try {
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: form.value.email,
        password: form.value.password,
        rememberMe: form.value.rememberMe
      }
    })
    
    // Handle the response structure correctly
    const userData = response.data || response
    const user = userData.user || userData
    
    // Set user state
    const userState = useState('user')
    userState.value = user
    
    toast.add({
      title: 'Login successful',
      description: `Welcome back, ${user.firstName || user.username}!`,
      color: 'green'
    })
    
    // Check if there's a stored redirect path
    const redirectPath = useState('redirectPath')
    const targetPath = redirectPath.value || (user.role === 'ADMIN' || user.role === 'DM' ? '/dashboard' : '/')
    
    console.log('🔀 Login: redirectPath.value =', redirectPath.value)
    console.log('🔀 Login: targetPath =', targetPath)
    
    // Clear the stored redirect path
    redirectPath.value = null
    
    await router.push(targetPath)
    
  } catch (error: any) {
    console.error('Login error:', error)
    
    if (error.statusCode === 401) {
      errors.value.general = 'Invalid email or password'
    } else if (error.statusCode === 403) {
      errors.value.general = 'Your account has been deactivated'
    } else {
      errors.value.general = 'An error occurred during login. Please try again.'
    }
    
    toast.add({
      title: 'Login failed',
      description: errors.value.general,
      color: 'red'
    })
  } finally {
    loading.value = false
  }
}

// Meta for SEO
useSeoMeta({
  title: 'Sign In - D&D Character Manager',
  description: 'Sign in to your D&D Character Manager account'
})

// Redirect if already authenticated
onMounted(async () => {
  try {
    const response = await $fetch('/api/auth/me')
    const userData = response.data || response
    const user = userData.user || userData
    
    if (user) {
      // Set user state
      const userState = useState('user')
      userState.value = user
      
      if (user.role === 'ADMIN' || user.role === 'DM') {
        await router.push('/dashboard')
      } else {
        await router.push('/')
      }
    }
  } catch {
    // User not authenticated, stay on login page
  }
})
</script>