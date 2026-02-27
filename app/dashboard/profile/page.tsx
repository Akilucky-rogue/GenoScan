"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle } from "lucide-react"
import Cookies from "js-cookie"
import { getUserById, updateUserName, type User } from "@/lib/db" // Import User type

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; message: string } | null>(null)

  useEffect(() => {
    const fetchUser = async () => {
      const userId = Cookies.get("userId")
      if (!userId) {
        router.push("/auth/login")
        return
      }
      try {
        const fetchedUser = await getUserById(userId)
        if (fetchedUser) {
          setUser(fetchedUser)
          setName(fetchedUser.name || "")
        } else {
          router.push("/auth/login") // User not found in DB
        }
      } catch (error) {
        console.error("Failed to fetch user:", error)
        router.push("/auth/login")
      }
    }
    fetchUser()
  }, [router])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setStatusMessage(null)

    if (!user) {
      setStatusMessage({ type: "error", message: "User not loaded." })
      setIsLoading(false)
      return
    }

    try {
      const updatedUser = await updateUserName(user.id, name)
      if (updatedUser) {
        setUser(updatedUser)
        Cookies.set("userName", updatedUser.name || updatedUser.email, { expires: 7 })
        setStatusMessage({ type: "success", message: "Profile updated successfully!" })
      } else {
        setStatusMessage({ type: "error", message: "Failed to update profile." })
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      setStatusMessage({ type: "error", message: "An error occurred while updating profile." })
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) {
    return <div className="flex justify-center items-center h-screen">Loading user profile...</div>
  }

  return (
    <div className="container py-6 md:py-10">
      <div className="flex flex-col space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Profile</h1>
          <p className="text-muted-foreground">Manage your account settings and personal information.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your name and email address.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {statusMessage && (
                <Alert variant={statusMessage.type === "success" ? "default" : "destructive"}>
                  {statusMessage.type === "success" ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertTitle>{statusMessage.type === "success" ? "Success!" : "Error!"}</AlertTitle>
                  <AlertDescription>{statusMessage.message}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={user.email}
                  disabled // Email is typically not editable directly here
                />
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Add more sections like password change, notification settings etc. */}
      </div>
    </div>
  )
}
