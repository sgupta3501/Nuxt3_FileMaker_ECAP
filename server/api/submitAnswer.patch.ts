import { readBody } from 'h3'
import { fmUpdateRecord } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmUpdateRecord(
    event,
    'QUESTIONNAIRE_LINES',
    body.recordId,
    body.questionAnswer
  )

  return fmData
})