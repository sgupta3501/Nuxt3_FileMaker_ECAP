import { readBody } from 'h3'
import { fmRunScript } from '../utils/filemaker'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const fmData = await fmRunScript(event, 'WEB_LOG', 'Web - Notify Questionnaire Completion', {
    questionnaireID: body.questionnaireID,
    fullName: body.fullName,
    userID: body.userID,
    projectID: body.projectID,
    accountManagerUserID: body.accountManagerUserID
  })
  
  const scriptResult = JSON.parse(fmData.response.scriptResult)
  return scriptResult
})