import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Category, Pagination, Todo } from "./types";

interface TodoContextValue {
  todos: Todo[];
  categories: Category[];
  loading: boolean;
  search: string;
  setSearch: (value: string) => void;
  page: number;
  setPage: (value: number) => void;
  pagination: Pagination;
  fetchTodos: () => Promise<void>;
  fetchCategories: () => Promise<void>;
}

const defaultPagination: Pagination = { current_page: 1, per_page: 10, total: 0, total_pages: 1 };
const TodoContext = createContext<TodoContextValue | undefined>(undefined);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>(defaultPagination);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/todos", { params: { page, limit: 10, search } });
      setTodos(res.data.data);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchCategories = useCallback(async () => {
    const res = await api.get("/categories");
    setCategories(res.data.data);
  }, []);

  useEffect(() => {
    void fetchTodos();
  }, [fetchTodos]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const value = useMemo(
    () => ({ todos, categories, loading, search, setSearch, page, setPage, pagination, fetchTodos, fetchCategories }),
    [todos, categories, loading, search, page, pagination, fetchTodos, fetchCategories]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodoContext() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error("useTodoContext must be used inside TodoProvider");
  return ctx;
}

