import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoForm from '@/components/TodoForm'

const mockRefresh = jest.fn()
const mockInsert = jest.fn().mockResolvedValue({ error: null })

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}))

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: () => ({
      insert: mockInsert,
    }),
  }),
}))

describe('TodoForm', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders input and submit button', () => {
    render(<TodoForm />)
    expect(screen.getByPlaceholderText('新しいTodoを入力...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '追加' })).toBeInTheDocument()
  })

  it('disables submit button when input is empty', () => {
    render(<TodoForm />)
    expect(screen.getByRole('button', { name: '追加' })).toBeDisabled()
  })

  it('calls supabase insert and router.refresh on submit', async () => {
    render(<TodoForm />)
    await userEvent.type(screen.getByPlaceholderText('新しいTodoを入力...'), 'Buy milk')
    await userEvent.click(screen.getByRole('button', { name: '追加' }))
    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith({ title: 'Buy milk' })
      expect(mockRefresh).toHaveBeenCalled()
    })
  })

  it('clears input after submit', async () => {
    render(<TodoForm />)
    const input = screen.getByPlaceholderText('新しいTodoを入力...')
    await userEvent.type(input, 'Buy milk')
    await userEvent.click(screen.getByRole('button', { name: '追加' }))
    await waitFor(() => {
      expect(input).toHaveValue('')
    })
  })
})
