"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, Square, Play, Settings, AlertTriangle, CheckCircle, Video, Monitor } from "lucide-react"

interface CameraDevice {
  deviceId: string
  label: string
  kind: string
}

interface DetectedViolation {
  id: string
  type: string
  confidence: number
  timestamp: Date
  bbox: [number, number, number, number]
}

export function LiveCameraFeed() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [cameras, setCameras] = useState<CameraDevice[]>([])
  const [selectedCamera, setSelectedCamera] = useState<string>("")
  const [detectedViolations, setDetectedViolations] = useState<DetectedViolation[]>([])
  const [error, setError] = useState<string>("")
  const [permissionGranted, setPermissionGranted] = useState(false)

  // Get available cameras
  useEffect(() => {
    const getCameras = async () => {
      try {
        // Request camera permission first
        await navigator.mediaDevices.getUserMedia({ video: true })
        setPermissionGranted(true)

        const devices = await navigator.mediaDevices.enumerateDevices()
        const videoDevices = devices.filter((device) => device.kind === "videoinput")
        setCameras(
          videoDevices.map((device) => ({
            deviceId: device.deviceId,
            label: device.label || `Camera ${device.deviceId.slice(0, 8)}`,
            kind: device.kind,
          })),
        )

        if (videoDevices.length > 0) {
          setSelectedCamera(videoDevices[0].deviceId)
        }
      } catch (err) {
        setError("Camera access denied. Please allow camera permissions and refresh the page.")
        console.error("Error accessing cameras:", err)
      }
    }

    getCameras()
  }, [])

  const startStream = async () => {
    if (!selectedCamera) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedCamera,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsStreaming(true)
        setError("")

        // Start mock violation detection
        startViolationDetection()
      }
    } catch (err) {
      setError("Failed to start camera stream. Please check camera permissions.")
      console.error("Error starting stream:", err)
    }
  }

  const stopStream = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
    }
    setIsStreaming(false)
    setIsRecording(false)
  }

  const startViolationDetection = () => {
    // Mock violation detection - in real implementation, this would use Groq ML model
    const violationTypes = ["No Helmet", "No Seatbelt", "Red Light Jump", "Wrong Lane"]

    const detectViolations = () => {
      if (Math.random() > 0.7) {
        // 30% chance of detecting violation
        const violation: DetectedViolation = {
          id: Date.now().toString(),
          type: violationTypes[Math.floor(Math.random() * violationTypes.length)],
          confidence: 0.8 + Math.random() * 0.2, // 80-100% confidence
          timestamp: new Date(),
          bbox: [Math.random() * 400, Math.random() * 300, 100 + Math.random() * 200, 100 + Math.random() * 200],
        }

        setDetectedViolations((prev) => [violation, ...prev.slice(0, 4)]) // Keep last 5

        // Draw bounding box on canvas
        drawBoundingBox(violation)
      }
    }

    const interval = setInterval(detectViolations, 3000) // Check every 3 seconds
    return () => clearInterval(interval)
  }

  const drawBoundingBox = (violation: DetectedViolation) => {
    if (!canvasRef.current || !videoRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current
    const ctx = canvas.getContext("2d")

    if (!ctx) return

    // Set canvas size to match video
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw bounding box
    const [x, y, width, height] = violation.bbox
    ctx.strokeStyle = "#ef4444" // Red color for violations
    ctx.lineWidth = 3
    ctx.strokeRect(x, y, width, height)

    // Draw label
    ctx.fillStyle = "#ef4444"
    ctx.fillRect(x, y - 25, ctx.measureText(violation.type).width + 10, 25)
    ctx.fillStyle = "white"
    ctx.font = "14px Arial"
    ctx.fillText(violation.type, x + 5, y - 8)
  }

  const toggleRecording = () => {
    setIsRecording(!isRecording)
    // In real implementation, this would start/stop video recording
  }

  return (
    <div className="space-y-6">
      {/* Camera Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-accent" />
            Live Camera Feed
          </CardTitle>
          <CardDescription>Select a camera and start live traffic violation detection</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Camera Selection</label>
              <Select value={selectedCamera} onValueChange={setSelectedCamera}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a camera" />
                </SelectTrigger>
                <SelectContent>
                  {cameras.map((camera) => (
                    <SelectItem key={camera.deviceId} value={camera.deviceId}>
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {camera.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              {!isStreaming ? (
                <Button
                  onClick={startStream}
                  disabled={!selectedCamera || !permissionGranted}
                  className="bg-accent hover:bg-accent/90"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start Stream
                </Button>
              ) : (
                <Button onClick={stopStream} variant="destructive">
                  <Square className="h-4 w-4 mr-2" />
                  Stop Stream
                </Button>
              )}

              {isStreaming && (
                <Button onClick={toggleRecording} variant={isRecording ? "destructive" : "outline"}>
                  {isRecording ? (
                    <>
                      <Square className="h-4 w-4 mr-2" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Video className="h-4 w-4 mr-2" />
                      Start Recording
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Feed */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Live Feed</CardTitle>
                <div className="flex items-center gap-2">
                  {isStreaming && (
                    <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                      <div className="w-2 h-2 bg-accent rounded-full mr-2 animate-pulse" />
                      Live
                    </Badge>
                  )}
                  {isRecording && (
                    <Badge variant="destructive">
                      <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                      Recording
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
                {isStreaming ? (
                  <>
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Camera className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        {permissionGranted ? "Select a camera and start streaming" : "Requesting camera permissions..."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detection Results */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Live Detections
              </CardTitle>
              <CardDescription>Real-time violation alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {detectedViolations.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No violations detected</p>
                  </div>
                ) : (
                  detectedViolations.map((violation) => (
                    <div key={violation.id} className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-destructive">{violation.type}</span>
                        <Badge variant="outline" className="text-xs">
                          {Math.round(violation.confidence * 100)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{violation.timestamp.toLocaleTimeString()}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Camera Access</span>
                  <Badge variant={permissionGranted ? "default" : "destructive"}>
                    {permissionGranted ? "Granted" : "Denied"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Stream Status</span>
                  <Badge variant={isStreaming ? "default" : "secondary"}>{isStreaming ? "Active" : "Inactive"}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">AI Detection</span>
                  <Badge variant={isStreaming ? "default" : "secondary"}>{isStreaming ? "Running" : "Stopped"}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
