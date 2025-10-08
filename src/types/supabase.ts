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
      sales: {
        Row: {
          id: string
          order_number: string
          sale_value: number
          commission_percentage: number
          commission_value: number
          date_added: string
          created_at: string
        }
        Insert: {
          id?: string
          order_number: string
          sale_value: number
          commission_percentage: number
          commission_value: number
          date_added: string
          created_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          sale_value?: number
          commission_percentage?: number
          commission_value?: number
          date_added?: string
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          sale_id: string
          amount: number
          payment_date: string
          created_at: string
        }
        Insert: {
          id?: string
          sale_id: string
          amount: number
          payment_date: string
          created_at?: string
        }
        Update: {
          id?: string
          sale_id?: string
          amount?: number
          payment_date?: string
          created_at?: string
        }
      }
    }
  }
}