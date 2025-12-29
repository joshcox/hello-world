# Hook Composition

Compose multiple atomic headless UI hooks into aggregate hooks that provide unified APIs for cross-domain pages.

**Parent skill**: headless-ui

## Quick Start

### 1. Define Atomic Hooks

Atomic hooks handle a single domain's concerns:

```typescript
// src/lib/hooks/use-todos.ts
export function useTodos(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  
  const { data: todos, isLoading } = useFetchTodos({ enabled });
  const createMutation = useCreateTodo();
  
  const handleCreate = useCallback(async (title: string) => {
    return createMutation.mutateAsync({ title });
  }, [createMutation]);
  
  return useMemo(() => ({
    data: todos ?? [],
    isLoading,
    actions: { create: handleCreate },
    isPending: { create: createMutation.isPending },
  }), [todos, isLoading, handleCreate, createMutation.isPending]);
}

// src/lib/hooks/use-notes.ts
export function useNotes(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  
  const { data: notes, isLoading } = useFetchNotes({ enabled });
  const createMutation = useCreateNote();
  
  const handleCreate = useCallback(async (title: string) => {
    return createMutation.mutateAsync({ title });
  }, [createMutation]);
  
  return useMemo(() => ({
    data: notes ?? [],
    isLoading,
    actions: { create: handleCreate },
    isPending: { create: createMutation.isPending },
  }), [notes, isLoading, handleCreate, createMutation.isPending]);
}
```

### 2. Create Aggregate Hook

Compose atomic hooks with an `enabled` options object:

```typescript
// src/lib/hooks/use-app.ts
import { useTodos } from './use-todos';
import { useNotes } from './use-notes';

interface UseAppOptions {
  enabled?: {
    todos?: boolean;
    notes?: boolean;
  };
}

export function useApp(options: UseAppOptions = {}) {
  const { enabled = {} } = options;
  
  // Default all sub-hooks to false (opt-in pattern)
  const todos = useTodos({ enabled: enabled.todos ?? false });
  const notes = useNotes({ enabled: enabled.notes ?? false });
  
  return useMemo(() => ({
    todos,
    notes,
  }), [todos, notes]);
}
```

### 3. Consume in Page

Access composed hooks via namespaced return object:

```typescript
// src/app/dashboard/page.tsx
'use client';

import { useApp } from '@/lib/hooks/use-app';

export default function DashboardPage() {
  const { todos, notes } = useApp({
    enabled: { todos: true, notes: true }
  });

  return (
    <div>
      <section>
        <h2>Recent Todos ({todos.data.length})</h2>
        {todos.isLoading ? (
          <p>Loading todos...</p>
        ) : (
          <ul>
            {todos.data.slice(0, 5).map(todo => (
              <li key={todo.id}>{todo.title}</li>
            ))}
          </ul>
        )}
      </section>
      
      <section>
        <h2>Recent Notes ({notes.data.length})</h2>
        {notes.isLoading ? (
          <p>Loading notes...</p>
        ) : (
          <ul>
            {notes.data.slice(0, 5).map(note => (
              <li key={note.id}>{note.title}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
```

---

## The Enabled Options Pattern

### Opt-In Defaults

Aggregate hooks default all sub-hooks to `false` to prevent over-fetching:

```typescript
export function useApp(options: UseAppOptions = {}) {
  const { enabled = {} } = options;
  
  // ✅ Opt-in: only fetch what's explicitly enabled
  const todos = useTodos({ enabled: enabled.todos ?? false });
  const notes = useNotes({ enabled: enabled.notes ?? false });
  
  // ...
}
```

### Consumer Controls Activation

Pages explicitly enable what they need:

```typescript
// Dashboard needs both
const { todos, notes } = useApp({ enabled: { todos: true, notes: true } });

// Todos page only needs todos
const { todos } = useApp({ enabled: { todos: true } });

// Notes page only needs notes  
const { notes } = useApp({ enabled: { notes: true } });
```

### Nested Enabled Objects

For complex compositions, nest the enabled structure:

```typescript
interface UseAppOptions {
  enabled?: {
    todos?: boolean;
    notes?: boolean;
    settings?: {
      user?: boolean;
      preferences?: boolean;
    };
  };
}
```

---

## Namespaced Return Objects

### Structure by Domain

Return composed hooks in a namespaced object:

```typescript
return {
  todos: {
    data: todos.data,
    isLoading: todos.isLoading,
    actions: todos.actions,
    isPending: todos.isPending,
  },
  notes: {
    data: notes.data,
    isLoading: notes.isLoading,
    actions: notes.actions,
    isPending: notes.isPending,
  },
};
```

### Consistent Shape

Each namespace should have a consistent shape:

```typescript
interface DomainNamespace<T> {
  data: T[];
  isLoading: boolean;
  error: Error | null;
  actions: {
    create: (values: Partial<T>) => Promise<T>;
    update: (id: string, values: Partial<T>) => Promise<void>;
    delete: (id: string) => Promise<void>;
  };
  isPending: {
    create: boolean;
    update: boolean;
    delete: boolean;
  };
}
```

---

## Atomic vs Aggregate Hooks

| Aspect | Atomic Hook | Aggregate Hook |
|--------|-------------|----------------|
| **Scope** | Single domain | Multiple domains |
| **Location** | `use-{domain}.ts` | `use-app.ts` or `use-{page}.ts` |
| **Default enabled** | `true` | `false` (opt-in) |
| **Return shape** | Flat object | Namespaced object |
| **Dependencies** | Query hooks, mutations | Other atomic hooks |

---

## When to Use Composition

### Use Aggregate Hooks When:
- Page spans multiple domains (dashboard, overview)
- Reducing prop drilling across domain boundaries
- Centralizing cross-domain state coordination
- Building reusable page-level APIs

### Keep Atomic Hooks When:
- Page focuses on single domain
- Hook is reused across multiple aggregate hooks
- Simpler mental model is preferred
- No cross-domain coordination needed

---

## Related Topics

- [hooks.md](./hooks.md) - Foundation for atomic hooks
- [conditional-fetching.md](./conditional-fetching.md) - The `enabled` pattern in depth
- [memoization.md](./memoization.md) - Memoizing composed return objects
