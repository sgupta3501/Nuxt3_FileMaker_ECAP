import { getQuery } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const reportModuleID = query.reportModuleID as string

  const fmData = await fmFind(event, 'REPORT_TEMPLATE', {
    query: [{ '_kftReportModuleID': reportModuleID }],
    sort: [{ fieldName: 'reportGroup', sortOrder: 'ascend' }]
  })

  const responseData = fmData.response.data
  const recordArray = responseData.map((r: any) => r.fieldData)

  return { data: recordArray }
})