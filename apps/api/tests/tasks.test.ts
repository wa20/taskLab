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