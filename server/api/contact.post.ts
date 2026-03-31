import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  const page = body.page || 1
  const limit = body.limit || 24
  const offset = ((page - 1) * limit) + 1

  const fmData = await fmFind(event, 'CONTACT', {
    query: body.query,
    limit,
    offset,
    sort: [{ fieldName: body.sortField, sortOrder: body.sortOrder }]
  })

  const recordsFound = fmData.response.dataInfo.foundCount
  const responseData = fmData.response.data

  const recordArray = responseData.map((record: any) => ({
    ...record.fieldData,
    recordId: record.recordId
  }))

  return {
    data: recordArray,
    foundCount: recordsFound
  }
})