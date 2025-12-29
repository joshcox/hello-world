# Container Components

Connect data sources to pure components. Containers handle data retrieval, orchestration, and pass everything down as props.

**Parent skill**: component-patterns

## Overview

Container components are the bridge between the data layer and the presentation layer. They:
- Use hooks to fetch data and manage state
- Pass data and callbacks to pure components
- Handle orchestration logic
- Live in `src/app/` (pages are always containers)

## Quick Start

### Basic Container

```typescript
// src/app/todos/page.tsx
'use client';

import { useTodosPage } from '@/lib/hooks/use-todos-page';
import { TodoList } from '@/components/todos/todo-list';
import { TodoDetail } from '@/components/todos/todo-detail';

export default function TodosPage() {
  const {
    todos,
    selectedTodo,
    isLoading,
    error,
    handleSelect,
    handleCreate,
    handleSave,
    handleDelete,
    isPending,
  } = useTodosPage();

  return (
    <div className="flex">
      <TodoList
        todos={todos}
        selectedId={selectedTodo?.id}
        isLoading={isLoading}
        error={error}
        onSelect={handleSelect}
        onCreate={handleCreate}
        isCreating={isPending.create}
      />
      {selectedTodo && (
        <TodoDetail
          todo={selectedTodo}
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

## Container Responsibilities

### Data Retrieval

Containers use hooks to get data:

```typescript
function TodosPage() {
  const { todos, isLoading, error } = useTodosPage();
  // ...
}
```

### Orchestration

Containers compose multiple components:

```typescript
function TodosPage() {
  const { todos, selectedTodo } = useTodosPage();
  
  return (
    <Layout>
      <Sidebar todos={todos} />
      {selectedTodo && <Detail todo={selectedTodo} />}
    </Layout>
  );
}
```

### Prop Mapping

Containers map hook returns to component props:

```typescript
function TodosPage() {
  const { handleSelect, isPending } = useTodosPage();
  
  return (
    <TodoList
      onSelect={handleSelect}        // Map action
      isCreating={isPending.create}  // Map pending state
    />
  );
}
```

---

## When to Use Containers

### Pages Are Always Containers

Every page in `src/app/` is a container:

```typescript
// src/app/todos/page.tsx - Container
export default function TodosPage() {
  const data = useTodosPage();
  return <TodoList {...data} />;
}

// src/app/notes/page.tsx - Container
export default function NotesPage() {
  const data = useNotesPage();
  return <NoteList {...data} />;
}
```

### Deeply Nested Components

When prop drilling becomes painful:

```typescript
// ❌ Prop drilling through many levels
function App() {
  const data = useData();
  return <Layout data={data}><Sidebar data={data}><List data={data} /></Sidebar></Layout>;
}

// ✅ Container at the right level
function TodosSection() {
  const { todos, handleSelect } = useTodos();
  return <TodoList todos={todos} onSelect={handleSelect} />;
}
```

### Cross-Cutting Concerns

When a component needs data from multiple sources:

```typescript
function DashboardPage() {
  const { todos, notes } = useApp({
    enabled: { todos: true, notes: true }
  });
  
  return (
    <Dashboard>
      <TodoSummary todos={todos.data} />
      <NoteSummary notes={notes.data} />
    </Dashboard>
  );
}
```

---

## Container vs Pure Component

| Aspect | Container | Pure Component |
|--------|-----------|----------------|
| **Data access** | Uses hooks | Props only |
| **Location** | `src/app/` | `src/components/` |
| **Reusability** | Page-specific | Highly reusable |
| **Testing** | Integration tests | Unit tests |
| **State** | Application state | Local UI state only |

---

## Patterns

### Single Hook Pattern

One hook provides everything:

```typescript
function TodosPage() {
  const pageData = useTodosPage();
  
  return (
    <TodoList
      todos={pageData.todos}
      onSelect={pageData.handleSelect}
      // ...
    />
  );
}
```

### Multiple Hooks Pattern

Combine multiple hooks when needed:

```typescript
function TodosPage() {
  const { todos, handleSelect } = useTodos();
  const { user } = useUser();
  const { theme } = useTheme();
  
  return (
    <TodoList
      todos={todos}
      onSelect={handleSelect}
      userName={user.name}
      theme={theme}
    />
  );
}
```

### Conditional Rendering

Handle loading/error states in container:

```typescript
function TodosPage() {
  const { todos, isLoading, error } = useTodosPage();
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  
  return <TodoList todos={todos} />;
}
```

Or pass states to pure component:

```typescript
function TodosPage() {
  const { todos, isLoading, error, onRetry } = useTodosPage();
  
  return (
    <TodoList
      todos={todos}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
    />
  );
}
```

---

## Avoiding Prop Drilling

### Problem: Deep Prop Passing

```typescript
// ❌ Props passed through many levels
function App() {
  const { user, handleLogout } = useAuth();
  
  return (
    <Layout user={user} onLogout={handleLogout}>
      <Sidebar user={user}>
        <UserMenu user={user} onLogout={handleLogout} />
      </Sidebar>
    </Layout>
  );
}
```

### Solution 1: Container at Right Level

```typescript
// ✅ Container closer to where data is needed
function UserMenuContainer() {
  const { user, handleLogout } = useAuth();
  return <UserMenu user={user} onLogout={handleLogout} />;
}

function App() {
  return (
    <Layout>
      <Sidebar>
        <UserMenuContainer />
      </Sidebar>
    </Layout>
  );
}
```

### Solution 2: Composition

```typescript
// ✅ Pass components as children
function Layout({ children }: { children: React.ReactNode }) {
  return <div className="layout">{children}</div>;
}

function App() {
  const { user, handleLogout } = useAuth();
  
  return (
    <Layout>
      <Sidebar>
        <UserMenu user={user} onLogout={handleLogout} />
      </Sidebar>
    </Layout>
  );
}
```

---

## File Organization

```
src/
  app/                      # Containers (pages)
    todos/
      page.tsx              # TodosPage container
      [id]/
        page.tsx            # TodoDetailPage container
    notes/
      page.tsx              # NotesPage container
  
  components/               # Pure components
    todos/
      todo-list.tsx
      todo-item.tsx
    notes/
      note-list.tsx
  
  lib/
    hooks/                  # Presenter hooks
      use-todos-page.ts
      use-notes-page.ts
```

---

## Related Topics

- [pure-components.md](./pure-components.md) - Building the components containers use
- [variants.md](./variants.md) - Variant components in containers
