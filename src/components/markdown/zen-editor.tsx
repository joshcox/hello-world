'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { X, Eye, EyeOff, Save, BookOpen } from 'lucide-react';
import { MarkdownRenderer } from './markdown-renderer';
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
  const [showPreview, setShowPreview] = useState(true);
  const [showDocs, setShowDocs] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
  }, [titleProp, contentProp, tagsProp, form]);

  const handleSave = () => {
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
    // Escape to exit (but only if not typing)
    if (e.key === 'Escape' && !e.shiftKey) {
      // Don't exit on Escape, let user use the button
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
                onKeyDown={handleKeyDown}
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
                  onKeyDown={handleKeyDown}
                />
              )}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setShowPreview(!showPreview)}
            title={showPreview ? 'Hide preview' : 'Show preview'}
          >
            {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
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

      {/* Editor, Preview, and Docs */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor */}
        <div className={`flex-1 flex flex-col ${showPreview || showDocs ? 'border-r' : ''}`}>
          <div className="flex-1 overflow-hidden relative">
            <form.Field
              name="content"
              children={(field) => (
                <Textarea
                  ref={textareaRef}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Start writing your markdown note here...

# Heading
## Subheading

- List item
- Another item

**Bold text** and *italic text*

\`\`\`mermaid
graph TD
    A[Start] --> B[End]
\`\`\`
"
                  className="w-full h-full resize-none border-0 rounded-none font-mono text-sm focus-visible:ring-0 p-6"
                  onKeyDown={handleKeyDown}
                  style={{ tabSize: 2 }}
                />
              )}
            />
          </div>
          <div className="border-t px-6 py-2 bg-muted/30 text-xs text-muted-foreground">
            <span>Tip: Press Cmd/Ctrl + S to save, Cmd/Ctrl + M for Mermaid docs</span>
          </div>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className={`overflow-y-auto p-6 bg-muted/20 ${showDocs ? 'w-1/3 border-r' : 'w-1/2'}`}>
            <div className="max-w-3xl mx-auto">
              <form.Subscribe
                selector={(state) => state.values.content}
                children={(content) => (
                  <MarkdownRenderer content={content || '*Start typing to see preview...*'} />
                )}
              />
            </div>
          </div>
        )}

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
