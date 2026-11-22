import { chronicleSessionStore } from '~/server/utils/chronicleSessionStore'

export default defineEventHandler(() => {
  return {
    success: true,
    sessions: chronicleSessionStore.getAllSessions()
  }
})
