import { Todo } from '@/lib/models/todo-model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { DueDate } from '@/components/ui/due-date';
import { Trash2, Edit2, Save, X } from 'lucide-react';

// No Todo Selected Variant
interface NoTodoSelectedProps {
  variant: 'no-todo-selected';
}

function NoTodoSelected(_props: NoTodoSelectedProps) {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="text-center text-muted-foreground">
        <p className="text-lg font-medium">Select a todo to view details</p>
        <p className="text-sm mt-2">Choose a todo from the sidebar to see its details here</p>
      </div>
    </div>
  );
}

// Edit Todo Variant
interface EditTodoProps {
  variant: 'edit-todo';
  todo: Todo;
  editValues: {
    title: string;
    description: string;
    dueDate: Date | null;
  };
  onEditChange: (field: 'title' | 'description' | 'dueDate', value: string | Date | null) => void;
  onToggle: () => Promise<void>;
  onSave: () => Promise<void>;
  onCancel: () => void;
  isPending: {
    toggle: boolean;
    update: boolean;
  };
}

function EditTodo({
  todo,
  editValues,
  onEditChange,
  onToggle,
  onSave,
  onCancel,
  isPending,
}: EditTodoProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <Checkbox
              checked={todo.completed}
              onCheckedChange={onToggle}
              disabled={isPending.toggle}
            />
            <div className="flex-1 space-y-2">
              <Input
                value={editValues.title}
                onChange={(e) => onEditChange('title', e.target.value)}
                placeholder="Todo title"
                className="font-medium"
              />
              <Input
                value={editValues.description}
                onChange={(e) => onEditChange('description', e.target.value)}
                placeholder="Description (optional)"
                className="text-sm"
              />
              <Input
                type="datetime-local"
                value={editValues.dueDate ? new Date(editValues.dueDate.getTime() - editValues.dueDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                onChange={(e) => {
                  const value = e.target.value;
                  onEditChange('dueDate', value ? new Date(value) : null);
                }}
                placeholder="Due date (optional)"
                className="text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2 ml-4">
            <Button
              size="sm"
              onClick={onSave}
              disabled={isPending.update}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onCancel}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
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
              {todo.dueDate && (
                <div>
                  <span className="text-muted-foreground">Due Date:</span>{' '}
                  <DueDate dueDate={todo.dueDate} completed={todo.completed} variant="detail" className="inline" />
                </div>
              )}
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

// View Todo Variant
interface ViewTodoProps {
  variant: 'view-todo';
  todo: Todo;
  onToggle: () => Promise<void>;
  onDelete: () => Promise<void>;
  onEdit: () => void;
  isPending: {
    toggle: boolean;
    delete: boolean;
    update: boolean;
  };
}

function ViewTodo({
  todo,
  onToggle,
  onDelete,
  onEdit,
  isPending,
}: ViewTodoProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <Checkbox
              checked={todo.completed}
              onCheckedChange={onToggle}
              disabled={isPending.toggle}
            />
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
          </div>
          <div className="flex gap-2 ml-4">
            <Button
              size="sm"
              variant="ghost"
              onClick={onEdit}
              disabled={isPending.update}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDelete}
              disabled={isPending.delete}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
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
              {todo.dueDate && (
                <div>
                  <span className="text-muted-foreground">Due Date:</span>{' '}
                  <DueDate dueDate={todo.dueDate} completed={todo.completed} variant="detail" className="inline" />
                </div>
              )}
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

// Discriminated union type
export type TodoDetailProps =
  | NoTodoSelectedProps
  | EditTodoProps
  | ViewTodoProps;

// Main component that dispatches based on variant
export function TodoDetail(props: TodoDetailProps) {
  switch (props.variant) {
    case 'no-todo-selected':
      return <NoTodoSelected {...props} />;
    case 'edit-todo':
      return <EditTodo {...props} />;
    case 'view-todo':
      return <ViewTodo {...props} />;
  }
}
