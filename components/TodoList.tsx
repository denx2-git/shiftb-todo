import type { Todo } from '@/lib/types'
import TodoItem from './TodoItem'

export default function TodoList({ todos }: { todos: Todo[] }) {
  if (todos.length === 0) {
    return (
      <p className="text-gray-400 text-center py-8">Todoがありません</p>
    )
  }

  return (
    <ul>
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  )
}
