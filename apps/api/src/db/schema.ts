

export const CREATE_TASKS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 120),
  status TEXT NOT NULL CHECK (status IN ('todo', 'in-progress', 'done')),
  priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3)),
  created_at TEXT NOT NULL
);
`