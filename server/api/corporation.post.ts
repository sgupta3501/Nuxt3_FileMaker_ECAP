//server\api\corporation.post.ts

/*import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}

  // Prefer the explicit corporationID; fall back to wildcard on an existing field
  const corpId = body.corporationID || body.__kptID
  const query = corpId
    ? [{ '__kptID': corpId }]          // ✅ correct field on CORPORATION layout
    : [{ '__kptID': '*' }]             // safe wildcard on a real field

  const fmData = await fmFind(event, 'CORPORATION', {
    query,
    sort: [{ fieldName: 'name', sortOrder: 'ascend' }]
  })

  const rows = fmData.response?.data ?? []
  const data = rows.map((r: any) => r.fieldData)
  return { data }
})*/

// server/api/corporation.post.ts
/*import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}

  // Prefer explicit corporationID; fall back to wildcard
  const corpId = body.corporationID || body.__kptID

  if (!corpId) {
    console.warn('[CORPORATION API] Missing corporationID/__kptID in body:', body)
  }

  const query = corpId
    ? [{ 'corporationID': corpId }]  // normal case
    : [{ '__kptID': '*' }]      // very last-resort wildcard

  const fmData = await fmFind(event, 'CORPORATION', {
    query,
    sort: [{ fieldName: 'name', sortOrder: 'ascend' }],
  })

  const rows = fmData.response?.data ?? []
  const data = rows.map((r: any) => r.fieldData)
  return { data }
})*/
// server/api/corporation.post.ts
import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}

  // Same as Nuxt2: front-end sends corporationID, we match FileMaker __kptID
  const corpId = body.corporationID || body.__kptID

  if (!corpId) {
    console.warn('[CORPORATION API] Missing corporationID/__kptID in body:', body)
  }

  const query = corpId
    ? [{ '__kptID': corpId }]        // ✅ match Nuxt2
    : [{ '__kptID': '*' }]           // fallback so you still get *something*

  const fmData = await fmFind(event, 'CORPORATION', {
    query,
    // sort optional – Nuxt2 did not sort here
    // sort: [{ fieldName: 'name', sortOrder: 'ascend' }],
  })

  const rows = fmData.response?.data ?? []
  const data = rows.map((r: any) => r.fieldData)

  return { data }
})

