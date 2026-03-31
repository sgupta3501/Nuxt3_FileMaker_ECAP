/*import { readBody } from 'h3'
import { fmUpdateRecord } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmUpdateRecord(
    event,
    'REQUIRED_DOCUMENT',
    body.recordId,
    body.completionStatus
  )

  return fmData
})*/
import { readBody, createError } from 'h3'
import { fmUpdateRecord } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const recordId = body?.recordId
  const completionStatus = body?.completionStatus || {}

  if (!recordId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'recordId required',
    })
  }

  const resp = await fmUpdateRecord(
    event,
    'REQUIRED_DOCUMENT',
    String(recordId),
    completionStatus
  )

  return resp
})
