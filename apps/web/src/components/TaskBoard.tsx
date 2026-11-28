import type { ITask, ITaskStatus } from "@tasklab/core"
import { groupTasksByStatus } from "@tasklab/core"
import TaskColumn from "./TaskColumn"

type ITaskBoardProps = {
    tasks: readonly ITask[]
    onStatusChange: (taskId: string, nextStatus: ITaskStatus) => void
}

const TaskBoard = (props: ITaskBoardProps) => {

  const groups = groupTasksByStatus(props.tasks)  

  return (
    <div className="task-board">
        <TaskColumn status={"todo"} tasks={groups.todo} onStatusChange={props.onStatusChange}/>
        <TaskColumn status={"in-progress"} tasks={groups['in-progress']} onStatusChange={props.onStatusChange}/>
        <TaskColumn status={'done'} tasks={groups.done} onStatusChange={props.onStatusChange}/>
    </div>
  )
}

export default TaskBoard