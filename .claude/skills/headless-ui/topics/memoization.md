# Hook Memoization

Properly memoize return values and callbacks in headless UI hooks to ensure stable references and prevent unnecessary re-renders.

**Parent skill**: headless-ui

## Quick Start

### 1. Memoize the Return Object

Always wrap the return object in `useMemo`:

```typescript
export function useTodos() {
  const { data: todos } = useFetchTodos();
  const [searchQuery, setSearchQuery] = useState('');
  
  // ✅ Memoize return object
  return useMemo(() => ({
    todos: todos ?? [],
    searchQuery,
    setSearchQuery,
  }), [todos, searchQuery]);
}
```

### 2. Memoize Returned Functions

Wrap functions with `useCallback` if they're returned from the hook:

```typescript
export function useTodos() {
  const createMutation = useCreateTodo();
  const router = useRouter();
  
  // ✅ Memoize returned function
  const handleCreate = useCallback(async (title: string) => {
    const todo = await createMutation.mutateAsync({ title });
    router.push(`/todos/${todo.id}`);
  }, [createMutation, router]);
  
  return useMemo(() => ({
    handleCreate,
  }), [handleCreate]);
}
```

### 3. Memoize Computed Values

Wrap expensive computations in `useMemo`:

```typescript
export function useTodos() {
  const { data: todos } = useFetchTodos();
  const [searchQuery, setSearchQuery] = useState('');
  
  // ✅ Memoize computed value
  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    if (!searchQuery) return todos;
    return todos.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [todos, searchQuery]);
  
  return useMemo(() => ({
    filteredTodos,
  }), [filteredTodos]);
}
```

---

## What to Memoize

### Always Memoize

| What | Why | How |
|------|-----|-----|
| Return object | New object reference on every render | `useMemo(() => ({...}), [deps])` |
| Returned functions | Passed as props to children | `useCallback(() => {...}, [deps])` |
| Computed values | Expensive to recompute | `useMemo(() => compute(), [deps])` |

### Don't Memoize

| What | Why |
|------|-----|
| `setState` from `useState` | Already stable reference |
| React Query mutations | Already stable reference |
| `router.push` from Next.js | Already stable reference |
| Internal-only functions | Not passed to children |
| Simple property access | No computation overhead |

---

## Return Object Memoization

### Basic Pattern

```typescript
export function useTodos() {
  const { data: todos, isLoading } = useFetchTodos();
  const [searchQuery, setSearchQuery] = useState('');
  const createMutation = useCreateTodo();
  
  const handleCreate = useCallback(async () => {
    await createMutation.mutateAsync({ title: 'New Todo' });
  }, [createMutation]);
  
  // Memoize the entire return object
  return useMemo(() => ({
    todos: todos ?? [],
    isLoading,
    searchQuery,
    setSearchQuery, // stable from useState
    handleCreate,
    isPending: createMutation.isPending,
  }), [
    todos,
    isLoading,
    searchQuery,
    // setSearchQuery omitted - stable reference
    handleCreate,
    createMutation.isPending,
  ]);
}
```

### Why It Matters

Without memoization, every render creates a new object:

```typescript
// ❌ New object reference every render
return {
  todos,
  handleCreate,
};

// Consumer re-renders even if todos/handleCreate haven't changed
const { todos, handleCreate } = useTodos();
```

With memoization, the object reference is stable:

```typescript
// ✅ Same object reference if deps unchanged
return useMemo(() => ({
  todos,
  handleCreate,
}), [todos, handleCreate]);

// Consumer only re-renders when deps actually change
```

---

## Function Memoization

### When to Use useCallback

Use `useCallback` for functions that are:
1. **Returned from hooks** (passed as props)
2. **Used in dependency arrays** (effects, other memos)
3. **Expensive to recreate** (rare)

```typescript
// ✅ Returned from hook - needs useCallback
const handleCreate = useCallback(async () => {
  await createMutation.mutateAsync({ title: 'New Todo' });
}, [createMutation]);

// ✅ Used in dependency array - needs useCallback
const handleSelect = useCallback((id: string) => {
  router.push(`/todos/${id}`);
}, [router]);

useEffect(() => {
  // handleSelect is a dependency
}, [handleSelect]);
```

### When NOT to Use useCallback

```typescript
// ❌ Internal function, not returned
function formatDate(date: Date) {
  return date.toLocaleDateString();
}

// ❌ Simple inline handler in JSX (not returned from hook)
<button onClick={() => setCount(c => c + 1)}>

// ❌ setState is already stable
setSearchQuery // from useState - don't wrap
```

