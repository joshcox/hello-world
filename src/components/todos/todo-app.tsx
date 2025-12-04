'use client';

import { TodoList } from './todo-list';
import { AddTodoForm } from './add-todo-form';
import { Card } from '@/components/ui/card';
import { CheckSquare } from 'lucide-react';

export function TodoApp() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <CheckSquare className="h-8 w-8 text-primary" />
          <h2 className="text-2xl font-bold">Todos</h2>
        </div>
      </div>

      {/* Add Todo Form */}
      <div>
        <AddTodoForm />
      </div>

      {/* Todo List */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Your Todos</h3>
        <TodoList />
      </div>
    </div>
  );
}

