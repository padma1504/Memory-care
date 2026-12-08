import assert from 'node:assert/strict'
import { PassThrough } from 'node:stream'
import test from 'node:test'
import http from 'node:http'
import jwt from 'jsonwebtoken'
import { createApp } from '../src/app.js'
import { env } from '../src/config/env.js'
import { authorizeRoles } from '../src/middleware/authMiddleware.js'

function invokeApp(app, { method = 'GET', url = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough()
    const req = new http.IncomingMessage(socket)
    req.method = method
    req.url = url
    req.headers = {
      host: 'localhost',
      ...Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
      ),
    }

    const res = new http.ServerResponse(req)
    const chunks = []
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      return true
    }
    res.end = (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      }
      const raw = Buffer.concat(chunks).toString('utf8')
      let json = null
      try {
        json = raw ? JSON.parse(raw) : null
      } catch {
        json = null
      }
      resolve({ status: res.statusCode, raw, json })
      return res
    }

    if (body !== null) {
      const serialized = typeof body === 'string' ? body : JSON.stringify(body)
      req.headers['content-type'] = 'application/json'
      req.headers['content-length'] = String(Buffer.byteLength(serialized))
      process.nextTick(() => {
        req.push(serialized)
        req.push(null)
      })
    } else {
      process.nextTick(() => {
        req.push(null)
      })
    }

    app(req, res, (err) => {
      if (err) reject(err)
    })
  })
}

test('GET /api/health returns 200 ok', async () => {
  const app = createApp()
  const res = await invokeApp(app, { method: 'GET', url: '/api/health' })
  assert.equal(res.status, 200)
  assert.equal(res.json.status, 'ok')
  assert.equal(res.json.service, 'memory-care-backend')
})

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const app = createApp()
  const endpoints = [
    '/api/patients',
    '/api/patients/507f1f77bcf86cd799439011/tasks',
    '/api/patients/507f1f77bcf86cd799439011/activity-logs',
    '/api/patients/507f1f77bcf86cd799439011/moods',
    '/api/guidance/qa',
  ]
  for (const url of endpoints) {
    const res = await invokeApp(app, { method: 'GET', url })
    assert.equal(res.status, 401, `Expected 401 for ${url}`)
    assert.equal(res.json.message, 'Authentication required')
  }
})

test('POST /api/auth/register validates input with 400 before DB query', async () => {
  const app = createApp()
  const res = await invokeApp(app, {
    method: 'POST',
    url: '/api/auth/register',
    body: {
      name: 'A',
      email: 'not-an-email',
      password: '123',
      role: 'InvalidRole',
    },
  })
  assert.equal(res.status, 400)
  assert.ok(Array.isArray(res.json.errors))
  assert.ok(res.json.errors.length > 0)
})

test('Unknown API route returns 404 JSON error', async () => {
  const app = createApp()
  const res = await invokeApp(app, { method: 'GET', url: '/api/does-not-exist' })
  assert.equal(res.status, 404)
  assert.match(res.json.message, /Route not found/)
})

test('JWT signing and role authorization middleware enforce roles', () => {
  const token = jwt.sign({ sub: '123', role: 'Patient' }, env.jwtSecret)
  const decoded = jwt.verify(token, env.jwtSecret)
  assert.equal(decoded.role, 'Patient')

  let statusCode = null
  let payload = null
  const mockRes = {
    status(code) {
      statusCode = code
      return this
    },
    json(data) {
      payload = data
      return this
    },
  }

  let nextCalled = false
  authorizeRoles('Doctor', 'Caregiver')(
    { user: { role: 'Patient' } },
    mockRes,
    () => {
      nextCalled = true
    },
  )
  assert.equal(nextCalled, false)
  assert.equal(statusCode, 403)
  assert.match(payload.message, /permission/)

  authorizeRoles('Doctor', 'Caregiver')(
    { user: { role: 'Doctor' } },
    mockRes,
    () => {
      nextCalled = true
    },
  )
  assert.equal(nextCalled, true)
})
