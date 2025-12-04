'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTodos, useToggleTodo, useCreateTodo, useUpdateTodo, useDeleteTodo } from '@/lib/query/use-todos';
import { TodoDetail } from '@/components/todos/views/todo-detail';
import { TodoSidebarItem } from '@/components/todos/views/todo-sidebar-item';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader2, Plus, Search } from 'lucide-react';
import { pick } from '@/lib/pick';
import { Prettify } from '@/lib/types';

export default function TodosPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: todos, isLoading, error } = useTodos();
  const createMutation = useCreateTodo();
  const toggleMutation = useToggleTodo();
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Get selected todo ID and edit state from URL
  const todoIdParam = searchParams.get('todo');
  const selectedTodoId = todoIdParam ? parseInt(todoIdParam, 10) : null;
  const isEditing = searchParams.get('edit') === 'true';
  
  // Edit state for TodoDetail
  const [editValues, setEditValues] = useState({
    title: '',
    description: '',
    dueDate: null as Date | null,
  });
  
  // Filter todos based on search query
  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    if (!searchQuery.trim()) return todos;
    
    const query = searchQuery.toLowerCase();
    return todos.filter(todo => {
      // Search in title
      if (todo.title.toLowerCase().includes(query)) return true;
      
      // Search in description
      if (todo.description && todo.description.toLowerCase().includes(query)) return true;
      
      return false;
    });
  }, [todos, searchQuery]);
  
  // Validate that the selected todo exists
  const selectedTodo = todos?.find(t => t.id === selectedTodoId) || null;
  
  // Sync edit values when todo ID changes or when entering edit mode
  useEffect(() => {
    if (selectedTodo) {
      setEditValues({
        title: selectedTodo.title,
        description: selectedTodo.description || '',
        dueDate: selectedTodo.dueDate || null,
      });
    } else {
      // Clear edit values when no todo is selected
      setEditValues({
        title: '',
        description: '',
        dueDate: null,
      });
    }
  }, [selectedTodoId, isEditing]); // Sync when todo ID changes or when entering edit mode
  
  // Clear invalid todo ID from URL
  useEffect(() => {
    if (selectedTodoId && !selectedTodo && todos && todos.length > 0) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('todo');
      params.delete('edit');
      router.replace(`/?${params.toString()}`, { scroll: false });
    }
  }, [selectedTodoId, selectedTodo, todos, searchParams, router]);

  // Update URL when selection changes
  const setSelectedTodoId = (id: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) {
      params.set('todo', id.toString());
      // Clear edit mode when selecting a different todo
      params.delete('edit');
    } else {
      params.delete('todo');
      params.delete('edit');
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };
  
  // Update edit param in URL
  const updateEditParam = (editing: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (editing) {
      params.set('edit', 'true');
    } else {
      params.delete('edit');
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };
  
  // Promise-based mutation handlers using mutateAsync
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
    // Clear URL params when deleting
    const params = new URLSearchParams(searchParams.toString());
    params.delete('todo');
    params.delete('edit');
    router.push(`/?${params.toString()}`, { scroll: false });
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
      const picked = pick(selectedTodo, ['title', 'description', 'dueDate'], { description: '' });
      type foo = Prettify<typeof picked>;
      setEditValues(picked);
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

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading todos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="p-4">
          <div className="text-center text-destructive">
            <p>Failed to load todos</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Unknown error'}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const handleCreateTodo = async () => {
    // Create a new todo with a default title, then open it in edit mode
    const newTodo = await createMutation.mutateAsync({ title: 'New Todo' });
    if (newTodo?.id) {
      const params = new URLSearchParams();
      params.set('todo', newTodo.id.toString());
      params.set('edit', 'true');
      router.push(`/?${params.toString()}`);
    }
  };

  return (
    <div className="flex h-full">
      {/* Nested Sidebar */}
      <div className="w-80 border-r bg-background flex flex-col">
        {/* Header with search and add button */}
        <div className="border-b p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Todos</h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCreateTodo}
              disabled={createMutation.isPending}
              className="h-8 w-8 p-0"
              title="Create new todo"
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search todos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {!todos || todos.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">No todos yet</p>
              <p className="text-xs mt-1">Click + to create your first todo</p>
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">No todos match your search</p>
            </div>
          ) : (
            <div className="p-2">
              {filteredTodos.map((todo) => (
                <TodoSidebarItem
                  key={todo.id}
                  todo={todo}
                  isSelected={todo.id === selectedTodoId}
                  onClick={() => setSelectedTodoId(todo.id || null)}
                  onToggle={() => {
                    if (todo.id) {
                      toggleMutation.mutate(todo.id);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail View */}
      <div className="flex-1 flex flex-col">
        <TodoDetail
          todo={selectedTodo}
          isEditing={isEditing}
          editValues={editValues}
          onEditChange={handleEditChange}
          onToggle={handleDetailToggle}
          onSave={handleDetailSave}
          onCancel={handleDetailCancel}
          onDelete={handleDetailDelete}
          onEdit={handleDetailEdit}
          isPending={{
            toggle: toggleMutation.isPending,
            update: updateMutation.isPending,
            delete: deleteMutation.isPending,
          }}
        />
      </div>
    </div>
  );
}
