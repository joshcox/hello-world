'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { X, Eye, EyeOff, Save, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { MermaidDiagram } from './mermaid-diagram';
import { MermaidErrorBoundary } from './mermaid-error-boundary';
import { MermaidDocsPane } from './mermaid-docs-pane';

interface ZenEditorProps {
  title: string;
  content: string;
  tags: string;
  onSave: (data: { title: string; content: string; tags: string }) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export function ZenEditor({ title: titleProp, content: contentProp, tags: tagsProp, onSave, onCancel, isSaving = false }: ZenEditorProps) {
  const [title, setTitle] = useState(titleProp);
  const [content, setContent] = useState(contentProp);
  const [tags, setTags] = useState(tagsProp);
  const [showPreview, setShowPreview] = useState(true);
  const [showDocs, setShowDocs] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Helper function to extract text content from React children
  const extractTextContent = (children: any): string => {
    if (typeof children === 'string') {
      return children;
    }
    if (Array.isArray(children)) {
      return children.map(extractTextContent).join('');
    }
    if (children && typeof children === 'object') {
      if (children.props?.children !== undefined) {
        return extractTextContent(children.props.children);
      }
      if (children.props?.value !== undefined) {
        return String(children.props.value);
      }
    }
    return String(children || '');
  };

  // Update local state when props change
  useEffect(() => {
    setTitle(titleProp);
    setContent(contentProp);
    setTags(tagsProp);
  }, [titleProp, contentProp, tagsProp]);

  const handleSave = () => {
    onSave({ title, content, tags });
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
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <div className="border-b px-6 py-3 flex items-center justify-between bg-background">
        <div className="flex items-center gap-4 flex-1">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="text-lg font-semibold border-0 focus-visible:ring-0 shadow-none px-0"
            onKeyDown={handleKeyDown}
          />
          <div className="flex items-center gap-2">
            <Input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (comma-separated)"
              className="text-sm w-48"
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowPreview(!showPreview)}
            title={showPreview ? 'Hide preview' : 'Show preview'}
          >
            {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
          <Button
            size="sm"
            variant={showDocs ? 'default' : 'ghost'}
            onClick={() => setShowDocs(!showDocs)}
            title={showDocs ? 'Hide Mermaid docs' : 'Show Mermaid docs (Cmd/Ctrl + M)'}
          >
            <BookOpen className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onCancel}
          >
            <X className="h-4 w-4 mr-2" />
            Exit
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Editor, Preview, and Docs */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor */}
        <div className={`flex-1 flex flex-col ${showPreview || showDocs ? 'border-r' : ''}`}>
          <div className="flex-1 overflow-hidden relative">
            <Textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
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
          </div>
          <div className="border-t px-6 py-2 bg-muted/30 text-xs text-muted-foreground">
            <span>Tip: Press Cmd/Ctrl + S to save, Cmd/Ctrl + M for Mermaid docs</span>
          </div>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className={`overflow-y-auto p-6 bg-muted/20 ${showDocs ? 'w-1/3 border-r' : 'w-1/2'}`}>
            <div className="max-w-3xl mx-auto">
              <div className="markdown-content">
                <ReactMarkdown
                  components={{
                    // Customize paragraphs
                    p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
                    // Customize headings
                    h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-4 pb-2 border-b">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-xl font-bold mt-5 mb-3">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-lg font-semibold mt-4 mb-2">{children}</h3>,
                    h4: ({ children }) => <h4 className="text-base font-semibold mt-3 mb-2">{children}</h4>,
                    // Customize code blocks
                    code: ({ node, inline, className, children, ...props }: any) => {
                      if (inline) {
                        return (
                          <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground" {...props}>
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                    // Customize pre blocks (wraps code blocks)
                    pre: ({ children, ...props }: any) => {
                      // Check if this contains a mermaid code block
                      // react-markdown structure: pre > code.language-mermaid > text content
                      if (children && typeof children === 'object' && 'props' in children) {
                        const codeProps = children.props;
                        const className = codeProps?.className || '';
                        const languageMatch = className.match(/language-(\w+)/);
                        const language = languageMatch ? languageMatch[1] : '';
                        
                        if (language === 'mermaid') {
                          try {
                            // Extract code content using helper function
                            const mermaidCode = extractTextContent(codeProps?.children);
                            
                            if (mermaidCode.trim()) {
                              // Use a stable key based on the code content to prevent unnecessary re-renders
                              const chartKey = `mermaid-${mermaidCode.trim().slice(0, 50).replace(/\s+/g, '-')}`;
                              return (
                                <MermaidErrorBoundary key={chartKey}>
                                  <MermaidDiagram chart={mermaidCode.trim()} />
                                </MermaidErrorBoundary>
                              );
                            }
                          } catch (extractionError) {
                            console.error('Error extracting Mermaid code:', extractionError);
                            // Fall through to regular code block rendering
                          }
                        }
                      }

                      // Regular code block
                      return (
                        <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono border border-border my-4" {...props}>
                          {children}
                        </pre>
                      );
                    },
                    // Customize lists
                    ul: ({ children }) => <ul className="list-disc list-inside my-4 space-y-2 ml-4">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-inside my-4 space-y-2 ml-4">{children}</ol>,
                    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                    // Customize links
                    a: ({ children, href }: any) => (
                      <a href={href} className="text-primary underline hover:text-primary/80 transition-colors" target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    ),
                    // Customize blockquotes
                    blockquote: ({ children }: any) => (
                      <blockquote className="border-l-4 border-primary/50 pl-4 italic my-4 text-muted-foreground bg-muted/50 py-2 rounded-r">
                        {children}
                      </blockquote>
                    ),
                    // Customize horizontal rules
                    hr: () => <hr className="my-6 border-border" />,
                    // Customize strong/bold
                    strong: ({ children }: any) => <strong className="font-semibold text-foreground">{children}</strong>,
                    // Customize emphasis/italic
                    em: ({ children }: any) => <em className="italic">{children}</em>,
                    // Customize tables
                    table: ({ children }: any) => (
                      <div className="overflow-x-auto my-4">
                        <table className="min-w-full border-collapse border border-border">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }: any) => <thead className="bg-muted">{children}</thead>,
                    tbody: ({ children }: any) => <tbody>{children}</tbody>,
                    tr: ({ children }: any) => <tr className="border-b border-border">{children}</tr>,
                    th: ({ children }: any) => <th className="border border-border px-4 py-2 text-left font-semibold">{children}</th>,
                    td: ({ children }: any) => <td className="border border-border px-4 py-2">{children}</td>,
                  }}
                >
                    {content || '*Start typing to see preview...*'}
                  </ReactMarkdown>
              </div>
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
    </div>
  );
}
