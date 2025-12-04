'use client';

import { Note } from '@/lib/models/note-model';
import { useUpdateNote, useDeleteNote } from '@/lib/query/use-notes';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Maximize2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { MermaidDiagram } from './mermaid-diagram';
import { MermaidErrorBoundary } from './mermaid-error-boundary';
import { ZenEditor } from './zen-editor';

interface NoteDetailProps {
  note: Note | null;
  onClose?: () => void;
}

export function NoteDetail({ note, onClose }: NoteDetailProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Get zen state from URL
  const zenParam = searchParams.get('zen');
  const [isZenMode, setIsZenMode] = useState(zenParam === 'true');
  const [editTitle, setEditTitle] = useState(note?.title || '');
  const [editContent, setEditContent] = useState(note?.content || '');
  const [editTags, setEditTags] = useState(note?.tags || '');

  const updateMutation = useUpdateNote();
  const deleteMutation = useDeleteNote();

  // Sync zen state with URL
  useEffect(() => {
    const zenParam = searchParams.get('zen');
    setIsZenMode(zenParam === 'true');
  }, [searchParams]);

  // Sync edit state when note changes
  useEffect(() => {
    if (note) {
      setEditTitle(note.title);
      setEditContent(note.content || '');
      setEditTags(note.tags || '');
    }
  }, [note]);

  const updateUrlParams = (updates: { zen?: boolean }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (updates.zen !== undefined) {
      if (updates.zen) {
        params.set('zen', 'true');
      } else {
        params.delete('zen');
      }
    }
    router.push(`/notes?${params.toString()}`, { scroll: false });
  };

  if (!note) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">Select a note to view details</p>
          <p className="text-sm mt-2">Choose a note from the sidebar to see its details here</p>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this note?')) {
      deleteMutation.mutate(note.id!, {
        onSuccess: () => {
          // Clear URL params when deleting
          const params = new URLSearchParams(searchParams.toString());
          params.delete('note');
          params.delete('zen');
          router.push(`/notes?${params.toString()}`, { scroll: false });
          onClose?.();
        },
      });
    }
  };

  const handleZenMode = () => {
    setEditTitle(note.title);
    setEditContent(note.content || '');
    setEditTags(note.tags || '');
    updateUrlParams({ zen: true });
  };

  const handleZenSave = (data: { title: string; content: string; tags: string }) => {
    setEditTitle(data.title);
    setEditContent(data.content);
    setEditTags(data.tags);
    updateMutation.mutate({
      id: note.id!,
      title: data.title,
      content: data.content,
      tags: data.tags,
    }, {
      onSuccess: () => {
        updateUrlParams({ zen: false });
      },
    });
  };

  const handleZenCancel = () => {
    setEditTitle(note.title);
    setEditContent(note.content || '');
    setEditTags(note.tags || '');
    updateUrlParams({ zen: false });
  };

  const tagsArray = note.tags ? note.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  // Show zen editor if in zen mode
  if (isZenMode) {
    return (
      <ZenEditor
        title={editTitle}
        content={editContent}
        tags={editTags}
        onSave={handleZenSave}
        onCancel={handleZenCancel}
        isSaving={updateMutation.isPending}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">
              {note.title}
            </h2>
            {tagsArray.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tagsArray.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-2 ml-4">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleZenMode}
              disabled={updateMutation.isPending}
              title="Edit in zen mode"
            >
              <Maximize2 className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
            {note.content && (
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
                    pre: ({ children }: any) => {
                      // Check if this contains a mermaid code block
                      // react-markdown structure: pre > code.language-mermaid > text content
                      if (children && typeof children === 'object') {
                        const codeElement = 'props' in children ? children.props : null;
                        if (codeElement) {
                          const className = codeElement.className || '';
                          const languageMatch = className.match(/language-(\w+)/);
                          const language = languageMatch ? languageMatch[1] : '';
                          
                          if (language === 'mermaid') {
                            try {
                              // Extract the code content
                              const codeChildren = codeElement.children;
                              let mermaidCode = '';
                              
                              if (typeof codeChildren === 'string') {
                                mermaidCode = codeChildren;
                              } else if (Array.isArray(codeChildren)) {
                                mermaidCode = codeChildren
                                  .map((item: any) => {
                                    if (typeof item === 'string') return item;
                                    if (item?.props?.children) {
                                      return typeof item.props.children === 'string' 
                                        ? item.props.children 
                                        : String(item.props.children);
                                    }
                                    return String(item);
                                  })
                                  .join('');
                              } else if (codeChildren) {
                                mermaidCode = String(codeChildren);
                              }

                              if (mermaidCode.trim()) {
                                // Wrap in error boundary - if Mermaid fails, show error but don't crash
                                return (
                                  <MermaidErrorBoundary>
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
                      }

                      // Regular code block
                      return (
                        <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono border border-border my-4">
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
                  {note.content}
                </ReactMarkdown>
              </div>
            )}
            <Card className="p-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Created:</span>{' '}
                  {note.createdAt?.toLocaleDateString()}
                </div>
                {note.updatedAt && note.updatedAt.getTime() !== note.createdAt?.getTime() && (
                  <div>
                    <span className="text-muted-foreground">Updated:</span>{' '}
                    {note.updatedAt.toLocaleDateString()}
                  </div>
                )}
              </div>
            </Card>
          </div>
      </div>
    </div>
  );
}
