'use client';

import { Note as NoteModel } from '@/lib/models/note-model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Maximize2 } from 'lucide-react';
import dynamic from 'next/dynamic';

const CherryPreview = dynamic(
  () => import('@/components/markdown/cherry-preview').then((mod) => mod.CherryPreview),
  { ssr: false, loading: () => <div className="h-20 animate-pulse bg-muted/20 rounded" /> }
);

const ZenEditor = dynamic(
  () => import('@/components/markdown/zen-editor').then((mod) => mod.ZenEditor),
  { ssr: false, loading: () => <div className="fixed inset-0 bg-background z-50" /> }
);

// Sidebar Variant
interface SidebarNoteProps {
  variant: 'sidebar';
  note: NoteModel;
  isSelected: boolean;
  onClick: () => void;
}

function SidebarNote({
  note,
  isSelected,
  onClick,
}: SidebarNoteProps) {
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

// View Variant
interface ViewNoteProps {
  variant: 'view';
  note: NoteModel;
  onEdit: () => void;
  onDelete: () => void;
  isPending: {
    update: boolean;
    delete: boolean;
  };
}

function ViewNote({
  note,
  onEdit,
  onDelete,
  isPending,
}: ViewNoteProps) {
  const tagsArray = note.tags ? note.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <div className="flex items-start justify-between">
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
              onClick={onEdit}
              disabled={isPending.update}
              title="Edit in zen mode"
            >
              <Maximize2 className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDelete}
              disabled={isPending.delete}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {note.content && <CherryPreview content={note.content} />}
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
      </div>
    </div>
  );
}

// Edit Variant
interface EditNoteProps {
  variant: 'edit';
  note: NoteModel;
  editValues: {
    title: string;
    content: string;
    tags: string;
  };
  onSave: (values: { title: string; content: string; tags: string }) => void;
  onCancel: () => void;
  isPending: {
    update: boolean;
  };
}

function EditNote({
  note,
  editValues,
  onSave,
  onCancel,
  isPending,
}: EditNoteProps) {
  return (
    <ZenEditor
      title={editValues.title}
      content={editValues.content}
      tags={editValues.tags}
      onSave={onSave}
      onCancel={onCancel}
      isSaving={isPending.update}
    />
  );
}

// Discriminated union type
export type NoteProps =
  | SidebarNoteProps
  | ViewNoteProps
  | EditNoteProps;

// Main component that dispatches based on variant
export function Note(props: NoteProps) {
  switch (props.variant) {
    case 'sidebar':
      return <SidebarNote {...props} />;
    case 'view':
      return <ViewNote {...props} />;
    case 'edit':
      return <EditNote {...props} />;
  }
}
