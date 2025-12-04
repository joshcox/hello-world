'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useNotes, useCreateNote } from '@/lib/query/use-notes';
import { NoteDetail } from '@/components/notes/note-detail';
import { Sidebar } from '@/components/ui/sidebar';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Note } from '@/lib/models/note-model';

export default function NotesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: notes, isLoading, error } = useNotes();
  const createMutation = useCreateNote();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Get selected note ID from URL
  const noteIdParam = searchParams.get('note');
  const selectedNoteId = noteIdParam ? parseInt(noteIdParam, 10) : null;
  
  // Filter notes based on search query
  const filteredNotes = useMemo(() => {
    if (!notes) return [];
    if (!searchQuery.trim()) return notes;
    
    const query = searchQuery.toLowerCase();
    return notes.filter(note => {
      // Search in title
      if (note.title.toLowerCase().includes(query)) return true;
      
      // Search in tags
      if (note.tags) {
        const tags = note.tags.toLowerCase();
        if (tags.includes(query)) return true;
      }
      
      // Search in content
      if (note.content && note.content.toLowerCase().includes(query)) return true;
      
      return false;
    });
  }, [notes, searchQuery]);
  
  // Validate that the selected note exists
  const selectedNote = notes?.find(n => n.id === selectedNoteId) || null;
  
  // Clear invalid note ID from URL
  useEffect(() => {
    if (selectedNoteId && !selectedNote && notes && notes.length > 0) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('note');
      params.delete('zen');
      router.replace(`/notes?${params.toString()}`, { scroll: false });
    }
  }, [selectedNoteId, selectedNote, notes, searchParams, router]);

  // Update URL when selection changes
  const setSelectedNoteId = (id: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) {
      params.set('note', id.toString());
      // Clear zen mode when selecting a different note
      params.delete('zen');
    } else {
      params.delete('note');
      params.delete('zen');
    }
    router.push(`/notes?${params.toString()}`, { scroll: false });
  };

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

  const handleCreateNote = () => {
    // Create a new note with a default title, then open it in zen mode
    createMutation.mutate(
      { title: 'Untitled Note' },
      {
        onSuccess: (newNote) => {
          if (newNote?.id) {
            const params = new URLSearchParams();
            params.set('note', newNote.id.toString());
            params.set('zen', 'true');
            router.push(`/notes?${params.toString()}`);
          }
        },
      }
    );
  };

  return (
    <div className="flex h-full">
      {/* Nested Sidebar */}
      <Sidebar
        title="Notes"
        searchPlaceholder="Search notes..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={handleCreateNote}
        isCreating={createMutation.isPending}
        items={notes || []}
        filteredItems={filteredNotes}
        renderItem={(note) => (
          <NoteSidebarItem
            key={note.id}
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
    <div
      className={`px-3 py-1.5 cursor-pointer transition-colors text-sm ${
        isSelected 
          ? 'bg-primary/10 text-primary border-l-2 border-primary' 
          : 'hover:bg-accent/50 border-l-2 border-transparent'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <span className="text-xs text-muted-foreground mt-0.5">📄</span>
        <div className="flex-1 min-w-0">
          <h3 className={`font-medium truncate ${isSelected ? 'text-primary' : ''}`}>
            {note.title}
          </h3>
          {tagsArray.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-0.5">
              {tagsArray.slice(0, 2).map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-1 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary"
                >
                  {tag}
                </span>
              ))}
              {tagsArray.length > 2 && (
                <span className="text-xs text-muted-foreground">+{tagsArray.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
