export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      daily_logs: {
        Row: {
          created_at: string;
          id: string;
          log_date: string;
          notes: string | null;
          updated_at: string;
          user_id: string;
          water_ml: number;
          weight_kg: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          log_date: string;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
          water_ml?: number;
          weight_kg?: number | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          log_date?: string;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
          water_ml?: number;
          weight_kg?: number | null;
        };
        Relationships: [];
      };
      foods: {
        Row: {
          brand: string | null;
          carbs_g_per_100g: number;
          created_at: string;
          created_by: string | null;
          fat_g_per_100g: number;
          fiber_g_per_100g: number;
          id: string;
          kcal_per_100g: number;
          name: string;
          protein_g_per_100g: number;
          serving_size_g: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          brand?: string | null;
          carbs_g_per_100g?: number;
          created_at?: string;
          created_by?: string | null;
          fat_g_per_100g?: number;
          fiber_g_per_100g?: number;
          id?: string;
          kcal_per_100g: number;
          name: string;
          protein_g_per_100g?: number;
          serving_size_g?: number | null;
          updated_at?: string;
        };
        Update: {
          brand?: string | null;
          carbs_g_per_100g?: number;
          created_at?: string;
          created_by?: string | null;
          fat_g_per_100g?: number;
          fiber_g_per_100g?: number;
          id?: string;
          kcal_per_100g?: number;
          name?: string;
          protein_g_per_100g?: number;
          serving_size_g?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      meal_items: {
        Row: {
          created_at: string;
          food_id: string;
          id: string;
          meal_id: string;
          quantity_g: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          food_id: string;
          id?: string;
          meal_id: string;
          quantity_g: number;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          food_id?: string;
          id?: string;
          meal_id?: string;
          quantity_g?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meal_items_food_id_fkey";
            columns: ["food_id"];
            isOneToOne: false;
            referencedRelation: "foods";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "meal_items_meal_fkey";
            columns: ["meal_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      meals: {
        Row: {
          created_at: string;
          daily_log_id: string;
          eaten_at: string;
          id: string;
          meal_type: Database["public"]["Enums"]["meal_type"];
          notes: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          daily_log_id: string;
          eaten_at?: string;
          id?: string;
          meal_type: Database["public"]["Enums"]["meal_type"];
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          daily_log_id?: string;
          eaten_at?: string;
          id?: string;
          meal_type?: Database["public"]["Enums"]["meal_type"];
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meals_daily_log_fkey";
            columns: ["daily_log_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "daily_logs";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "meals_daily_log_fkey";
            columns: ["daily_log_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "daily_nutrition_totals";
            referencedColumns: ["daily_log_id", "user_id"];
          },
        ];
      };
      profiles: {
        Row: {
          activity_level: Database["public"]["Enums"]["activity_level"] | null;
          birth_date: string | null;
          created_at: string;
          daily_kcal_target: number | null;
          display_name: string | null;
          goal: Database["public"]["Enums"]["nutrition_goal"] | null;
          height_cm: number | null;
          id: string;
          sex: Database["public"]["Enums"]["sex"] | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null;
          birth_date?: string | null;
          created_at?: string;
          daily_kcal_target?: number | null;
          display_name?: string | null;
          goal?: Database["public"]["Enums"]["nutrition_goal"] | null;
          height_cm?: number | null;
          id: string;
          sex?: Database["public"]["Enums"]["sex"] | null;
          updated_at?: string;
        };
        Update: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null;
          birth_date?: string | null;
          created_at?: string;
          daily_kcal_target?: number | null;
          display_name?: string | null;
          goal?: Database["public"]["Enums"]["nutrition_goal"] | null;
          height_cm?: number | null;
          id?: string;
          sex?: Database["public"]["Enums"]["sex"] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      daily_nutrition_totals: {
        Row: {
          carbs_g: number | null;
          daily_log_id: string;
          fat_g: number | null;
          fiber_g: number | null;
          kcal: number | null;
          log_date: string;
          protein_g: number | null;
          user_id: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      activity_level: "sedentary" | "light" | "moderate" | "active" | "very_active";
      meal_type: "breakfast" | "lunch" | "dinner" | "snack";
      nutrition_goal: "lose_weight" | "maintain_weight" | "gain_weight";
      sex: "female" | "male";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      activity_level: ["sedentary", "light", "moderate", "active", "very_active"],
      meal_type: ["breakfast", "lunch", "dinner", "snack"],
      nutrition_goal: ["lose_weight", "maintain_weight", "gain_weight"],
      sex: ["female", "male"],
    },
  },
} as const;
