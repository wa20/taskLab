import { describe, it, expect } from "vitest";
import { buildApp } from "../src/app.js";
import { createMemoryTaskRepository } from "../src/repositories/memory-task-repository.js";
import { ITask } from "@tasklab/core";

describe('Task read routes', () => {

    const task: ITask = {
            id: 'task-101',
            title: 'Research UI patterns',
            status: 'todo',
            priority: 2,
            createdAt: '2026-11-01T09:00:00.000Z'
        } 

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