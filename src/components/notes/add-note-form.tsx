'use client';

import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { useCreateNote } from '@/lib/query/use-notes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Plus, Loader2 } from 'lucide-react';

export function AddNoteForm() {
  const [isExpanded, setIsExpanded] = useState(false);
  const createMutation = useCreateNote();

  const form = useForm({
    defaultValues: {
      title: '',
      content: '',
      tags: '',
    },
    onSubmit: async ({ value }) => {
      createMutation.mutate(value, {
        onSuccess: () => {
          form.reset();
          setIsExpanded(false);
        },
      });
    },
  });

  if (!isExpanded) {
    return (
      <Card className="p-4">
        <Button
          onClick={() => setIsExpanded(true)}
          className="w-full"
          variant="outline"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Note
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field
          name="title"
          validators={{
            onChange: ({ value }) =>
              !value || value.trim() === '' ? 'Title is required' : undefined,
          }}
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor={field.name} className="text-sm font-medium">
                Title
              </label>
              <Input
                id={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Note title"
                disabled={createMutation.isPending}
              />
              {field.state.meta.errors.length > 0 && (
                <p className="text-sm text-destructive">
                  {field.state.meta.errors[0]}
                </p>
              )}
            </div>
          )}
        />

        <form.Field
          name="content"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor={field.name} className="text-sm font-medium">
                Content (optional)
              </label>
              <Textarea
                id={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Note content (markdown supported)..."
                className="min-h-[120px]"
                disabled={createMutation.isPending}
              />
            </div>
          )}
        />

        <form.Field
          name="tags"
          children={(field) => (
            <div className="space-y-2">
              <label htmlFor={field.name} className="text-sm font-medium">
                Tags (optional)
              </label>
              <Input
                id={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="work, meeting, project (comma-separated)"
                disabled={createMutation.isPending}
              />
            </div>
          )}
        />

        <div className="flex gap-2">
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                disabled={!canSubmit || createMutation.isPending || isSubmitting}
                className="flex-1"
              >
                {(createMutation.isPending || isSubmitting) ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Note
                  </>
                )}
              </Button>
            )}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setIsExpanded(false);
              form.reset();
            }}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
