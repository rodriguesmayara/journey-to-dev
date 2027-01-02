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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      assignments: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          due_date: string | null
          id: string
          instructions: string
          lesson_id: string | null
          material_url: string
          owner_id: string
          student_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string
          lesson_id?: string | null
          material_url?: string
          owner_id?: string
          student_id: string
          title: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string
          lesson_id?: string | null
          material_url?: string
          owner_id?: string
          student_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_templates: {
        Row: {
          active: boolean
          body: string
          created_at: string
          id: string
          owner_id: string
          plan_type: string
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          body: string
          created_at?: string
          id?: string
          owner_id?: string
          plan_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string
          created_at?: string
          id?: string
          owner_id?: string
          plan_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      availability: {
        Row: {
          end_time: string
          id: string
          owner_id: string
          start_time: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_time: string
          id?: string
          owner_id?: string
          start_time: string
          weekday: number
        }
        Update: {
          end_time?: string
          id?: string
          owner_id?: string
          start_time?: string
          weekday?: number
        }
        Relationships: []
      }
      lessons: {
        Row: {
          created_at: string
          duration_min: number
          id: string
          notes: string
          owner_id: string
          progress_score: number | null
          reminder_sent_at: string | null
          shared_notes: string
          starts_at: string
          status: Database["public"]["Enums"]["lesson_status"]
          student_confirmation?: string | null
          student_id: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_min?: number
          id?: string
          notes?: string
          owner_id?: string
          progress_score?: number | null
          reminder_sent_at?: string | null
          shared_notes?: string
          starts_at: string
          status?: Database["public"]["Enums"]["lesson_status"]
          student_confirmation?: string | null
          student_id: string
          topic?: string
        }
        Update: {
          created_at?: string
          duration_min?: number
          id?: string
          notes?: string
          owner_id?: string
          progress_score?: number | null
          reminder_sent_at?: string | null
          shared_notes?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["lesson_status"]
          student_confirmation?: string | null
          student_id?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          active: boolean
          created_at: string
          description: string
          featured: boolean
          id: string
          instrument: string
          is_public: boolean
          kind: string
          level: string
          owner_id: string
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          instrument?: string
          is_public?: boolean
          kind?: string
          level?: string
          owner_id?: string
          title: string
          url: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          instrument?: string
          is_public?: boolean
          kind?: string
          level?: string
          owner_id?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          description: string
          due_date: string
          id: string
          kind: string
          owner_id: string
          paid_at: string | null
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          description?: string
          due_date?: string
          id?: string
          kind?: string
          owner_id?: string
          paid_at?: string | null
          student_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          due_date?: string
          id?: string
          kind?: string
          owner_id?: string
          paid_at?: string | null
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_contracts: {
        Row: {
          accepted_at: string | null
          body: string
          created_at: string
          id: string
          owner_id: string
          status: string
          student_id: string
          template_id: string | null
          title: string
        }
        Insert: {
          accepted_at?: string | null
          body: string
          created_at?: string
          id?: string
          owner_id?: string
          status?: string
          student_id: string
          template_id?: string | null
          title: string
        }
        Update: {
          accepted_at?: string | null
          body?: string
          created_at?: string
          id?: string
          owner_id?: string
          status?: string
          student_id?: string
          template_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_contracts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_payment_links: {
        Row: {
          owner_id: string
          payment_link: string
          plan_type: string
          updated_at: string
        }
        Insert: {
          owner_id?: string
          payment_link?: string
          plan_type: string
          updated_at?: string
        }
        Update: {
          owner_id?: string
          payment_link?: string
          plan_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          active: boolean
          created_at: string
          email: string
          id: string
          instrument: string
          instruments: string[]
          level: string
          mentoring: string
          name: string
          notes: string
          owner_id: string
          payment_day: number | null
          payment_link: string | null
          phone: string
          photo_url: string | null
          plan_expires: string | null
          plan_start: string | null
          plan_type: string
          plan_value: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email?: string
          id?: string
          instrument?: string
          instruments?: string[]
          level?: string
          mentoring?: string
          name: string
          notes?: string
          owner_id?: string
          payment_day?: number | null
          payment_link?: string | null
          phone?: string
          photo_url?: string | null
          plan_expires?: string | null
          plan_start?: string | null
          plan_type?: string
          plan_value?: number
          user_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          id?: string
          instrument?: string
          instruments?: string[]
          level?: string
          mentoring?: string
          name?: string
          notes?: string
          owner_id?: string
          payment_day?: number | null
          payment_link?: string | null
          phone?: string
          photo_url?: string | null
          plan_expires?: string | null
          plan_start?: string | null
          plan_type?: string
          plan_value?: number
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_student_completely: {
        Args: { student_uuid: string }
        Returns: undefined
      }
      accept_my_contract: {
        Args: { p_contract_id: string }
        Returns: undefined
      }
      confirm_my_lesson: {
        Args: { p_lesson_id: string; p_confirmation: string }
        Returns: undefined
      }
      set_my_photo_url: {
        Args: { new_photo_url: string | null }
        Returns: undefined
      }
      get_my_lessons: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          duration_min: number
          id: string
          progress_score: number
          shared_notes: string
          starts_at: string
          status: Database["public"]["Enums"]["lesson_status"]
          student_confirmation?: string | null
          student_id: string
          topic: string
        }[]
      }
      get_my_role: { Args: Record<PropertyKey, never>; Returns: string }
      is_developer: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      lesson_status: "agendada" | "presente" | "falta" | "cancelada"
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
      lesson_status: ["agendada", "presente", "falta", "cancelada"],
    },
  },
} as const
