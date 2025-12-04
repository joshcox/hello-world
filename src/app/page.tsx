'use client';

import { Todo } from '@/components/ui/todo';
import { Sidebar } from '@/components/ui/sidebar';
import { DetailView } from '@/components/ui/detail-view';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useTodosPage } from '@/lib/hooks/use-todos-page';

export default function TodosPage() {
  const {
    todos,
    filteredTodos,
    selectedTodo,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    editValues,
    isEditing,
    selectedTodoId,
    setSelectedTodoId,
    handleCreateTodo,
    handleDetailToggle,
    handleDetailSave,
    handleDetailCancel,
    handleDetailDelete,
    handleDetailEdit,
    handleSidebarToggle,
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
      {/* Nested Sidebar */}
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
            isSelected={todo.id === selectedTodoId}
            onClick={() => setSelectedTodoId(todo.id || null)}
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

      <DetailView
        selectedItem={selectedTodo}
        emptyTitle="Select a todo to view details"
        emptySubtitle="Choose a todo from the sidebar to see its details here"
        isEditing={isEditing}
        renderEditView={(todo) => (
          <Todo
            variant="edit-todo"
            todo={todo}
            editValues={editValues}
            onToggle={handleDetailToggle}
            onSave={handleDetailSave}
            onCancel={handleDetailCancel}
            isPending={{
              toggle: isPending.toggle,
              update: isPending.update,
            }}
          />
        )}
        renderView={(todo) => (
          <Todo
            variant="view-todo"
            todo={todo}
            onToggle={handleDetailToggle}
            onDelete={handleDetailDelete}
            onEdit={handleDetailEdit}
            isPending={{
              toggle: isPending.toggle,
              delete: isPending.delete,
              update: isPending.update,
            }}
          />
        )}
      />
    </div>
  );
}
