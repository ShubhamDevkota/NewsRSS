export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      sources: {
        Row: {
          id: string;
          name: string;
          base_url: string;
          category: string | null;
          category_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          base_url: string;
          category?: string | null;
          category_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          base_url?: string;
          category?: string | null;
          category_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sources_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      articles: {
        Row: {
          id: string;
          title: string;
          url: string;
          source: string;
          source_id: string;
          description: string | null;
          published_at: string | null;
          created_at: string;
          category: string | null;
          category_id: string | null;
          full_content: string | null;
          summary: string | null;
          summary_model: string | null;
          summary_generated_at: string | null;
          summary_status: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          url: string;
          source: string;
          source_id: string;
          description?: string | null;
          published_at?: string | null;
          created_at?: string;
          category?: string | null;
          category_id?: string | null;
          full_content?: string | null;
          summary?: string | null;
          summary_model?: string | null;
          summary_generated_at?: string | null;
          summary_status?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          url?: string;
          source?: string;
          source_id?: string;
          description?: string | null;
          published_at?: string | null;
          created_at?: string;
          category?: string | null;
          category_id?: string | null;
          full_content?: string | null;
          summary?: string | null;
          summary_model?: string | null;
          summary_generated_at?: string | null;
          summary_status?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "articles_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articles_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "sources";
            referencedColumns: ["id"];
          },
        ];
      };
      article_tags: {
        Row: {
          id: string;
          article_id: string;
          tag: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          article_id: string;
          tag: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          article_id?: string;
          tag?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "article_tags_article_id_fkey";
            columns: ["article_id"];
            isOneToOne: false;
            referencedRelation: "articles";
            referencedColumns: ["id"];
          },
        ];
      };
      ingest_locks: {
        Row: {
          name: string;
          owner_id: string;
          locked_at: string;
          expires_at: string;
        };
        Insert: {
          name: string;
          owner_id: string;
          locked_at?: string;
          expires_at: string;
        };
        Update: {
          name?: string;
          owner_id?: string;
          locked_at?: string;
          expires_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
