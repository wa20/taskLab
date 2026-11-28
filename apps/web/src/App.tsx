import { useState } from 'react'
import type { ITask, ITaskPriority, ITaskStatus } from '@tasklab/core'
import { getTaskSummary, updateTask, addTask } from '@tasklab/core'
import { demoTasks } from './data/demo-tasks'
import SummaryCards from './components/SummaryCards'
import Toolbar from './components/Toolbar'
import TaskBoard from './components/TaskBoard'
import TaskForm from './components/TaskForm'
import './styles/app.css'

function App() {
  const [tasks, setTasks] = useState<ITask[]>(demoTasks)
  const [isTaskFormOpen, setIsTaskFormOpen] = useState<boolean>(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)

  const summary = getTaskSummary(tasks)
  const editingTask = tasks.find(task => task.id === editingTaskId)

  const handleStatusChange = (taskId: string, nextStatus: ITaskStatus) => {
   setTasks((previousTasks) => {
        return updateTask(previousTasks, taskId, { status: nextStatus})
       
    } )  
  }

  const handleCancelButton = () => {
      setEditingTaskId(null)
      setIsTaskFormOpen(false)
  }

  const handleOnCreateButton = (title: string, priority: ITaskPriority) => {
    const newTask: ITask = {
      id: crypto.randomUUID(),
      title: title,
      priority: priority,
      status: 'todo',
      createdAt: new Date().toISOString()
    }

    setTasks((previousTasks) => {
      return addTask(previousTasks, newTask )
    })

    setIsTaskFormOpen(false)
    
    console.log('newTask: ', {newTask})
  }


  const handleEditTask = (taskId: string ) => {
    setEditingTaskId(taskId)
    setIsTaskFormOpen(true)
  }


  const handleSaveTask = (title: string, priority: ITaskPriority) => {

    if(editingTaskId === null) return

    setTasks((previousTasks) => {
        return updateTask(previousTasks, editingTaskId, {title: title, priority: priority})
       
    } ) 


    setEditingTaskId(null)
    setIsTaskFormOpen(false)
  }

  return (
    <>
        <header className="app-header">
          <div>
            <h1>TaskLab</h1>
            <p>
              Manage your tasks
            </p>
          </div>
          
          <button 
            type='button' 
            onClick={() => {
               setEditingTaskId(null)
               setIsTaskFormOpen(true)
            }}>
               New Task
          </button>
        </header>
        <main className="app-main">

          {editingTaskId && <p>Editting: {editingTask?.title} </p>}

          {isTaskFormOpen && 
            <TaskForm 
              onSave={editingTask ? handleSaveTask : handleOnCreateButton}
              onCancel={handleCancelButton} 
              initialTask={editingTask}
              key={editingTaskId ?? 'create'}
              />}  
          <section className="summary-grid" aria-label="Task summary">
            <SummaryCards  total={summary.total} inProgress={summary.inProgress} done={summary.done} />
          </section>
          <section className="toolbar" aria-label="Task filters">
            <Toolbar />
          </section>
          <section aria-label="Task board">
            <TaskBoard 
              tasks={tasks} 
              onStatusChange={handleStatusChange} 
              onEdit={handleEditTask}
              />
          </section>
        </main>
    </>
  )
}

export default App
