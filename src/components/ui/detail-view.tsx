import { ReactNode } from 'react';

interface DetailViewProps<T> {
  selectedItem: T | null;
  emptyTitle: string;
  emptySubtitle: string;
  isEditing: boolean;
  renderEditView: (item: T) => ReactNode;
  renderView: (item: T) => ReactNode;
}

export function DetailView<T>({
  selectedItem,
  emptyTitle,
  emptySubtitle,
  isEditing,
  renderEditView,
  renderView,
}: DetailViewProps<T>) {
  return (
    <div className="flex-1 flex flex-col">
      {!selectedItem ? (
        <div className="flex h-full items-center justify-center p-8">
          <div className="text-center text-muted-foreground">
            <p className="text-lg font-medium">{emptyTitle}</p>
            <p className="text-sm mt-2">{emptySubtitle}</p>
          </div>
        </div>
      ) : isEditing ? (
        renderEditView(selectedItem)
      ) : (
        renderView(selectedItem)
      )}
    </div>
  );
}
