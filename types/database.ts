export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      action_plans: {
        Row: {
          created_at: string;
          current_scale: number | null;
          id: string;
          source_session_id: string | null;
          status: "suggested" | "active" | "completed" | "skipped";
          target_state: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_scale?: number | null;
          id?: string;
          source_session_id?: string | null;
          status?: "suggested" | "active" | "completed" | "skipped";
          target_state?: string | null;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_scale?: number | null;
          id?: string;
          source_session_id?: string | null;
          status?: "suggested" | "active" | "completed" | "skipped";
          target_state?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          role: "user" | "assistant" | "system";
          session_id: string;
          structured_payload: Json | null;
          user_id: string;
        };
        Insert: {
          content: string;
          created_at?: string;
          id?: string;
          role: "user" | "assistant" | "system";
          session_id: string;
          structured_payload?: Json | null;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          role?: "user" | "assistant" | "system";
          session_id?: string;
          structured_payload?: Json | null;
          user_id?: string;
        };
        Relationships: [];
      };
      chat_sessions: {
        Row: {
          created_at: string;
          current_scale: number | null;
          ended_at: string | null;
          id: string;
          last_message_at: string;
          risk_level: "low" | "moderate" | "high" | "crisis";
          show_crisis_screen: boolean;
          started_at: string;
          status: "active" | "ended" | "crisis_redirected";
          target_state: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_scale?: number | null;
          ended_at?: string | null;
          id?: string;
          last_message_at?: string;
          risk_level?: "low" | "moderate" | "high" | "crisis";
          show_crisis_screen?: boolean;
          started_at?: string;
          status?: "active" | "ended" | "crisis_redirected";
          target_state?: string | null;
          title?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_scale?: number | null;
          ended_at?: string | null;
          id?: string;
          last_message_at?: string;
          risk_level?: "low" | "moderate" | "high" | "crisis";
          show_crisis_screen?: boolean;
          started_at?: string;
          status?: "active" | "ended" | "crisis_redirected";
          target_state?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      coach_bookings: {
        Row: {
          contact_preference: string;
          context_notes: string | null;
          created_at: string;
          coach_id: string | null;
          id: string;
          preferred_day: string;
          preferred_time: string;
          status: "pending" | "confirmed" | "completed" | "cancelled";
          timezone: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          contact_preference: string;
          context_notes?: string | null;
          created_at?: string;
          coach_id?: string | null;
          id?: string;
          preferred_day: string;
          preferred_time: string;
          status?: "pending" | "confirmed" | "completed" | "cancelled";
          timezone: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          contact_preference?: string;
          context_notes?: string | null;
          created_at?: string;
          coach_id?: string | null;
          id?: string;
          preferred_day?: string;
          preferred_time?: string;
          status?: "pending" | "confirmed" | "completed" | "cancelled";
          timezone?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      daily_checkins: {
        Row: {
          check_in_date: string;
          created_at: string;
          energy_score: number;
          id: string;
          mood_score: number;
          next_step: string | null;
          notes: string | null;
          sleep_score: number | null;
          stress_score: number;
          updated_at: string;
          user_id: string;
          wins: string | null;
        };
        Insert: {
          check_in_date?: string;
          created_at?: string;
          energy_score: number;
          id?: string;
          mood_score: number;
          next_step?: string | null;
          notes?: string | null;
          sleep_score?: number | null;
          stress_score: number;
          updated_at?: string;
          user_id: string;
          wins?: string | null;
        };
        Update: {
          check_in_date?: string;
          created_at?: string;
          energy_score?: number;
          id?: string;
          mood_score?: number;
          next_step?: string | null;
          notes?: string | null;
          sleep_score?: number | null;
          stress_score?: number;
          updated_at?: string;
          user_id?: string;
          wins?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string | null;
          id: string;
          locale: string;
          onboarding_completed: boolean;
          preferred_name: string | null;
          role: "user" | "coach" | "admin";
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          id: string;
          locale?: string;
          onboarding_completed?: boolean;
          preferred_name?: string | null;
          role?: "user" | "coach" | "admin";
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          id?: string;
          locale?: string;
          onboarding_completed?: boolean;
          preferred_name?: string | null;
          role?: "user" | "coach" | "admin";
          updated_at?: string;
        };
        Relationships: [];
      };
      risk_flags: {
        Row: {
          created_at: string;
          id: string;
          message_id: string | null;
          reason: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          session_id: string | null;
          severity: "low" | "moderate" | "high" | "crisis";
          show_crisis_screen: boolean;
          source: string;
          status: "open" | "reviewed" | "escalated";
          triggered_keywords: string[] | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          message_id?: string | null;
          reason: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          session_id?: string | null;
          severity?: "low" | "moderate" | "high" | "crisis";
          show_crisis_screen?: boolean;
          source: string;
          status?: "open" | "reviewed" | "escalated";
          triggered_keywords?: string[] | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          message_id?: string | null;
          reason?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          session_id?: string | null;
          severity?: "low" | "moderate" | "high" | "crisis";
          show_crisis_screen?: boolean;
          source?: string;
          status?: "open" | "reviewed" | "escalated";
          triggered_keywords?: string[] | null;
          user_id?: string;
        };
        Relationships: [];
      };
      user_intakes: {
        Row: {
          baseline_scale: number;
          coping_strategies: string[] | null;
          created_at: string;
          current_challenges: string;
          emergency_contact_name: string | null;
          emergency_contact_phone: string | null;
          goals: string;
          id: string;
          risk_level: "low" | "moderate" | "high" | "crisis";
          stressors: string[] | null;
          summary: Json | null;
          support_preferences: string[] | null;
          support_scale: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          baseline_scale: number;
          coping_strategies?: string[] | null;
          created_at?: string;
          current_challenges: string;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          goals: string;
          id?: string;
          risk_level?: "low" | "moderate" | "high" | "crisis";
          stressors?: string[] | null;
          summary?: Json | null;
          support_preferences?: string[] | null;
          support_scale: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          baseline_scale?: number;
          coping_strategies?: string[] | null;
          created_at?: string;
          current_challenges?: string;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          goals?: string;
          id?: string;
          risk_level?: "low" | "moderate" | "high" | "crisis";
          stressors?: string[] | null;
          summary?: Json | null;
          support_preferences?: string[] | null;
          support_scale?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      weekly_reviews: {
        Row: {
          created_at: string;
          id: string;
          next_steps: string[] | null;
          summary: Json;
          triggers: string[] | null;
          updated_at: string;
          user_id: string;
          week_end: string;
          week_start: string;
          wins: string[] | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          next_steps?: string[] | null;
          summary: Json;
          triggers?: string[] | null;
          updated_at?: string;
          user_id: string;
          week_end: string;
          week_start: string;
          wins?: string[] | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          next_steps?: string[] | null;
          summary?: Json;
          triggers?: string[] | null;
          updated_at?: string;
          user_id?: string;
          week_end?: string;
          week_start?: string;
          wins?: string[] | null;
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

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
