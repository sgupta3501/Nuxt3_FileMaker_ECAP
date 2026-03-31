/*import { readMultipartFormData } from 'h3'
import { fmCreateRecord, fmUploadToContainer } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)
  
  if (!formData || formData.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No file uploaded'
    })
  }

  const file = formData.find(f => f.name === 'file')
  if (!file || !file.data) {
    throw createError({
      statusCode: 400,
      statusMessage: 'File field not found'
    })
  }

  // Create empty document record
  const createResp = await fmCreateRecord(event, 'DOCUMENT-UPLOAD', {})
  const recordId = createResp.response.recordId

  console.log('[upload] Created record:', recordId)

  // Upload file to container
  await fmUploadToContainer(
    event,
    'DOCUMENT-UPLOAD',
    recordId,
    'document',
    1,
    file.data,
    file.filename || 'upload',
    file.type
  )

  console.log('[upload] File uploaded successfully')

  return createResp.response
})*/
// server/api/upload.post.ts
import { readMultipartFormData, createError } from 'h3'
import { fmCreateRecord, fmUploadToContainer } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)

  if (!formData || formData.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No file uploaded',
    })
  }

  // Nuxt2 used field name "file" (multer.single('file'))
  const file = formData.find(f => f.name === 'file')
  if (!file || !file.data) {
    throw createError({
      statusCode: 400,
      statusMessage: 'File field not found',
    })
  }

  // 1) Create empty DOCUMENT-UPLOAD record
  const createResp = await fmCreateRecord(event, 'DOCUMENT-UPLOAD', {})
  const recordId = String(createResp?.response?.recordId || '')

  if (!recordId) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Could not create DOCUMENT-UPLOAD record',
    })
  }

  console.log('[upload] Created record:', recordId)

  // 2) Upload file into container field "document", repetition 1
  await fmUploadToContainer(
    event,
    'DOCUMENT-UPLOAD',
    recordId,
    'document',
    1,
    file.data as Buffer,
    file.filename || 'upload',
    file.type || 'application/octet-stream',
  )

  console.log('[upload] File uploaded successfully')

  // ✅ Match what the front-end expects: { recordId }
  return { recordId }
})