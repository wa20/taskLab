import { useState, useEffect } from "react"
import type { ITask } from "@tasklab/core"
import { loadLocalTasks, saveLocalTasks } from '../storage/local-task-source'

import { demoTasks } from "../data/demo-tasks"


export type IInitialTaskState = {
    tasks: ITask[]
    storageError: string | null
}

export const loadInitialTaskState = (): IInitialTaskState => {
  
    try {
      const savedTasks = loadLocalTasks()

      return {
        tasks: savedTasks ?? demoTasks,
        storageError: null
      }

    } catch {
        
       return {
            tasks: demoTasks,
            storageError: 'Saved tasks could not be loaded. Your stored data has not been changed.' 
        }
    }
}

export const useTasks = () => {
    const [initialLoad] = useState(loadInitialTaskState)
    const [tasks, setTasks] = useState<ITask[]>(initialLoad.tasks)

    const storageStatusStartingData = {
        error: initialLoad.storageError,
        canSave: initialLoad.storageError === null
        }

    const [storageStatus, setStorageStatus ] = useState<{ error: string | null; canSave: boolean }>(storageStatusStartingData)
    

    const recoverStorage = () => {

        const confirmed = window.confirm('Replace saved data with the tasks currently displayed?')

        if(!confirmed) return

        try {
        saveLocalTasks(tasks)

        setStorageStatus({ error: null, canSave: true })
        } catch {
            setStorageStatus({ 
                error: 'Could not save tasks. Your changes are still available until you close or refresh this page.', 
                canSave: false 
            })
        }
    }

    useEffect(() => {
       
        if(!storageStatus.canSave) return

        try {
            saveLocalTasks(tasks) 
        } catch {
            // Report the storage failure and block further automatic saves.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setStorageStatus({ 
                error: 'Could not save tasks. Your changes are still available until you close or refresh this page.', 
                canSave: false 
            })
        }
    
    
    }, [tasks, storageStatus.canSave])
    

    

    return { tasks, setTasks, storageError: storageStatus.error, recoverStorage}

}

