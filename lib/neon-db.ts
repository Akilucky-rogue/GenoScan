import { neon } from "@neondatabase/serverless"

// Use a connection pool for better performance in serverless environments
// This ensures connections are reused efficiently.
const sql = neon(process.env.DATABASE_URL!)

export { sql }

// Define types for our database entities
export type User = {
  id: string
  name: string | null
  email: string
  created_at: Date
}

export type Analysis = {
  id: string
  user_id: string
  file_name: string
  file_size: number
  file_type: string
  upload_date: Date
  status: "pending" | "processing" | "completed" | "failed"
  variants_detected: number | null
  abnormalities_found: number | null
  therapeutic_suggestions_count: number | null
  report_url: string | null
}
