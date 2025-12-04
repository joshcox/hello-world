'use client';

import { useEffect, useRef } from 'react';
import 'cherry-markdown/dist/cherry-markdown.css';

interface CherryEditorProps {
  value: string;
  onChange?: (markdown: string, html: string) => void;
  height?: number | string;
  editorOnly?: boolean;
  previewOnly?: boolean;
  className?: string;
}

// Type for Cherry instance (will be set after dynamic import)
type CherryInstance = {
  getMarkdown: () => string;
  setMarkdown: (markdown: string) => void;
  destroy: () => void;
};

export function CherryEditor({
  value,
  onChange,
  height = '100%',
  editorOnly = false,
  previewOnly = false,
  className = '',
}: CherryEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const cherryInstanceRef = useRef<CherryInstance | null>(null);
  const onChangeRef = useRef(onChange);

  // Keep onChange ref up to date
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let isMounted = true;

    const initCherry = async () => {
      if (!editorRef.current || cherryInstanceRef.current) return;

      try {
        // Dynamically import Cherry to ensure it's only loaded client-side
        const CherryModule = await import('cherry-markdown');
        const Cherry = CherryModule.default;

        if (!isMounted || !editorRef.current) return;

        cherryInstanceRef.current = new Cherry({
          el: editorRef.current,
          value: value || '',
          editor: {
            height: height,
            defaultModel: editorOnly ? 'editOnly' : previewOnly ? 'previewOnly' : 'edit&preview',
          },
          toolbars: {
            toolbar: false
            // toolbar: previewOnly ? false : [
            //   'bold', 'italic', 'strikethrough', '|',
            //   'title', 'heading', '|',
            //   'code', 'codeBlock', '|',
            //   'unorderedList', 'orderedList', '|',
            //   'link', 'image', 'table', '|',
            //   'graph', 'mermaid', '|',
            //   'br',
            // ],
          },
          engine: {
            syntax: {
              table: { enableChart: false },
            },
          },
          callback: {
            afterChange: (markdown: string, html: string) => {
              onChangeRef.current?.(markdown, html);
            },
          },
          locale: 'en_US',
        });
      } catch (error) {
        console.error('Failed to initialize Cherry Markdown editor:', error);
      }
    };

    initCherry();

    return () => {
      isMounted = false;
      if (cherryInstanceRef.current) {
        try {
          cherryInstanceRef.current.destroy();
        } catch {}
        cherryInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update value when it changes
  useEffect(() => {
    if (cherryInstanceRef.current && value !== undefined) {
      try {
        const current = cherryInstanceRef.current.getMarkdown();
        if (current !== value) {
          cherryInstanceRef.current.setMarkdown(value);
        }
      } catch {}
    }
  }, [value]);

  return (
    <div
      ref={editorRef}
      className={className}
      style={{ height }}
    />
  );
}
