import { fmGetRecord } from '../../utils/filemaker'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Facility ID required'
    })
  }

  const fmData = await fmGetRecord(event, 'FACILITY', id)
  return fmData
})