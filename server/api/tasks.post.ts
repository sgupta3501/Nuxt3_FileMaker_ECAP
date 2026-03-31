// server/api/tasks.post.ts
/*import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    const page = body.page || 1
    const limit = body.limit || 10
    const offset = ((page - 1) * limit) + 1

    // ✅ FIX: If query is empty, search for all records using wildcard
    let query = body.query || []
    if (query.length === 0) {
      query = [{ 'taskName': '*' }] // Search all tasks
    }

    const fmData = await fmFind(event, 'TASK', {
      query,
      limit,
      offset,
      sort: [{ fieldName: body.sortField || 'dueDate', sortOrder: body.sortOrder || 'ascend' }]
    })

    const recordsFound = fmData.response.dataInfo.foundCount
    const responseData = fmData.response.data

    const recordArray = responseData.map((r: any) => r.fieldData)

    return {
      data: recordArray,
      foundCount: recordsFound
    }
  } catch (e: any) {
    console.error('[tasks] error:', e.message)
    
    // Return empty result instead of throwing error
    return {
      data: [],
      foundCount: 0,
      error: e.message
    }
  }
})*/
// server/api/tasks.post.ts
import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)

    const page  = Number(body.page)  || 1
    const limit = Number(body.limit) || 10
    const offset = (page - 1) * limit + 1

    // raw query coming from the client
    const rawQuery = Array.isArray(body.query) && body.query.length
      ? body.query
      : [{}]

    // 🔒 always inject _kftCorporationID + safe defaults
    const query = rawQuery.map((q: any = {}) => {
      // use client value or body.corporationID or hard-coded demo ID
      const corporationID =
        q._kftCorporationID ||
        body.corporationID ||
        '240AFD33-A480-804B-82B3-0F9CD4D4FD93'  // your demo corp ID

      return {
        ...q,
        _kftCorporationID: corporationID,
        isCompleted: q.isCompleted ?? '=',
        _kftFacilityID: q._kftFacilityID ?? '',
        taskName: q.taskName ?? '',
        dueDate: q.dueDate ?? '',
        zctWebTaskState: q.zctWebTaskState ?? '',
        zctWebTaskRegion: q.zctWebTaskRegion ?? '',
        zcnWebIsFacilityActive: q.zcnWebIsFacilityActive ?? 1
      }
    })

    const sortField = body.sortField || 'dueDate'
    const sortOrder =
      body.sortOrder === 'descend'
        ? 'descend'
        : 'ascend'

    const fmData = await fmFind(event, 'TASK', {
      query,
      limit,
      offset,
      sort: [{ fieldName: sortField, sortOrder }]
    })

    const recordsFound = fmData.response?.dataInfo?.foundCount ?? 0
    const responseData = fmData.response?.data ?? []
    const recordArray  = responseData.map((r: any) => r.fieldData)

    return {
      data: recordArray,
      foundCount: recordsFound
    }
  } catch (e: any) {
    console.error('[tasks] error:', e)
    return {
      data: [],
      foundCount: 0,
      error: String(e?.message || e)
    }
  }
})
