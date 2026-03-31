// server/api/reportModules.post.ts
import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const query = Array.isArray(body.query) && body.query.length
    ? body.query
    : [{ moduleName: '*' }]

  const fmData = await fmFind(event, 'REPORT_MODULE', {
    query,
    sort: [{ fieldName: 'moduleName', sortOrder: 'ascend' }]
  })

  const rows = fmData.response?.data ?? []
  const data = rows.map((r: any) => ({ ...r.fieldData, recordId: r.recordId }))
  return { data }
})
