import type { ITask, ITaskStatus } from "@tasklab/core"
import { groupTasksByStatus } from "@tasklab/core"
import TaskColumn from "./TaskColumn"

type ITaskBoardProps = {
    tasks: readonly ITask[]
    onStatusChange: (taskId: string, nextStatus: ITaskStatus) => void
    onEdit: (taskId: string, trigger: HTMLButtonElement) => void
    onDelete: (taskId: string) => void
}

const TaskBoard = (props: ITaskBoardProps) => {

  const groups = groupTasksByStatus(props.tasks)  

  return (
    <div className="task-board">
        <TaskColumn 
          status={"todo"} 
          tasks={groups.todo} 
          onStatusChange={props.onStatusChange}
          onEdit={props.onEdit}
          onDelete={props.onDelete}
          />
        <TaskColumn 
          status={"in-progress"} 
          tasks={groups['in-progress']} 
          onStatusChange={props.onStatusChange}
          onEdit={props.onEdit}
          onDelete={props.onDelete}
          />
        <TaskColumn 
          status={'done'} 
          tasks={groups.done} 
          onStatusChange={props.onStatusChange}
          onEdit={props.onEdit}
          onDelete={props.onDelete}
          />
    </div>
  )
}

export default TaskBoard