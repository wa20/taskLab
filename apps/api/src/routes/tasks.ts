import type { FastifyInstance } from 'fastify'
import type { ITaskRepository } from '../repositories/task-repository.js'


export const registerTaskRoutes = (app: FastifyInstance, repository: ITaskRepository) => {

    app.get('/tasks', async () => { 
       const tasks = await repository.list()

       return { tasks }
    })


    app.get<{ Params: { id: string } }>('/tasks/:id', async (request, reply) => {

       const task = await repository.findById(request.params.id)

       if (task === undefined ){
        reply.code(404)

        return { error: { code: 'NOT_FOUND', message: 'Task not found' } }
       }

       return { task }
       
    })


}