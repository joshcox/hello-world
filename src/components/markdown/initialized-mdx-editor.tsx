'use client';

import type { ForwardedRef } from 'react';
import {
  headingsPlugin,
  listsPlugin,
  linkPlugin,
  quotePlugin,
  codeBlockPlugin,
  codeMirrorPlugin,
  markdownShortcutPlugin,
  tablePlugin,
  imagePlugin,
  thematicBreakPlugin,
  MDXEditor,
  toolbarPlugin,
  type MDXEditorMethods,
  type MDXEditorProps,
  InsertFrontmatter,
  frontmatterPlugin,
  BoldItalicUnderlineToggles,
  UndoRedo,
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';

// Only import this to the next file
// This component initializes plugins client-side only to prevent SSR issues
export default function InitializedMDXEditor({
  editorRef,
  ...props
}: { editorRef: ForwardedRef<MDXEditorMethods> | null } & MDXEditorProps) {
  // Configure plugins for full markdown support
  const plugins = [
    headingsPlugin(),
    listsPlugin(),
    linkPlugin(),
    quotePlugin(),
    codeBlockPlugin({ defaultCodeBlockLanguage: '' }),
    codeMirrorPlugin({
      codeBlockLanguages: {
        js: 'JavaScript',
        ts: 'TypeScript',
        jsx: 'JSX',
        tsx: 'TSX',
        css: 'CSS',
        html: 'HTML',
        json: 'JSON',
        md: 'Markdown',
        python: 'Python',
        bash: 'Bash',
        shell: 'Shell',
      },
    }),
    tablePlugin(),
    imagePlugin({
      imageUploadHandler: async () => {
        // Return empty string for now - can be extended with actual upload logic
        return '';
      },
    }),
    thematicBreakPlugin(),
    markdownShortcutPlugin(),
    toolbarPlugin({
      toolbarContents: () => (
        <>
          <InsertFrontmatter />
          <UndoRedo />
          <BoldItalicUnderlineToggles />
        </>
      )
    }),
    frontmatterPlugin()
  ];

  return (
    <MDXEditor
      plugins={plugins}
      {...props}
      ref={editorRef}
    />
  );
}
