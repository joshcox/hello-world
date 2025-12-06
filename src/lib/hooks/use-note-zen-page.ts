import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useNote, useUpdateNote } from '@/lib/query/use-notes';
import { pick } from '@/lib/pick';

export function useNoteZenPage(id: number) {
  const router = useRouter();
  const { data: note, isLoading, error } = useNote(id);
  const updateMutation = useUpdateNote();

  const [editValues, setEditValues] = useState({
    title: '',
    content: '',
    tags: '',
  });

  // Sync edit values when note loads
  useEffect(() => {
    if (note) {
      setEditValues({
        title: note.title,
        content: note.content || '',
        tags: note.tags || '',
      });
    }
  }, [note]);

  const handleSave = async (values: { title: string; content: string; tags: string }) => {
    if (note?.id) {
      await updateMutation.mutateAsync({
        id: note.id,
        title: values.title,
        content: values.content,
        tags: values.tags,
      });
      router.push(`/notes/${note.id}`);
    }
  };

  const handleCancel = () => {
    if (note) {
      setEditValues({
        title: note.title,
        content: note.content || '',
        tags: note.tags || '',
      });
    }
    router.push(`/notes/${id}/edit`);
  };

  return {
    note,
    editValues,
    isLoading,
    error,
    handleSave,
    handleCancel,
    isPending: {
      update: updateMutation.isPending,
    },
  };
}

