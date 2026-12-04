import type { ITaskPriority, ITaskStatus } from '@tasklab/core'
import type React from 'react'
import { useRef } from 'react'


export type IPriorityFilter = 'all' | ITaskPriority
export type IStatusFilter = 'all' | ITaskStatus

type IToolBarProps = {
  searchQuery: string
  onSearchChange: (query: string) => void
  priorityFilter: IPriorityFilter
  onPriorityChange: (priority: IPriorityFilter) => void
  statusFilter: IStatusFilter
  onStatusChange: (status: IStatusFilter) => void
  isFiltered: boolean
  onClearAll: () => void
}

const Toolbar = (props: IToolBarProps) => {
  const searchInputRef = useRef<HTMLInputElement>(null)
  const handleChangePriority = (e: React.ChangeEvent<HTMLSelectElement>) => {

    const priority = e.currentTarget.value
    const priorityNumber = Number(priority)
    
    if(priority === 'all'){
      return props.onPriorityChange('all')
    } else if(
      priorityNumber === 1 ||
      priorityNumber === 2 ||
      priorityNumber === 3
      ){
        return props.onPriorityChange(priorityNumber)
    }
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {

    const status = e.currentTarget.value
    
    if(status === 'all' ||
      status === 'todo' ||
      status === 'in-progress' ||
      status === 'done'
      ){
        return props.onStatusChange(status)
    }
  }


  return (
    <>  
    <div className="form-field">
        <label htmlFor="task-search">Search tasks</label>
        <input 
          ref={searchInputRef}
          type="search" 
          id="task-search" 
          placeholder="Search..."  
          value={props.searchQuery}
          onChange={(e) => props.onSearchChange(e.currentTarget.value)}
          />
    </div>
        
    <div className="form-field">
      <label htmlFor="task-priority">Priority</label>
        <select 
          id="task-priority" 
          value={props.priorityFilter}
          onChange={handleChangePriority} 
          >
            <option value="all">All priorities</option>
            <option value="1">High</option>
            <option value="2">Medium</option>
            <option value="3">Low</option>
        </select>
    </div>

    <div className="form-field">
      <label htmlFor="task-status-filter">Status</label>
        <select 
          id="task-status-filter" 
          value={props.statusFilter}
          onChange={handleStatusChange} 
          >
            <option value="all">All Statuses</option>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">done</option>
        </select>
    </div>
    {props.isFiltered && (
      <div className="form-field">
        <button type='button' aria-label='Clear all' onClick={() => {
          props.onClearAll()
          searchInputRef.current?.focus()
          }}>Clear All</button>
      </div>
    ) }
   
    </>
    
  )
}

export default Toolbar