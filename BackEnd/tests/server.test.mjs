import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from '../dist/app.js'

test('preserves GET / as a stateless local example', async t => {
  const app = createServer()
  t.after(() => app.close())
  const response = await app.inject({ method: 'GET', url: '/' })
  assert.equal(response.statusCode, 200)
  assert.deepEqual(response.json(), { hello: 'world' })
})

test('does not expose habit storage', async t => {
  const app = createServer()
  t.after(() => app.close())
  const response = await app.inject({ method: 'POST', url: '/habits', payload: {} })
  assert.equal(response.statusCode, 404)
})
