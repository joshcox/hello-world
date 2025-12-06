'use client';

import { useParams, usePathname } from 'next/navigation';
import { Note } from '@/components/ui/note';
import { Sidebar } from '@/components/ui/sidebar';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useNotesPage } from '@/lib/hooks/use-notes-page';

export default function NoteDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const currentNoteId = params.id ? parseInt(params.id as string, 10) : null;
  const isZenPage = pathname?.endsWith('/edit/zen');

  const {
    notes,
    filteredNotes,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    handleCreateNote,
    handleNoteClick,
    isPending,
  } = useNotesPage();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading notes...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="p-4">
          <div className="text-center text-destructive">
            <p>Failed to load notes</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Unknown error'}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // Hide sidebar in zen mode for distraction-free editing
  if (isZenPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-full">
      <Sidebar
        title="Notes"
        searchPlaceholder="Search notes..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={handleCreateNote}
        isCreating={isPending.create}
        items={notes}
        filteredItems={filteredNotes}
        renderItem={(note) => (
          <Note
            key={note.id}
            variant="sidebar"
            note={note}
            isSelected={note.id === currentNoteId}
            onClick={() => {
              if (note.id) {
                handleNoteClick(note.id);
              }
            }}
          />
        )}
        emptyMessage="No notes yet"
        emptyHint="Click + to create your first note"
        noMatchMessage="No notes match your search"
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}

