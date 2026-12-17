import { kafka, TOPIC, DLQ } from '../src/kafka.js';

const admin = kafka.admin();
await admin.connect();
await admin.createTopics({
  topics: [TOPIC, DLQ].map((topic) => ({ topic, numPartitions: 3, replicationFactor: 1 })),
});
console.log(`Topics ready: ${TOPIC}, ${DLQ} (3 partitions each)`);
await admin.disconnect();
