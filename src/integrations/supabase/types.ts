// Generated-schema subset for the database objects currently used by CodePilot.
// Keep this aligned with drizzle/migrations/0000_restrict_snippet_access_to_shared_links.sql.
// Regenerate from the linked Supabase project when new tables/functions are introduced.
export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: {
      get_shared_snippet: {
        Args: { p_slug: string };
        Returns: {
          id: string;
          slug: string;
          title: string;
          language: string;
          code: string;
          views: number;
          created_at: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
