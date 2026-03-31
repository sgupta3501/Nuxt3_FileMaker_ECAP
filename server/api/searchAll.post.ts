import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Search Everything', {
    search: body.search,
    corporationID: body.corporationID
  })
  
  const scriptResult = JSON.parse(fmData.response.scriptResult)
  return scriptResult
})