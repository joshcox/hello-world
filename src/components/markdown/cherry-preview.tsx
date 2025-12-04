'use client';

import dynamic from 'next/dynamic';

// Use the same initialized editor for preview mode
const PreviewEditor = dynamic(() => import('./initialized-mdx-editor'), {
  ssr: false,
});

interface CherryPreviewProps {
  content: string;
  className?: string;
}

export function CherryPreview({ content, className = '' }: CherryPreviewProps) {
  return (
    <div className={className}>
      <PreviewEditor
        markdown={content || ''}
        readOnly={true}
        contentEditableClassName="prose prose-sm max-w-none"
        editorRef={null}
      />
    </div>
  );
}
