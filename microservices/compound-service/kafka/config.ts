export const kafkaConfig = {
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  clientId: process.env.KAFKA_CLIENT_ID || 'default-fastify-client',
  enableProducer: process.env.KAFKA_ENABLE_PRODUCER === 'true',
  enableConsumer: process.env.KAFKA_ENABLE_CONSUMER === 'true',
  groupId: process.env.KAFKA_CONSUMER_GROUP_ID || 'default-group',
}
