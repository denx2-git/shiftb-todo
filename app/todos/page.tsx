import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TodoForm from '@/components/TodoForm'
import TodoList from '@/components/TodoList'
import type { Todo } from '@/lib/types'

export default async function TodosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: todos } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false })

  async function logout() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Todo リスト</h1>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded px-3 py-1"
              >
                ログアウト
              </button>
            </form>
          </div>
          <TodoForm />
          <TodoList todos={(todos as Todo[]) ?? []} />
        </div>
      </div>
    </main>
  )
}
