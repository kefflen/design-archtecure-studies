import type { FastifyInstance } from 'fastify'
import type { CompostEvent } from '../kafka/topics'

export default async function compostRoutes(fastify: FastifyInstance) {
  fastify.post<{ Body: Omit<CompostEvent, 'timestamp'> }>(
    '/compost',
    async (request, reply) => {
      const { batchId, materialType, weightKg } = request.body

      const eventData: CompostEvent = {
        batchId,
        materialType,
        weightKg,
        timestamp: new Date().toISOString(),
      }

      await fastify.kafka.publish('organic-waste-events', eventData)
      return reply
        .code(201)
        .send({ status: 'Batch registered in Kafka!', batchId })
    },
  )
}
