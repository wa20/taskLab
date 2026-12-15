import { describe, it, expect } from "vitest";
import { buildApp } from "../src/app.js";
import { createMemoryTaskRepository } from "../src/repositories/memory-task-repository.js";
import { ITask } from "@tasklab/core";

const task: ITask = {
            id: 'task-101',
            title: 'Research UI patterns',
            status: 'todo',
            priority: 2,
            createdAt: '2026-11-01T09:00:00.000Z'
        } 

describe('Task read routes', () => {

    it('returns the task for a known ID', async()=> {

        const app = buildApp(createMemoryTaskRepository([ task ]))

        try {
        
            const response = await app.inject({
                method: 'GET',
                url: `/tasks/${task.id}`
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({ task })


        } finally {
            
            await app.close()
        }

        
        
    })

    it('returns 404 for a unknown ID', async()=> {
        const app = buildApp(createMemoryTaskRepository())

        try {
        
            const response = await app.inject({
                method: 'GET',
                url: `/tasks/missing`
            })

            expect(response.statusCode).toBe(404)
            expect(response.json()).toEqual({error: { code: 'NOT_FOUND', message: 'Task not found' }})


        } finally {
            
            await app.close()
        }   
    })

    it('returns stored tasks for GET /tasks', async() => {

        const app = buildApp(createMemoryTaskRepository([ task ]))

        try {
        
            const response = await app.inject({
                method: 'GET',
                url: `/tasks`
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({tasks: [task]})


        } finally {
            
            await app.close()
        }  
    })

     it('returns an empty list for GET /tasks when no tasks are stored', async() => {

        const app = buildApp(createMemoryTaskRepository())

        try {
        
            const response = await app.inject({
                method: 'GET',
                url: `/tasks`
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({tasks: []})


        } finally {
            
            await app.close()
        }  
    })
    
})

describe('POST /tasks', () => {

    const expectedTask = {
            id: expect.any(String),
            title: 'Write tests',
            status: 'todo',
            priority: 1,
            createdAt: expect.any(String)
        } 

    it('creates a task and includes it in the task list', async () => {
        const app = buildApp(createMemoryTaskRepository())

        try {
        
            const response = await app.inject({
                method: 'POST',
                url: '/tasks',
                payload: { 
                    title: '  Write tests  ', 
                    priority: 1 
                }
            })

            expect(response.statusCode).toBe(201)
            expect(response.json()).toEqual({ task: expectedTask })

            const createdTask = response.json().task
            const listResponse = await app.inject({
                method: 'GET',
                url: '/tasks',
            })

            expect(listResponse.statusCode).toBe(200)
            expect(listResponse.json()).toEqual({ tasks: [createdTask] })

        } finally {
            
            await app.close()
        }  
    })

    it.each([
        { name: 'a string priority', payload: { title: 'Write tests', priority: '1' } },
        { name: 'an incorrect priority', payload: { title: 'Write tests', priority: 4 } },
        { name: 'a missing priority', payload: { title: 'Write tests' } },
        { name: 'an empty title', payload: { title: '   ', priority: 1 } }
    ])(`rejects $name`, async ({ payload }) => {
        const app = buildApp(createMemoryTaskRepository())

        try {
        
            const response = await app.inject({
                method: 'POST',
                url: '/tasks',
                payload
            })

            expect(response.statusCode).toBe(400)
            expect(response.json().error.code).toEqual('VALIDATION_ERROR')
        } finally {
            
            await app.close()
        }  
    })
})

describe('PATCH /tasks/:id', () => {

    it('can update a tasks status', async () => {
        const app = buildApp(createMemoryTaskRepository([task]))

        try {
            const response = await app.inject({
                method: 'PATCH',
                url: `/tasks/${task.id}`,
                payload: { status: 'done' }
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({ task: { ...task, status: 'done' } })
            
        } finally {
            
            await app.close()
        }  
    })

    // it('rejects an empty update', async () => {
    //     const app = buildApp(createMemoryTaskRepository([task]))

    //     try {
    //         const response = await app.inject({
    //             method: 'PATCH',
    //             url: `/tasks/${task.id}`,
    //             payload: {}
    //         })

    //         expect(response.statusCode).toBe(400)
    //         expect(response.json().error.code).toEqual('VALIDATION_ERROR')
            
    //     } finally {
    //         await app.close()
    //     }
    // })

    it.each([
        { name: 'an empty update', payload: {} },
        { name: 'an update containing id', payload: { status: 'done', id: 'task-999' } },
    ])(`rejects $name`, async ({ payload }) => {
        const app = buildApp(createMemoryTaskRepository([]))

        try {
            const response = await app.inject({
                method: 'PATCH',
                url: `/tasks/${task.id}`,
                payload
            })

            expect(response.statusCode).toBe(400)
            expect(response.json().error.code).toEqual('VALIDATION_ERROR')
            
        } finally {
            await app.close()
        }
    })


    it('returns 404 for a missing task ID', async () => {
        const app = buildApp(createMemoryTaskRepository([task]))

        try {
            const response = await app.inject({
                method: 'PATCH',
                url: `/tasks/missing`,
                payload: { status: 'done' }
            })

            expect(response.statusCode).toBe(404)
            expect(response.json().error.code).toEqual('NOT_FOUND')
            
        } finally {
            await app.close()
        }
    })
})

describe('DELETE /tasks/:id', () => {

    it('delets task', async () => {
        const app = buildApp(createMemoryTaskRepository([task]))

        try {
            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/tasks/${task.id}`
            })

            expect(deleteResponse.statusCode).toBe(204)
            expect(deleteResponse.body).toEqual('')


            const listResponse = await app.inject({
                method: 'GET',
                 url: `/tasks`
            })

            expect(listResponse.json()).toEqual({ tasks: [] })


            const repeatDeleteResponse = await app.inject({
                method: 'DELETE',
                url: `/tasks/${task.id}`
            })

             expect(repeatDeleteResponse.statusCode).toBe(204)
            expect(repeatDeleteResponse.body).toEqual('')
            
        } finally {
            await app.close()
        }
    })
    
})

it('returns a copy of the updated task', async () => {

            const repository = createMemoryTaskRepository([task])
            const updatedTask = await repository.update(task.id, { status: 'done' })

            if (!updatedTask) throw new Error('Expected the task to be updated')

            updatedTask.title = 'Changed by caller'

            const storedTask = await repository.findById(task.id)
            expect(storedTask?.title).toBe(task.title)
            expect(storedTask?.status).toBe('done')
        
    })


    describe('GET /summary', () => {

        it('returns zero counts for an empty repository', async () => {
            
            const app = buildApp(createMemoryTaskRepository())

            try {
                const response = await app.inject({
                method: 'GET',
                url: `/summary`
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({
                total: 0, 
                todo: 0, 
                inProgress: 0, 
                done: 0, 
                completionPercent: 0
            })

                
            } finally {
                await app.close()
            }
        })
    })

    describe('GET /summary', () => {

        it('returns counts for populated repository', async () => {

            const tasks: ITask[] = [
                task,
                { ...task, id: 'task-102', status: 'in-progress' },
                { ...task, id: 'task-103', status: 'done' },
                { ...task, id: 'task-104', status: 'todo' },
                { ...task, id: 'task-105', status: 'in-progress' }
            ]
            
            const app = buildApp(createMemoryTaskRepository(tasks))

            try {
                const response = await app.inject({
                method: 'GET',
                url: `/summary`
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({
                total: 5, 
                todo: 2, 
                inProgress: 2, 
                done: 1, 
                completionPercent: 20
            })

                
            } finally {
                await app.close()
            }
        })
    })


it('creates, reads, updates, summarizes, and deletes a task', async () => {
    const app = buildApp(createMemoryTaskRepository())

    try {
        const createResponse = await app.inject({
            method: 'POST',
            url: '/tasks',
            payload: { title: 'Sequence task', priority: 1 }
        })
        expect(createResponse.statusCode).toBe(201)
        const { task: createdTask } = createResponse.json<{ task: ITask }>()

        const taskUrl = `/tasks/${createdTask.id}`
        const readResponse = await app.inject({ method: 'GET', url: taskUrl })
        expect(readResponse.statusCode).toBe(200)
        expect(readResponse.json()).toEqual({ task: createdTask })

        const updateResponse = await app.inject({
            method: 'PATCH',
            url: taskUrl,
            payload: { status: 'done' }
        })
        expect(updateResponse.statusCode).toBe(200)
        expect(updateResponse.json()).toEqual({ task: { ...createdTask, status: 'done' } })

        const summaryResponse = await app.inject({ method: 'GET', url: '/summary' })
        expect(summaryResponse.statusCode).toBe(200)
        expect(summaryResponse.json()).toMatchObject({ total: 1, done: 1, completionPercent: 100 })

        const deleteResponse = await app.inject({ method: 'DELETE', url: taskUrl })
        expect(deleteResponse.statusCode).toBe(204)

        const missingResponse = await app.inject({ method: 'GET', url: taskUrl })
        expect(missingResponse.statusCode).toBe(404)

    } finally {
        
        await app.close()
    }
})
