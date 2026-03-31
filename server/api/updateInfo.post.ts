// server/api/updateInfo.post.ts
import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Update Contact Info', {
    firstName: body.firstName,
    lastName: body.lastName,
    username: body.username,
    reportNotifications: body.reportNotifications
  })
  
  const scriptResult = JSON.parse(fmData.response.scriptResult)
  return scriptResult
})