'use client';

import { useParams, useRouter } from 'next/navigation';
import { Todo } from '@/components/ui/todo';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useTodoEditPage } from '@/lib/hooks/use-todo-edit-page';

export default function TodoEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id ? parseInt(params.id as string, 10) : null;

  if (!id || isNaN(id)) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="p-4">
          <div className="text-center text-destructive">
            <p>Invalid todo ID</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push('/todos')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Todos
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const {
    todo,
    editValues,
    isLoading,
    error,
    handleSave,
    handleCancel,
    handleToggle,
    isPending,
  } = useTodoEditPage(id);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading todo...</span>
      </div>
    );
  }

  if (error || !todo) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="p-4">
          <div className="text-center text-destructive">
            <p>Failed to load todo</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Todo not found'}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push('/todos')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Todos
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const handleZenMode = () => {
    router.push(`/todos/${id}/edit/zen`);
  };

  return (
    <div className="flex-1 h-full overflow-hidden">
      <Todo
        variant="edit-todo"
        todo={todo}
        editValues={editValues}
        onToggle={handleToggle}
        onSave={handleSave}
        onCancel={handleCancel}
        onZenMode={handleZenMode}
        isPending={{
          toggle: isPending.toggle,
          update: isPending.update,
        }}
      />
    </div>
  );
}

