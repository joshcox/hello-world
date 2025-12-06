'use client';

import { Todo } from '@/components/ui/todo';
import { Sidebar } from '@/components/ui/sidebar';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useTodosPage } from '@/lib/hooks/use-todos-page';

export default function TodosPage() {
  const {
    todos,
    filteredTodos,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    handleCreateTodo,
    handleSidebarToggle,
    handleTodoClick,
    isPending,
  } = useTodosPage();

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

  return (
    <div className="flex h-full">
      <Sidebar
        title="Todos"
        searchPlaceholder="Search todos..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={handleCreateTodo}
        isCreating={isPending.create}
        items={todos}
        filteredItems={filteredTodos}
        renderItem={(todo) => (
          <Todo
            key={todo.id}
            variant="sidebar"
            todo={todo}
            isSelected={false}
            onClick={() => {
              if (todo.id) {
                handleTodoClick(todo.id);
              }
            }}
            onToggle={() => {
              if (todo.id) {
                handleSidebarToggle(todo.id);
              }
            }}
          />
        )}
        emptyMessage="No todos yet"
        emptyHint="Click + to create your first todo"
        noMatchMessage="No todos match your search"
      />
    </div>
  );
}
