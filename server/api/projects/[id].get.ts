/*import { fmGetRecord } from '../../utils/filemaker'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Project ID required'
    })
  }

  const fmData = await fmGetRecord(event, 'PROJECT', id)
  return fmData
})*/
// server/api/projects/[id].get.ts
/*import { getRouterParam, createError } from 'h3'
import { fmFind } from '../../utils/filemaker'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing project id',
    })
  }

  // We treat the route param as __kptID and find by that
  const fmData = await fmFind(event, 'PROJECT', {
    query: [{ '__kptID': id }],
  })

  const rows = fmData?.response?.data || []
  if (!rows.length) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Project not found',
    })
  }

  const fieldData = rows[0]?.fieldData || {}

  // Keep it simple for the front-end
  return { data: fieldData }
})*/
// server/api/projects/[id].get.ts
// server/api/projects/[id].get.ts
import { getRouterParam, createError } from 'h3'
import { fmFind, fmGetRecord } from '../../utils/filemaker'

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')

  if (!rawId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing project id',
    })
  }

  const isNumericId = /^[0-9]+$/.test(rawId)

  // ---------- CASE 1: numeric recordId (classic Nuxt2 style) ----------
  if (isNumericId) {
    const fmData = await fmGetRecord(event, 'PROJECT', rawId)

    const row = fmData?.response?.data?.[0]
    if (!row) {
      throw createError({
        statusCode: 404,
        statusMessage: `Project ${rawId} not found`,
      })
    }

    const fieldData = row.fieldData || {}
    const recordId  = row.recordId ?? rawId

    return { data: { ...fieldData, recordId } }
  }

  // ---------- CASE 2: GUID-style __kptID (what you're seeing now) ----------
  const fmData = await fmFind(event, 'PROJECT', {
    query: [{ '__kptID': rawId }],
    limit: 1,
  })

  const rows = fmData?.response?.data || []
  if (!rows.length) {
    throw createError({
      statusCode: 404,
      statusMessage: `Project ${rawId} not found`,
    })
  }

  const row = rows[0]
  const fieldData = row.fieldData || {}
  const recordId  = row.recordId

  // keep the response shape simple for the front-end
  return { data: { ...fieldData, recordId } }
})