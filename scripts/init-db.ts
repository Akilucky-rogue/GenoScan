import { sql } from "../lib/neon-db"

async function initDb() {
  try {
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL, -- In a real app, store hashed passwords
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    console.log("Users table created or already exists.")

    // Create analyses table
    await sql`
      CREATE TABLE IF NOT EXISTS analyses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id),
        file_name VARCHAR(255) NOT NULL,
        file_size INTEGER NOT NULL,
        file_type VARCHAR(50) NOT NULL,
        upload_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        variants_detected INTEGER,
        abnormalities_found INTEGER,
        therapeutic_suggestions_count INTEGER,
        report_url VARCHAR(255),
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `
    console.log("Analyses table created or already exists.")

    console.log("Database initialization complete.")
  } catch (error) {
    console.error("Error initializing database:", error)
    process.exit(1)
  } finally {
    // In a real application, you might close the connection pool here if not using serverless functions
    // For Neon's serverless driver, connections are managed automatically.
  }
}

initDb()
