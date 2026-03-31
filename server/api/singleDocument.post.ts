/*import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'
import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmFind(event, 'DOCUMENT_FULLDATA', {
    query: body   // body is already an array like [{ __kptID }]
  })

  const recordsFound = fmData.response.dataInfo.foundCount
  const responseData = fmData.response.data

  if (responseData.length === 0) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Document not found'
    })
  }

  const fileName = responseData[0].fieldData.zctFileNameContainer
  const base64 = responseData[0].fieldData.zctFile64encoded

  // Save to public/temp directory
  const publicDir = path.join(process.cwd(), 'public', 'temp')
  await fs.mkdir(publicDir, { recursive: true })
  
  const tempPath = path.join(publicDir, fileName)
  await fs.writeFile(tempPath, base64, 'base64')

  const recordArray = responseData.map((r: any) => r.fieldData)
  recordArray[0].url = `/temp/${fileName}`

  return {
    data: recordArray,
    foundCount: recordsFound
  }
})*/

// server/api/singleDocument.post.ts
import { readBody } from 'h3'
import { fmFind } from '../utils/filemaker'
import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // 🔍 LOG 1: raw body
  console.log('[SINGLE DOC] incoming body:', JSON.stringify(body, null, 2))

  const query = Array.isArray(body) ? body : (body?.query || [])

  
  // 🔍 LOG 2: final query
  console.log('[SINGLE DOC] resolved query:', JSON.stringify(query, null, 2))
  
  if (!Array.isArray(query) || !query.length) {
    throw createError({ statusCode: 400, statusMessage: 'Missing query' })
  }

  const fmData = await fmFind(event, 'DOCUMENT_FULLDATA', { query })

  const found = fmData?.response?.dataInfo?.foundCount || 0
  const rows  = fmData?.response?.data || []
  if (found === 0 || rows.length === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Document not found' })
  }

  const fd = rows[0].fieldData || {}
  const fileName = String(fd.zctFileNameContainer || 'document.bin').replace(/[^\w.\-]/g, '_')
  const base64   = fd.zctFile64encoded || ''

  const publicDir = path.join(process.cwd(), 'public', 'temp')
  await fs.mkdir(publicDir, { recursive: true })
  await fs.writeFile(path.join(publicDir, fileName), base64, 'base64')

  const data = rows.map((r:any) => r.fieldData)
  data[0].url = `/temp/${fileName}`

  return { data, foundCount: found }
})
