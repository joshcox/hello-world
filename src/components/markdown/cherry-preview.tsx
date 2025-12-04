'use client';

import { useEffect, useRef } from 'react';
import Cherry from 'cherry-markdown';
import 'cherry-markdown/dist/cherry-markdown.css';

interface CherryPreviewProps {
  content: string;
  className?: string;
}

export function CherryPreview({ content, className = '' }: CherryPreviewProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const cherryInstanceRef = useRef<Cherry | null>(null);

  useEffect(() => {
    if (editorRef.current && !cherryInstanceRef.current) {
      cherryInstanceRef.current = new Cherry({
        el: editorRef.current,
        value: content || '',
        editor: {
          defaultModel: 'previewOnly',
        },
        toolbars: {
          toolbar: false,
        },
        externals: {
          echarts: {
            init: () => ({ setOption: () => {}, dispose: () => {} }),
          },
        },
        engine: {
          syntax: {
            table: { enableChart: false },
          },
        },
      });
    }

    return () => {
      if (cherryInstanceRef.current) {
        try {
          cherryInstanceRef.current.destroy();
        } catch {}
        cherryInstanceRef.current = null;
      }
    };
  }, []);

  // Update content when it changes
  useEffect(() => {
    if (cherryInstanceRef.current && content !== undefined) {
      try {
        cherryInstanceRef.current.setMarkdown(content);
      } catch {}
    }
  }, [content]);

  return <div ref={editorRef} className={className} />;
}
