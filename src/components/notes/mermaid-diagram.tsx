'use client';

import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidDiagramProps {
  chart: string;
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const ref = useRef<HTMLDivElement>(null);
  const previousChartRef = useRef<string>('');
  const hasRenderedRef = useRef<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!ref.current || !chart) {
      setIsLoading(false);
      return;
    }

    // Check if we already have rendered content
    const hasExistingContent = ref.current.innerHTML.trim().length > 0;
    if (hasExistingContent) {
      hasRenderedRef.current = true;
      setIsLoading(false);
    }

    // Skip re-rendering if the chart content hasn't actually changed
    const trimmedChart = chart.trim();
    if (previousChartRef.current === trimmedChart) {
      // Chart hasn't changed, ensure loading is false if we've already rendered
      if (hasRenderedRef.current || hasExistingContent) {
        setIsLoading(false);
        hasRenderedRef.current = true;
      }
      return;
    }

    // Chart changed, reset rendered flag and update previous
    previousChartRef.current = trimmedChart;
    hasRenderedRef.current = false;
    let isMounted = true;
    const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
    
    try {
      ref.current.id = id;
      setIsLoading(true);
      setError(null);

      // Initialize mermaid with error handling
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: 'default',
          securityLevel: 'loose',
          fontFamily: 'inherit',
          themeVariables: {
            fontFamily: 'inherit',
          },
        });
      } catch (initError) {
        console.error('Mermaid initialization error:', initError);
        if (isMounted) {
          setError('Failed to initialize Mermaid renderer');
          setIsLoading(false);
        }
        return;
      }

      // Clear any previous content
      if (ref.current) {
        ref.current.innerHTML = '';
      }

      // Render the diagram with comprehensive error handling
      mermaid
        .render(id, trimmedChart)
        .then((result) => {
          if (isMounted && ref.current) {
            try {
              ref.current.innerHTML = result.svg;
              hasRenderedRef.current = true;
              setIsLoading(false);
              setError(null);
            } catch (domError) {
              console.error('DOM update error:', domError);
              if (isMounted) {
                setError('Failed to display diagram');
                setIsLoading(false);
              }
            }
          }
        })
        .catch((err) => {
          console.error('Mermaid rendering error:', err);
          if (isMounted) {
            // Extract a user-friendly error message
            let errorMessage = 'Failed to render diagram';
            if (err?.message) {
              errorMessage = err.message;
            } else if (typeof err === 'string') {
              errorMessage = err;
            }
            setError(errorMessage);
            setIsLoading(false);
          }
        });
    } catch (unexpectedError) {
      console.error('Unexpected error in MermaidDiagram:', unexpectedError);
      if (isMounted) {
        setError('An unexpected error occurred while rendering the diagram');
        setIsLoading(false);
      }
    }

    // Cleanup function
    return () => {
      isMounted = false;
      // Only clear if component is unmounting and chart actually changed
      // This prevents flickering during re-renders
    };
  }, [chart]);

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4 my-4">
        <p className="text-sm text-destructive font-medium mb-2">Mermaid Diagram Error</p>
        <p className="text-xs text-destructive/80">{error}</p>
        <details className="mt-2">
          <summary className="text-xs cursor-pointer text-muted-foreground">Show code</summary>
          <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-x-auto">
            {chart}
          </pre>
        </details>
      </div>
    );
  }

  // Show loading only if we're loading and haven't rendered yet
  const showLoading = isLoading && !hasRenderedRef.current;

  return (
    <div className="my-4">
      {showLoading && (
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <p className="text-sm">Rendering diagram...</p>
        </div>
      )}
      <div
        ref={ref}
        className="mermaid-diagram flex items-center justify-center bg-muted/50 rounded-lg p-4 overflow-x-auto min-h-[100px]"
        style={{ display: showLoading ? 'none' : 'flex' }}
      />
    </div>
  );
}
