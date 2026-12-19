import {createClient } from '@libsql/client'


const url = process.env.DATABASE_URL ?? 'file:./data/tasklab.db'
export const db = createClient({ url })

