import { Todo as TodoModel } from '@/lib/models/todo-model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { DueDate } from '@/components/ui/due-date';
import { Trash2, Edit2, Save, X, Maximize2 } from 'lucide-react';
import { useForm } from '@tanstack/react-form';

// Sidebar Variant
interface SidebarTodoProps {
  variant: 'sidebar';
  todo: TodoModel;
  isSelected: boolean;
  onClick: () => void;
  onToggle: () => void;
}

function SidebarTodo({
  todo,
  isSelected,
  onClick,
  onToggle,
}: SidebarTodoProps) {
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggle();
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
          onCheckedChange={onToggle}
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
          <DueDate dueDate={todo.dueDate} completed={todo.completed} />
        </div>
      </div>
    </Card>
  );
}

// Edit Todo Variant
interface EditTodoProps {
  variant: 'edit-todo';
  todo: TodoModel;
  editValues: {
    title: string;
    description: string;
    dueDate: Date | null;
  };
  onToggle: () => Promise<void>;
  onSave: (values: { title: string; description: string; dueDate: Date | null }) => Promise<void>;
  onCancel: () => void;
  onZenMode?: () => void;
  isPending: {
    toggle: boolean;
    update: boolean;
  };
}

function EditTodo({
  todo,
  editValues,
  onToggle,
  onSave,
  onCancel,
  onZenMode,
  isPending,
}: EditTodoProps) {
  const form = useForm({
    defaultValues: editValues,
    onSubmit: async ({ value }) => {
      await onSave(value);
    },
  });

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 flex-1">
              <Checkbox
                checked={todo.completed}
                onCheckedChange={onToggle}
                disabled={isPending.toggle}
              />
              <div className="flex-1 space-y-2">
                <form.Field
                  name="title"
                  validators={{
                    onChange: ({ value }) =>
                      !value || value.trim().length === 0
                        ? 'Title is required'
                        : undefined,
                  }}
                >
                  {(field) => (
                    <div>
                      <Input
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="Todo title"
                        className="font-medium"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive mt-1">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                <form.Field name="description">
                  {(field) => (
                    <Input
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Description (optional)"
                      className="text-sm"
                    />
                  )}
                </form.Field>

                <form.Field name="dueDate">
                  {(field) => (
                    <Input
                      type="datetime-local"
                      value={
                        field.state.value
                          ? new Date(
                              field.state.value.getTime() -
                                field.state.value.getTimezoneOffset() * 60000
                            )
                              .toISOString()
                              .slice(0, 16)
                          : ''
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        field.handleChange(value ? new Date(value) : null);
                      }}
                      onBlur={field.handleBlur}
                      placeholder="Due date (optional)"
                      className="text-sm"
                    />
                  )}
                </form.Field>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              {onZenMode && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={onZenMode}
                  title="Zen Mode - Distraction-free editing"
                >
                  <Maximize2 className="h-4 w-4 mr-2" />
                  Zen Mode
                </Button>
              )}
              <form.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
              >
                {([canSubmit, isSubmitting]) => (
                  <>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!canSubmit || isPending.update || isSubmitting}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {isSubmitting || isPending.update ? 'Saving...' : 'Save'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={onCancel}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                  </>
                )}
              </form.Subscribe>
            </div>
          </div>
        </form>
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
  todo: TodoModel;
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
export type TodoProps =
  | SidebarTodoProps
  | EditTodoProps
  | ViewTodoProps;

// Main component that dispatches based on variant
export function Todo(props: TodoProps) {
  switch (props.variant) {
    case 'sidebar':
      return <SidebarTodo {...props} />;
    case 'edit-todo':
      return <EditTodo {...props} />;
    case 'view-todo':
      return <ViewTodo {...props} />;
  }
}
