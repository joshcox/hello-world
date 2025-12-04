'use client';

import { useTodos } from '@/lib/query/use-todos';
import { TodoItem } from './todo-item';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export function TodoList() {
  const { data: todos, isLoading, error } = useTodos();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading todos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-4">
        <div className="text-center text-destructive">
          <p>Failed to load todos</p>
          <p className="text-sm text-muted-foreground mt-1">
            {error instanceof Error ? error.message : 'Unknown error'}
          </p>
        </div>
      </Card>
    );
  }

  if (!todos || todos.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">No todos yet</p>
          <p className="text-sm">Create your first todo to get started!</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </div>
  );
}

