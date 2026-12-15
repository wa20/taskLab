import type { FastifyInstance } from 'fastify'
import type { ITaskRepository } from '../repositories/task-repository.js'
import { createTaskSchema, updateTaskSchema } from '../validation/task-schemas.js'
import { getTaskSummary, ITask } from '@tasklab/core'


const taskNotFoundBody = {
  error: { code: 'NOT_FOUND', message: 'Task not found' }
} 

export const registerTaskRoutes = (app: FastifyInstance, repository: ITaskRepository) => {

    app.get('/tasks', async () => { 
       const tasks = await repository.list()

       return { tasks }
    })


    app.get<{ Params: { id: string } }>('/tasks/:id', async (request, reply) => {

       const task = await repository.findById(request.params.id)

       if (task === undefined ){
        reply.code(404)

        return taskNotFoundBody
       }

       return { task }
    })

    app.post('/tasks', async (request, reply) => {

      const parsed = createTaskSchema.safeParse(request.body)

      if(!parsed.success){
         reply.code(400)

        return { error: { code: 'VALIDATION_ERROR', message: 'Invalid task data' } }
      }

      const {title, priority } = parsed.data

      const task: ITask = {
         id: crypto.randomUUID(),
         title,
         priority,
         status: 'todo',
         createdAt: new Date().toISOString()
      }

      await repository.create(task)

      reply.code(201)

      return { task }

    })

    app.patch<{ Params: { id: string } }>('/tasks/:id', async (request, reply) => {


      const parsed = updateTaskSchema.safeParse(request.body)

      if (!parsed.success) {
      reply.code(400)
      return { error: { code: 'VALIDATION_ERROR', message: 'Invalid task data' } }
      }

      const task = await repository.update(request.params.id, parsed.data)
      

      if (task === undefined ){
      reply.code(404)

      return taskNotFoundBody
      }
       return { task }
    })

    app.delete<{ Params: { id: string } }>('/tasks/:id', async (request, reply) => {
      await repository.delete(request.params.id)
      
      return reply.code(204).send()
    })

    app.get('/summary', async () => {
   
     const tasks = await repository.list()

     return getTaskSummary(tasks)
    })
}