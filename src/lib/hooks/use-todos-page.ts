import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTodos, useToggleTodo, useCreateTodo } from '@/lib/query/use-todos';

export function useTodosPage() {
  const router = useRouter();
  
  // Data fetching
  const { data: todos, isLoading, error } = useTodos();
  const createMutation = useCreateTodo();
  const toggleMutation = useToggleTodo();
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');

  // Computed values
  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    if (!searchQuery.trim()) return todos;

    const query = searchQuery.toLowerCase();
    return todos.filter(todo => {
      if (todo.title.toLowerCase().includes(query)) return true;
      if (todo.description && todo.description.toLowerCase().includes(query)) return true;
      return false;
    });
  }, [todos, searchQuery]);

  const handleCreateTodo = async () => {
    const newTodo = await createMutation.mutateAsync({ title: 'New Todo' });
    if (newTodo?.id) {
      router.push(`/todos/${newTodo.id}/edit`);
    }
  };

  const handleSidebarToggle = (id: number) => {
    toggleMutation.mutate(id);
  };

  const handleTodoClick = (id: number) => {
    router.push(`/todos/${id}`);
  };

  return {
    // Data
    todos: todos || [],
    filteredTodos,
    isLoading,
    error,
    
    // State
    searchQuery,
    setSearchQuery,
    
    // Actions
    handleCreateTodo,
    handleSidebarToggle,
    handleTodoClick,
    
    // Pending states
    isPending: {
      create: createMutation.isPending,
      toggle: toggleMutation.isPending,
    },
  };
}
