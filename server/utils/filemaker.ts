// server/utils/filemaker.ts
/*import axios from 'axios'
import https from 'https'
import type { H3Event } from 'h3'
import FormData from 'form-data'

const httpsAgent = new https.Agent({ rejectUnauthorized: false })

export async function getAuthToken(event: H3Event, forceRefresh = false) {
  const config = useRuntimeConfig()
  const now = Date.now()

  const token = event.context.session?.fmToken
  const expires = event.context.session?.fmTokenExpire
  if (!forceRefresh && token && expires && now < expires) {
    return token
  }

  const db = config.fmDatabase
  const base = config.fmHost.replace(/\/$/, '')

  const candidates = [
    `${base}/fmi/data/v1/databases/${db}/sessions`,
    `${base}/fmi/data/vLatest/databases/${db}/sessions`
  ]

  let lastErr: any

  for (const url of candidates) {
    try {
      console.log('[getAuthToken] trying:', url)
      const resp = await axios({
        method: 'post',
        url,
        auth: {
          username: config.fmUsername,
          password: config.fmPassword
        },
        data: {},
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000,
        httpsAgent
      })

      const newToken = resp?.data?.response?.token
      if (!newToken) throw new Error('FileMaker did not return a token')

      event.context.session.fmToken = newToken
      event.context.session.fmTokenExpire = now + 14 * 60 * 1000

      console.log('[getAuthToken] SUCCESS with token:', newToken.substring(0, 20) + '...')
      return newToken
    } catch (e: any) {
      lastErr = e
      const status = e?.response?.status
      console.error('[getAuthToken] failed:', status, e?.message)
      if (status !== 404) break
    }
  }

  const msg =
    lastErr?.response?.data?.messages?.[0]?.message ||
    lastErr?.response?.statusText ||
    lastErr?.message ||
    'Unknown error getting token'

  throw createError({
    statusCode: 500,
    statusMessage: `Auth token error: ${msg}`
  })
}

// ✅ FIXED: fmFind now properly includes auth token
export async function fmFind(
  event: H3Event,
  layout: string,
  body: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false) // Get token first!

  console.log('[fmFind] layout:', layout, 'body:', JSON.stringify(body))
  
  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/_find`,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // ✅ CRITICAL: Include token!
      },
      httpsAgent
    })

    console.log('[fmFind] SUCCESS:', resp.data.response.dataInfo.foundCount, 'records')
    return resp.data
  } catch (e: any) {
    console.error('[fmFind] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmRunScript(
  event: H3Event,
  layout: string,
  script: string,
  scriptParamObj: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  const payload = {
    fieldData: {},
    script,
    'script.param': JSON.stringify(scriptParamObj)
  }

  console.log('[fmRunScript] script:', script, 'param:', scriptParamObj)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    console.log('[fmRunScript] SUCCESS')
    return resp.data
  } catch (e: any) {
    console.error('[fmRunScript] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmGetRecord(
  event: H3Event,
  layout: string,
  recordId: string
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, true)

  try {
    const resp = await axios({
      method: 'get',
      url: `${config.fmHost}/fmi/data/vLatest/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUpdateRecord(
  event: H3Event,
  layout: string,
  recordId: string,
  fieldData: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'patch',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmCreateRecord(
  event: H3Event,
  layout: string,
  fieldData: any = {}
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUploadToContainer(
  event: H3Event,
  layout: string,
  recordId: string,
  containerFieldName: string,
  repetition: number,
  fileBuffer: Buffer,
  filename: string,
  contentType?: string
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  const form = new FormData()
  form.append('upload', fileBuffer, {
    filename,
    contentType: contentType || 'application/octet-stream'
  })

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}/containers/${containerFieldName}/${repetition}`,
      data: form,
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${token}`
      },
      httpsAgent,
      maxBodyLength: Infinity
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}*/

