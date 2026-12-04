import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from "vitest"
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

    it('closes the form and returns focus to New Task after keyboard cancellation', async () => {
        const user = userEvent.setup()
        render(<App />)

        const newTaskButton = await screen.findByRole('button', { name: 'New Task' })
        await user.tab()
        expect(newTaskButton).toHaveFocus()
        await user.keyboard('{Enter}')


        const titleInput = screen.getByLabelText('Title')
        expect(titleInput).toHaveFocus()

        await user.tab()
        await user.tab()
        await user.tab()

        const cancelNewTaskButton = await screen.findByRole('button', { name: 'Cancel' })
        expect(cancelNewTaskButton).toHaveFocus()

        await user.keyboard('{Enter}')

        expect(screen.queryByLabelText('Title')).not.toBeInTheDocument()
        expect(newTaskButton).toHaveFocus()

        
        


    })


    it('rejects a title containing only spaces', async() => {
        const user = userEvent.setup()
        render(<App />)

        const newTaskButton = await screen.findByRole('button', { name: 'New Task' })
        await user.click(newTaskButton)

        const titleInput = screen.getByLabelText('Title')
        await user.type(titleInput, '  ')
        expect(titleInput).toHaveValue('  ')

        const CreateTaskButton = await screen.findByRole('button', { name: 'Create Task' })
        await user.click(CreateTaskButton)

        const alert = screen.getByRole('alert')
        expect(alert).toHaveTextContent('Enter a task title.')
        
        const summary = screen.getByRole('region', { name: 'Task summary' })
        const totalCard = within(summary).getByText('Total Tasks:').closest('div')

        if (totalCard === null) {
                throw new Error('Expected summary output')
        }
        within(totalCard).getByText('5')
    })

    it('moves a task from To do to Done', async() => {
        const user = userEvent.setup()
        render(<App />)

        const toDoHeading = await screen.findByRole('heading', { name: /^To do:/i })
        
        const toDoColumn = toDoHeading.closest('section')

        if (toDoColumn === null) {
            throw new Error('Expected Heading input')
        }

        const heading = within(toDoColumn).getByRole('heading', { name: 'Research UI patterns' })

        const card = heading.closest('article')
            if (card === null) {
                throw new Error('Expected Heading input')
            }
        const statusSelect = within(card).getByLabelText('Status:')
        await user.selectOptions(statusSelect, 'done')

        const taskStillInToDo = within(toDoColumn).queryByRole('heading', {
            name: 'Research UI patterns',
            })
        expect(taskStillInToDo).not.toBeInTheDocument()

        const doneHeading = await screen.findByRole('heading', { name: /^Done:/i })
        
        const doneColumn = doneHeading.closest('section')

        if (doneColumn === null) {
            throw new Error('Expected Heading input')
        }
        
       const taskStillInDone = within(doneColumn).getByRole('heading', { name: 'Research UI patterns' })

       expect(taskStillInDone).toBeInTheDocument()

    })


    it('filters tasks by title regardless of case and restores them when cleared', async () =>{
        const user = userEvent.setup()
        render(<App />)

        await screen.findByRole('searchbox', { name: 'Search tasks' })

        const titleInput = screen.getByLabelText('Search tasks')
        await user.type(titleInput, 'TEST')
        expect(titleInput).toHaveValue('TEST')

        const matchingTask = screen.getByRole('heading', { name: 'Write unit tests' })
        expect(matchingTask).toBeInTheDocument()

        const nonMatchingTask = screen.queryByRole('heading', { name: 'Research UI patterns' })
        expect(nonMatchingTask).not.toBeInTheDocument()

        await user.clear(titleInput)
        screen.getByRole('heading', { name: 'Research UI patterns' })
        
    })


    it('deletes a task after confirmation', async () => {
        const user = userEvent.setup()
        render(<App />)

        const taskName = 'Research UI patterns'
        const taskHeading = await screen.findByRole('heading', { name: taskName })
        const card = taskHeading.closest('article')
        if (card === null) {
            throw new Error(`Expected a task card for ${taskName}`)
        }

        const deleteButton = within(card).getByRole('button', { name: `Delete ${taskName}`})
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
        try {
            await user.click(deleteButton)

            expect(confirm).toHaveBeenCalledTimes(1)
            expect(screen.queryByRole('heading', { name: taskName })).not.toBeInTheDocument()
            expect(screen.getByRole('heading', { name: 'Write unit tests' })).toBeInTheDocument()
        } finally {
            confirm.mockRestore()
        }
    })

    it('Clears all filters when clear all button is clicked', async() => {
        const user = userEvent.setup()
        render(<App />)

        await screen.findByRole('searchbox', { name: 'Search tasks' })

        const titleInput = screen.getByLabelText('Search tasks')
        await user.type(titleInput, 'test')
        expect(titleInput).toHaveValue('test')


        const priorityFilter = screen.getByRole('combobox', { name: 'Priority' })
        await user.selectOptions(priorityFilter, '1')
        expect(priorityFilter).toHaveValue('1')

        const statusFilter = screen.getByRole('combobox', { name: 'Status' })
        await user.selectOptions(statusFilter, 'in-progress')
        expect(statusFilter).toHaveValue('in-progress')

        const missingHeading = screen.queryByRole('heading', { name: 'Research UI patterns' });
        expect(missingHeading).not.toBeInTheDocument();

        const clearTaskButton = await screen.findByRole('button', { name: /clear all/i })
        await user.click(clearTaskButton)
        expect(titleInput).toHaveFocus()
        expect(titleInput).toHaveValue('');
        expect(priorityFilter).toHaveValue('all');
        expect(statusFilter).toHaveValue('all');

        const visibleTasks = await screen.getByRole('heading',{ name: 'Research UI patterns' });
        expect(visibleTasks).toBeInTheDocument()

    })

})
