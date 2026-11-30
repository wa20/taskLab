import { useState, useEffect } from "react"
import type { ITask } from "@tasklab/core"

import { localTaskRepository } from "../storage/local-task-repository"

export const useTasks = () => {
    const [tasks, setTasks] = useState<ITask[]>([])
    const [loadAttempt, setLoadAttempt ] = useState(0)
    const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>('loading')

    const storageStatusStartingData = {
        error: null,
        canSave: false
    }

    const [storageStatus, setStorageStatus ] = useState<{ error: string | null; canSave: boolean }>(storageStatusStartingData)

    const retryLoad = () => {
        setLoadStatus('loading')
        setStorageStatus({ error: null, canSave: false })
        setLoadAttempt((prev) => prev + 1)
    }
    

    const recoverStorage = async() => {

        const confirmed = window.confirm('Replace saved data with the tasks currently displayed?')

        if(!confirmed) return

        try {

        await localTaskRepository.saveTasks(tasks)

        setLoadStatus('ready')
        setStorageStatus({ error: null, canSave: true })
        } catch {
            setStorageStatus({ 
                error: 'Could not save tasks. Your changes are still available until you close or refresh this page.', 
                canSave: false 
            })
        }
    }

    useEffect(() => {
        let active = true

        const loadTasks = async () => {
            try {
               const loadedTasks = await localTaskRepository.loadTasks()
               if (!active) return

               setTasks(loadedTasks)
               setStorageStatus({ error: null, canSave: true })
               setLoadStatus('ready')
            } catch {
                if (!active) return
                setLoadStatus('error')
                setStorageStatus({ 
                    error: 'Could not load saved tasks. Your stored data has not been changed.', 
                    canSave: false 
                })
            }
        }

        loadTasks()

        return () => {
            active = false
        }
    }, [loadAttempt])

    useEffect(() => {
       
        if(!storageStatus.canSave) return

        const persistTasks = async () => {
            try {
                await localTaskRepository.saveTasks(tasks)
            } catch {
                setStorageStatus({ 
                    error: 'Could not save tasks. Your changes are still available until you close or refresh this page.', 
                    canSave: false 
                })
            } 
        }

        persistTasks()

    }, [tasks, storageStatus.canSave])
    
    return { tasks, setTasks, storageError: storageStatus.error, recoverStorage, loadStatus, retryLoad}

}

