# Pure Components

Build components that receive all data and behavior via props. No data fetching, no state management, no side effects—just UI rendering.

**Parent skill**: component-patterns

## Overview

Pure components are the building blocks of the presentation layer. They:
- Receive all data via props
- Receive all behavior via callback props
- Have no direct data fetching or mutations
- May have local UI state (e.g., hover, focus)

## Quick Start

### Basic Pure Component

```typescript
interface TodoItemProps {
  todo: Todo;
  isSelected: boolean;
  onSelect: () => void;
  onToggle: () => void;
}

function TodoItem({ todo, isSelected, onSelect, onToggle }: TodoItemProps) {
  return (
    <li 
      className={isSelected ? 'bg-blue-100' : ''}
      onClick={onSelect}
    >
      <input 
        type="checkbox" 
        checked={todo.completed}
        onChange={onToggle}
      />
      <span className={todo.completed ? 'line-through' : ''}>
        {todo.title}
      </span>
    </li>
  );
}
```

### With Local UI State

Local UI state (hover, focus, animation) is allowed:

```typescript
function TodoItem({ todo, onSelect }: TodoItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <li
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onSelect}
      className={isHovered ? 'bg-gray-50' : ''}
    >
      {todo.title}
      {isHovered && <span className="text-gray-400">Click to select</span>}
    </li>
  );
}
```

---

## Prop Design

### Data Props

Pass the data needed for rendering:

```typescript
interface TodoListProps {
  todos: Todo[];
  selectedId?: string;
  isLoading: boolean;
  error?: Error;
}
```

### Callback Props

Pass functions for user interactions:

```typescript
interface TodoListProps {
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}
```

### State Props

Pass UI state that affects rendering:

```typescript
interface TodoListProps {
  isCreating: boolean;  // Show loading on create button
  isDeleting: string[]; // IDs currently being deleted
}
```

### Naming Conventions

| Type | Pattern | Example |
|------|---------|---------|
| Data | Noun | `todos`, `selectedTodo`, `user` |
| Callback | `on` + Action | `onSelect`, `onCreate`, `onDelete` |
| Boolean state | `is` + State | `isLoading`, `isSelected`, `isDisabled` |
| Pending state | `is` + Action + `ing` | `isCreating`, `isSaving` |

---

## Composition Patterns

### List + Item

```typescript
interface TodoListProps {
  todos: Todo[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

function TodoList({ todos, selectedId, onSelect }: TodoListProps) {
  return (
    <ul>
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isSelected={todo.id === selectedId}
          onSelect={() => onSelect(todo.id)}
        />
      ))}
    </ul>
  );
}
```

### Layout + Content

```typescript
interface PageLayoutProps {
  sidebar: React.ReactNode;
  main: React.ReactNode;
  header?: React.ReactNode;
}

function PageLayout({ sidebar, main, header }: PageLayoutProps) {
  return (
    <div className="flex h-screen">
      {header && <header className="h-16">{header}</header>}
      <aside className="w-64">{sidebar}</aside>
      <main className="flex-1">{main}</main>
    </div>
  );
}
```

### Render Props

```typescript
interface TodoListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyMessage?: string;
}

function List<T>({ items, renderItem, emptyMessage }: TodoListProps<T>) {
  if (items.length === 0) {
    return <p>{emptyMessage ?? 'No items'}</p>;
  }
  
  return <ul>{items.map((item, i) => renderItem(item, i))}</ul>;
}
```

---

## Loading and Error States

### Loading State

```typescript
interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
}

function TodoList({ todos, isLoading }: TodoListProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }
  
  return (
    <ul>
      {todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}
    </ul>
  );
}
```

### Error State

```typescript
interface TodoListProps {
  todos: Todo[];
  error?: Error;
  onRetry: () => void;
}

function TodoList({ todos, error, onRetry }: TodoListProps) {
  if (error) {
    return (
      <div className="text-red-500">
        <p>Failed to load todos: {error.message}</p>
        <button onClick={onRetry}>Retry</button>
      </div>
    );
  }
  
  return <ul>{todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}</ul>;
}
```

### Empty State

```typescript
interface TodoListProps {
  todos: Todo[];
  onCreate: () => void;
}

function TodoList({ todos, onCreate }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No todos yet</p>
        <button onClick={onCreate}>Create your first todo</button>
      </div>
    );
  }
  
  return <ul>{todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}</ul>;
}
```

---

## What Belongs in Pure Components

### ✅ Allowed

- Props-based rendering
- Local UI state (hover, focus, open/closed)
- Event handlers that call callback props
- Conditional rendering based on props
- CSS classes and styling
- Refs for DOM access

### ❌ Not Allowed

- Data fetching (useQuery, fetch)
- Mutations (useMutation, server actions)
- Global state access (useContext for data)
- URL/routing logic (useRouter, useSearchParams)
- Side effects that affect external state

---

## File Organization

```
src/components/
  ui/                    # Generic UI components
    button.tsx
    input.tsx
    card.tsx
  todos/                 # Domain-specific components
    todo-item.tsx
    todo-list.tsx
    todo-form.tsx
  notes/                 # Another domain
    note-item.tsx
    note-list.tsx
```

---

## Testing Pure Components

Pure components are easy to test because they're just functions of props:

```typescript
import { render, screen, fireEvent } from '@testing-library/react';

describe('TodoItem', () => {
  const mockTodo = { id: '1', title: 'Test', completed: false };
  
  it('renders todo title', () => {
    render(<TodoItem todo={mockTodo} onSelect={jest.fn()} />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
  
  it('calls onSelect when clicked', () => {
    const onSelect = jest.fn();
    render(<TodoItem todo={mockTodo} onSelect={onSelect} />);
    
    fireEvent.click(screen.getByText('Test'));
    
    expect(onSelect).toHaveBeenCalled();
  });
  
  it('shows completed styling when completed', () => {
    const completedTodo = { ...mockTodo, completed: true };
    render(<TodoItem todo={completedTodo} onSelect={jest.fn()} />);
    
    expect(screen.getByText('Test')).toHaveClass('line-through');
  });
});
```

---

## Related Topics

- [variants.md](./variants.md) - Building variant components
- [containers.md](./containers.md) - Connecting data to pure components
