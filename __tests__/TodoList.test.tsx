import { render, screen } from '@testing-library/react'
import TodoList from '@/components/TodoList'
import type { Todo } from '@/lib/types'

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn() }),
}))

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: () => ({
      update: jest.fn(() => ({ eq: jest.fn() })),
      delete: jest.fn(() => ({ eq: jest.fn() })),
    }),
  }),
}))

const mockTodos: Todo[] = [
  {
    id: '1',
    user_id: 'u1',
    title: 'First todo',
    is_completed: false,
    created_at: '2026-04-03T00:00:00Z',
  },
  {
    id: '2',
    user_id: 'u1',
    title: 'Second todo',
    is_completed: true,
    created_at: '2026-04-03T01:00:00Z',
  },
]

describe('TodoList', () => {
  it('shows empty message when todos array is empty', () => {
    render(<TodoList todos={[]} />)
    expect(screen.getByText('Todoがありません')).toBeInTheDocument()
  })

  it('renders all todo titles', () => {
    render(<TodoList todos={mockTodos} />)
    expect(screen.getByText('First todo')).toBeInTheDocument()
    expect(screen.getByText('Second todo')).toBeInTheDocument()
  })

  it('renders correct number of list items', () => {
    render(<TodoList todos={mockTodos} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
