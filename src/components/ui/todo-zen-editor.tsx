'use client';

import { useState, useEffect } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { X, Save } from 'lucide-react';
import { Todo as TodoModel } from '@/lib/models/todo-model';

interface TodoZenEditorProps {
  todo: TodoModel;
  editValues: {
    title: string;
    description: string;
    dueDate: Date | null;
  };
  onSave: (values: { title: string; description: string; dueDate: Date | null }) => Promise<void>;
  onCancel: () => void;
  onToggle: () => Promise<void>;
  isPending: {
    toggle: boolean;
    update: boolean;
  };
}

export function TodoZenEditor({
  todo,
  editValues: editValuesProp,
  onSave,
  onCancel,
  onToggle,
  isPending,
}: TodoZenEditorProps) {
  const form = useForm({
    defaultValues: editValuesProp,
    onSubmit: async ({ value }) => {
      await onSave(value);
    },
  });

  // Update form values when props change
  useEffect(() => {
    form.setFieldValue('title', editValuesProp.title);
    form.setFieldValue('description', editValuesProp.description);
    form.setFieldValue('dueDate', editValuesProp.dueDate);
  }, [editValuesProp, form]);

  const handleSave = () => {
    form.handleSubmit();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    // Cmd/Ctrl + S to save
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    // Escape to cancel
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="fixed inset-0 z-50 bg-background flex flex-col"
      onKeyDown={handleKeyDown}
    >
      {/* Header */}
      <div className="border-b px-6 py-4 flex items-center justify-between bg-background">
        <div className="flex items-center gap-4 flex-1">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={onToggle}
            disabled={isPending.toggle}
          />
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
              <div className="flex-1">
                <Input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Todo title..."
                  className="text-xl font-semibold border-0 focus-visible:ring-0 shadow-none px-0"
                  onKeyDown={(e) => handleKeyDown(e)}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive mt-1">
                    {field.state.meta.errors[0]}
                  </p>
                )}
              </div>
            )}
          </form.Field>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCancel}
          >
            <X className="h-4 w-4 mr-2" />
            Exit
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                size="sm"
                disabled={!canSubmit || isPending.update || isSubmitting}
              >
                <Save className="h-4 w-4 mr-2" />
                {(isPending.update || isSubmitting) ? 'Saving...' : 'Save'}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-auto p-6">
        <div className="max-w-3xl mx-auto w-full space-y-6">
          {/* Description */}
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Description
            </label>
            <form.Field name="description">
              {(field) => (
                <textarea
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Add a description (optional)..."
                  className="w-full min-h-[200px] p-4 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  onKeyDown={(e) => handleKeyDown(e)}
                />
              )}
            </form.Field>
          </div>

          {/* Due Date */}
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Due Date
            </label>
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
                  className="w-full"
                  onKeyDown={(e) => handleKeyDown(e)}
                />
              )}
            </form.Field>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t px-6 py-2 bg-muted/30 text-xs text-muted-foreground">
        <span>Tip: Press Cmd/Ctrl + S to save, Esc to exit</span>
      </div>
    </form>
  );
}

