import type { ITask } from "@tasklab/core";
import {parseTask} from "@tasklab/core"


export const serialiseTasks = (tasks: readonly ITask[]): string => {

    const jsonText = JSON.stringify(tasks)

    return jsonText
}

export const deserialiseTasks = (jsonText: string): ITask[]  => {

    const parsedValue: unknown = JSON.parse(jsonText)

    if(!Array.isArray(parsedValue)){
        throw new Error('Saved tasks must be an array.')
    }

    const parseTaskArray = parsedValue.map(task => parseTask(task))

    return parseTaskArray
}