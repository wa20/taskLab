import type { ITask } from "@tasklab/core";
import { addTask } from "@tasklab/core";
import type { ITaskRepository } from "./task-repository.js"

export const createMemoryTaskRepository = (initialTasks: readonly ITask[] = []): ITaskRepository => {
    
    let storedTasks = structuredClone([...initialTasks])

    return {
        async list() {
         return   structuredClone(storedTasks)
        },
        async findById(id: string){
            const findId = storedTasks.find(task => task.id === id)

            return findId ? structuredClone(findId) : undefined
        },
        async create(task: ITask){
            
           storedTasks = addTask(storedTasks, task)
        }
    }
}
