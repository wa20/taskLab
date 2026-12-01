import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from "vitest"
import App from "./App";



describe('task creation', () => {

    it('adds a high-priority task to the To do column', async() => {

        localStorage.removeItem('tasklab.tasks.v1');

        const user = userEvent.setup()
        render(<App />)

        const newTaskButton = await screen.findByRole('button', { name: 'New Task' })
        await user.click(newTaskButton)

        const titleInput = screen.getByLabelText('Title')
        await user.type(titleInput, 'Review tests')
        expect(titleInput).toHaveValue('Review tests')


        const form = titleInput.closest('form')
        if (form === null) {
            throw new Error('Expected the Title input to be inside the task form')
        }

        const prioritySelect = within(form).getByLabelText('Priority')
        await user.selectOptions(prioritySelect, '1')

        const createTaskButton = await screen.findByRole('button', { name: 'Create Task' })
        await user.click(createTaskButton)
        expect(screen.queryByLabelText('Title')).not.toBeInTheDocument()

       const toDoColumn = screen.getByRole('heading', { name: /^To do:/i }).closest('section')

       if (toDoColumn === null) {
            throw new Error('Expected Heading input')
       }

       const heading = within(toDoColumn).getByRole('heading', { name: 'Review tests' })
       expect(heading).toBeInTheDocument()

       const summary = screen.getByRole('region', { name: 'Task summary' })
       const totalCard = within(summary).getByText('Total Tasks:').closest('div')

       if (totalCard === null) {
            throw new Error('Expected summary output')
       }
       within(totalCard).getByText('6')


    })

})
