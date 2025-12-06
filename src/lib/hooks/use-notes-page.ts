import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useNotes, useCreateNote } from '@/lib/query/use-notes';

export function useNotesPage() {
  const router = useRouter();
  
  // Data fetching
  const { data: notes, isLoading, error } = useNotes();
  const createMutation = useCreateNote();
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');

  // Computed values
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

  const handleCreateNote = async () => {
    const newNote = await createMutation.mutateAsync({ title: 'Untitled Note' });
    if (newNote?.id) {
      router.push(`/notes/${newNote.id}/edit/zen`);
    }
  };

  const handleNoteClick = (id: number) => {
    router.push(`/notes/${id}`);
  };

  return {
    // Data
    notes: notes || [],
    filteredNotes,
    isLoading,
    error,
    
    // State
    searchQuery,
    setSearchQuery,
    
    // Actions
    handleCreateNote,
    handleNoteClick,
    
    // Pending states
    isPending: {
      create: createMutation.isPending,
    },
  };
}
