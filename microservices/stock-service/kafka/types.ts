export type TopicHandlerMap = Record<
  string,
  (payload: unknown) => Promise<void> | void
>

