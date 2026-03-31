import { getQuery } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  
  let search = (query.search as string) || '*'
  let page = parseInt(query.page as string) || 1
  let paramOffset = ((page - 1) * 24) + 1

  const fmData = await fmFind(event, 'Bird-WebListView', {
    query: [
      { 'zctCornellBirdName': search },
      { 'CornellBird_Sci_Name': search },
      { 'zctAudubonBirdName': search },
      { 'JJABird_Sci_Name': search }
    ],
    limit: 24,
    offset: paramOffset,
    sort: [{ fieldName: 'zctAudubonBirdName', sortOrder: 'ascend' }]
  })

  const recordsFound = fmData.response.dataInfo.foundCount
  const responseData = fmData.response.data

  const recordArray = responseData.map((r: any) => r.fieldData)

  return {
    data: recordArray,
    foundCount: recordsFound
  }
})