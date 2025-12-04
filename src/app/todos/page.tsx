'use client';

import { useState } from 'react';
import { useTodos, useToggleTodo } from '@/lib/query/use-todos';
import { TodoDetail } from '@/components/todos/todo-detail';
import { AddTodoForm } from '@/components/todos/add-todo-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Plus } from 'lucide-react';
import { Todo } from '@/lib/models/todo-model';

export default function TodosPage() {
  const { data: todos, isLoading, error } = useTodos();
  const [selectedTodoId, setSelectedTodoId] = useState<number | null>(null);
  const selectedTodo = todos?.find(t => t.id === selectedTodoId) || null;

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
        <div className="border-b p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Todos</h2>
          </div>
          <AddTodoForm />
        </div>
        <div className="flex-1 overflow-y-auto">
          {!todos || todos.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">No todos yet</p>
              <p className="text-xs mt-1">Create your first todo above</p>
            </div>
          ) : (
            <div className="p-2">
              {todos.map((todo) => (
                <TodoSidebarItem
                  key={todo.id}
                  todo={todo}
                  isSelected={todo.id === selectedTodoId}
                  onClick={() => setSelectedTodoId(todo.id || null)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail View */}
      <div className="flex-1 flex flex-col">
        <TodoDetail todo={selectedTodo} onClose={() => setSelectedTodoId(null)} />
      </div>
    </div>
  );
}

function TodoSidebarItem({
  todo,
  isSelected,
  onClick,
}: {
  todo: Todo;
  isSelected: boolean;
  onClick: () => void;
}) {
  const toggleMutation = useToggleTodo();

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (todo.id) {
      toggleMutation.mutate(todo.id);
    }
  };

  return (
    <Card
      className={`p-3 mb-2 cursor-pointer transition-colors ${
        isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-accent'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={() => {
            if (todo.id) {
              toggleMutation.mutate(todo.id);
            }
          }}
          onClick={handleToggle}
          className="mt-0.5"
        />
        <div className="flex-1 min-w-0">
          <h3
            className={`text-sm font-medium truncate ${
              todo.completed ? 'line-through text-muted-foreground' : ''
            }`}
          >
            {todo.title}
          </h3>
          {todo.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {todo.description}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
