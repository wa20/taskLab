
import type { ITask, ITaskStatus } from "@tasklab/core";

type ITaskCardProps = {
    task: ITask
    onStatusChange: (taskId: string, nextStatus: ITaskStatus) => void
    onEdit: (taskId: string) => void
    onDelete: (taskId: string) => void
}


const TaskCard = (props: ITaskCardProps) => {


  const priorityLabels = {
    1: 'High',
    2: 'Medium',
    3: 'Low'
  }  

  const handleStatusSelection = (selectedValue: string) => {

     if(selectedValue !== 'todo' &&
        selectedValue !== 'in-progress' &&
        selectedValue !== 'done') {
            return
        }
     
      props.onStatusChange(props.task.id, selectedValue)
  }

 


  return (
    <article className="task-card">
        <h3>{props.task.title}</h3>
        <p>Priority: {priorityLabels[props.task.priority]}</p>
        <p>Created <time dateTime={props.task.createdAt}>{props.task.createdAt.slice(0, 10) }</time></p>

        <label htmlFor={`task-status-${props.task.id}`}>Status: </label>
        <select id={`task-status-${props.task.id}`} value={props.task.status} onChange={((e) => handleStatusSelection(e.currentTarget.value))}>
            <option value="todo">To do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
        </select>

    <button type="button" onClick={() => props.onEdit(props.task.id)}>Edit</button>
    <button type="button" onClick={() => props.onDelete(props.task.id)}>Delete</button>
        
    </article>
    
  )
}

export default TaskCard