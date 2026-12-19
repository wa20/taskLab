import { db } from './src/db/clients'
import {CREATE_TASKS_TABLE_SQL} from './src/db/schema'

await db.execute(CREATE_TASKS_TABLE_SQL)

const insertTaskSql = `
  INSERT INTO tasks (id, title, status, priority, created_at)
  VALUES (?, ?, ?, ?, ?)
`

// const result = await db.execute({
//     sql: insertTaskSql,
//     args: ['practice-1', 'Learn SQLite', 'todo', 2, new Date().toISOString()],
// })

// const result = await db.execute({
//   sql: 'SELECT * FROM tasks WHERE id = ?',
//   args: ['practice-1'],
// })

const result = await db.execute('SELECT * FROM tasks')

console.log('rows affected: ' ,result.rowsAffected)
console.log('rows: ' ,result.rows)

