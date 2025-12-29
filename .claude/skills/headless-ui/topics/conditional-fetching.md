# Conditional Fetching

Prevent over-fetching by allowing hooks to conditionally enable data fetching and behavior. Control when data is fetched using the `enabled` pattern.

**Parent skill**: headless-ui

## Quick Start

### 1. Add Enabled Parameter to Atomic Hooks

```typescript
// src/lib/hooks/use-todos.ts
interface UseTodosOptions {
  /** Enable/disable data fetching (default: true for atomic hooks) */
  enabled?: boolean;
}

export function useTodos(options: UseTodosOptions = {}) {
  const { enabled = true } = options;
  
  // Pass enabled to React Query
  const { data: todos, isLoading, error } = useFetchTodos({ enabled });
  
  // Mutations don't need enabled - they're triggered manually
  const createMutation = useCreateTodo();
  
  return useMemo(() => ({
    data: todos ?? [],
    isLoading,
    error,
    // When disabled: data=[], isLoading=false, error=null
  }), [todos, isLoading, error]);
}
```

### 2. Pass Enabled to React Query

```typescript
// src/lib/query/todos.ts
export function useFetchTodos(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  
  return useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
    enabled, // React Query respects this flag
  });
}
```

### 3. Control Fetching from Consumer

```typescript
// Only fetch when tab is active
const { data } = useTodos({ enabled: activeTab === 'todos' });

// Only fetch when modal is open
const { data } = useTodos({ enabled: isModalOpen });

// Only fetch when user has permission
const { data } = useTodos({ enabled: user.canViewTodos });
```

---

## The Enabled Pattern

### Atomic Hooks: Default to True

Atomic (domain-specific) hooks default `enabled` to `true` because they're typically used in focused contexts:

```typescript
export function useTodos(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options; // Default: fetch immediately
  // ...
}
```

### Aggregate Hooks: Default to False

Aggregate hooks default all sub-hooks to `false` to prevent over-fetching (opt-in pattern):

```typescript
export function useApp(options: UseAppOptions = {}) {
  const { enabled = {} } = options;
  
  // Default: don't fetch anything unless explicitly enabled
  const todos = useTodos({ enabled: enabled.todos ?? false });
  const notes = useNotes({ enabled: enabled.notes ?? false });
  // ...
}
```

### Why Different Defaults?

| Hook Type | Default | Reasoning |
|-----------|---------|-----------|
| Atomic | `true` | Used directly on focused pages; fetch is expected |
| Aggregate | `false` | Composes multiple domains; consumer decides what's needed |

---

## React Query Integration

### Enabled Flag Behavior

When `enabled: false`:
- No network request is made
- `data` is `undefined`
- `isLoading` is `false`
- `error` is `null`
- Query stays in "idle" state

```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['todos'],
  queryFn: fetchTodos,
  enabled: false,
});

// Result: { data: undefined, isLoading: false, error: null }
```

### Mutations Don't Need Enabled

Mutations are triggered manually, so they don't need an `enabled` flag:

```typescript
export function useTodos(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  
  // Query respects enabled
  const { data } = useFetchTodos({ enabled });
  
  // Mutation doesn't need enabled - it's triggered by user action
  const createMutation = useCreateTodo();
  
  // ...
}
```

### Consistent Return Shape

Always return the same shape regardless of enabled state:

```typescript
export function useTodos(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;
  const { data, isLoading, error } = useFetchTodos({ enabled });
  
  return useMemo(() => ({
    // Always return array, even when disabled
    data: data ?? [],
    isLoading,
    error,
  }), [data, isLoading, error]);
}
```

---

## Use Cases

### Cross-Domain Pages

Dashboard that shows todos and notes, but user might only care about one:

```typescript
function DashboardPage() {
  const [activeSection, setActiveSection] = useState<'todos' | 'notes'>('todos');
  
  const { todos, notes } = useApp({
    enabled: {
      todos: activeSection === 'todos',
      notes: activeSection === 'notes',
    }
  });
  
  // Only fetches the active section
}
```

### Performance Optimization

Defer fetching until user interacts:

```typescript
function TodosPage() {
  const [showCompleted, setShowCompleted] = useState(false);
  
  // Active todos always fetched
  const activeTodos = useTodos({ enabled: true });
  
  // Completed todos only fetched when toggled
  const completedTodos = useCompletedTodos({ enabled: showCompleted });
}
```

### Lazy Loading

Load data when component becomes visible:

```typescript
function LazyTodoList() {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    });
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  
  const { data, isLoading } = useTodos({ enabled: isVisible });
  
  return (
    <div ref={ref}>
      {isLoading ? <Skeleton /> : <TodoList todos={data} />}
    </div>
  );
}
```

### Dependent Queries

Fetch only when prerequisite data is available:

```typescript
function UserTodos() {
  const { data: user } = useCurrentUser();
  
  // Only fetch todos after user is loaded
  const { data: todos } = useTodos({
    enabled: !!user?.id,
  });
}
```

---

## Common Patterns

### Boolean Enabled

Simple on/off control:

```typescript
const { data } = useTodos({ enabled: isActive });
```

### Conditional Enabled

Based on state or props:

```typescript
const { data } = useTodos({ enabled: tab === 'todos' && !isMinimized });
```

### Nested Enabled (Aggregate Hooks)

Object-based control for multiple domains:

```typescript
const { todos, notes } = useApp({
  enabled: {
    todos: permissions.canViewTodos,
    notes: permissions.canViewNotes,
  }
});
```

---

## Anti-Patterns

### Don't Conditionally Call Hooks

```typescript
// ❌ Wrong - violates Rules of Hooks
if (shouldFetch) {
  const { data } = useTodos();
}

// ✅ Correct - use enabled parameter
const { data } = useTodos({ enabled: shouldFetch });
```

### Don't Forget Consistent Return Shape

```typescript
// ❌ Wrong - return shape changes based on enabled
export function useTodos({ enabled = true }) {
  if (!enabled) return null; // Inconsistent!
  // ...
}

// ✅ Correct - always return same shape
export function useTodos({ enabled = true }) {
  const { data } = useFetchTodos({ enabled });
  return { data: data ?? [], isLoading: false };
}
```

---

## Related Topics

- [hooks.md](./hooks.md) - Foundation for hooks with enabled support
- [composition.md](./composition.md) - Using enabled in aggregate hooks
- [memoization.md](./memoization.md) - Memoizing hooks with enabled state
