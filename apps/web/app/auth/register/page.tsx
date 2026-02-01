"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useAuthStore } from "@/store/auth.store"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

export default function RegisterCard() {
  const signup = useAuthStore((s) => s.signup);
  const isSigningUp = useAuthStore((s)=> s.isSigningUp);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, router]);

 const [name, setName] = useState("");
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [error, setError] = useState("");

 const handleSubmit = async (e : React.FormEvent) => {
  e.preventDefault();
  setError("");
  try{
    await signup(name,email, password);
    router.push("/dashboard");
  }catch(err:any){
    setError(err.response?.data?.message || "Failed to register")
  }
 }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
          <CardDescription className="text-center">
            Enter your details to create your workspace
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
  <div className="space-y-2">
    <Label htmlFor="name">Full Name</Label>
    <Input
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder="John Doe"
    />
  </div>

  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      type="email"
      placeholder="m@example.com"
    />
  </div>

  <div className="space-y-2">
    <Label htmlFor="password">Password</Label>
    <Input
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      type="password"
    />
  </div>

  {error && (
    <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
      {error}
    </div>
  )}

  <Button
    type="submit"
    className="w-full"
    disabled={isSigningUp}
  >
    {isSigningUp ? "Creating Account ..." : "Create Account"}
  </Button>
</form>

        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
