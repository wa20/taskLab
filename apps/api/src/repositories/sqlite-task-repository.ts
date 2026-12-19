import type { Client, Row } from '@libsql/client'
import { ITask, ITaskChanges, parseTask } from '@tasklab/core'
import type { ITaskRepository } from './task-repository.js'



const rowToTask =(row: Row) => {
  return parseTask({ ...row, createdAt: row.created_at })
}

const insertTaskSql = `
  INSERT INTO tasks (id, title, status, priority, created_at)
  VALUES (?, ?, ?, ?, ?)
`

export function createSqliteTaskRepository(db: Client): ITaskRepository {
  return {
    async list() {
        const result = await db.execute('SELECT * FROM tasks')
      
        return result.rows.map(rowToTask)

    },
    async findById(id: string) {
        const result = await db.execute({
            sql: 'SELECT * FROM tasks WHERE id = ?',
            args: [id],
     })

        if(result.rows[0] === undefined){
            return undefined
        }

        return rowToTask(result.rows[0])

    },
    async create(task: ITask) {
            const result = await db.execute({
            sql: insertTaskSql,
            args: [task.id, task.title, task.status, task.priority, task.createdAt],
        })
    },
    async delete(id: string){
      await db.execute({
            sql: 'DELETE FROM tasks WHERE id = ?',
            args: [id],
     })
    },
    async update(id: string, changes: ITaskChanges){
        const result =  await db.execute({
            sql: `
                UPDATE tasks
                SET title = COALESCE(?, title),
                    status = COALESCE(?, status),
                    priority = COALESCE(?, priority)
                WHERE id = ?
                RETURNING *
                `,
            args: [
                changes.title ?? null,
                changes.status ?? null,
                changes.priority ?? null, 
                id
            ],
        })

        if(result.rows[0] === undefined){
            return undefined
        }

        return rowToTask(result.rows[0])
    }


  }
}

