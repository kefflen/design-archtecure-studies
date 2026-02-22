import type { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import { type EachMessagePayload, Kafka } from 'kafkajs'
import { kafkaConfig } from './config'
import type { TopicHandlerMap } from './types'

export interface KafkaPluginOptions {
  handlers?: TopicHandlerMap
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

    fastify.decorate('kafka', {
      publish: async <T>(topic: string, payload: T) => {
        const messageBuffer = JSON.stringify(payload)
        await producer.send({
          topic,
          messages: [{ value: messageBuffer }],
        })
      },
    })
  }

  // --- CONSUMER SETUP ---
  if (kafkaConfig.enableConsumer && options.handlers) {
    await consumer.connect()
    fastify.log.info(
      `[Kafka] Consumer connected to group '${kafkaConfig.groupId}'`,
    )

    const topics = Object.keys(options.handlers)
    for (const topic of topics) {
      await consumer.subscribe({ topic, fromBeginning: true })
    }

    await consumer.run({
      eachMessage: async ({ topic, message }: EachMessagePayload) => {
        if (!message.value) return

        const handler = options.handlers?.[topic]
        if (handler) {
          try {
            const parsedPayload = JSON.parse(message.value.toString())
            await handler(parsedPayload)
          } catch (_error) {
            fastify.log.error(
              `[Kafka] Failed parsing message for topic ${topic}`,
            )
          }
        }
      },
    })
  }

  // --- GRACEFUL CLEANUP ---
  fastify.addHook('onClose', async () => {
    fastify.log.info('[Kafka] Disconnecting...')
    if (kafkaConfig.enableProducer) await producer.disconnect()
    if (kafkaConfig.enableConsumer) await consumer.disconnect()
  })
}

// Export as a Fastify Plugin
export default fp(kafkaPlugin, { name: 'fastify-kafka-module' })
