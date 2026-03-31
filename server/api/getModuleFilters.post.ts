import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Build Report Groups', body)
  const scriptResult = JSON.parse(fmData.response.scriptResult)
  
  return scriptResult
})