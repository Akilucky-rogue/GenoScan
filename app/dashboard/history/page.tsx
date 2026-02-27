"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { FlaskRoundIcon as Flask, ArrowLeft, FileText, ExternalLink } from "lucide-react"
import { getAnalysesByUserId, getUserById, type Analysis, type User } from "@/lib/db" // Import Analysis and User types
import Cookies from "js-cookie" // Import js-cookie

export default function HistoryPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [analyses, setAnalyses] = useState<Analysis[]>([]) // Use Analysis type
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuthAndFetchData = async () => {
      const userId = Cookies.get("userId")
      if (!userId) {
        router.push("/auth/login")
        return
      }

      try {
        const fetchedUser = await getUserById(userId)
        if (fetchedUser) {
          setUser(fetchedUser)
          const userAnalyses = await getAnalysesByUserId(fetchedUser.id) // Use fetchedUser.id
          setAnalyses(userAnalyses)
        } else {
          Cookies.remove("isAuthenticated")
          Cookies.remove("userId")
          Cookies.remove("userName")
          router.push("/auth/login")
        }
      } catch (error) {
        console.error("Failed to fetch user or analyses:", error)
        Cookies.remove("isAuthenticated")
        Cookies.remove("userId")
        Cookies.remove("userName")
        router.push("/auth/login")
      } finally {
        setLoading(false)
      }
    }

    checkAuthAndFetchData()
  }, [router])

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading analysis history...</div>
  }

  if (!user) {
    return null // Should be redirected by now
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Flask className="h-6 w-6 text-primary" />
          <span>GenomeScan</span>
        </Link>
        <div className="ml-auto flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>
      <main className="flex-1 py-6 md:py-10">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col space-y-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Analysis History</h1>
              <p className="text-muted-foreground">View your previous DNA sequence analyses and results.</p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Previous Analyses</CardTitle>
                <CardDescription>A list of all your DNA sequence analyses and their results.</CardDescription>
              </CardHeader>
              <CardContent>
                {analyses.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No analyses found</h3>
                    <p className="text-sm text-muted-foreground mt-1 mb-4">
                      You haven't performed any DNA sequence analyses yet.
                    </p>
                    <Link href="/dashboard">
                      <Button>Start New Analysis</Button>
                    </Link>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File Name</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Results</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analyses.map((analysis) => (
                        <TableRow key={analysis.id}>
                          <TableCell className="font-medium">{analysis.file_name}</TableCell>
                          <TableCell>{new Date(analysis.upload_date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                analysis.status === "completed"
                                  ? "default"
                                  : analysis.status === "processing"
                                    ? "secondary"
                                    : analysis.status === "failed"
                                      ? "destructive"
                                      : "outline"
                              }
                            >
                              {analysis.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {analysis.status === "completed" && analysis.variants_detected !== null ? (
                              <div className="text-sm">
                                <p>{analysis.variants_detected} variants</p>
                                <p>{analysis.abnormalities_found} abnormalities</p>
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {analysis.status === "completed" && (
                              <Link href={`/dashboard/analysis/${analysis.id}`}>
                                <Button variant="outline" size="sm">
                                  View
                                  <ExternalLink className="h-3 w-3 ml-1" />
                                </Button>
                              </Link>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
