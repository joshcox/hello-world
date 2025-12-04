import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const dueDateVariants = cva(
  'font-medium',
  {
    variants: {
      variant: {
        default: 'text-xs mt-1',
        detail: 'mt-0',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

interface DueDateProps extends VariantProps<typeof dueDateVariants> {
  dueDate: Date | null | undefined;
  completed?: boolean;
  className?: string;
}

export function DueDate({ 
  dueDate, 
  completed = false, 
  variant = 'default',
  className 
}: DueDateProps) {
  if (!dueDate) return null;

  // Determine due date color
  const getDueDateColor = () => {
    if (completed) return 'text-muted-foreground';
    
    const now = new Date();
    const due = new Date(dueDate);
    const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    // Red if overdue
    if (hoursUntilDue < 0) {
      return 'text-destructive';
    }
    
    // Yellow if impending (within next 24 hours)
    if (hoursUntilDue <= 24) {
      return 'text-yellow-600 dark:text-yellow-500';
    }
    
    return 'text-muted-foreground';
  };

  const formatDueDate = (date: Date, formatType: 'relative' | 'full') => {
    if (formatType === 'full') {
      // Full date and time format for detail view
      return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }

    // Relative format for default/sidebar view
    const now = new Date();
    const due = new Date(date);
    const diffMs = due.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffHours < 0) {
      // Overdue
      const hoursAgo = Math.abs(Math.floor(diffHours));
      if (hoursAgo < 24) {
        return `${hoursAgo}h ago`;
      }
      const daysAgo = Math.floor(Math.abs(diffDays));
      return `${daysAgo}d ago`;
    } else if (diffHours < 24) {
      // Today
      return `Today ${due.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays < 7) {
      // This week
      return due.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    } else {
      // Further out
      return due.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const formatType = variant === 'detail' ? 'full' : 'relative';

  return (
    <p className={cn(dueDateVariants({ variant }), getDueDateColor(), className)}>
      {formatDueDate(dueDate, formatType)}
    </p>
  );
}
