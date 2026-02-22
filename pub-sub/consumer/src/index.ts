import Fastify, { type FastifyInstance } from 'fastify'
import { type Consumer, type EachMessagePayload, Kafka } from 'kafkajs'

const fastify: FastifyInstance = Fastify({ logger: true })

const kafka = new Kafka({
  clientId: 'compost-consumer',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
})

const consumer: Consumer = kafka.consumer({ groupId: 'compost-processors' })

interface ParsedCompostEvent {
  batchId: string
  materialType: string
  weightKg: number
  timestamp: string
}

const start = async () => {
  try {
    await consumer.connect()
    await consumer.subscribe({
      topic: 'organic-waste-events',
      fromBeginning: true,
    })

    await consumer.run({
      eachMessage: async ({
        topic,
        partition,
        message,
      }: EachMessagePayload) => {
        if (!message.value) return

        // Parse the Kafka buffer back into our TypeScript object
        const eventData: ParsedCompostEvent = JSON.parse(
          message.value.toString(),
        )

        fastify.log.info(
          `Processing new compost batch [${eventData.batchId}]: ${eventData.weightKg}kg of ${eventData.materialType}`,
        )
      },
    })

    await fastify.listen({ port: 3002, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}
start()
