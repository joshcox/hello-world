import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from '@/lib/query/use-notes';
import { Note } from '@/lib/models/note-model';

export function useNotesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Data fetching
  const { data: notes, isLoading, error } = useNotes();
  const createMutation = useCreateNote();
  const updateMutation = useUpdateNote();
  const deleteMutation = useDeleteNote();
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [editValues, setEditValues] = useState({
    title: '',
    content: '',
    tags: '',
  });

  // URL state
  const noteIdParam = searchParams.get('note');
  const selectedNoteId = noteIdParam ? parseInt(noteIdParam, 10) : null;
  const isZenMode = searchParams.get('zen') === 'true';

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

  const selectedNote = notes?.find(n => n.id === selectedNoteId) || null;

  // URL management
  const setSelectedNoteId = useCallback((id: number | null) => {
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
  }, [searchParams, router]);

  const setZenMode = useCallback((enabled: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (enabled) {
      params.set('zen', 'true');
    } else {
      params.delete('zen');
    }
    router.push(`/notes?${params.toString()}`, { scroll: false });
  }, [searchParams, router]);

  // Sync edit values when note changes or zen mode is entered
  useEffect(() => {
    if (selectedNote) {
      setEditValues({
        title: selectedNote.title,
        content: selectedNote.content || '',
        tags: selectedNote.tags || '',
      });
    } else {
      setEditValues({
        title: '',
        content: '',
        tags: '',
      });
    }
  }, [selectedNote]);

  // Clear invalid note ID from URL
  useEffect(() => {
    if (selectedNoteId && !selectedNote && notes && notes.length > 0) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('note');
      params.delete('zen');
      router.replace(`/notes?${params.toString()}`, { scroll: false });
    }
  }, [selectedNoteId, selectedNote, notes, searchParams, router]);

  // Mutation handlers
  const handleCreateNote = useCallback(async () => {
    const newNote = await createMutation.mutateAsync({ title: 'Untitled Note' });
    if (newNote?.id) {
      const params = new URLSearchParams();
      params.set('note', newNote.id.toString());
      params.set('zen', 'true');
      router.push(`/notes?${params.toString()}`);
    }
  }, [createMutation, router]);

  const handleUpdateNote = useCallback(async (id: number, data: { title: string; content: string; tags: string }): Promise<void> => {
    await updateMutation.mutateAsync({
      id,
      title: data.title,
      content: data.content,
      tags: data.tags,
    });
  }, [updateMutation]);

  const handleDeleteNote = useCallback(async (id: number): Promise<void> => {
    await deleteMutation.mutateAsync(id);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('note');
    params.delete('zen');
    router.push(`/notes?${params.toString()}`, { scroll: false });
  }, [deleteMutation, searchParams, router]);

  // Note detail handlers
  const handleDetailDelete = useCallback(async () => {
    if (selectedNote?.id && confirm('Are you sure you want to delete this note?')) {
      await handleDeleteNote(selectedNote.id);
    }
  }, [selectedNote, handleDeleteNote]);

  const handleZenMode = useCallback(() => {
    if (selectedNote) {
      setEditValues({
        title: selectedNote.title,
        content: selectedNote.content || '',
        tags: selectedNote.tags || '',
      });
      setZenMode(true);
    }
  }, [selectedNote, setZenMode]);

  const handleZenSave = useCallback(async (values: { title: string; content: string; tags: string }) => {
    if (selectedNote?.id) {
      await handleUpdateNote(selectedNote.id, values);
      setZenMode(false);
    }
  }, [selectedNote, handleUpdateNote, setZenMode]);

  const handleZenCancel = useCallback(() => {
    if (selectedNote) {
      setEditValues({
        title: selectedNote.title,
        content: selectedNote.content || '',
        tags: selectedNote.tags || '',
      });
    }
    setZenMode(false);
  }, [selectedNote, setZenMode]);

  // Memoize return object
  return useMemo(() => ({
    // Data
    notes: notes || [],
    filteredNotes,
    selectedNote,
    isLoading,
    error,
    
    // State
    searchQuery,
    setSearchQuery,
    editValues,
    setEditValues,
    isZenMode,
    selectedNoteId,
    
    // Actions
    setSelectedNoteId,
    handleCreateNote,
    handleDetailDelete,
    handleZenMode,
    handleZenSave,
    handleZenCancel,
    
    // Pending states
    isPending: {
      create: createMutation.isPending,
      update: updateMutation.isPending,
      delete: deleteMutation.isPending,
    },
  }), [
    notes,
    filteredNotes,
    selectedNote,
    isLoading,
    error,
    searchQuery,
    editValues,
    isZenMode,
    selectedNoteId,
    setSelectedNoteId,
    handleCreateNote,
    handleDetailDelete,
    handleZenMode,
    handleZenSave,
    handleZenCancel,
    createMutation.isPending,
    updateMutation.isPending,
    deleteMutation.isPending,
  ]);
}
