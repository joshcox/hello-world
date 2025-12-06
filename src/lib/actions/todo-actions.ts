'use server';

import { revalidatePath } from 'next/cache';
import { TodoModel } from '../models/todo-model';

const todoModel = new TodoModel();

export async function getTodos() {
  try {
    const todos = await todoModel.findAll();
    return { success: true, data: todos };
  } catch (error) {
    console.error('Error fetching todos:', error);
    return { success: false, error: 'Failed to fetch todos' };
  }
}

export async function getTodo(id: number) {
  try {
    const todo = await todoModel.findById(id);
    if (!todo) {
      return { success: false, error: 'Todo not found' };
    }
    return { success: true, data: todo };
  } catch (error) {
    console.error('Error fetching todo:', error);
    return { success: false, error: 'Failed to fetch todo' };
  }
}

export async function createTodo(formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const dueDateStr = formData.get('dueDate') as string | null;

    if (!title?.trim()) {
      return { success: false, error: 'Title is required' };
    }

    const dueDate = dueDateStr ? new Date(dueDateStr) : null;

    const todo = await todoModel.create({
      title: title.trim(),
      description: description?.trim() || undefined,
      completed: false,
      dueDate,
    });

    revalidatePath('/');
    revalidatePath('/todos');
    if (todo.id) {
      revalidatePath(`/todos/${todo.id}`);
      revalidatePath(`/todos/${todo.id}/edit`);
      revalidatePath(`/todos/${todo.id}/edit/zen`);
    }
    return { success: true, data: todo };
  } catch (error) {
    console.error('Error creating todo:', error);
    return { success: false, error: 'Failed to create todo' };
  }
}

export async function updateTodo(id: number, formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const completed = formData.get('completed') === 'true';
    const dueDateStr = formData.get('dueDate') as string | null;

    if (!title?.trim()) {
      return { success: false, error: 'Title is required' };
    }

    const dueDate = dueDateStr ? new Date(dueDateStr) : null;

    const todo = await todoModel.update(id, {
      title: title.trim(),
      description: description?.trim() || undefined,
      completed,
      dueDate,
    });

    if (!todo) {
      return { success: false, error: 'Todo not found' };
    }

    revalidatePath('/');
    revalidatePath('/todos');
    revalidatePath(`/todos/${id}`);
    revalidatePath(`/todos/${id}/edit`);
    revalidatePath(`/todos/${id}/edit/zen`);
    return { success: true, data: todo };
  } catch (error) {
    console.error('Error updating todo:', error);
    return { success: false, error: 'Failed to update todo' };
  }
}

export async function deleteTodo(id: number) {
  try {
    const success = await todoModel.delete(id);

    if (!success) {
      return { success: false, error: 'Todo not found' };
    }

    revalidatePath('/');
    revalidatePath('/todos');
    return { success: true };
  } catch (error) {
    console.error('Error deleting todo:', error);
    return { success: false, error: 'Failed to delete todo' };
  }
}

export async function toggleTodo(id: number) {
  try {
    const todo = await todoModel.findById(id);

    if (!todo) {
      return { success: false, error: 'Todo not found' };
    }

    const updatedTodo = await todoModel.update(id, {
      completed: !todo.completed,
    });

    revalidatePath('/');
    revalidatePath('/todos');
    revalidatePath(`/todos/${id}`);
    revalidatePath(`/todos/${id}/edit`);
    return { success: true, data: updatedTodo };
  } catch (error) {
    console.error('Error toggling todo:', error);
    return { success: false, error: 'Failed to toggle todo' };
  }
}
