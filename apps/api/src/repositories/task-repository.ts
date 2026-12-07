import type {ITask} from '@tasklab/core'

export interface ITaskRepository {
    list(): Promise<ITask[]>
    findById(id: string): Promise<ITask | undefined>
    create(task: ITask): Promise<void>
}