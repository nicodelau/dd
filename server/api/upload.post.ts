import { put } from '@vercel/blob'
import { randomUUID } from 'crypto'
import { authenticateUser } from '../utils/auth'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024 // 12 MB for crisp battle maps and handouts

export default defineEventHandler(async (event) => {
  try {
    // Allow authenticated DM/Admin (and players uploading avatars/tokens)
    await authenticateUser(event)

    const files = await readMultipartFormData(event)
    if (!files || files.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No file uploaded'
      })
    }

    const file = files[0]
    if (!file.filename || !file.data) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid file'
      })
    }

    if (!file.type?.startsWith('image/')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'File must be an image'
      })
    }

    if (file.data.length > MAX_UPLOAD_BYTES) {
      throw createError({
        statusCode: 413,
        statusMessage: 'Image exceeds 12MB limit'
      })
    }

    const ext = (file.filename.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
    const isProduction = process.env.NODE_ENV === 'production'
    const hasVercelBlobToken = !!process.env.BLOB_READ_WRITE_TOKEN

    if (isProduction && hasVercelBlobToken) {
      const fileName = `vtt-assets/${randomUUID()}.${ext}`
      const blob = await put(fileName, file.data, {
        access: 'public',
        contentType: file.type
      })

      return {
        success: true,
        url: blob.url
      }
    } else {
      const fileName = `${randomUUID()}.${ext}`
      const publicDir = join(process.cwd(), 'public', 'uploads')
      const filePath = join(publicDir, fileName)

      await mkdir(publicDir, { recursive: true })
      await writeFile(filePath, file.data)

      return {
        success: true,
        url: `/uploads/${fileName}`
      }
    }
  } catch (error) {
    console.error('Upload endpoint error:', error)
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error
    }
    throw createError({
      statusCode: 500,
      statusMessage: `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    })
  }
})
