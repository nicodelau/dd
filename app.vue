<template>
  <div class="min-h-screen bg-[#070609] text-zinc-200 selection:bg-rose-700 selection:text-white">
    <!-- Auth Loading Overlay -->
    <AuthLoading 
      v-if="authLoading" 
      :message="authLoadingMessage"
    />
    
    <!-- Main Content -->
    <NuxtPage />
    <SocialSidebar v-if="user" />
    <UNotifications />
  </div>
</template>

<script setup>
import SocialSidebar from '~/components/social/SocialSidebar.vue'

const { t } = useTranslations()

// Auth loading state
const authLoading = useState('authLoading', () => false)
const authLoadingMessage = useState('authLoadingMessage', () => 'Verifying authentication...')

// User state for conditional rendering
const user = useState('user')

// Global app configuration (including Cinzel & Cormorant Garamond for the unified Nocturnal Pilotes design)
useHead({
  titleTemplate: (title) => title ? `${title} - ${t('appTitle')}` : t('appTitle'),
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'description', content: computed(() => t('appDesc')) }
  ],
  link: [
    { rel: 'icon', type: 'image/png', href: '/favicon.png' },
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap'
    }
  ],
  bodyAttrs: {
    class: 'bg-[#070609] text-zinc-200 antialiased'
  }
})

// Color mode
const colorMode = useColorMode()

// Set default theme
colorMode.preference = 'dark'
</script>
