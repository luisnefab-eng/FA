export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            fixed_assets: {
                Row: {
                    asset_number: string
                    rubro: string | null
                    parent_asset: string | null
                    description: string | null
                    serial_number: string | null
                    brand: string | null
                    model: string | null
                    plant: string | null
                    location: string | null
                    cost_center: string | null
                    responsible: string | null
                    is_in_use: boolean | null
                    photo_url: string | null
                    comments: string | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    asset_number: string
                    rubro?: string | null
                    parent_asset?: string | null
                    description?: string | null
                    serial_number?: string | null
                    brand?: string | null
                    model?: string | null
                    plant?: string | null
                    location?: string | null
                    cost_center?: string | null
                    responsible?: string | null
                    is_in_use?: boolean | null
                    photo_url?: string | null
                    comments?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    asset_number?: string
                    rubro?: string | null
                    parent_asset?: string | null
                    description?: string | null
                    serial_number?: string | null
                    brand?: string | null
                    model?: string | null
                    plant?: string | null
                    location?: string | null
                    cost_center?: string | null
                    responsible?: string | null
                    is_in_use?: boolean | null
                    photo_url?: string | null
                    comments?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            inventory_logs: {
                Row: {
                    id: string
                    asset_number: string
                    scanned_at: string
                    scanned_by: string | null
                    verified_location: string | null
                    verified_responsible: string | null
                    verified_status: boolean | null
                    audit_photo_url: string | null
                    audit_comments: string | null
                }
                Insert: {
                    id?: string
                    asset_number: string
                    scanned_at?: string
                    scanned_by?: string | null
                    verified_location?: string | null
                    verified_responsible?: string | null
                    verified_status?: boolean | null
                    audit_photo_url?: string | null
                    audit_comments?: string | null
                }
                Update: {
                    id?: string
                    asset_number?: string
                    scanned_at?: string
                    scanned_by?: string | null
                    verified_location?: string | null
                    verified_responsible?: string | null
                    verified_status?: boolean | null
                    audit_photo_url?: string | null
                    audit_comments?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "inventory_logs_asset_number_fkey"
                        columns: ["asset_number"]
                        referencedRelation: "fixed_assets"
                        referencedColumns: ["asset_number"]
                    }
                ]
            }
            user_profiles: {
                Row: {
                    id: string
                    email: string | null
                    role: 'admin' | 'staff' | null
                    full_name: string | null
                    created_at: string | null
                }
                Insert: {
                    id: string
                    email?: string | null
                    role?: 'admin' | 'staff' | null
                    full_name?: string | null
                    created_at?: string | null
                }
                Update: {
                    id?: string
                    email?: string | null
                    role?: 'admin' | 'staff' | null
                    full_name?: string | null
                    created_at?: string | null
                }
                Relationships: []
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}
