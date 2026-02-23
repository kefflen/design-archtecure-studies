# Readme

## DEPEDENCIES INSTALL

```powershell
npm add fastify fastify-plugin kafkajs
```

## TEMPLATE .ENV

```powershell
# Connection
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=<client-name>

# Behaviors
KAFKA_ENABLE_PRODUCER=true
KAFKA_ENABLE_CONSUMER=true

# Required only if KAFKA_ENABLE_CONSUMER is true
KAFKA_CONSUMER_GROUP_ID=<name>
```
