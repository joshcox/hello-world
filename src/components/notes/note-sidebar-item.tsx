'use client';

import { Note } from '@/lib/models/note-model';

interface NoteSidebarItemProps {
  note: Note;
  isSelected: boolean;
  onClick: () => void;
}

export function NoteSidebarItem({
  note,
  isSelected,
  onClick,
}: NoteSidebarItemProps) {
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
