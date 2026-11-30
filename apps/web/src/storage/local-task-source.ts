import type { ITask } from "@tasklab/core";
import { deserialiseTasks, serialiseTasks } from "./task-serialisation";

const storageKey = 'tasklab.tasks.v1'

export const loadLocalTasks = (): ITask[] | null => {
   const result = window.localStorage.getItem(storageKey)

   if (result === null) return null

   return deserialiseTasks(result)
}

export const saveLocalTasks = (tasks: readonly ITask[]): void => {

    const jsonText = serialiseTasks(tasks)

    window.localStorage.setItem(storageKey, jsonText)
}