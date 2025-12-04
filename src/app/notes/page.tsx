'use client';

import { useState } from 'react';
import { useNotes } from '@/lib/query/use-notes';
import { NoteDetail } from '@/components/notes/note-detail';
import { AddNoteForm } from '@/components/notes/add-note-form';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Note } from '@/lib/models/note-model';

export default function NotesPage() {
  const { data: notes, isLoading, error } = useNotes();
  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);
  const selectedNote = notes?.find(n => n.id === selectedNoteId) || null;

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
      <div className="w-80 border-r bg-background flex flex-col">
        <div className="border-b p-4">
          <h2 className="text-lg font-semibold mb-4">Notes</h2>
          <AddNoteForm />
        </div>
        <div className="flex-1 overflow-y-auto">
          {!notes || notes.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">No notes yet</p>
              <p className="text-xs mt-1">Create your first note above</p>
            </div>
          ) : (
            <div className="p-2">
              {notes.map((note) => (
                <NoteSidebarItem
                  key={note.id}
                  note={note}
                  isSelected={note.id === selectedNoteId}
                  onClick={() => setSelectedNoteId(note.id || null)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail View */}
      <div className="flex-1 flex flex-col">
        <NoteDetail note={selectedNote} onClose={() => setSelectedNoteId(null)} />
      </div>
    </div>
  );
}

function NoteSidebarItem({
  note,
  isSelected,
  onClick,
}: {
  note: Note;
  isSelected: boolean;
  onClick: () => void;
}) {
  const tagsArray = note.tags ? note.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <Card
      className={`p-3 mb-2 cursor-pointer transition-colors ${
        isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-accent'
      }`}
      onClick={onClick}
    >
      <div className="space-y-1">
        <h3 className="text-sm font-medium truncate">
          {note.title}
        </h3>
        {note.content && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {note.content}
          </p>
        )}
        {tagsArray.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {tagsArray.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary"
              >
                {tag}
              </span>
            ))}
            {tagsArray.length > 3 && (
              <span className="text-xs text-muted-foreground">+{tagsArray.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
