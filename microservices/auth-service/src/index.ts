import fastifyCors from '@fastify/cors'
import { fastify } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
//import { kafkaPlugin } from '../kafka/index.js'
//import { parsedEnv } from './env.js'
import { routes } from './http/routes/index.js'
import { setupJwtPlugin } from './plugins/setupJwtPlugin.js'
import { setupZodSwaggerPlugin } from './plugins/setupZodSwaggerPlugin.js'

const server = fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>()
server.register(fastifyCors, {
  origin: 'http://localhost:*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
})

// server.register(kafkaPlugin, {
//   handlers: {},
//   configs: {
//     brokers: parsedEnv.KAFKA_BROKERS.split(','),
//     clientId: parsedEnv.KAFKA_CLIENT_ID,
//     enableProducer: parsedEnv.KAFKA_ENABLE_PRODUCER,
//     enableConsumer: parsedEnv.KAFKA_ENABLE_CONSUMER,
//     groupId: parsedEnv.KAFKA_CONSUMER_GROUP_ID,
//     logger: server.log,
//   },
// })

setupZodSwaggerPlugin(server)
setupJwtPlugin(server)

server.register(routes)

server.listen({
  port: 8081,
  host: '0.0.0.0',
})
