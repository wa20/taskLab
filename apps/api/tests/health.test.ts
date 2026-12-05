import { describe, it, expect } from "vitest";
import { buildApp } from "../src/app.js";
import { createMemoryTaskRepository } from "../src/repositories/memory-task-repository.js";

describe('Health route', () => {

    it('returns 200 and ok for GET /health', async()=> {

        const app = buildApp(createMemoryTaskRepository())

        try {
        
            const response = await app.inject({
                method: 'GET',
                url: '/health'
            })

            expect(response.statusCode).toBe(200)
            expect(response.json()).toEqual({ status: 'ok' })


        } finally {
            
            await app.close()
        }

        
        
    })
})