---

## Dependency Management

### Include All Dependencies

```typescript
const handleSave = useCallback(async (values: Values) => {
  // Uses: selectedId, updateMutation, router
  await updateMutation.mutateAsync({ id: selectedId, ...values });
  router.push(`/todos/${selectedId}`);
}, [selectedId, updateMutation, router]); // ✅ All deps included
```

### Stable References (Safe to Include)

These are stable and safe to include directly:

```typescript
// From useState
const [value, setValue] = useState('');
// setValue is stable - safe in deps

// From React Query
const mutation = useCreateTodo();
// mutation is stable - safe in deps

// From Next.js router
const router = useRouter();
// router is stable - safe in deps
```

### Chained Dependencies

If a function depends on another memoized function, include it:

```typescript
const handleCreate = useCallback(async () => {
  const todo = await createMutation.mutateAsync({ title: 'New' });
  handleSelect(todo.id); // depends on handleSelect
}, [createMutation, handleSelect]); // ✅ Include handleSelect
```

---

## Computed Values

### Filter/Sort Operations

```typescript
const filteredTodos = useMemo(() => {
  if (!todos) return [];
  return todos.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
}, [todos, searchQuery]);

const sortedTodos = useMemo(() => {
  return [...filteredTodos].sort((a, b) => 
    a.createdAt.localeCompare(b.createdAt)
  );
}, [filteredTodos]);
```

### Derived State

```typescript
const selectedTodo = useMemo(() => {
  if (!selectedId || !todos) return null;
  return todos.find(t => t.id === selectedId) ?? null;
}, [selectedId, todos]);

const hasSelection = useMemo(() => selectedTodo !== null, [selectedTodo]);
```

### Aggregations

```typescript
const stats = useMemo(() => ({
  total: todos.length,
  completed: todos.filter(t => t.completed).length,
  pending: todos.filter(t => !t.completed).length,
}), [todos]);
```

---

## Performance Considerations

### Memoization Has Overhead

`useMemo` and `useCallback` have a cost:
- Storing the memoized value
- Comparing dependencies on each render

Only memoize when there's a clear benefit.

### Signs You Need Memoization

- Child components re-render unnecessarily
- Effects run too often
- Expensive computations repeat
- React DevTools shows "wasted renders"

### Signs You're Over-Memoizing

- Every function is wrapped in `useCallback`
- Simple values are wrapped in `useMemo`
- Dependencies change frequently anyway
- Code is harder to read for no benefit

---

## Complete Example

```typescript
export function useTodosPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Data fetching
  const { data: todos, isLoading } = useFetchTodos();
  const createMutation = useCreateTodo();
  const updateMutation = useUpdateTodo();
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  
  // URL state
  const selectedId = searchParams.get('id');
  
  // Computed values (memoized)
  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    if (!searchQuery) return todos;
    return todos.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [todos, searchQuery]);
  
  const selectedTodo = useMemo(() => {
    if (!selectedId || !todos) return null;
    return todos.find(t => t.id === selectedId) ?? null;
  }, [selectedId, todos]);
  
  // Actions (memoized)
  const handleCreate = useCallback(async () => {
    const todo = await createMutation.mutateAsync({ title: 'New Todo' });
    router.push(`/todos?id=${todo.id}`);
  }, [createMutation, router]);
  
  const handleSelect = useCallback((id: string) => {
    router.push(`/todos?id=${id}`);
  }, [router]);
  
  const handleSave = useCallback(async (values: { title: string }) => {
    if (!selectedId) return;
    await updateMutation.mutateAsync({ id: selectedId, ...values });
  }, [selectedId, updateMutation]);
  
  // Return object (memoized)
  return useMemo(() => ({
    // Data
    todos: todos ?? [],
    filteredTodos,
    selectedTodo,
    // State
    searchQuery,
    setSearchQuery, // stable - no need to include in deps
    isLoading,
    // Actions
    handleCreate,
    handleSelect,
    handleSave,
    // Pending
    isPending: {
      create: createMutation.isPending,
      update: updateMutation.isPending,
    },
  }), [
    todos,
    filteredTodos,
    selectedTodo,
    searchQuery,
    isLoading,
    handleCreate,
    handleSelect,
    handleSave,
    createMutation.isPending,
    updateMutation.isPending,
  ]);
}
```

---

## Related Topics

- [hooks.md](./hooks.md) - Foundation for hooks that need memoization
- [composition.md](./composition.md) - Memoizing aggregate hook returns
- [conditional-fetching.md](./conditional-fetching.md) - Memoization with enabled state
