import { useRouter } from 'next/navigation';
import { useTodo, useToggleTodo, useDeleteTodo } from '@/lib/query/use-todos';

export function useTodoViewPage(id: number) {
  const router = useRouter();
  const { data: todo, isLoading, error } = useTodo(id);
  const toggleMutation = useToggleTodo();
  const deleteMutation = useDeleteTodo();

  const handleToggle = async () => {
    if (todo?.id) {
      await toggleMutation.mutateAsync(todo.id);
    }
  };

  const handleDelete = async () => {
    if (todo?.id && confirm('Are you sure you want to delete this todo?')) {
      await deleteMutation.mutateAsync(todo.id);
      router.push('/todos');
    }
  };

  const handleEdit = () => {
    if (todo?.id) {
      router.push(`/todos/${todo.id}/edit`);
    }
  };

  return {
    todo,
    isLoading,
    error,
    handleToggle,
    handleDelete,
    handleEdit,
    isPending: {
      toggle: toggleMutation.isPending,
      delete: deleteMutation.isPending,
    },
  };
}

