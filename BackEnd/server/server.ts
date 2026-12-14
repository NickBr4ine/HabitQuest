import { createServer } from './app.js'

const server = createServer()
const port = process.env.PORT ?? '3000'
if (!/^\d{1,5}$/.test(port) || Number(port) > 65535) {
  console.error('Informe uma porta válida em PORT (0 a 65535).')
  process.exitCode = 1
} else {
  try {
    const address = await server.listen({ host: '127.0.0.1', port: Number(port) })
    console.log('Servidor local disponível em', address)
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    console.error('Falha ao abrir a porta local', port, code ?? '')
    process.exitCode = 1
  }
}
