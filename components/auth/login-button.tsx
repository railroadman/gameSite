"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";

interface LoginButtonProps {
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export function LoginButton({
  className,
  variant = "outline",
  size = "default",
}: LoginButtonProps) {
  const handleLogin = () => {
    signIn("google", { callbackUrl: "/" });
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleLogin}
      className={className}
    >
      <LogIn className="mr-2 h-4 w-4" />
      Sign in with Google
    </Button>
  );
}