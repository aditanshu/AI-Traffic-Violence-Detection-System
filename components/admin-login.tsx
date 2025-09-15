"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Shield, Eye, EyeOff, Lock, User, AlertCircle, CheckCircle } from "lucide-react"

interface AdminLoginProps {
  onLogin: () => void
}

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Demo credentials - highlighted for demo purposes
  const demoCredentials = {
    username: "admin",
    password: "demo123",
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Simulate authentication delay
    setTimeout(() => {
      if (username === demoCredentials.username && password === demoCredentials.password) {
        onLogin()
      } else {
        setError("Invalid credentials. Please use the demo credentials shown below.")
      }
      setIsLoading(false)
    }, 1000)
  }

  const fillDemoCredentials = () => {
    setUsername(demoCredentials.username)
    setPassword(demoCredentials.password)
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4">
            <Shield className="h-6 w-6 text-accent" />
          </div>
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>Access the administrative dashboard for traffic monitoring system</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Demo Credentials Alert */}
          <Alert className="border-accent/20 bg-accent/5">
            <CheckCircle className="h-4 w-4 text-accent" />
            <AlertDescription>
              <div className="space-y-2">
                <p className="font-medium text-accent">Demo Credentials:</p>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-3 w-3" />
                    <span>Username: </span>
                    <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 font-mono">
                      {demoCredentials.username}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="h-3 w-3" />
                    <span>Password: </span>
                    <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 font-mono">
                      {demoCredentials.password}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fillDemoCredentials}
                  className="mt-2 text-accent border-accent/20 hover:bg-accent/10 bg-transparent"
                >
                  Use Demo Credentials
                </Button>
              </div>
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Signing In...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">Secure access to traffic monitoring dashboard</p>
          </div>
        </CardContent>
      </Card>

      {/* Security Features */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Security Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-accent rounded-full" />
              <span className="text-sm">End-to-end encryption</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-accent rounded-full" />
              <span className="text-sm">Multi-factor authentication</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-accent rounded-full" />
              <span className="text-sm">Session timeout protection</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-accent rounded-full" />
              <span className="text-sm">Audit trail logging</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
