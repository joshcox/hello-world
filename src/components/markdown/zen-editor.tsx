'use client';

import { useState, useEffect } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Save, BookOpen } from 'lucide-react';
import { MarkdownEditor } from './markdown-editor';
import { MermaidDocsPane } from './mermaid/mermaid-docs-pane';

interface ZenEditorProps {
  title: string;
  content: string;
  tags: string;
  onSave: (data: { title: string; content: string; tags: string }) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export function ZenEditor({ title: titleProp, content: contentProp, tags: tagsProp, onSave, onCancel, isSaving = false }: ZenEditorProps) {
  const [showDocs, setShowDocs] = useState(false);
  const [markdownContent, setMarkdownContent] = useState(contentProp);

  const form = useForm({
    defaultValues: {
      title: titleProp,
      content: contentProp,
      tags: tagsProp,
    },
    onSubmit: async ({ value }) => {
      onSave(value);
    },
  });

  // Update form values when props change
  useEffect(() => {
    form.setFieldValue('title', titleProp);
    form.setFieldValue('content', contentProp);
    form.setFieldValue('tags', tagsProp);
    setMarkdownContent(contentProp);
  }, [titleProp, contentProp, tagsProp, form]);

  // Sync markdown content with form
  useEffect(() => {
    form.setFieldValue('content', markdownContent);
  }, [markdownContent, form]);

  const handleSave = () => {
    // Ensure form has latest markdown content before submitting
    form.setFieldValue('content', markdownContent);
    form.handleSubmit();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    // Cmd/Ctrl + S to save
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    // Cmd/Ctrl + M to toggle docs
    if ((e.metaKey || e.ctrlKey) && e.key === 'm') {
      e.preventDefault();
      setShowDocs(!showDocs);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="fixed inset-0 z-50 bg-background flex flex-col"
    >
      {/* Header */}
      <div className="border-b px-6 py-3 flex items-center justify-between bg-background">
        <div className="flex items-center gap-4 flex-1">
          <form.Field
            name="title"
            children={(field) => (
              <Input
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Note title..."
                className="text-lg font-semibold border-0 focus-visible:ring-0 shadow-none px-0"
                onKeyDown={(e) => handleKeyDown(e)}
              />
            )}
          />
          <div className="flex items-center gap-2">
            <form.Field
              name="tags"
              children={(field) => (
                <Input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Tags (comma-separated)"
                  className="text-sm w-48"
                  onKeyDown={(e) => handleKeyDown(e)}
                />
              )}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={showDocs ? 'default' : 'ghost'}
            onClick={() => setShowDocs(!showDocs)}
            title={showDocs ? 'Hide Mermaid docs' : 'Show Mermaid docs (Cmd/Ctrl + M)'}
          >
            <BookOpen className="h-4 w-4" />
          </Button>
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
            children={([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                size="sm"
                disabled={!canSubmit || isSaving || isSubmitting}
              >
                <Save className="h-4 w-4 mr-2" />
                {(isSaving || isSubmitting) ? 'Saving...' : 'Save'}
              </Button>
            )}
          />
        </div>
      </div>

      {/* Editor and Docs */}
      <div className="flex-1 flex overflow-hidden">
        {/* Cherry Editor with built-in preview */}
        <div className={`flex-1 flex flex-col ${showDocs ? 'border-r' : ''}`}>
          <MarkdownEditor
            value={markdownContent}
            onChange={(markdown) => setMarkdownContent(markdown)}
            height="100%"
            className="flex-1"
          />
          <div className="border-t px-6 py-2 bg-muted/30 text-xs text-muted-foreground">
            <span>Tip: Press Cmd/Ctrl + S to save, Cmd/Ctrl + M for Mermaid docs</span>
          </div>
        </div>

        {/* Mermaid Documentation Pane */}
        {showDocs && (
          <div className="w-80 flex-shrink-0">
            <MermaidDocsPane />
          </div>
        )}
      </div>
    </form>
  );
}
