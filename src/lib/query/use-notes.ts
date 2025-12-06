import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotes, getNote, createNote, updateNote, deleteNote } from '../actions/note-actions';
import { Note } from '../models/note-model';

const NOTE_QUERY_KEY = ['notes'];
const NOTE_QUERY_KEY_BY_ID = (id: number) => ['notes', id];

export function useNotes() {
  return useQuery({
    queryKey: NOTE_QUERY_KEY,
    queryFn: async () => {
      const result = await getNotes();
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data as Note[];
    },
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { title: string; content?: string; tags?: string }) => {
      const formData = new FormData();
      formData.append('title', data.title);
      if (data.content) {
        formData.append('content', data.content);
      }
      if (data.tags) {
        formData.append('tags', data.tags);
      }
      const result = await createNote(formData);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTE_QUERY_KEY });
    },
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: number; title?: string; content?: string; tags?: string }) => {
      const formData = new FormData();
      if (data.title) formData.append('title', data.title);
      if (data.content) formData.append('content', data.content);
      if (data.tags) formData.append('tags', data.tags);

      const result = await updateNote(data.id, formData);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: NOTE_QUERY_KEY });
      if (variables.id) {
        queryClient.invalidateQueries({ queryKey: NOTE_QUERY_KEY_BY_ID(variables.id) });
      }
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const result = await deleteNote(id);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTE_QUERY_KEY });
    },
  });
}

export function useNote(id: number | null) {
  return useQuery({
    queryKey: NOTE_QUERY_KEY_BY_ID(id!),
    queryFn: async () => {
      if (!id) return null;
      const result = await getNote(id);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data as Note;
    },
    enabled: !!id,
  });
}
