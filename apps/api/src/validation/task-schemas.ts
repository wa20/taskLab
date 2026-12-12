import { z } from 'zod'

const prioritySchema = z.union([z.literal(1), z.literal(2), z.literal(3)])

export const createTaskSchema = z.object({
    title: z.string().trim().min(1).max(120),
    priority: prioritySchema
}).strict()

export const updateTaskSchema = createTaskSchema
    .extend({
        status: z.enum(['todo', 'in-progress', 'done'])
    })
    .partial()
    .refine(changes => Object.keys(changes).length > 0, {
        message: 'Provide at least one field to update'
    })