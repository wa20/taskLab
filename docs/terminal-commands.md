# TaskLab terminal commands

Run these commands from the repository root. `npm run` looks up a named script in `package.json`, and `-w` selects which workspace runs it. `npm test` is shorthand for `npm run test`.

## Install and inspect dependencies

| Command | What it does |
|---|---|
| `node -v` or `node --version` | Shows which version of Node.js this terminal is using. |
| `npm --version` | Shows which version of npm this terminal is using. |
| `npm ci` | Reinstalls the exact dependency tree in `package-lock.json`. Use it to set up a fresh checkout. |
| `npm install` | Installs dependencies from the manifests and updates the lockfile when needed. |
| `npm install -w @tasklab/api @libsql/client` | Adds the SQLite client as a runtime dependency of the API and updates the root lockfile. |
| `npm ls -w @tasklab/api @libsql/client` | Shows whether the API has the SQLite client installed and which version it uses. |
| `npm ls typescript --all` | Lists installed copies of TypeScript, including copies used by dependencies. |
| `npm ls typescript ts-api-utils typescript-eslint --all` | Shows how the TypeScript and lint packages are connected. |
| `npm ls @tasklab/core @tasklab/web --depth=1` | Shows the local core and web workspaces and how they are linked. |

The [debugging guide](debugging/README.md) explains the `node -e` commands used to trace which copy of TypeScript a tool loads.

## Run, build, and check the workspaces

Build core first on a fresh checkout and after changing core source. The API and web workspaces import the generated core package.

| Command | What it does |
|---|---|
| `npm run build:core` | Compiles core into JavaScript and type declarations under `packages/core/dist/`. Equivalent to `npm run build -w @tasklab/core`. |
| `npm test` or `npm run test:core` | Runs the core tests once. The root test script currently covers core only. Equivalent to `npm run test:run -w @tasklab/core`. |
| `npm run test -w @tasklab/core` | Runs the core tests in watch mode and reruns them as you edit. Press Ctrl+C to stop. |
| `npm run typecheck:core` | Checks core TypeScript without generating files. Equivalent to `npm run typecheck -w @tasklab/core`. |
| `npm run dev -w @tasklab/web` | Starts the Vite development server. Open the URL printed in the terminal to use the task board. |
| `npm test -w @tasklab/web` | Runs the web tests once. |
| `npm run lint -w @tasklab/web` | Checks the web workspace against its ESLint rules. |
| `npm run build -w @tasklab/web` | Checks the web project's types and generates a production build in `apps/web/dist/`. |
| `npm run preview -w @tasklab/web` | Serves the built web app locally so you can try the production bundle after building it. |
| `npm run dev -w @tasklab/api` | Starts Fastify using `tsx watch`, which restarts the API when source files change. The default address is `http://127.0.0.1:3000`. Press Ctrl+C to stop. |
| `npm test -w @tasklab/api` | Runs the API tests once. The tests send requests to Fastify in-process without opening a listening port. |
| `npm run typecheck -w @tasklab/api` | Checks API TypeScript without generating files. |
| `npm run build -w @tasklab/api` | Compiles the API TypeScript into JavaScript under `apps/api/dist/`. |
| `npm run start -w @tasklab/api` | Starts the compiled API using Node. Run the API build first. |

The API workspace scripts run from `apps/api/`, so the default SQLite URL, `file:./data/tasklab.db`, points to `apps/api/data/tasklab.db`. At W09-S42, startup creates the SQLite table and the task routes still use the in-memory repository. Restarting the API clears tasks created through the curl examples below.

## Check Git and local database files

| Command | What it does |
|---|---|
| `git status --short --branch` | Shows the current branch and a compact list of changed or untracked files. |
| `git log -8 --oneline` | Shows the eight most recent commits, one per line. |
| `git show --stat HEAD` | Shows the latest commit and a summary of which files it changed. |
| `git diff` | Shows edits you have made to tracked files since staging them or since the last commit. |
| `git diff --cached` | Shows edits already staged for the next commit. |
| `git diff --check` | Checks the unstaged diff for whitespace errors. |
| `ls -ld apps/api/data` | Checks whether the API data directory exists and shows its details. |
| `git check-ignore apps/api/data/tasklab.db apps/api/data/tasklab.db-wal apps/api/data/tasklab.db-shm` | Prints the paths covered by Git ignore rules. The last two are files SQLite can create alongside the main database. |

## Try the local API with curl

In the first terminal, start the API and leave it running.

```bash
npm run build:core
npm run dev -w @tasklab/api
```

Run the requests below in a second terminal. `curl` sends an HTTP request and prints what the API sends back.

- `-i` includes the HTTP status line and headers before the body.
- `-X` picks the HTTP method. Read examples use `GET` by default.
- `-H 'Content-Type: application/json'` tells the API that the request body is JSON.
- `-d` supplies the body. Single quotes keep the shell from interpreting the JSON's double quotes.

### Check the server and list tasks

```bash
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/tasks
```

`/health` returns `200 OK` with `{"status":"ok"}`. `/tasks` returns `200 OK` with a `tasks` array. On a fresh server, the array is empty.

### Create a task

```bash
curl -i -X POST http://127.0.0.1:3000/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Try curl","priority":2}'
```

Expect `201 Created`. The API generates an ID, a creation timestamp, and the initial status `todo`. Copy the value of `task.id` from the JSON response into the variable below.

```bash
TASK_ID='paste-the-id-here'
```

### Read and update that task

```bash
curl -i "http://127.0.0.1:3000/tasks/$TASK_ID"

curl -i -X PATCH "http://127.0.0.1:3000/tasks/$TASK_ID" \
  -H 'Content-Type: application/json' \
  -d '{"status":"done"}'
```

The first request fetches one task. The second changes its status to `done`. Both return `200 OK` with the task. Double quotes around the URL let the shell substitute `$TASK_ID`.

### Read the summary

```bash
curl -i http://127.0.0.1:3000/summary
```

Expect `200 OK` with task counts and `completionPercent`. If the task above is the only task, `done` is `1` and `completionPercent` is `100`.

### Delete the example task

```bash
curl -i -X DELETE "http://127.0.0.1:3000/tasks/$TASK_ID"
curl -i -X DELETE "http://127.0.0.1:3000/tasks/$TASK_ID"
curl -i "http://127.0.0.1:3000/tasks/$TASK_ID"
```

Both deletes return `204 No Content` with an empty body. The last request returns `404 Not Found` because the task is gone.

### Check validation with an invalid priority

```bash
curl -i -X POST http://127.0.0.1:3000/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Try an invalid priority","priority":4}'
```

Expect `400 Bad Request` with error code `VALIDATION_ERROR`. The body is valid JSON, but the API only accepts priorities `1`, `2`, and `3`.
