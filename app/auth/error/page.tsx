"use client";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AuthErrorPage() {
  const router = useRouter();
  
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Authentication Error</h1>
            <p className="text-muted-foreground mt-2">
              Something went wrong during authentication
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Oops!</CardTitle>
              <CardDescription>
                We encountered an issue with your authentication request
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  This could be due to:
                </p>
                
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Invalid or expired authentication credentials</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Network connectivity issues</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Browser cookie or cache problems</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Temporary service unavailability</span>
                  </li>
                </ul>

                <div className="pt-4 space-y-3">
                  <p className="text-sm font-medium">Try these solutions:</p>
                  <ol className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start">
                      <span className="mr-2">1.</span>
                      <span>Clear your browser cookies and cache</span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">2.</span>
                      <span>Try signing in again</span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">3.</span>
                      <span>Use a different browser or incognito mode</span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">4.</span>
                      <span>Contact support if the issue persists</span>
                    </li>
                   </ol>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-6">
                  <Button variant="outline" className="flex-1" onClick={() => router.push("/auth/signin")}>
                    Try Again
                  </Button>
                  <Button className="flex-1" onClick={() => router.push("/")}>
                    <Home className="mr-2 h-4 w-4" />
                    Back to Home
                  </Button>
                </div>
              </div>
              </CardContent>
             </Card>

           <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Need help?{" "}
              <a href="mailto:support@gamehub.example.com" className="text-primary hover:underline">
                Contact our support team
              </a>
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}