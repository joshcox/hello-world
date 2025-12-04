import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTodos, useToggleTodo, useCreateTodo, useUpdateTodo, useDeleteTodo } from '@/lib/query/use-todos';
import { Todo } from '@/lib/models/todo-model';
import { pick } from '@/lib/pick';

export function useTodosPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Data fetching
  const { data: todos, isLoading, error } = useTodos();
  const createMutation = useCreateTodo();
  const toggleMutation = useToggleTodo();
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [editValues, setEditValues] = useState({
    title: '',
    description: '',
    dueDate: null as Date | null,
  });

  // URL state
  const todoIdParam = searchParams.get('todo');
  const selectedTodoId = todoIdParam ? parseInt(todoIdParam, 10) : null;
  const isEditing = searchParams.get('edit') === 'true';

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

  const selectedTodo = todos?.find(t => t.id === selectedTodoId) || null;

  // URL management
  const setSelectedTodoId = (id: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) {
      params.set('todo', id.toString());
      params.delete('edit');
    } else {
      params.delete('todo');
      params.delete('edit');
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  const updateEditParam = (editing: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (editing) {
      params.set('edit', 'true');
    } else {
      params.delete('edit');
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  // Sync edit values when todo ID changes or when entering edit mode
  useEffect(() => {
    if (selectedTodo) {
      setEditValues({
        title: selectedTodo.title,
        description: selectedTodo.description || '',
        dueDate: selectedTodo.dueDate || null,
      });
    } else {
      setEditValues({
        title: '',
        description: '',
        dueDate: null,
      });
    }
  }, [selectedTodoId, isEditing]);

  // Clear invalid todo ID from URL
  useEffect(() => {
    if (selectedTodoId && !selectedTodo && todos && todos.length > 0) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('todo');
      params.delete('edit');
      router.replace(`/?${params.toString()}`, { scroll: false });
    }
  }, [selectedTodoId, selectedTodo, todos, searchParams, router]);

  // Mutation handlers
  const handleToggleTodo = async (id: number): Promise<void> => {
    await toggleMutation.mutateAsync(id);
  };

  const handleUpdateTodo = async (id: number, data: { title: string; description: string; dueDate: Date | null }): Promise<void> => {
    await updateMutation.mutateAsync({
      id,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
    });
  };

  const handleDeleteTodo = async (id: number): Promise<void> => {
    await deleteMutation.mutateAsync(id);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('todo');
    params.delete('edit');
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  const handleCreateTodo = async () => {
    const newTodo = await createMutation.mutateAsync({ title: 'New Todo' });
    if (newTodo?.id) {
      const params = new URLSearchParams();
      params.set('todo', newTodo.id.toString());
      params.set('edit', 'true');
      router.push(`/?${params.toString()}`);
    }
  };

  // TodoDetail handlers
  const handleEditChange = (field: 'title' | 'description' | 'dueDate', value: string | Date | null) => {
    setEditValues(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDetailToggle = async () => {
    if (selectedTodo?.id) {
      await handleToggleTodo(selectedTodo.id);
    }
  };

  const handleDetailSave = async () => {
    if (selectedTodo?.id) {
      await handleUpdateTodo(selectedTodo.id, editValues);
      updateEditParam(false);
    }
  };

  const handleDetailCancel = () => {
    if (selectedTodo) {
      setEditValues(
        pick(
          selectedTodo,
          ['title', 'description', 'dueDate'],
          { description: '', dueDate: null }
        )
      );
    }
    updateEditParam(false);
  };

  const handleDetailDelete = async () => {
    if (selectedTodo?.id && confirm('Are you sure you want to delete this todo?')) {
      await handleDeleteTodo(selectedTodo.id);
    }
  };

  const handleDetailEdit = () => {
    if (selectedTodo) {
      setEditValues({
        title: selectedTodo.title,
        description: selectedTodo.description || '',
        dueDate: selectedTodo.dueDate || null,
      });
      updateEditParam(true);
    }
  };

  const handleSidebarToggle = (id: number) => {
    toggleMutation.mutate(id);
  };

  return {
    // Data
    todos: todos || [],
    filteredTodos,
    selectedTodo,
    isLoading,
    error,
    
    // State
    searchQuery,
    setSearchQuery,
    editValues,
    setEditValues,
    isEditing,
    selectedTodoId,
    
    // Actions
    setSelectedTodoId,
    handleCreateTodo,
    handleDetailToggle,
    handleDetailSave,
    handleDetailCancel,
    handleDetailDelete,
    handleDetailEdit,
    handleEditChange,
    handleSidebarToggle,
    
    // Pending states
    isPending: {
      create: createMutation.isPending,
      toggle: toggleMutation.isPending,
      update: updateMutation.isPending,
      delete: deleteMutation.isPending,
    },
  };
}