// server/utils/filemaker.ts
/*import axios from 'axios'
import https from 'https'
import type { H3Event } from 'h3'
import FormData from 'form-data'

const httpsAgent = new https.Agent({ rejectUnauthorized: false })

export async function getAuthToken(event: H3Event, forceRefresh = false) {
  const config = useRuntimeConfig()
  const now = Date.now()

  // ✅ ensure we always have a session object
  const session: any = (event.context as any).session || {}
  ;(event.context as any).session = session

  const token   = session.fmToken
  const expires = session.fmTokenExpire

  // reuse valid token unless forced to refresh
  if (!forceRefresh && token && expires && now < expires) {
    return token
  }

  const db   = config.fmDatabase
  const base = (config.fmHost as string).replace(/\/$/, '')

  const candidates = [
    `${base}/fmi/data/v1/databases/${db}/sessions`,
    `${base}/fmi/data/vLatest/databases/${db}/sessions`
  ]

  let lastErr: any

  for (const url of candidates) {
    try {
      console.log('[getAuthToken] trying:', url)

      const resp = await axios({
        method: 'post',
        url,
        auth: {
          username: config.fmUsername,
          password: config.fmPassword
        },
        data: {},
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000,
        httpsAgent
      })

      const newToken = resp?.data?.response?.token
      if (!newToken) throw new Error('FileMaker did not return a token')

      // ✅ save into session safely
      session.fmToken = newToken
      session.fmTokenExpire = now + 14 * 60 * 1000 // 14 minutes

      console.log(
        '[getAuthToken] SUCCESS with token:',
        newToken.substring(0, 20) + '...'
      )

      return newToken
    } catch (e: any) {
      lastErr = e
      const status = e?.response?.status
      console.error('[getAuthToken] failed:', status, e?.message)

      // only fall through to next candidate on 404
      if (status !== 404) break
    }
  }

  const msg =
    lastErr?.response?.data?.messages?.[0]?.message ||
    lastErr?.response?.statusText ||
    lastErr?.message ||
    'Unknown error getting token'

  throw createError({
    statusCode: 500,
    statusMessage: `Auth token error: ${msg}`
  })
}

// ✅ FIXED: fmFind now properly includes auth token
export async function fmFind(
  event: H3Event,
  layout: string,
  body: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false) // Get token first!

  console.log('[fmFind] layout:', layout, 'body:', JSON.stringify(body))
  
  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/_find`,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // ✅ CRITICAL: Include token!
      },
      httpsAgent
    })

    console.log('[fmFind] SUCCESS:', resp.data.response.dataInfo.foundCount, 'records')
    return resp.data
  } catch (e: any) {
    console.error('[fmFind] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmRunScript(
  event: H3Event,
  layout: string,
  script: string,
  scriptParamObj: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  const payload = {
    fieldData: {},
    script,
    'script.param': JSON.stringify(scriptParamObj)
  }

  console.log('[fmRunScript] script:', script, 'param:', scriptParamObj)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    console.log('[fmRunScript] SUCCESS')
    return resp.data
  } catch (e: any) {
    console.error('[fmRunScript] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmGetRecord(
  event: H3Event,
  layout: string,
  recordId: string
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, true)

  try {
    const resp = await axios({
      method: 'get',
      url: `${config.fmHost}/fmi/data/vLatest/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUpdateRecord(
  event: H3Event,
  layout: string,
  recordId: string,
  fieldData: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'patch',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmCreateRecord(
  event: H3Event,
  layout: string,
  fieldData: any = {}
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUploadToContainer(
  event: H3Event,
  layout: string,
  recordId: string,
  containerFieldName: string,
  repetition: number,
  fileBuffer: Buffer,
  filename: string,
  contentType?: string
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  const form = new FormData()
  form.append('upload', fileBuffer, {
    filename,
    contentType: contentType || 'application/octet-stream'
  })

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}/containers/${containerFieldName}/${repetition}`,
      data: form,
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${token}`
      },
      httpsAgent,
      maxBodyLength: Infinity
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}*/

// server/utils/filemaker.ts
// server/utils/filemaker.ts
import axios from 'axios'
import https from 'https'
import type { H3Event } from 'h3'


import { createError } from 'h3'
import FormData from 'form-data'

const httpsAgent = new https.Agent({ rejectUnauthorized: false })

