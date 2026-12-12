import type { ITask, ITaskChanges } from "@tasklab/core";
import { addTask, deleteTask, updateTask } from "@tasklab/core";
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
        },
        async update(id: string,  changes: ITaskChanges) {

            const taskToUpdate = storedTasks.findIndex(task => task.id === id )

            if (taskToUpdate === -1) return undefined

            storedTasks = updateTask(storedTasks, id, changes)
            return structuredClone(storedTasks[taskToUpdate])
        },
        async delete(id: string){
            storedTasks = deleteTask(storedTasks, id)
        }
    }
}
