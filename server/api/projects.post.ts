// server/api/projects.post.ts

import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}

  const page   = Number(body.page ?? 1)
  const limit  = Number(body.limit ?? 3)
  const offset = (page - 1) * limit + 1

  // Ensure FM never sees an empty query
  let query: any[] = Array.isArray(body.query) ? body.query : []
  if (!query.length) query = [{ isDisplayedOnWeb: 1 }]

  const sortField = body.sortField || 'projectNumber'
  const sortOrder = body.sortOrder || 'ascend'

  const fmData = await fmFind(event, 'PROJECT', {
    query,
    limit,
    offset,
    sort: [{ fieldName: sortField, sortOrder }]
  })

  const foundCount   = fmData.response?.dataInfo?.foundCount ?? 0
  const responseData = fmData.response?.data ?? []
  const recordArray  = responseData.map((rec: any) => ({
    ...rec.fieldData,
    recordId: rec.recordId
  }))

  return { data: recordArray, foundCount }
})
