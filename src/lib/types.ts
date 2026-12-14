// one task, same columns as the "todos" table in Supabase
export type Todo = {
  id: string;
  user_id: string;
  title: string;
  done: boolean;
  done_at: string | null;
  created_at: string;
};