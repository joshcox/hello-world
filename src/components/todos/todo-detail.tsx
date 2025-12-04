'use client';

import { Todo } from '@/lib/models/todo-model';
import { useUpdateTodo, useDeleteTodo, useToggleTodo } from '@/lib/query/use-todos';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Trash2, Edit2, Save, X } from 'lucide-react';
import { useState } from 'react';

interface TodoDetailProps {
  todo: Todo | null;
  onClose?: () => void;
}

export function TodoDetail({ todo, onClose }: TodoDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo?.title || '');
  const [editDescription, setEditDescription] = useState(todo?.description || '');

  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const toggleMutation = useToggleTodo();

  if (!todo) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">Select a todo to view details</p>
          <p className="text-sm mt-2">Choose a todo from the sidebar to see its details here</p>
        </div>
      </div>
    );
  }

  const handleToggle = () => {
    toggleMutation.mutate(todo.id!);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this todo?')) {
      deleteMutation.mutate(todo.id!, {
        onSuccess: () => {
          onClose?.();
        },
      });
    }
  };

  const handleEdit = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate({
      id: todo.id!,
      title: editTitle,
      description: editDescription,
    }, {
      onSuccess: () => {
        setIsEditing(false);
      },
    });
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setIsEditing(false);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <Checkbox
              checked={todo.completed}
              onCheckedChange={handleToggle}
              disabled={toggleMutation.isPending}
            />
            {isEditing ? (
              <div className="flex-1 space-y-2">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Todo title"
                  className="font-medium"
                />
                <Input
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Description (optional)"
                  className="text-sm"
                />
              </div>
            ) : (
              <div className="flex-1">
                <h2 className={`text-2xl font-bold ${todo.completed ? 'line-through text-muted-foreground' : ''}`}>
                  {todo.title}
                </h2>
                {todo.description && (
                  <p className={`text-muted-foreground mt-2 ${todo.completed ? 'line-through' : ''}`}>
                    {todo.description}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-2 ml-4">
            {isEditing ? (
              <>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancel}
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleEdit}
                  disabled={updateMutation.isPending}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Details</h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Status:</span>{' '}
                <span className={todo.completed ? 'text-green-600' : 'text-yellow-600'}>
                  {todo.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Created:</span>{' '}
                {todo.createdAt?.toLocaleDateString()}
              </div>
              {todo.updatedAt && todo.updatedAt.getTime() !== todo.createdAt?.getTime() && (
                <div>
                  <span className="text-muted-foreground">Updated:</span>{' '}
                  {todo.updatedAt.toLocaleDateString()}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
