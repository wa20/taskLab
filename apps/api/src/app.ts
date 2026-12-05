import Fastify from 'fastify';
import { ITaskRepository } from './repositories/task-repository.js';
import { registerTaskRoutes } from './routes/tasks.js'

export function buildApp(repository: ITaskRepository) {
  const app = Fastify({ logger: true });
  app.get('/health', async () => ({ status: 'ok' }));

  registerTaskRoutes(app, repository)
  
  return app;
}