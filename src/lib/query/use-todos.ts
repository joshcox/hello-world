import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTodos, getTodo, createTodo, updateTodo, deleteTodo, toggleTodo } from '../actions/todo-actions';
import { Todo } from '../models/todo-model';

const TODO_QUERY_KEY = ['todos'];
const TODO_QUERY_KEY_BY_ID = (id: number) => ['todos', id];

export function useTodos() {
  return useQuery({
    queryKey: TODO_QUERY_KEY,
    queryFn: async () => {
      const result = await getTodos();
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data as Todo[];
    },
  });
}

export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { title: string; description?: string; dueDate?: Date | null }) => {
      const formData = new FormData();
      formData.append('title', data.title);
      if (data.description) {
        formData.append('description', data.description);
      }
      if (data.dueDate) {
        formData.append('dueDate', data.dueDate.toISOString());
      }
      const result = await createTodo(formData);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
    }
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: number; title?: string; description?: string; completed?: boolean; dueDate?: Date | null }) => {
      const formData = new FormData();
      if (data.title) formData.append('title', data.title);
      if (data.description) formData.append('description', data.description);
      if (data.completed !== undefined) formData.append('completed', data.completed.toString());
      if (data.dueDate !== undefined) {
        if (data.dueDate) {
          formData.append('dueDate', data.dueDate.toISOString());
        } else {
          formData.append('dueDate', '');
        }
      }

      const result = await updateTodo(data.id, formData);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
      if (variables.id) {
        queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY_BY_ID(variables.id) });
      }
    },
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const result = await deleteTodo(id);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
    }
  });
}

export function useToggleTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const result = await toggleTodo(id);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY_BY_ID(id) });
    },
  });
}

export function useTodo(id: number | null) {
  return useQuery({
    queryKey: TODO_QUERY_KEY_BY_ID(id!),
    queryFn: async () => {
      if (!id) return null;
      const result = await getTodo(id);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data as Todo;
    },
    enabled: !!id,
  });
}