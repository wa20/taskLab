import { buildApp } from './app.js';
import { createMemoryTaskRepository } from './repositories/memory-task-repository.js';
import { db } from './db/clients.js'
import { CREATE_TASKS_TABLE_SQL } from './db/schema.js'

const app = buildApp(createMemoryTaskRepository());
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

try {
  await db.execute(CREATE_TASKS_TABLE_SQL)
  await app.listen({ port, host });

  

} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
}