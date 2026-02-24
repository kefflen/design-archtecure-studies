import type { FastifyBaseLogger, FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import { type EachMessagePayload, Kafka } from 'kafkajs'
import type { TopicRegistry, TypedMessageHandlers } from './topics.js'

type configTypes = {
  brokers: string[]
  clientId: string
  enableProducer: boolean
  enableConsumer: boolean
  groupId: string
  logger?: FastifyBaseLogger
}
export interface KafkaPluginOptions {
  handlers?: TypedMessageHandlers
  configs: configTypes
}

const kafkaFp: FastifyPluginAsync<KafkaPluginOptions> = async (
  fastify,
  options,
) => {
  const kafka = new Kafka({
    clientId: options.configs.clientId,
    brokers: options.configs.brokers,
    retry: {
      initialRetryTime: 1000,
      retries: 3,
    },
    logCreator: () => {
      return ({ log }) => {
        if (options.configs.logger) {
          options.configs.logger.info('KAFKA LOGGER')
          options.configs.logger.info(log.message)
        }
      }
    },
  })

  const producer = kafka.producer()
  const consumer = kafka.consumer({ groupId: options.configs.groupId })

  // --- PRODUCER SETUP ---
  if (options.configs.enableProducer) {
    await producer.connect()
    fastify.log.info(
      `[Kafka] Producer connected as '${options.configs.clientId}'`,
    )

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
  const hasValidHandlers =
    options.handlers && Object.keys(options.handlers).length > 0
  if (hasValidHandlers && !options.configs.enableConsumer) {
    throw new Error(
      '[Kafka] Consumers were provided but consumer is not enabled',
    )
  }

  if (
    options.configs.enableConsumer &&
    options.handlers &&
    Object.keys(options.handlers).length > 0
  ) {
    await consumer.connect()
    fastify.log.info(
      `[Kafka] Consumer connected to group '${options.configs.groupId}'`,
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
    if (options.configs.enableProducer) await producer.disconnect()
    if (options.configs.enableConsumer) await consumer.disconnect()
  })
}

export const kafkaPlugin = fp<KafkaPluginOptions>(kafkaFp, {
  name: 'fastify-kafka-module',
})

export default fp<KafkaPluginOptions>(kafkaFp, {
  name: 'fastify-kafka-module',
})
