// server/api/updateDocs.post.ts
import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'


export default defineEventHandler(async (event) => {
  const body = await readBody(event)
   const config = useRuntimeConfig()
  
  console.log('[updateDocs] runtime fmHost=', config.fmHost)
  console.log('[updateDocs] runtime fmDatabase=', config.fmDatabase)
  console.log('[updateDocs] runtime fmUsername=', config.fmUsername)

  
  // ⚠️ CHANGE script name if needed to match your FileMaker script
  const fmResp = await fmRunScript(
    event,
    'WEB_LOG',
    'Web - Assign Documents',
    body
  )


  const raw = fmResp?.response?.scriptResult
  let scriptResult = raw

  try {
    if (typeof raw === 'string') {
      scriptResult = JSON.parse(raw)
    }
  } catch {
    scriptResult = {
      success: false,
      error: 'Invalid scriptResult JSON',
      raw,
    }
  }

  return scriptResult
})
