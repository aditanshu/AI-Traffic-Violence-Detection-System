"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { AlertTriangle, Download, Share2, Eye, Clock, MapPin, Camera } from "lucide-react"

interface Violation {
  type: string
  confidence: number
  bbox: [number, number, number, number]
}

interface DetectionResultsProps {
  results: {
    violations: Violation[]
    totalViolations: number
    imageUrl: string
  }
}

export function DetectionResults({ results }: DetectionResultsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const [isImageLoaded, setIsImageLoaded] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)

  // Simulate processing progress
  useEffect(() => {
    const interval = setInterval(() => {
      setProcessingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 200)

    return () => clearInterval(interval)
  }, [])

  // Draw bounding boxes when image loads
  useEffect(() => {
    if (isImageLoaded && results.violations.length > 0) {
      drawBoundingBoxes()
    }
  }, [isImageLoaded, results.violations])

  const drawBoundingBoxes = () => {
    if (!canvasRef.current || !imageRef.current) return

    const canvas = canvasRef.current
    const image = imageRef.current
    const ctx = canvas.getContext("2d")

    if (!ctx) return

    // Set canvas size to match image
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw bounding boxes for each violation
    results.violations.forEach((violation, index) => {
      const [x, y, width, height] = violation.bbox

      // Choose color based on violation type
      const colors = {
        "No Helmet": "#ef4444",
        "No Seatbelt": "#f97316",
        "Red Light Jump": "#dc2626",
        "Wrong Lane": "#eab308",
      }

      const color = colors[violation.type as keyof typeof colors] || "#ef4444"

      // Draw bounding box
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, width, height)

      // Draw label background
      const labelText = `${violation.type} (${Math.round(violation.confidence * 100)}%)`
      const textMetrics = ctx.measureText(labelText)
      const labelWidth = textMetrics.width + 16
      const labelHeight = 28

      ctx.fillStyle = color
      ctx.fillRect(x, y - labelHeight, labelWidth, labelHeight)

      // Draw label text
      ctx.fillStyle = "white"
      ctx.font = "bold 14px Arial"
      ctx.fillText(labelText, x + 8, y - 8)

      // Draw violation number
      ctx.fillStyle = color
      ctx.fillRect(x - 30, y, 25, 25)
      ctx.fillStyle = "white"
      ctx.font = "bold 12px Arial"
      ctx.fillText((index + 1).toString(), x - 22, y + 16)
    })
  }

  const handleImageLoad = () => {
    setIsImageLoaded(true)
  }

  const downloadReport = () => {
    // In real implementation, this would generate a PDF report
    const reportData = {
      timestamp: new Date().toISOString(),
      violations: results.violations,
      totalViolations: results.totalViolations,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `violation-report-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const shareResults = () => {
    if (navigator.share) {
      navigator.share({
        title: "Traffic Violation Detection Results",
        text: `Detected ${results.totalViolations} traffic violations`,
        url: window.location.href,
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Processing Progress */}
      {processingProgress < 100 && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Processing Image...</span>
                <span className="text-sm text-muted-foreground">{processingProgress}%</span>
              </div>
              <Progress value={processingProgress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Detection Results
              </CardTitle>
              <CardDescription>AI-powered traffic violation analysis completed</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadReport}>
                <Download className="h-4 w-4 mr-2" />
                Download Report
              </Button>
              <Button variant="outline" size="sm" onClick={shareResults}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <span className="font-semibold text-destructive">Total Violations</span>
              </div>
              <p className="text-3xl font-bold text-destructive">{results.totalViolations}</p>
            </div>

            <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="h-5 w-5 text-accent" />
                <span className="font-semibold text-accent">Detection Accuracy</span>
              </div>
              <p className="text-3xl font-bold text-accent">
                {Math.round(
                  (results.violations.reduce((acc, v) => acc + v.confidence, 0) / results.violations.length) * 100,
                )}
                %
              </p>
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">Processing Time</span>
              </div>
              <p className="text-3xl font-bold">2.3s</p>
            </div>
          </div>

          {/* Violation Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Detected Violations</h3>
            {results.violations.map((violation, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-destructive text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <span className="font-medium">{violation.type}</span>
                    <p className="text-sm text-muted-foreground">
                      Confidence: {Math.round(violation.confidence * 100)}%
                    </p>
                  </div>
                </div>
                <Badge variant="destructive">High Risk</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Image with Annotations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Annotated Image
          </CardTitle>
          <CardDescription>Original image with detected violations highlighted</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative bg-muted rounded-lg overflow-hidden">
            <img
              ref={imageRef}
              src={results.imageUrl || "/placeholder.svg"}
              alt="Traffic scene with violations"
              className="w-full h-auto"
              onLoad={handleImageLoad}
            />
            <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
          </div>

          {results.violations.length > 0 && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Legend:</strong> Colored boxes indicate detected violations. Numbers correspond to the violation
                list above.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Detection Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Timestamp:</span>
                <span>{new Date().toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Model Version:</span>
                <span>Groq-Traffic-v2.1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Processing Mode:</span>
                <span>Real-time Detection</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Image Resolution:</span>
                <span>1920x1080</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">File Size:</span>
                <span>2.4 MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Location:</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  Traffic Junction A1
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
