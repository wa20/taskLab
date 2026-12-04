import { useState, useRef } from 'react'
import type { ITask, ITaskPriority, ITaskStatus } from '@tasklab/core'
import {  deleteTask, getTaskSummary, updateTask, addTask, searchTasks, sortTasks } from '@tasklab/core'
import SummaryCards from './components/SummaryCards'
import Toolbar from './components/Toolbar'
import type { IStatusFilter, IPriorityFilter } from './components/Toolbar'
import TaskBoard from './components/TaskBoard'
import TaskForm from './components/TaskForm'
import { useTasks } from './hooks/useTasks'
import './styles/app.css'

function App() {
  const { tasks, setTasks, storageError, recoverStorage, loadStatus, retryLoad } = useTasks()
  const [isTaskFormOpen, setIsTaskFormOpen] = useState<boolean>(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [operationError, setOperationError] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [priorityFilter, setPriorityFilter] = useState<IPriorityFilter >('all')
  const [statusFilter, setStatusFilter] = useState<IStatusFilter>('all')

  const newTaskButtonRef = useRef<HTMLButtonElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const searchBarRef = useRef<HTMLInputElement>(null)

  const summary = getTaskSummary(tasks)
  const searchedTasks = searchTasks(tasks, searchQuery)
  const editingTask = tasks.find(task => task.id === editingTaskId)

  const priorityFiltered = priorityFilter === 'all' ? searchedTasks 
    :
    searchedTasks.filter(task => task.priority === priorityFilter) 


  const statusFiltered =  statusFilter  === 'all' ? priorityFiltered
    :
    priorityFiltered.filter(task => task.status === statusFilter)


  // Source tasks → search → priority filter → status filter → sort → groups
  const visibleTasks = sortTasks(statusFiltered)

  const handleStatusChange = (taskId: string, nextStatus: ITaskStatus) => {

    try {

      const nextTasks = updateTask(tasks, taskId, { status: nextStatus })
      
      setTasks(nextTasks)  
      setOperationError('')
      
    } catch {
      setOperationError('Could not change task status. Please try again')
    }

   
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


  const handleEditTask = (taskId: string, trigger: HTMLButtonElement ) => {
    setEditingTaskId(taskId)
    setIsTaskFormOpen(true)
    editButtonRef.current = trigger
  }

  const onDelete = (taskId: string) => {

    const confirmed = window.confirm('Delete this task?')
    
    if(!confirmed) return

    setTasks((previousTasks) => {
      return deleteTask(previousTasks, taskId)
    })

    if(taskId === editingTaskId) {
      handleCancelButton()
    }

    console.log('delete: ', {taskId, confirmed})
  }


  const handleSaveTask = (title: string, priority: ITaskPriority) => {

    if(editingTaskId === null) return

    setTasks((previousTasks) => {
        return updateTask(previousTasks, editingTaskId, {title: title, priority: priority})
       
    } ) 


    setEditingTaskId(null)
    setIsTaskFormOpen(false)
  }

  const handleClearAll = () => {
    setSearchQuery('')
    setPriorityFilter('all')
    setStatusFilter('all')
  }

  const isFiltered = searchQuery !== '' || priorityFilter !== 'all' || statusFilter !== 'all'

  return (
    <>
      { loadStatus === 'loading'  && <p role="status">Loading tasks…</p>}
      <div hidden={loadStatus === 'loading'}>
        <header className="app-header">
          <div>
            <h1>TaskLab</h1>
            <p>
              Manage your tasks
            </p>
          </div>
          <button 
            type='button' 
            ref={newTaskButtonRef}
            onClick={() => {
               setEditingTaskId(null)
               setIsTaskFormOpen(true)
            }}>
               New Task
          </button>
        </header>
        <main className="app-main">
          
          {storageError && (
            <>
              <p role="alert">{storageError}</p>
              <button type='button' onClick={recoverStorage}>Replace saved data with current tasks.</button>
              {loadStatus === 'error' && <button type='button' onClick={retryLoad}>Retry loading</button> }
            </> 
            )}
          {operationError && <p role="alert">{operationError}</p>}

          {editingTaskId && <p>Editting: {editingTask?.title} </p>}

          {isTaskFormOpen && 
            <TaskForm 
              onSave={editingTask ? handleSaveTask : handleOnCreateButton}
              onCancel={() => { 
                handleCancelButton()
                if(editingTaskId === null){
                 newTaskButtonRef.current?.focus()  
                } else {
                  editButtonRef.current?.focus()
                }
              }} 
              initialTask={editingTask}
              key={editingTaskId ?? 'create'}
              />}  
          <section className="summary-grid" aria-label="Task summary">
            <SummaryCards  total={summary.total} inProgress={summary.inProgress} done={summary.done} />
          </section>
          <section className="toolbar" aria-label="Task filters">
            <Toolbar 
              searchQuery={searchQuery} 
              onSearchChange={setSearchQuery} 
              priorityFilter={priorityFilter}
              onPriorityChange={setPriorityFilter}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              isFiltered={isFiltered}
              onClearAll={ () => {
                handleClearAll()
                if( isFiltered === null){
                 searchBarRef.current?.focus()  
                } 
              }}
              />
          </section>
          <p> Sorted by priority, then oldest first.</p>
          <section aria-label="Task board">
            {loadStatus === 'ready' && tasks.length === 0 &&
            (
              <p>No tasks yet. Select New Task to create one.</p>
            )}
            {(tasks.length > 0 && visibleTasks.length === 0) && (
              <p>No tasks match your search or filters.</p>
            )}
            <TaskBoard 
              tasks={visibleTasks} 
              onStatusChange={handleStatusChange} 
              onEdit={handleEditTask}
              onDelete={onDelete}
              
              />
          </section>
        </main>
      </div>
    </>
  )
}

export default App
