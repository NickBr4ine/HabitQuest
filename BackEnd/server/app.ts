import Fastify from 'fastify'

export function createServer() {
  const server = Fastify({ logger: false, bodyLimit: 1024 })
  server.get('/', async () => ({ hello: 'world' }))
  return server
}
