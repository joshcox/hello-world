'use client';

import { useParams, useRouter } from 'next/navigation';
import { Note } from '@/components/ui/note';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useNoteEditPage } from '@/lib/hooks/use-note-edit-page';

export default function NoteEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id ? parseInt(params.id as string, 10) : null;

  if (!id || isNaN(id)) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="p-4">
          <div className="text-center text-destructive">
            <p>Invalid note ID</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push('/notes')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Notes
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const {
    note,
    editValues,
    isLoading,
    error,
    handleSave,
    handleCancel,
    isPending,
  } = useNoteEditPage(id);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading note...</span>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="p-4">
          <div className="text-center text-destructive">
            <p>Failed to load note</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Note not found'}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push('/notes')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Notes
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const handleZenMode = () => {
    router.push(`/notes/${id}/edit/zen`);
  };

  return (
    <div className="flex-1 h-full overflow-hidden">
      <Note
        variant="edit"
        note={note}
        editValues={editValues}
        onSave={handleSave}
        onCancel={handleCancel}
        onZenMode={handleZenMode}
        isPending={isPending}
      />
    </div>
  );
}

