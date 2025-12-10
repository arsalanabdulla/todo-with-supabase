// app/actions/todos.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addTodo(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const title = formData.get('title')
  const description = formData.get('description')

  if (!title || title.trim() === '') {
    return { error: 'Title is required' }
  }

  const { data, error } = await supabase
    .from('todos')
    .insert([
      {
        user_id: user.id,
        title: title.trim(),
        description: description?.trim() || null,
        completed: false,
      },
    ])
    .select()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true, data }
}

export async function toggleTodo(todoId) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // First get the current state
  const { data: todo, error: fetchError } = await supabase
    .from('todos')
    .select('completed')
    .eq('id', todoId)
    .eq('user_id', user.id)
    .single()

  if (fetchError) {
    return { error: fetchError.message }
  }

  // Toggle the completed status
  const { error } = await supabase
    .from('todos')
    .update({ completed: !todo.completed })
    .eq('id', todoId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteTodo(todoId) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', todoId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateTodo(todoId, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const title = formData.get('title')
  const description = formData.get('description')

  if (!title || title.trim() === '') {
    return { error: 'Title is required' }
  }

  const { error } = await supabase
    .from('todos')
    .update({
      title: title.trim(),
      description: description?.trim() || null,
    })
    .eq('id', todoId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}