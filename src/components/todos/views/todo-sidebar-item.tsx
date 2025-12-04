import { Todo } from '@/lib/models/todo-model';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DueDate } from '@/components/ui/due-date';

interface TodoSidebarItemProps {
  todo: Todo;
  isSelected: boolean;
  onClick: () => void;
  onToggle: () => void;
}

export function TodoSidebarItem({
  todo,
  isSelected,
  onClick,
  onToggle,
}: TodoSidebarItemProps) {
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggle();
  };

  return (
    <Card
      className={`p-3 mb-2 cursor-pointer transition-colors ${
        isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-accent'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={onToggle}
          onClick={handleToggle}
          className="mt-0.5"
        />
        <div className="flex-1 min-w-0">
          <h3
            className={`text-sm font-medium truncate ${
              todo.completed ? 'line-through text-muted-foreground' : ''
            }`}
          >
            {todo.title}
          </h3>
          {todo.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {todo.description}
            </p>
          )}
          <DueDate dueDate={todo.dueDate} completed={todo.completed} />
        </div>
      </div>
    </Card>
  );
}
