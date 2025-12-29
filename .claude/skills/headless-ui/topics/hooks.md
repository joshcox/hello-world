# Presenter Hooks

Create presenter hooks that encapsulate all application concerns (data fetching, state, routing, mutations) without any UI rendering logic.

**Parent skill**: headless-ui

## Quick Start

### 1. Create a Presenter Hook

Presenter hooks live in `src/lib/hooks/use-{domain}-page.ts`:

```typescript
// src/lib/hooks/use-todos-page.ts
import { useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFetchTodos, useCreateTodo, useUpdateTodo, useDeleteTodo } from '@/lib/query/todos';

export function useTodosPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Data fetching
  const { data: todos, isLoading, error } = useFetchTodos();
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  
  // URL state
  const selectedId = searchParams.get('id');
  const isEditing = searchParams.get('mode') === 'edit';
  
  // Mutations
  const createMutation = useCreateTodo();
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  
  // Computed values
  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    if (!searchQuery) return todos;
    return todos.filter(todo => 
      todo.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [todos, searchQuery]);
  
  const selectedTodo = useMemo(() => {
    if (!selectedId || !todos) return null;
    return todos.find(todo => todo.id === selectedId) ?? null;
  }, [selectedId, todos]);
  
  // Actions
  const handleCreate = useCallback(async () => {
    const newTodo = await createMutation.mutateAsync({ title: 'New Todo' });
    router.push(`/todos?id=${newTodo.id}&mode=edit`);
  }, [createMutation, router]);
  
  const handleSelect = useCallback((id: string) => {
    router.push(`/todos?id=${id}`);
  }, [router]);
  
  const handleSave = useCallback(async (values: { title: string; completed: boolean }) => {
    if (!selectedId) return;
    await updateMutation.mutateAsync({ id: selectedId, ...values });
    router.push(`/todos?id=${selectedId}`);
  }, [selectedId, updateMutation, router]);
  
  const handleDelete = useCallback(async () => {
    if (!selectedId) return;
    await deleteMutation.mutateAsync(selectedId);
    router.push('/todos');
  }, [selectedId, deleteMutation, router]);
  
  // Return structured object
  return useMemo(() => ({
    // Data
    todos: todos ?? [],
    filteredTodos,
    selectedTodo,
    
    // State
    searchQuery,
    setSearchQuery,
    isEditing,
    isLoading,
    error,
    
    // Actions
    handleCreate,
    handleSelect,
    handleSave,
    handleDelete,
    
    // Pending states
    isPending: {
      create: createMutation.isPending,
      update: updateMutation.isPending,
      delete: deleteMutation.isPending,
    },
  }), [
    todos, filteredTodos, selectedTodo,
    searchQuery, isEditing, isLoading, error,
    handleCreate, handleSelect, handleSave, handleDelete,
    createMutation.isPending, updateMutation.isPending, deleteMutation.isPending,
  ]);
}
```

### 2. Consume in Page Component

The page becomes a pure presenter that maps hook outputs to UI:

```typescript
// src/app/todos/page.tsx
'use client';

import { useTodosPage } from '@/lib/hooks/use-todos-page';
import { TodoSidebar } from '@/components/todos/todo-sidebar';
import { TodoDetail } from '@/components/todos/todo-detail';

export default function TodosPage() {
  const {
    filteredTodos,
    selectedTodo,
    searchQuery,
    setSearchQuery,
    isEditing,
    handleCreate,
    handleSelect,
    handleSave,
    handleDelete,
    isPending,
  } = useTodosPage();

  return (
    <div className="flex">
      <TodoSidebar
        todos={filteredTodos}
        selectedId={selectedTodo?.id}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelect={handleSelect}
        onCreate={handleCreate}
        isCreating={isPending.create}
      />
      {selectedTodo && (
        <TodoDetail
          todo={selectedTodo}
          isEditing={isEditing}
          onSave={handleSave}
          onDelete={handleDelete}
          isSaving={isPending.update}
          isDeleting={isPending.delete}
        />
      )}
    </div>
  );
}
```

---

## Return Object Structure

Organize the return object into clear sections:

| Section | Contents | Example |
|---------|----------|---------|
| **Data** | Fetched data, computed/derived values | `todos`, `filteredTodos`, `selectedTodo` |
| **State** | Local state, URL state, loading/error | `searchQuery`, `isEditing`, `isLoading`, `error` |
| **Actions** | Async callbacks for mutations/navigation | `handleCreate`, `handleSave`, `handleDelete` |
| **Pending** | Loading states for each mutation | `isPending.create`, `isPending.update` |

---

## Hook Responsibilities

A presenter hook handles these concerns:

### Data Fetching
- React Query hooks for server data
- Server actions for mutations

```typescript
const { data: todos } = useFetchTodos();
const createMutation = useCreateTodo();
```

### State Management
- Local state (`useState`)
- URL state (`useSearchParams`)

```typescript
const [searchQuery, setSearchQuery] = useState('');
const selectedId = searchParams.get('id');
```

### Routing Orchestration
- URL updates via `router.push()`
- Navigation after mutations

```typescript
const handleSelect = useCallback((id: string) => {
  router.push(`/todos?id=${id}`);
}, [router]);
```

### Mutation Handlers
- Async callbacks wrapping mutations
- Navigation after success

```typescript
const handleCreate = useCallback(async () => {
  const newTodo = await createMutation.mutateAsync({ title: 'New Todo' });
  router.push(`/todos?id=${newTodo.id}`);
}, [createMutation, router]);
```

### Computed Values
- Filtered/sorted lists
- Selected items from URL state

```typescript
const filteredTodos = useMemo(() => {
  return todos?.filter(t => t.title.includes(searchQuery)) ?? [];
}, [todos, searchQuery]);
```

---

## API Design Principles

### Actions are Promise-Based
Return promises for async operations so consumers can handle completion:

```typescript
const handleSave = useCallback(async (values: Values) => {
  await updateMutation.mutateAsync(values);
  router.push('/todos');
}, [updateMutation, router]);
```

### No UI Concerns
The hook is purely behavioral - no JSX, no styling, no layout decisions:

```typescript
// ❌ Wrong - UI concern in hook
const buttonText = isLoading ? 'Loading...' : 'Save';

// ✅ Correct - return state, let UI decide
return { isLoading, isPending: { save: saveMutation.isPending } };
```

### Stable References
Memoize the return object and callbacks to prevent unnecessary re-renders:

```typescript
return useMemo(() => ({
  todos,
  handleCreate,
  // ...
}), [todos, handleCreate]);
```

---

## Related Topics

- [composition.md](./composition.md) - Compose multiple atomic hooks into aggregate hooks
- [conditional-fetching.md](./conditional-fetching.md) - Control when hooks fetch data
- [memoization.md](./memoization.md) - Proper memoization patterns for hooks

---

## File Templates

See `../templates/presenter-hook.ts` for a complete template.
