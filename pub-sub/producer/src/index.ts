import Fastify, { type FastifyInstance } from 'fastify'
import { Kafka, type Producer } from 'kafkajs'

const fastify: FastifyInstance = Fastify({ logger: true })

const kafka = new Kafka({
  clientId: 'compost-producer',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
})

const producer: Producer = kafka.producer()

// Define our strictly typed payload
interface CompostPayload {
  batchId: string
  materialType: string
  weightKg: number
}

fastify.get('/', async () => {
  const testPayload: CompostPayload = {
    batchId: 'batchId',
    materialType: 'Material',
    weightKg: 10
  }
  await producer.send({
    topic: 'organic-waste-events',
    messages: [{value: JSON.stringify(testPayload)}] 
  })
})
// Add the type to the Fastify route
fastify.post<{ Body: CompostPayload }>('/compost', async (request, reply) => {
  const { batchId, materialType, weightKg } = request.body

  const eventPayload = {
    batchId,
    materialType,
    weightKg,
    timestamp: new Date().toISOString(),
  }

  await producer.send({
    topic: 'organic-waste-events',
    messages: [{ value: JSON.stringify(eventPayload) }],
  })

  return { status: 'Compost batch registered in Kafka!', batchId }
})

const start = async () => {
  try {
    await producer.connect()
    await fastify.listen({ port: 3001, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}
start()
