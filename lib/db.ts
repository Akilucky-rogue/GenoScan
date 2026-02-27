import { sql, type User, type Analysis } from "./neon-db"
import { randomBytes, pbkdf2Sync } from "crypto" // For simple password hashing (for demo)

// Helper for password hashing (for demo purposes only)
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  const hash = pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex")
  return `${salt}:${hash}`
}

function verifyPassword(password: string, hashedPasswordWithSalt: string): boolean {
  const [salt, hash] = hashedPasswordWithSalt.split(":")
  const newHash = pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex")
  return newHash === hash
}

// User methods
export const createUser = async (name: string | null, email: string, passwordPlain: string): Promise<User | null> => {
  try {
    const password_hash = hashPassword(passwordPlain)
    const [user] = await sql<User[]>`
      INSERT INTO users (name, email, password_hash)
      VALUES (${name}, ${email}, ${password_hash})
      RETURNING id, name, email, created_at;
    `
    return user || null
  } catch (error: any) {
    if (error.code === "23505") {
      // Unique violation error code
      console.error("User with this email already exists.")
      return null
    }
    console.error("Error creating user:", error)
    throw error
  }
}

export const getUserByEmail = async (email: string): Promise<User | null> => {
  try {
    const [user] = await sql<User[]>`
      SELECT id, name, email, created_at FROM users WHERE email = ${email};
    `
    return user || null
  } catch (error) {
    console.error("Error getting user by email:", error)
    throw error
  }
}

export const verifyUserCredentials = async (email: string, passwordPlain: string): Promise<User | null> => {
  try {
    const [userRecord] = await sql<
      { id: string; name: string; email: string; password_hash: string; created_at: Date }[]
    >`
      SELECT id, name, email, password_hash, created_at FROM users WHERE email = ${email};
    `

    if (!userRecord) {
      return null // User not found
    }

    if (verifyPassword(passwordPlain, userRecord.password_hash)) {
      // Return user object without password hash
      const { password_hash, ...user } = userRecord
      return user
    } else {
      return null // Invalid password
    }
  } catch (error) {
    console.error("Error verifying user credentials:", error)
    throw error
  }
}

export const getUserById = async (id: string): Promise<User | null> => {
  try {
    const [user] = await sql<User[]>`
      SELECT id, name, email, created_at FROM users WHERE id = ${id};
    `
    return user || null
  } catch (error) {
    console.error("Error getting user by ID:", error)
    throw error
  }
}

export const updateUserName = async (id: string, newName: string): Promise<User | null> => {
  try {
    const [user] = await sql<User[]>`
      UPDATE users
      SET name = ${newName}
      WHERE id = ${id}
      RETURNING id, name, email, created_at;
    `
    return user || null
  } catch (error) {
    console.error("Error updating user name:", error)
    throw error
  }
}

// Analysis methods
export const createAnalysis = async (
  userId: string,
  fileName: string,
  fileSize: number,
  fileType: string,
): Promise<Analysis | null> => {
  try {
    const [analysis] = await sql<Analysis[]>`
      INSERT INTO analyses (user_id, file_name, file_size, file_type, status)
      VALUES (${userId}, ${fileName}, ${fileSize}, ${fileType}, 'pending')
      RETURNING id, user_id, file_name, file_size, file_type, upload_date, status, variants_detected, abnormalities_found, therapeutic_suggestions_count, report_url;
    `
    return analysis || null
  } catch (error) {
    console.error("Error creating analysis:", error)
    throw error
  }
}

export const getAnalysesByUserId = async (userId: string): Promise<Analysis[]> => {
  try {
    const analyses = await sql<Analysis[]>`
      SELECT id, user_id, file_name, file_size, file_type, upload_date, status, variants_detected, abnormalities_found, therapeutic_suggestions_count, report_url
      FROM analyses
      WHERE user_id = ${userId}
      ORDER BY upload_date DESC;
    `
    return analyses
  } catch (error) {
    console.error("Error getting analyses by user ID:", error)
    throw error
  }
}

export const getAnalysisById = async (id: string): Promise<Analysis | null> => {
  try {
    const [analysis] = await sql<Analysis[]>`
      SELECT id, user_id, file_name, file_size, file_type, upload_date, status, variants_detected, abnormalities_found, therapeutic_suggestions_count, report_url
      FROM analyses
      WHERE id = ${id};
    `
    return analysis || null
  } catch (error) {
    console.error("Error getting analysis by ID:", error)
    throw error
  }
}

export const updateAnalysisStatus = async (
  id: string,
  status: Analysis["status"],
  results?: {
    variantsDetected: number
    abnormalitiesFound: number
    therapeuticSuggestions: number
    reportUrl?: string
  },
): Promise<Analysis | null> => {
  try {
    const [analysis] = await sql<Analysis[]>`
      UPDATE analyses
      SET
        status = ${status},
        variants_detected = ${results?.variantsDetected || null},
        abnormalities_found = ${results?.abnormalitiesFound || null},
        therapeutic_suggestions_count = ${results?.therapeuticSuggestions || null},
        report_url = ${results?.reportUrl || null}
      WHERE id = ${id}
      RETURNING id, user_id, file_name, file_size, file_type, upload_date, status, variants_detected, abnormalities_found, therapeutic_suggestions_count, report_url;
    `
    return analysis || null
  } catch (error) {
    console.error("Error updating analysis status:", error)
    throw error
  }
}

// Mock function to simulate DNA analysis (now updates real DB)
export const processDnaAnalysis = async (analysisId: string): Promise<void> => {
  const analysis = await getAnalysisById(analysisId)
  if (!analysis) return

  // Update status to processing
  await updateAnalysisStatus(analysisId, "processing")

  // Simulate processing time
  await new Promise((resolve) => setTimeout(resolve, 5000))

  // Generate mock results
  const results = {
    variantsDetected: Math.floor(Math.random() * 10) + 1,
    abnormalitiesFound: Math.floor(Math.random() * 5),
    therapeuticSuggestions: Math.floor(Math.random() * 3) + 1,
    reportUrl: `/reports/${analysisId}.pdf`, // Mock report URL
  }

  // Update with completed status and results
  await updateAnalysisStatus(analysisId, "completed", results)
}
