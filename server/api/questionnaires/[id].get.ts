// server/api/questionnaires/[id].get.ts

import { fmGetRecord } from '../../utils/filemaker'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Questionnaire ID required'
    })
  }

  const fmData = await fmGetRecord(event, 'QUESTIONNAIRE', id)
  return fmData
})