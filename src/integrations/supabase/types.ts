export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      bin_lookup_cache: {
        Row: {
          bin: string
          body: Json
          created_at: string
          status: number
        }
        Insert: {
          bin: string
          body: Json
          created_at?: string
          status: number
        }
        Update: {
          bin?: string
          body?: Json
          created_at?: string
          status?: number
        }
        Relationships: []
      }
      temp_email_messages: {
        Row: {
          attachments: Json
          created_at: string
          from_address: string
          headers: Json
          html_body: string | null
          id: string
          resend_email_id: string
          subject: string
          text_body: string | null
          to_address: string
          token: string
        }
        Insert: {
          attachments?: Json
          created_at?: string
          from_address?: string
          headers?: Json
          html_body?: string | null
          id?: string
          resend_email_id: string
          subject?: string
          text_body?: string | null
          to_address?: string
          token: string
        }
        Update: {
          attachments?: Json
          created_at?: string
          from_address?: string
          headers?: Json
          html_body?: string | null
          id?: string
          resend_email_id?: string
          subject?: string
          text_body?: string | null
          to_address?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "temp_email_messages_token_fkey"
            columns: ["token"]
            isOneToOne: false
            referencedRelation: "temp_email_sessions"
            referencedColumns: ["token"]
          },
        ]
      }
      temp_email_sessions: {
        Row: {
          created_at: string
          downloaded_at: string | null
          expires_at: string
          id: string
          message_count: number
          token: string
        }
        Insert: {
          created_at?: string
          downloaded_at?: string | null
          expires_at?: string
          id?: string
          message_count?: number
          token: string
        }
        Update: {
          created_at?: string
          downloaded_at?: string | null
          expires_at?: string
          id?: string
          message_count?: number
          token?: string
        }
        Relationships: []
      }
      webhook_requests: {
        Row: {
          body: string
          created_at: string
          headers: Json
          id: string
          method: string
          path: string
          query: string
          source_ip: string | null
          token: string
        }
        Insert: {
          body?: string
          created_at?: string
          headers?: Json
          id?: string
          method: string
          path?: string
          query?: string
          source_ip?: string | null
          token: string
        }
        Update: {
          body?: string
          created_at?: string
          headers?: Json
          id?: string
          method?: string
          path?: string
          query?: string
          source_ip?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_requests_token_fkey"
            columns: ["token"]
            isOneToOne: false
            referencedRelation: "webhook_sessions"
            referencedColumns: ["token"]
          },
        ]
      }
      webhook_sessions: {
        Row: {
          created_at: string
          downloaded_at: string | null
          expires_at: string
          id: string
          request_count: number
          token: string
        }
        Insert: {
          created_at?: string
          downloaded_at?: string | null
          expires_at?: string
          id?: string
          request_count?: number
          token: string
        }
        Update: {
          created_at?: string
          downloaded_at?: string | null
          expires_at?: string
          id?: string
          request_count?: number
          token?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      capture_email_message: {
        Args: {
          p_attachments: Json
          p_from: string
          p_headers: Json
          p_html: string | null
          p_resend_email_id: string
          p_subject: string
          p_text: string | null
          p_to: string
          p_token: string
        }
        Returns: string
      }
      capture_webhook_request: {
        Args: {
          p_body: string
          p_headers: Json
          p_method: string
          p_path: string
          p_query: string
          p_source_ip: string | null
          p_token: string
        }
        Returns: string
      }
      download_email_inbox: {
        Args: { p_token: string }
        Returns: {
          attachments: Json
          created_at: string
          from_address: string
          headers: Json
          html_body: string | null
          id: string
          resend_email_id: string
          subject: string
          text_body: string | null
          to_address: string
          token: string
        }[]
      }
      download_webhook_inbox: {
        Args: { p_token: string }
        Returns: {
          body: string
          created_at: string
          headers: Json
          id: string
          method: string
          path: string
          query: string
          source_ip: string | null
          token: string
        }[]
      }
      purge_stale_bin_lookup_cache: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purge_stale_email_sessions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purge_stale_webhook_sessions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
