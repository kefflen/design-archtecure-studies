export type TopicHandlerMap = Record<
  string,
  (payload: any) => Promise<void> | void
>

declare module 'fastify' {
  interface FastifyInstance {
    kafka: {
      publish: <T>(topic: string, payload: T) => Promise<void>
    }
  }
}
