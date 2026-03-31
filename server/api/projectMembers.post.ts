// server/api/projectMembers.post.ts

import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmFind(event, 'PROJECT_CONTACT', {
    query: body.query
  })

  const responseData = fmData.response.data

  const recordArray = responseData.map((record: any) => ({
    ...record.fieldData,
    recordId: record.recordId
  }))

  return { data: recordArray }
})