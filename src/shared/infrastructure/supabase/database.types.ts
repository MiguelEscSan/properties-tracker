
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "loan": {
                  Row: {
                    "annual_rate": number,"id": string,"name": string,"principal": number,"start_date": string,"years": number
                  }
                  ComputedFields: never
                  Insert: {
                    "annual_rate": number,"id"?: string,"name": string,"principal": number,"start_date": string,"years": number
                  }
                  Update: {
                    "annual_rate"?: number,"id"?: string,"name"?: string,"principal"?: number,"start_date"?: string,"years"?: number
                  }
                  Relationships: [
                    
                  ]
                },"owner": {
                  Row: {
                    "id": string,"name": string,"role": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"name": string,"role": string
                  }
                  Update: {
                    "id"?: string,"name"?: string,"role"?: string
                  }
                  Relationships: [
                    
                  ]
                },"partner_share": {
                  Row: {
                    "owner_id": string,"percent": number
                  }
                  ComputedFields: never
                  Insert: {
                    "owner_id": string,"percent": number
                  }
                  Update: {
                    "owner_id"?: string,"percent"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "partner_share_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: true
      referencedRelation: "owner"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "id": string,"owner_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"owner_id"?: string | null
                  }
                  Update: {
                    "id"?: string,"owner_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: true
      referencedRelation: "owner"
      referencedColumns: ["id"]
    }
                  ]
                },"property": {
                  Row: {
                    "end_date": string | null,"id": string,"name": string,"owner_id": string,"start_date": string
                  }
                  ComputedFields: never
                  Insert: {
                    "end_date"?: string | null,"id"?: string,"name": string,"owner_id": string,"start_date": string
                  }
                  Update: {
                    "end_date"?: string | null,"id"?: string,"name"?: string,"owner_id"?: string,"start_date"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "property_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "owner"
      referencedColumns: ["id"]
    }
                  ]
                },"tenant": {
                  Row: {
                    "deposit": number,"end_date": string | null,"id": string,"name": string,"payment_day": number,"property_id": string,"rent": number,"start_date": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "deposit": number,"end_date"?: string | null,"id"?: string,"name": string,"payment_day": number,"property_id": string,"rent": number,"start_date": string,"user_id"?: string | null
                  }
                  Update: {
                    "deposit"?: number,"end_date"?: string | null,"id"?: string,"name"?: string,"payment_day"?: number,"property_id"?: string,"rent"?: number,"start_date"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tenant_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "property"
      referencedColumns: ["id"]
    }
                  ]
                },"transaction": {
                  Row: {
                    "amount": number,"category": string | null,"date": string,"deductible": boolean | null,"description": string,"id": string,"kind": string,"loan_id": string | null,"paid_by": string | null,"property_id": string | null,"scope": string | null,"work_id": string | null,"works_type": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category"?: string | null,"date": string,"deductible"?: boolean | null,"description": string,"id"?: string,"kind": string,"loan_id"?: string | null,"paid_by"?: string | null,"property_id"?: string | null,"scope"?: string | null,"work_id"?: string | null,"works_type"?: string | null
                  }
                  Update: {
                    "amount"?: number,"category"?: string | null,"date"?: string,"deductible"?: boolean | null,"description"?: string,"id"?: string,"kind"?: string,"loan_id"?: string | null,"paid_by"?: string | null,"property_id"?: string | null,"scope"?: string | null,"work_id"?: string | null,"works_type"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "transaction_loan_id_fkey"
      columns: ["loan_id"]
isOneToOne: false
      referencedRelation: "loan"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "transaction_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "property"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "transaction_work_id_fkey"
      columns: ["work_id"]
isOneToOne: false
      referencedRelation: "work"
      referencedColumns: ["id"]
    }
                  ]
                },"work": {
                  Row: {
                    "end_date": string | null,"id": string,"loan_id": string | null,"name": string,"start_date": string
                  }
                  ComputedFields: never
                  Insert: {
                    "end_date"?: string | null,"id"?: string,"loan_id"?: string | null,"name": string,"start_date": string
                  }
                  Update: {
                    "end_date"?: string | null,"id"?: string,"loan_id"?: string | null,"name"?: string,"start_date"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "work_loan_id_fkey"
      columns: ["loan_id"]
isOneToOne: false
      referencedRelation: "loan"
      referencedColumns: ["id"]
    }
                  ]
                },"work_property": {
                  Row: {
                    "property_id": string,"share": number,"work_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "property_id": string,"share": number,"work_id": string
                  }
                  Update: {
                    "property_id"?: string,"share"?: number,"work_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "work_property_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "property"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "work_property_work_id_fkey"
      columns: ["work_id"]
isOneToOne: false
      referencedRelation: "work"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "current_owner_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"current_owner_is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"dearmor":
{ Args: { "": string }; Returns: string
                           },
"gen_random_uuid":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"gen_salt":
{ Args: { "": string }; Returns: string
                           },
"pgp_armor_headers":
{ Args: { "": string }; Returns: Record<string, unknown>[]
                           },
"tenant_property_ids":
{ Args: Record<PropertyKey, never>; Returns: string[]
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
