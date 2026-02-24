import z from 'zod'

export const envZodSchema = z.object({
  KAFKA_BROKERS: z.string(),
  KAFKA_CLIENT_ID: z.string(),
  KAFKA_ENABLE_PRODUCER: z.coerce.boolean(),
  KAFKA_ENABLE_CONSUMER: z.coerce.boolean(),
  KAFKA_CONSUMER_GROUP_ID: z.string(),
  JWT_SECRET: z.string(),
  COOKIE_SECRET: z.string(),
  EXPIRATION_TIME_HOURS: z.coerce.number().positive(),
})

export const parsedEnv = envZodSchema.parse(process.env)
