import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmFind(event, 'FACILITY', {
    query: body.query,
    sort: [{ fieldName: 'name', sortOrder: 'ascend' }]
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