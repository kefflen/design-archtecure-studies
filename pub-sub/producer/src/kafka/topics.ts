import 'fastify'; // ⚠️ Crucial for module augmentation to work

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

// Override FastifyInstance globally
declare module 'fastify' {
  interface FastifyInstance {
    kafka: {
      // Strictly binds the topic string to its matching payload interface
      publish: <T extends keyof TopicRegistry>(
        topic: T,
        payload: TopicRegistry[T],
      ) => Promise<void>
    }
  }
}
