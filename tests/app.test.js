import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import app from '../src/app.js'

test('health endpoint returns a consistent success envelope', async () => {
  const response = await request(app).get('/api/health')
  assert.equal(response.status, 200)
  assert.deepEqual(response.body, { data: { status: 'ok' } })
})

test('registration rejects malformed input before accessing the database', async () => {
  const response = await request(app).post('/api/auth/register').send({ email: 'not-an-email' })
  assert.equal(response.status, 400)
  assert.equal(typeof response.body.error.message, 'string')
})

test('listing search rejects incomplete date filters before accessing the database', async () => {
  const response = await request(app).get('/api/listings?checkIn=2026-01-02')
  assert.equal(response.status, 400)
  assert.match(response.body.error.message, /check-in and check-out/i)
})

test('private account route requires authentication', async () => {
  const response = await request(app).get('/api/auth/me')
  assert.equal(response.status, 401)
  assert.deepEqual(Object.keys(response.body), ['error'])
})

test('unknown routes return the standard error shape', async () => {
  const response = await request(app).get('/api/not-a-route')
  assert.equal(response.status, 404)
  assert.deepEqual(Object.keys(response.body), ['error'])
})
