import { useRouter } from 'next/navigation';
import { useNote, useDeleteNote } from '@/lib/query/use-notes';

export function useNoteViewPage(id: number) {
  const router = useRouter();
  const { data: note, isLoading, error } = useNote(id);
  const deleteMutation = useDeleteNote();

  const handleDelete = async () => {
    if (note?.id && confirm('Are you sure you want to delete this note?')) {
      await deleteMutation.mutateAsync(note.id);
      router.push('/notes');
    }
  };

  const handleEdit = () => {
    if (note?.id) {
      router.push(`/notes/${note.id}/edit`);
    }
  };

  return {
    note,
    isLoading,
    error,
    handleDelete,
    handleEdit,
    isPending: {
      delete: deleteMutation.isPending,
      update: false,
    },
  };
}

