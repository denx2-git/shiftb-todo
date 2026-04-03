import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoItem from '@/components/TodoItem'
import type { Todo } from '@/lib/types'

const mockRefresh = jest.fn()
const mockEq = jest.fn().mockResolvedValue({ error: null })
const mockUpdate = jest.fn(() => ({ eq: mockEq }))
const mockDelete = jest.fn(() => ({ eq: mockEq }))

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}))

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: () => ({
      update: mockUpdate,
      delete: mockDelete,
    }),
  }),
}))

const incompleteTodo: Todo = {
  id: 'abc-123',
  user_id: 'user-1',
  title: 'Buy groceries',
  is_completed: false,
  created_at: '2026-04-03T00:00:00Z',
}

const completedTodo: Todo = { ...incompleteTodo, is_completed: true }

describe('TodoItem', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders todo title', () => {
    render(<TodoItem todo={incompleteTodo} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('renders unchecked checkbox for incomplete todo', () => {
    render(<TodoItem todo={incompleteTodo} />)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('renders checked checkbox for completed todo', () => {
    render(<TodoItem todo={completedTodo} />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('renders delete button', () => {
    render(<TodoItem todo={incompleteTodo} />)
    expect(screen.getByRole('button', { name: '削除' })).toBeInTheDocument()
  })

  it('calls update and refresh when checkbox is clicked', async () => {
    render(<TodoItem todo={incompleteTodo} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(mockUpdate).toHaveBeenCalledWith({ is_completed: true })
    expect(mockEq).toHaveBeenCalledWith('id', 'abc-123')
    expect(mockRefresh).toHaveBeenCalled()
  })

  it('calls delete and refresh when delete button is clicked', async () => {
    render(<TodoItem todo={incompleteTodo} />)
    await userEvent.click(screen.getByRole('button', { name: '削除' }))
    expect(mockDelete).toHaveBeenCalled()
    expect(mockEq).toHaveBeenCalledWith('id', 'abc-123')
    expect(mockRefresh).toHaveBeenCalled()
  })
})
