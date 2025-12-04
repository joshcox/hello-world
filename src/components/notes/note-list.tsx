'use client';

import { useNotes } from '@/lib/query/use-notes';
import { NoteItem } from './note-item';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export function NoteList() {
  const { data: notes, isLoading, error } = useNotes();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading notes...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-4">
        <div className="text-center text-destructive">
          <p>Failed to load notes</p>
          <p className="text-sm text-muted-foreground mt-1">
            {error instanceof Error ? error.message : 'Unknown error'}
          </p>
        </div>
      </Card>
    );
  }

  if (!notes || notes.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">No notes yet</p>
          <p className="text-sm">Create your first note to get started!</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} />
      ))}
    </div>
  );
}
