import Fastify from 'fastify'
import kafkaPlugin from './kafka'
import compostRoutes from './routes/compostRoutes'

const fastify = Fastify({ logger: true })

const startServer = async () => {
  try {
    await fastify.register(kafkaPlugin, {})

    await fastify.register(compostRoutes)
    
    await fastify.listen({ port: 3001, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

startServer()
