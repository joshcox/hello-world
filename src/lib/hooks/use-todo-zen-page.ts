import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTodo, useUpdateTodo } from '@/lib/query/use-todos';
import { pick } from '@/lib/pick';

export function useTodoZenPage(id: number) {
  const router = useRouter();
  const { data: todo, isLoading, error } = useTodo(id);
  const updateMutation = useUpdateTodo();

  const [editValues, setEditValues] = useState({
    title: '',
    description: '',
    dueDate: null as Date | null,
  });

  // Sync edit values when todo loads
  useEffect(() => {
    if (todo) {
      setEditValues({
        title: todo.title,
        description: todo.description || '',
        dueDate: todo.dueDate || null,
      });
    }
  }, [todo]);

  const handleSave = async (values: { title: string; description: string; dueDate: Date | null }) => {
    if (todo?.id) {
      await updateMutation.mutateAsync({
        id: todo.id,
        title: values.title,
        description: values.description,
        dueDate: values.dueDate,
      });
      router.push(`/todos/${todo.id}`);
    }
  };

  const handleCancel = () => {
    if (todo) {
      setEditValues(
        pick(
          todo,
          ['title', 'description', 'dueDate'],
          { description: '', dueDate: null }
        )
      );
    }
    router.push(`/todos/${id}/edit`);
  };

  const handleToggle = async () => {
    if (todo?.id) {
      await updateMutation.mutateAsync({
        id: todo.id,
        completed: !todo.completed,
      });
    }
  };

  return {
    todo,
    editValues,
    isLoading,
    error,
    handleSave,
    handleCancel,
    handleToggle,
    isPending: {
      update: updateMutation.isPending,
      toggle: updateMutation.isPending,
    },
  };
}

