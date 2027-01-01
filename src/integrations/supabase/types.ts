// No database table schema is checked into this repository yet.
// Keep the type surface empty instead of inventing table/column definitions.
// When database queries are introduced, replace this with output from:
// supabase gen types typescript --project-id <project-id> > src/integrations/supabase/types.ts
export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
