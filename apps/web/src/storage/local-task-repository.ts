import type { ITaskRepository } from "@tasklab/core";
import { demoTasks } from "../data/demo-tasks";
import { loadLocalTasks, saveLocalTasks } from "./local-task-source";

export const localTaskRepository: ITaskRepository = {
  async loadTasks() {
    const savedTasks = loadLocalTasks()

    return savedTasks ?? demoTasks
  },

  async saveTasks(tasks) {
    
    saveLocalTasks(tasks)

  }
}