import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { Todo } from "@/lib/types";

// the operations that can change the list of tasks
type Action =
  | { type: "load"; todos: Todo[] }
  | { type: "add"; todo: Todo }
  | { type: "update"; todo: Todo }
  | { type: "remove"; id: string };

// pure function: current list + action = next list
function todosReducer(todos: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "load":
      return action.todos;
    case "add":
      return [...todos, action.todo];
    case "update":
      return todos.map((t) => (t.id === action.todo.id ? action.todo : t));
    case "remove":
      return todos.filter((t) => t.id !== action.id);
  }
}

// what every screen can use from the tasks context
type TodosValue = {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  refreshError: string | null;
  retry: () => void;
  refresh: () => Promise<void>;
  addTodo: (title: string) => Promise<string | null>;
  toggleTodo: (todo: Todo) => Promise<string | null>;
  deleteTodo: (id: string) => Promise<string | null>;
};

// the context itself, null when used outside the provider
const TodosContext = createContext<TodosValue | null>(null);

// provider that holds the tasks of the signed in user
export function TodosProvider({ children }: { children: ReactNode }) {
  const [todos, dispatch] = useReducer(todosReducer, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // first load, and again each time "attempt" changes (retry)
  useEffect(() => {
    // one controller per run, to cancel the request if it is no longer needed
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("created_at", { ascending: true })
        .abortSignal(controller.signal);

      // we cancelled this request ourselves: not an error
      if (controller.signal.aborted) {
        return;
      }

      if (error) {
        setError("Could not load your tasks.");
      } else {
        dispatch({ type: "load", todos: data as Todo[] });
      }
      setLoading(false);
    }

    load();

    // cleanup: cancel this run's request
    return () => {
      controller.abort();
    };
  }, [attempt]);

  // ask the effect to run again
  function retry() {
    setAttempt((n) => n + 1);
  }

  // pull to refresh: keep the list on screen while loading
  async function refresh() {
    setRefreshing(true);
    setRefreshError(null);

    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      setRefreshError("Could not refresh. Showing your previous tasks.");
    } else {
      dispatch({ type: "load", todos: data as Todo[] });
    }
    setRefreshing(false);
  }

  // add a task in Supabase, then in the list
  async function addTodo(title: string) {
    const { data, error } = await supabase
      .from("todos")
      .insert({ title })
      .select()
      .single();

    if (error) {
      return "Could not add the task.";
    }
    dispatch({ type: "add", todo: data as Todo });
    return null;
  }

  // check or uncheck a task, and save the time it was done
  async function toggleTodo(todo: Todo) {
    const done = !todo.done;

    const { data, error } = await supabase
      .from("todos")
      .update({ done: done, done_at: done ? new Date().toISOString() : null })
      .eq("id", todo.id)
      .select()
      .single();

    if (error) {
      return "Could not update the task.";
    }
    dispatch({ type: "update", todo: data as Todo });
    return null;
  }

  // delete a task in Supabase, then in the list
  async function deleteTodo(id: string) {
    const { error } = await supabase.from("todos").delete().eq("id", id);

    if (error) {
      return "Could not delete the task.";
    }
    dispatch({ type: "remove", id: id });
    return null;
  }

  return (
    <TodosContext.Provider
      value={{
        todos,
        loading,
        error,
        refreshing,
        refreshError,
        retry,
        refresh,
        addTodo,
        toggleTodo,
        deleteTodo,
      }}
    >
      {children}
    </TodosContext.Provider>
  );
}

// custom hook to read the tasks context
export function useTodos() {
  const value = useContext(TodosContext);
  if (!value) {
    throw new Error("useTodos must be used inside TodosProvider");
  }
  return value;
}