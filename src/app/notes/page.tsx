'use client';

import { Note } from '@/components/ui/note';
import { Sidebar } from '@/components/ui/sidebar';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useNotesPage } from '@/lib/hooks/use-notes-page';

export default function NotesPage() {
  const {
    notes,
    filteredNotes,
    selectedNote,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    editValues,
    isZenMode,
    selectedNoteId,
    setSelectedNoteId,
    handleCreateNote,
    handleDetailDelete,
    handleZenMode,
    handleZenSave,
    handleZenCancel,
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

  return (
    <div className="flex h-full">
      {/* Nested Sidebar */}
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
            isSelected={note.id === selectedNoteId}
            onClick={() => setSelectedNoteId(note.id || null)}
          />
        )}
        emptyMessage="No notes yet"
        emptyHint="Click + to create your first note"
        noMatchMessage="No notes match your search"
      />

      {/* Detail View */}
      <div className="flex-1 flex flex-col">
        {!selectedNote ? (
          <div className="flex h-full items-center justify-center p-8">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">Select a note to view details</p>
              <p className="text-sm mt-2">Choose a note from the sidebar to see its details here</p>
            </div>
          </div>
        ) : isZenMode ? (
          <Note
            variant="edit"
          note={selectedNote}
          editValues={editValues}
            onSave={handleZenSave}
            onCancel={handleZenCancel}
            isPending={isPending}
          />
        ) : (
          <Note
            variant="view"
            note={selectedNote}
            onEdit={handleZenMode}
          onDelete={handleDetailDelete}
          isPending={isPending}
        />
        )}
      </div>
    </div>
  );
}
