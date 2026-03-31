// server/api/documents.post.ts
import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

   // 🔍 LOG 1: raw body from the front-end
  console.log('[DOCS] incoming body:', JSON.stringify(body, null, 2))
  
  const page = body.page || 1
  const limit = body.limit || 24
  const offset = ((page - 1) * limit) + 1

  const fmData = await fmFind(event, 'DOCUMENT', {
    query: body.query,
    limit,
    offset,
    sort: [{ fieldName: body.sortField, sortOrder: body.sortOrder }]
  })


  const recordsFound = fmData.response.dataInfo.foundCount
  const responseData = fmData.response.data

  const recordArray = responseData.map((r: any) => r.fieldData)

  console.log('[DOCS] foundCount:', recordsFound, 'records:', recordArray.length)

  return {
    data: recordArray,
    foundCount: recordsFound
  }
})