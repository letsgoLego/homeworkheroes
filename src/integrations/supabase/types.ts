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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          child_id: string
          created_at: string | null
          emoji: string | null
          end_date: string | null
          end_time: string | null
          excluded_dates: string[]
          id: string
          pack_items: string[]
          specific_date: string | null
          start_time: string | null
          title: string
          weekdays: number[] | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string | null
          emoji?: string | null
          end_date?: string | null
          end_time?: string | null
          excluded_dates?: string[]
          id?: string
          pack_items?: string[]
          specific_date?: string | null
          start_time?: string | null
          title: string
          weekdays?: number[] | null
        }
        Update: {
          child_id?: string
          created_at?: string | null
          emoji?: string | null
          end_date?: string | null
          end_time?: string | null
          excluded_dates?: string[]
          id?: string
          pack_items?: string[]
          specific_date?: string | null
          start_time?: string | null
          title?: string
          weekdays?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      adhoc_tasks: {
        Row: {
          child_id: string
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          task_date: string
          title: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          task_date: string
          title: string
        }
        Update: {
          child_id?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          task_date?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "adhoc_tasks_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      app_config: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      child_login_links: {
        Row: {
          child_id: string
          created_at: string
          created_by: string
          expires_at: string
          id: string
          token_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          created_by: string
          expires_at: string
          id?: string
          token_hash: string
          used_at?: string | null
        }
        Update: {
          child_id?: string
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          token_hash?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "child_login_links_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          avatar_url: string | null
          color: string
          created_at: string
          family_id: string
          has_account: boolean | null
          id: string
          last_seen_at: string | null
          name: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          color?: string
          created_at?: string
          family_id: string
          has_account?: boolean | null
          id?: string
          last_seen_at?: string | null
          name: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          color?: string
          created_at?: string
          family_id?: string
          has_account?: boolean | null
          id?: string
          last_seen_at?: string | null
          name?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "children_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      digest_preferences: {
        Row: {
          created_at: string
          last_sent_week: string | null
          unsub_token: string
          user_id: string
          weekly_digest: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          last_sent_week?: string | null
          unsub_token?: string
          user_id: string
          weekly_digest?: boolean
        }
        Update: {
          created_at?: string
          last_sent_week?: string | null
          unsub_token?: string
          user_id?: string
          weekly_digest?: boolean
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      families: {
        Row: {
          created_at: string
          id: string
          invite_code: string | null
          name: string
          subscription_checked_at: string | null
          subscription_end: string | null
          subscription_interval: string | null
          subscription_override: string | null
          subscription_status: string | null
          trial_ends_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invite_code?: string | null
          name: string
          subscription_checked_at?: string | null
          subscription_end?: string | null
          subscription_interval?: string | null
          subscription_override?: string | null
          subscription_status?: string | null
          trial_ends_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          invite_code?: string | null
          name?: string
          subscription_checked_at?: string | null
          subscription_end?: string | null
          subscription_interval?: string | null
          subscription_override?: string | null
          subscription_status?: string | null
          trial_ends_at?: string | null
        }
        Relationships: []
      }
      help_questions: {
        Row: {
          answered: boolean
          created_at: string
          email: string | null
          id: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered?: boolean
          created_at?: string
          email?: string | null
          id?: string
          message: string
          user_id: string
        }
        Update: {
          answered?: boolean
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          user_id?: string
        }
        Relationships: []
      }
      holiday_goal_entries: {
        Row: {
          created_at: string
          entry_date: string
          goal_id: string
          id: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date: string
          goal_id: string
          id?: string
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          entry_date?: string
          goal_id?: string
          id?: string
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "holiday_goal_entries_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "holiday_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      holiday_goals: {
        Row: {
          archived: boolean
          child_id: string
          color: string
          created_at: string
          daily_target: number | null
          emoji: string
          id: string
          name: string
          sort_order: number
          total_target: number | null
          type: Database["public"]["Enums"]["holiday_goal_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          child_id: string
          color?: string
          created_at?: string
          daily_target?: number | null
          emoji?: string
          id?: string
          name: string
          sort_order?: number
          total_target?: number | null
          type: Database["public"]["Enums"]["holiday_goal_type"]
          updated_at?: string
        }
        Update: {
          archived?: boolean
          child_id?: string
          color?: string
          created_at?: string
          daily_target?: number | null
          emoji?: string
          id?: string
          name?: string
          sort_order?: number
          total_target?: number | null
          type?: Database["public"]["Enums"]["holiday_goal_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "holiday_goals_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      holiday_modes: {
        Row: {
          active: boolean
          child_id: string
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          started_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          child_id: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          started_at?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          child_id?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "holiday_modes_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: true
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      homework: {
        Row: {
          bring_to_school: string[] | null
          child_id: string
          completed: boolean
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string
          due_date_confirmed: boolean
          homework_type: string
          id: string
          is_recurring: boolean
          needs_more_practice: boolean | null
          planned_at: string | null
          planning_status: string
          recurrence_days: number[] | null
          recurrence_end_date: string | null
          reminder_date: string | null
          reminder_sent: boolean
          subject: string
          submission_day: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bring_to_school?: string[] | null
          child_id: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date: string
          due_date_confirmed?: boolean
          homework_type?: string
          id?: string
          is_recurring?: boolean
          needs_more_practice?: boolean | null
          planned_at?: string | null
          planning_status?: string
          recurrence_days?: number[] | null
          recurrence_end_date?: string | null
          reminder_date?: string | null
          reminder_sent?: boolean
          subject?: string
          submission_day?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          bring_to_school?: string[] | null
          child_id?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string
          due_date_confirmed?: boolean
          homework_type?: string
          id?: string
          is_recurring?: boolean
          needs_more_practice?: boolean | null
          planned_at?: string | null
          planning_status?: string
          recurrence_days?: number[] | null
          recurrence_end_date?: string | null
          reminder_date?: string | null
          reminder_sent?: boolean
          subject?: string
          submission_day?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      homework_plan_items: {
        Row: {
          created_at: string
          homework_id: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          homework_id: string
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          homework_id?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_plan_items_homework_id_fkey"
            columns: ["homework_id"]
            isOneToOne: false
            referencedRelation: "homework"
            referencedColumns: ["id"]
          },
        ]
      }
      login_events: {
        Row: {
          created_at: string
          email: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      nudges: {
        Row: {
          created_at: string
          delivered: boolean
          family_id: string
          from_user_id: string
          id: string
          message: string
          to_child_id: string
          tone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered?: boolean
          family_id: string
          from_user_id: string
          id?: string
          message: string
          to_child_id: string
          tone?: string
        }
        Update: {
          created_at?: string
          delivered?: boolean
          family_id?: string
          from_user_id?: string
          id?: string
          message?: string
          to_child_id?: string
          tone?: string
        }
        Relationships: [
          {
            foreignKeyName: "nudges_to_child_id_fkey"
            columns: ["to_child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      offer_feedback: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          family_id: string
          id: string
          rating: number | null
          stage: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          family_id: string
          id?: string
          rating?: number | null
          stage: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          family_id?: string
          id?: string
          rating?: number | null
          stage?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "offer_feedback_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      premium_offers: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          family_id: string
          id: string
          recipient_email: string | null
          sent_at: string | null
          token: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          family_id: string
          id?: string
          recipient_email?: string | null
          sent_at?: string | null
          token?: string
          unsubscribed_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          family_id?: string
          id?: string
          recipient_email?: string | null
          sent_at?: string | null
          token?: string
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "premium_offers_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth_key: string | null
          created_at: string
          device_token: string | null
          endpoint: string | null
          id: string
          last_homework_notify: string | null
          last_reminder_notify: string | null
          last_unfinished_notify: string | null
          notify_new_homework: boolean
          notify_reminder: boolean
          notify_unfinished: boolean
          p256dh: string | null
          platform: string
          timezone: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key?: string | null
          created_at?: string
          device_token?: string | null
          endpoint?: string | null
          id?: string
          last_homework_notify?: string | null
          last_reminder_notify?: string | null
          last_unfinished_notify?: string | null
          notify_new_homework?: boolean
          notify_reminder?: boolean
          notify_unfinished?: boolean
          p256dh?: string | null
          platform?: string
          timezone?: string
          user_id: string
        }
        Update: {
          auth_key?: string | null
          created_at?: string
          device_token?: string | null
          endpoint?: string | null
          id?: string
          last_homework_notify?: string | null
          last_reminder_notify?: string | null
          last_unfinished_notify?: string | null
          notify_new_homework?: boolean
          notify_reminder?: boolean
          notify_unfinished?: boolean
          p256dh?: string | null
          platform?: string
          timezone?: string
          user_id?: string
        }
        Relationships: []
      }
      recurring_pack_items: {
        Row: {
          child_id: string
          created_at: string
          id: string
          item_name: string
          weekdays: number[]
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          id?: string
          item_name: string
          weekdays?: number[]
        }
        Update: {
          child_id?: string
          created_at?: string
          id?: string
          item_name?: string
          weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "recurring_pack_items_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_customers: {
        Row: {
          created_at: string
          stripe_customer_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          stripe_customer_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          stripe_customer_id?: string
          user_id?: string
        }
        Relationships: []
      }
      study_tasks: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          homework_id: string
          id: string
          snoozed_until: string | null
          task_date: string
          title: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          homework_id: string
          id?: string
          snoozed_until?: string | null
          task_date: string
          title: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          homework_id?: string
          id?: string
          snoozed_until?: string | null
          task_date?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_tasks_homework_id_fkey"
            columns: ["homework_id"]
            isOneToOne: false
            referencedRelation: "homework"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          blocked: boolean
          child_id: string | null
          created_at: string
          family_id: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          child_id?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          blocked?: boolean
          child_id?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_premium_offer: {
        Args: { _answers: Json; _token: string }
        Returns: string
      }
      admin_list_offer_feedback: {
        Args: Record<PropertyKey, never>
        Returns: {
          answers: Json
          created_at: string
          email: string
          family_name: string
          id: string
          rating: number
          stage: string
        }[]
      }
      admin_prepare_premium_offers: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          family_id: string
          family_name: string
          recipient_email: string
          sent_at: string
          token: string
          unsubscribed_at: string
        }[]
      }
      create_family_with_role: {
        Args: { _family_name: string }
        Returns: string
      }
      get_admin_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_family_members: {
        Args: { _family_id: string }
        Returns: {
          blocked: boolean
          child_id: string
          child_name: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role_in_family: {
        Args: {
          _family_id: string
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      join_family_with_invite_code: { Args: { _code: string }; Returns: string }
      lookup_family_by_invite_code: {
        Args: { code: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      nudges_remaining_today: { Args: { _child_id: string }; Returns: number }
      unsubscribe_premium_offer: { Args: { _token: string }; Returns: boolean }
      unsubscribe_weekly_digest: { Args: { _token: string }; Returns: boolean }
      update_child_last_seen: {
        Args: { _child_id: string }
        Returns: undefined
      }
      user_belongs_to_family: {
        Args: { _family_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "parent" | "child" | "admin"
      holiday_goal_type:
        | "count_per_day"
        | "minutes_per_day"
        | "checkbox_per_day"
        | "total_for_holiday"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["parent", "child", "admin"],
      holiday_goal_type: [
        "count_per_day",
        "minutes_per_day",
        "checkbox_per_day",
        "total_for_holiday",
      ],
    },
  },
} as const
