'use client';

import ReactMarkdown from 'react-markdown';
import { MermaidDiagram } from './mermaid/mermaid-diagram';
import { MermaidErrorBoundary } from './mermaid/mermaid-error-boundary';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

// Helper function to extract text content from React children
function extractTextContent(children: any): string {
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
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  return (
    <div className={`markdown-content ${className}`}>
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
        {content}
      </ReactMarkdown>
    </div>
  );
}
