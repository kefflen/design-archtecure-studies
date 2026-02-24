import type { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import { type EachMessagePayload, Kafka } from 'kafkajs'
import { kafkaConfig } from './config'
import type { TopicRegistry, TypedMessageHandlers } from './topics'

export interface KafkaPluginOptions {
  handlers?: TypedMessageHandlers
}

const kafkaPlugin: FastifyPluginAsync<KafkaPluginOptions> = async (
  fastify,
  options,
) => {
  const kafka = new Kafka({
    clientId: kafkaConfig.clientId,
    brokers: kafkaConfig.brokers,
  })

  const producer = kafka.producer()
  const consumer = kafka.consumer({ groupId: kafkaConfig.groupId })

  // --- PRODUCER SETUP ---
  if (kafkaConfig.enableProducer) {
    await producer.connect()
    fastify.log.info(`[Kafka] Producer connected as '${kafkaConfig.clientId}'`)

    // Strictly type the implementation to match the declaration
    const publish = async <T extends keyof TopicRegistry>(
      topic: T,
      payload: TopicRegistry[T],
    ): Promise<void> => {
      const messageBuffer = JSON.stringify(payload)
      await producer.send({
        topic,
        messages: [{ value: messageBuffer }],
      })
    }

    fastify.decorate('kafka', { publish })
  }

  // --- CONSUMER SETUP ---
  if (kafkaConfig.enableConsumer && options.handlers) {
    await consumer.connect()
    fastify.log.info(
      `[Kafka] Consumer connected to group '${kafkaConfig.groupId}'`,
    )

    const topics = Object.keys(options.handlers) as Array<keyof TopicRegistry>
    for (const topic of topics) {
      await consumer.subscribe({ topic, fromBeginning: true })
    }

    await consumer.run({
      eachMessage: async ({ topic, message }: EachMessagePayload) => {
        if (!message.value) return

        // Type assertion here ensures TypeScript knows this topic is valid
        const handler = options.handlers?.[topic as keyof TopicRegistry]
        if (handler) {
          try {
            const parsedPayload = JSON.parse(message.value.toString())
            await handler(parsedPayload)
          } catch (error) {
            console.log(error)
            fastify.log.error(
              `[Kafka] Failed parsing message for topic ${topic}`,
            )
          }
        }
      },
    })
  }

  fastify.addHook('onClose', async () => {
    fastify.log.info('[Kafka] Disconnecting...')
    if (kafkaConfig.enableProducer) await producer.disconnect()
    if (kafkaConfig.enableConsumer) await consumer.disconnect()
  })
}

export default fp(kafkaPlugin, { name: 'fastify-kafka-module' })
