import { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps<T> {
  title: string;
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
  isCreating: boolean;
  items: T[];
  filteredItems: T[];
  renderItem: (item: T) => ReactNode;
  emptyMessage: string;
  emptyHint: string;
  noMatchMessage: string;
  width?: string;
}

export function Sidebar<T>({
  title,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  onCreate,
  isCreating,
  items,
  filteredItems,
  renderItem,
  emptyMessage,
  emptyHint,
  noMatchMessage,
  width = 'w-80',
}: SidebarProps<T>) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={cn(
      'border-r bg-background flex flex-col transition-all duration-200',
      isCollapsed ? 'w-12' : width
    )}>
      {/* Header with search and add button */}
      <div className="border-b p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          {!isCollapsed && <h2 className="text-lg font-semibold">{title}</h2>}
          <div className="flex items-center gap-1">
            {!isCollapsed && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onCreate}
                disabled={isCreating}
                className="h-8 w-8 p-0"
                title={`Create new ${title.toLowerCase().slice(0, -1)}`}
              >
                {isCreating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="h-8 w-8 p-0"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        {!isCollapsed && (
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
        )}
      </div>

      {/* Content */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">{emptyMessage}</p>
              <p className="text-xs mt-1">{emptyHint}</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">{noMatchMessage}</p>
            </div>
          ) : (
            <div className="p-2">
              {filteredItems.map((item) => renderItem(item))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
