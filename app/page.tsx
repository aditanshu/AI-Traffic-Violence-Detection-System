"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Camera, Shield, AlertTriangle, Users, BarChart3 } from "lucide-react"
import { LiveCameraFeed } from "@/components/live-camera-feed"
import { AdminLogin } from "@/components/admin-login"
import { DetectionResults } from "@/components/detection-results"

export default function TrafficDetector() {
  const [activeTab, setActiveTab] = useState("detection")
  const [isAdmin, setIsAdmin] = useState(false)
  const [detectionResults, setDetectionResults] = useState(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Simulate detection results
      setTimeout(() => {
        setDetectionResults({
          violations: [
            { type: "No Helmet", confidence: 0.92, bbox: [100, 50, 200, 150] },
            { type: "Red Light Jump", confidence: 0.87, bbox: [300, 100, 450, 250] },
          ],
          totalViolations: 2,
          imageUrl: URL.createObjectURL(file),
        })
      }, 2000)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-accent" />
              <div>
                <h1 className="text-2xl font-bold text-card-foreground">Traffic Violation Detector</h1>
                <p className="text-sm text-muted-foreground">AI-Powered Traffic Monitoring System</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                <Camera className="h-3 w-3 mr-1" />
                Live Detection
              </Badge>
              {!isAdmin && (
                <Button
                  variant="outline"
                  onClick={() => setActiveTab("admin")}
                  className="text-accent border-accent/20 hover:bg-accent/10"
                >
                  Admin Login
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="detection" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Detection
            </TabsTrigger>
            <TabsTrigger value="live" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Live Feed
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Admin
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="detection" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upload Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-accent" />
                    Upload Media
                  </CardTitle>
                  <CardDescription>Upload traffic images or videos for violation detection</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-accent/50 transition-colors">
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground mb-4">
                      Drag and drop your files here, or click to browse
                    </p>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <Button asChild className="bg-accent hover:bg-accent/90">
                      <label htmlFor="file-upload" className="cursor-pointer">
                        Choose Files
                      </label>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Detection Types */}
              <Card>
                <CardHeader>
                  <CardTitle>Detection Capabilities</CardTitle>
                  <CardDescription>Our AI can detect the following traffic violations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: "Helmet Violations", icon: "🏍️", accuracy: "94%" },
                    { name: "Seatbelt Violations", icon: "🚗", accuracy: "91%" },
                    { name: "Red Light Jumps", icon: "🚦", accuracy: "96%" },
                    { name: "Wrong Lane Usage", icon: "🛣️", accuracy: "89%" },
                  ].map((violation, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{violation.icon}</span>
                        <span className="font-medium">{violation.name}</span>
                      </div>
                      <Badge variant="secondary" className="bg-accent/10 text-accent">
                        {violation.accuracy}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Detection Results */}
            {detectionResults && <DetectionResults results={detectionResults} />}
          </TabsContent>

          <TabsContent value="live">
            <LiveCameraFeed />
          </TabsContent>

          <TabsContent value="admin">
            {!isAdmin ? (
              <AdminLogin onLogin={() => setIsAdmin(true)} />
            ) : (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Admin Dashboard</CardTitle>
                    <CardDescription>Manage system settings and view comprehensive reports</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-accent/10 rounded-lg">
                        <h3 className="font-semibold text-accent">Total Violations</h3>
                        <p className="text-2xl font-bold">1,247</p>
                      </div>
                      <div className="p-4 bg-destructive/10 rounded-lg">
                        <h3 className="font-semibold text-destructive">Critical Alerts</h3>
                        <p className="text-2xl font-bold">23</p>
                      </div>
                      <div className="p-4 bg-chart-2/10 rounded-lg">
                        <h3 className="font-semibold text-chart-2">Active Cameras</h3>
                        <p className="text-2xl font-bold">8</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>View violation trends and system performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Analytics dashboard coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
