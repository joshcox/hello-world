'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { forwardRef } from 'react';
import { type MDXEditorMethods, type MDXEditorProps } from '@mdxeditor/editor';

// This is the only place InitializedMDXEditor is imported directly.
const Editor = dynamic(() => import('./initialized-mdx-editor'), {
  // Make sure we turn SSR off
  ssr: false,
});

// This is what is imported by other components. Pre-initialized with plugins, and ready
// to accept other props, including a ref.
export const ForwardRefEditor = forwardRef<MDXEditorMethods, MDXEditorProps>((props, ref) => (
  <Editor {...props} editorRef={ref} />
));

// TS complains without the following line
ForwardRefEditor.displayName = 'ForwardRefEditor';

interface MarkdownEditorProps {
  value: string;
  onChange?: (markdown: string, html: string) => void;
  height?: number | string;
  previewOnly?: boolean;
  className?: string;
}

export function MarkdownEditor({
  value,
  onChange,
  height = '100%',
  previewOnly = false,
  className = '',
}: MarkdownEditorProps) {
  const editorRef = useRef<MDXEditorMethods>(null);
  const onChangeRef = useRef(onChange);

  // Keep onChange ref up to date
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Update value when it changes externally
  useEffect(() => {
    if (editorRef.current && value !== undefined) {
      try {
        const current = editorRef.current.getMarkdown();
        if (current !== value) {
          editorRef.current.setMarkdown(value);
        }
      } catch {}
    }
  }, [value]);

  const handleChange = (markdown: string) => {
    // MDXEditor only provides markdown, not HTML
    // We'll pass empty string for HTML to maintain API compatibility
    onChangeRef.current?.(markdown, '');
  };

  return (
    <div
      className={`${className} w-full`}
      style={{
        height,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        overflow: 'hidden',
        width: '100%',
      }}
    >
      <div className="flex-1 overflow-auto w-full" style={{ minHeight: 0 }}>
        <ForwardRefEditor
          ref={editorRef}
          
          markdown={value || ''}
          onChange={handleChange}
          readOnly={previewOnly}
          contentEditableClassName="prose prose-sm max-w-none focus:outline-none min-h-[400px] p-6"
          className="w-full h-full"
        />
      </div>
    </div>
  );
}
