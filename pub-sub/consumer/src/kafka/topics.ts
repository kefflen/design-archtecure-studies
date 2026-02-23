import 'fastify'

export interface CompostEvent {
  batchId: string
  materialType: string
  weightKg: number
  timestamp: string
}

export interface TopicRegistry {
  'organic-waste-events': CompostEvent
}

export type TypedMessageHandlers = {
  [Topic in keyof TopicRegistry]?: (
    payload: TopicRegistry[Topic],
  ) => Promise<void> | void
}

declare module 'fastify' {
  interface FastifyInstance {
    kafka: {
      publish: <T extends keyof TopicRegistry>(
        topic: T,
        payload: TopicRegistry[T],
      ) => Promise<void>
    }
  }
}
