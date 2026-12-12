import type {ITask, ITaskChanges} from '@tasklab/core'

export interface ITaskRepository {
    list(): Promise<ITask[]>
    findById(id: string): Promise<ITask | undefined>
    create(task: ITask): Promise<void>
    update(id: string, changes: ITaskChanges): Promise<ITask | undefined>
    delete(id: string): Promise<void>
}

