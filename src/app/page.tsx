'use client';

import { TodoDetail } from '@/components/todos/views/todo-detail';
import { TodoSidebarItem } from '@/components/todos/views/todo-sidebar-item';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader2, Plus, Search } from 'lucide-react';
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
    handleEditChange,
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
      <div className="w-80 border-r bg-background flex flex-col">
        {/* Header with search and add button */}
        <div className="border-b p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Todos</h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCreateTodo}
              disabled={isPending.create}
              className="h-8 w-8 p-0"
              title="Create new todo"
            >
              {isPending.create ? (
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
          {todos.length === 0 ? (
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
                      handleSidebarToggle(todo.id);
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
        {!selectedTodo ? (
          <TodoDetail variant="no-todo-selected" />
        ) : isEditing ? (
          <TodoDetail
            variant="edit-todo"
            todo={selectedTodo}
            editValues={editValues}
            onEditChange={handleEditChange}
            onToggle={handleDetailToggle}
            onSave={handleDetailSave}
            onCancel={handleDetailCancel}
            isPending={{
              toggle: isPending.toggle,
              update: isPending.update,
            }}
          />
        ) : selectedTodo ? (
          <TodoDetail
            variant="view-todo"
            todo={selectedTodo}
            onToggle={handleDetailToggle}
            onDelete={handleDetailDelete}
            onEdit={handleDetailEdit}
            isPending={{
              toggle: isPending.toggle,
              delete: isPending.delete,
              update: isPending.update,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