export async function getAuthToken(event: H3Event, forceRefresh = false) {
  const config = useRuntimeConfig()
  const now = Date.now()

  const sess: any = event.context.sessionData || {}
  const token   = sess.fmToken
  const expires = sess.fmTokenExpire

  // reuse cached token
  if (!forceRefresh && token && expires && now < expires) {
    return token
  }

  const db   = config.fmDatabase
  const base = config.fmHost.replace(/\/$/, '')

  const candidates = [
    `${base}/fmi/data/v1/databases/${db}/sessions`,
    `${base}/fmi/data/vLatest/databases/${db}/sessions`,
  ]

  let lastErr: any

  for (const url of candidates) {
    try {
      console.log('[getAuthToken] trying:', url)
      const resp = await axios({
        method: 'post',
        url,
        auth: { username: config.fmUsername, password: config.fmPassword },
        data: {},
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
        httpsAgent,
      })

      const newToken = resp?.data?.response?.token
      if (!newToken) throw new Error('FileMaker did not return a token')

      sess.fmToken       = newToken
      sess.fmTokenExpire = now + 14 * 60 * 1000

      event.context.sessionData = sess
      await event.context.saveSession?.()

      console.log('[getAuthToken] SUCCESS with token:', newToken.substring(0, 20) + '...')
      return newToken
    } catch (e: any) {
      lastErr = e
      const status = e?.response?.status
      console.error('[getAuthToken] failed:', status, e?.message)
      if (status !== 404) break
    }
  }

  const msg =
    lastErr?.response?.data?.messages?.[0]?.message ||
    lastErr?.response?.statusText ||
    lastErr?.message ||
    'Unknown error getting token'

  throw createError({
    statusCode: 500,
    message: `Auth token error: ${msg}`,
  })

}

