export type Priority = "high" | "medium" | "low";

export interface Category {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

export interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  category_id: number | null;
  priority: Priority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  category?: Category;
}

export interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

