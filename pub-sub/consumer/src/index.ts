import Fastify from 'fastify'
import kafkaPlugin from './kafka'
import type { TypedMessageHandlers } from './kafka/topics'

const fastify = Fastify({ logger: true })

const messageHandlers: TypedMessageHandlers = {
  'organic-waste-events': async (payload) => {
    fastify.log.info(
      `♻️  Processing compost batch [${payload.batchId}]: ${payload.weightKg}kg of ${payload.materialType}`,
    )
  },
}

const startServer = async () => {
  try {
    await fastify.register(kafkaPlugin, { handlers: messageHandlers })
    fastify.get('/health', async () => ({
      status: 'Consumer is healthy and processing events',
    }))
    await fastify.listen({ port: 3002, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

startServer()