// ✅ FIXED: fmFind now properly includes auth token
export async function fmFind(
  event: H3Event,
  layout: string,
  body: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false) // Get token first!

  console.log('[fmFind] layout:', layout, 'body:', JSON.stringify(body))
  
  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/_find`,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // ✅ CRITICAL: Include token!
      },
      httpsAgent
    })

    console.log('[fmFind] SUCCESS:', resp.data.response.dataInfo.foundCount, 'records')
    return resp.data
  } catch (e: any) {
    console.error('[fmFind] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      message: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmRunScript(
  event: H3Event,
  layout: string,
  script: string,
  scriptParamObj: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  const payload = {
    fieldData: {},
    script,
    'script.param': JSON.stringify(scriptParamObj)
  }

  console.log('[fmRunScript] script:', script, 'param:', scriptParamObj)
  console.log('[fmRunScript] URL=',
  `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`
)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    console.log('[fmRunScript] SUCCESS')
    return resp.data
  } catch (e: any) {
    console.error('[fmRunScript] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      message: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmGetRecord(
  event: H3Event,
  layout: string,
  recordId: string
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, true)

  try {
    const resp = await axios({
      method: 'get',
      url: `${config.fmHost}/fmi/data/vLatest/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      message: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUpdateRecord(
  event: H3Event,
  layout: string,
  recordId: string,
  fieldData: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'patch',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      message: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmCreateRecord(
  event: H3Event,
  layout: string,
  fieldData: any = {}
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      message: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUploadToContainer(
  event: H3Event,
  layout: string,
  recordId: string,
  containerFieldName: string,
  repetition: number,
  fileBuffer: Buffer,
  filename: string,
  contentType?: string
) {
  const config = useRuntimeConfig()
  const token  = await getAuthToken(event, false)

  // ✅ FIXED: Use form-data package (works with Buffer)
  const form = new FormData()
  
  form.append('upload', fileBuffer, {
    filename,
    contentType: contentType || 'application/octet-stream'
  })

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}/containers/${containerFieldName}/${repetition}`,
      data: form,
      headers: {
        ...form.getHeaders(),  // ✅ No need for (form as any)
        Authorization: `Bearer ${token}`
      },
      httpsAgent,
      maxBodyLength: Infinity
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      message: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

// server/utils/filemaker.ts
/*import axios from 'axios'
import https from 'https'
import type { H3Event } from 'h3'
import FormData from 'form-data'

import { createError } from 'h3'


const httpsAgent = new https.Agent({ rejectUnauthorized: false })

export async function getAuthToken(event: H3Event, forceRefresh = false) {
  const config = useRuntimeConfig()
  const now = Date.now()

  const sess: any = event.context.sessionData || {}
  const token   = sess.fmToken
  const expires = sess.fmTokenExpire

  // reuse cached token
  if (!forceRefresh && token && expires && now < expires) {
    return token
  }

  const db   = config.fmDatabase
  const base = config.fmHost.replace(/\/$/, '')

  const candidates = [
    `${base}/fmi/data/v1/databases/${db}/sessions`,
    `${base}/fmi/data/vLatest/databases/${db}/sessions`,
  ]

  let lastErr: any

  for (const url of candidates) {
    try {
      console.log('[getAuthToken] trying:', url)
      const resp = await axios({
        method: 'post',
        url,
        auth: { username: config.fmUsername, password: config.fmPassword },
        data: {},
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
        httpsAgent,
      })

      const newToken = resp?.data?.response?.token
      if (!newToken) throw new Error('FileMaker did not return a token')

      sess.fmToken       = newToken
      sess.fmTokenExpire = now + 14 * 60 * 1000

      event.context.sessionData = sess
      await event.context.saveSession?.()

      console.log('[getAuthToken] SUCCESS with token:', newToken.substring(0, 20) + '...')
      return newToken
    } catch (e: any) {
      lastErr = e
      const status = e?.response?.status
      console.error('[getAuthToken] failed:', status, e?.message)
      if (status !== 404) break
    }
  }

  const msg =
    lastErr?.response?.data?.messages?.[0]?.message ||
    lastErr?.response?.statusText ||
    lastErr?.message ||
    'Unknown error getting token'

  throw createError({
    statusCode: 500,
    statusMessage: `Auth token error: ${msg}`,
  })
}

// ✅ FIXED: fmFind now properly includes auth token
export async function fmFind(
  event: H3Event,
  layout: string,
  body: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false) // Get token first!

  console.log('[fmFind] layout:', layout, 'body:', JSON.stringify(body))
  
  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/_find`,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // ✅ CRITICAL: Include token!
      },
      httpsAgent
    })

    console.log('[fmFind] SUCCESS:', resp.data.response.dataInfo.foundCount, 'records')
    return resp.data
  } catch (e: any) {
    console.error('[fmFind] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmRunScript(
  event: H3Event,
  layout: string,
  script: string,
  scriptParamObj: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  const payload = {
    fieldData: {},
    script,
    'script.param': JSON.stringify(scriptParamObj)
  }

  console.log('[fmRunScript] script:', script, 'param:', scriptParamObj)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    console.log('[fmRunScript] SUCCESS')
    return resp.data
  } catch (e: any) {
    console.error('[fmRunScript] ERROR:', e?.response?.status, e?.response?.data)
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmGetRecord(
  event: H3Event,
  layout: string,
  recordId: string
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, true)

  try {
    const resp = await axios({
      method: 'get',
      url: `${config.fmHost}/fmi/data/vLatest/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUpdateRecord(
  event: H3Event,
  layout: string,
  recordId: string,
  fieldData: any
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'patch',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmCreateRecord(
  event: H3Event,
  layout: string,
  fieldData: any = {}
) {
  const config = useRuntimeConfig()
  const token = await getAuthToken(event, false)

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records`,
      data: { fieldData },
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      httpsAgent
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage: e?.response?.data?.messages?.[0]?.message || e.message
    })
  }
}

export async function fmUploadToContainer(
  event: H3Event,
  layout: string,
  recordId: string,
  containerFieldName: string,
  repetition: number,
  fileBuffer: Buffer | Uint8Array,
  filename: string,
  contentType?: string
) {
  const config = useRuntimeConfig()
  const token  = await getAuthToken(event, false)

  // Ensure this is a real Node Buffer
  const binary = Buffer.isBuffer(fileBuffer)
    ? fileBuffer
    : Buffer.from(fileBuffer)

  // Node form-data (NOT browser FormData)
  const form = new FormData()
  form.append('upload', binary, {
    filename,
    contentType: contentType || 'application/octet-stream',
  })

  try {
    const resp = await axios({
      method: 'post',
      url: `${config.fmHost}/fmi/data/v1/databases/${config.fmDatabase}/layouts/${layout}/records/${recordId}/containers/${containerFieldName}/${repetition}`,
      data: form,
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${token}`,
      },
      httpsAgent,
      maxBodyLength: Infinity,
    })

    return resp.data
  } catch (e: any) {
    throw createError({
      statusCode: e?.response?.status || 500,
      statusMessage:
        e?.response?.data?.messages?.[0]?.message || e.message,
    })
  }
}*/

