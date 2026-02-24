import 'fastify'
import type { authTopics } from './topics/auth-topics.js'

export interface CompostEvent {
  batchId: string
  materialType: string
  weightKg: number
  timestamp: string
}

export type TopicRegistry = {} & authTopics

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
