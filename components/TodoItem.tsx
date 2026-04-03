'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Todo } from '@/lib/types'

export default function TodoItem({ todo }: { todo: Todo }) {
  const router = useRouter()
  const supabase = createClient()

  const toggleComplete = async () => {
    await supabase
      .from('todos')
      .update({ is_completed: !todo.is_completed })
      .eq('id', todo.id)
    router.refresh()
  }

  const deleteTodo = async () => {
    await supabase.from('todos').delete().eq('id', todo.id)
    router.refresh()
  }

  return (
    <li className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
      <input
        type="checkbox"
        checked={todo.is_completed}
        onChange={toggleComplete}
        className="w-4 h-4 text-blue-600 rounded cursor-pointer"
      />
      <span
        className={`flex-1 ${
          todo.is_completed ? 'line-through text-gray-400' : 'text-gray-800'
        }`}
      >
        {todo.title}
      </span>
      <button
        onClick={deleteTodo}
        className="text-sm text-red-500 hover:text-red-700"
      >
        削除
      </button>
    </li>
  )
}
