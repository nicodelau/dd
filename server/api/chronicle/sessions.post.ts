import { getHeader } from 'h3'
import { requireDMOrAdmin } from '~/server/utils/auth'
import { chronicleSessionStore } from '~/server/utils/chronicleSessionStore'

export default defineEventHandler(async (event) => {
  // Allow either authenticated DM/ADMIN OR an automation webhook carrying CHRONICLE_MAIL_SECRET
  const webhookSecret = process.env.CHRONICLE_MAIL_SECRET
  const providedSecret = getHeader(event, 'x-chronicle-secret')
  const isWebhookAuthorized = Boolean(webhookSecret && providedSecret && providedSecret === webhookSecret)

  if (!isWebhookAuthorized) {
    await requireDMOrAdmin(event)
  }

  const body = await readBody(event)
  if (!body || typeof body.body !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Falta el cuerpo del mail de sesión ("body").'
    })
  }

  try {
    const result = chronicleSessionStore.applySessionMail({
      subject: typeof body.subject === 'string' ? body.subject : '',
      body: body.body,
      imageUrlMap: body.imageUrlMap && typeof body.imageUrlMap === 'object' ? body.imageUrlMap : {}
    })
    return {
      success: true,
      session: result.session,
      sessions: result.sessions
    }
  } catch (err: any) {
    throw createError({
      statusCode: 400,
      statusMessage: err?.message || 'No se pudo procesar el formato del mail de sesión.'
    })
  }
})
