import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Create User Task', body)
  const scriptResult = JSON.parse(fmData.response.scriptResult)
  
  return scriptResult
})