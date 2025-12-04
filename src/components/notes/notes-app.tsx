'use client';

import { NoteList } from './note-list';
import { AddNoteForm } from './add-note-form';
import { Card } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export function NotesApp() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <FileText className="h-8 w-8 text-primary" />
          <h2 className="text-2xl font-bold">Notes</h2>
        </div>
      </div>

      {/* Add Note Form */}
      <div>
        <AddNoteForm />
      </div>

      {/* Note List */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Your Notes</h3>
        <NoteList />
      </div>
    </div>
  );
}
