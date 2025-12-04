'use client';

import { Note } from '@/lib/models/note-model';
import { useUpdateNote, useDeleteNote } from '@/lib/query/use-notes';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, Edit2, Save, X } from 'lucide-react';
import { useState } from 'react';

interface NoteDetailProps {
  note: Note | null;
  onClose?: () => void;
}

export function NoteDetail({ note, onClose }: NoteDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note?.title || '');
  const [editContent, setEditContent] = useState(note?.content || '');
  const [editTags, setEditTags] = useState(note?.tags || '');

  const updateMutation = useUpdateNote();
  const deleteMutation = useDeleteNote();

  if (!note) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">Select a note to view details</p>
          <p className="text-sm mt-2">Choose a note from the sidebar to see its details here</p>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this note?')) {
      deleteMutation.mutate(note.id!, {
        onSuccess: () => {
          onClose?.();
        },
      });
    }
  };

  const handleEdit = () => {
    setEditTitle(note.title);
    setEditContent(note.content || '');
    setEditTags(note.tags || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate({
      id: note.id!,
      title: editTitle,
      content: editContent,
      tags: editTags,
    }, {
      onSuccess: () => {
        setIsEditing(false);
      },
    });
  };

  const handleCancel = () => {
    setEditTitle(note.title);
    setEditContent(note.content || '');
    setEditTags(note.tags || '');
    setIsEditing(false);
  };

  const tagsArray = note.tags ? note.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <div className="flex items-start justify-between">
          {isEditing ? (
            <div className="flex-1 space-y-3">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Note title"
                className="font-medium text-2xl"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancel}
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">
                  {note.title}
                </h2>
                {tagsArray.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {tagsArray.map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2 ml-4">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleEdit}
                  disabled={updateMutation.isPending}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Content
              </label>
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Note content (markdown supported)..."
                className="min-h-[400px] font-mono text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Tags
              </label>
              <Input
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                placeholder="Tags (comma-separated)"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {note.content && (
              <div className="prose prose-sm max-w-none">
                <pre className="whitespace-pre-wrap font-mono text-sm bg-muted/50 p-4 rounded-lg">
                  {note.content}
                </pre>
              </div>
            )}
            <Card className="p-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Created:</span>{' '}
                  {note.createdAt?.toLocaleDateString()}
                </div>
                {note.updatedAt && note.updatedAt.getTime() !== note.createdAt?.getTime() && (
                  <div>
                    <span className="text-muted-foreground">Updated:</span>{' '}
                    {note.updatedAt.toLocaleDateString()}
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
