"use client";

import Link from 'next/link'
import { Gamepad2, User, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { SearchBar } from '@/components/search-bar'
import { Cart } from '@/components/cart'
import { useSession } from 'next-auth/react'
import { UserMenu } from '@/components/auth/user-menu'
import { LoginButton } from '@/components/auth/login-button'
import { Skeleton } from '@/components/ui/skeleton'

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Gamepad2 className="h-6 w-6" />
            GameHub
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
              Home
            </Link>
            <Link href="/catalog" className="text-sm font-medium hover:text-primary transition-colors">
              Catalog
            </Link>
            <Link href="/catalog?sort=newest" className="text-sm font-medium hover:text-primary transition-colors">
              New Releases
            </Link>
            <Link href="/catalog?onSale=true" className="text-sm font-medium hover:text-primary transition-colors">
              On Sale
            </Link>
            <Link href="/catalog?topSellers=true" className="text-sm font-medium hover:text-primary transition-colors">
              Top Sellers
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:block">
            <SearchBar className="w-64" />
          </div>
          
          <Button variant="ghost" size="icon" className="md:hidden">
            <Search className="h-5 w-5" />
            <span className="sr-only">Search</span>
          </Button>
          
          <Cart />
          
          <AuthSection />
          
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

function AuthSection() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-4 w-20 hidden md:block" />
      </div>
    )
  }

  if (session?.user) {
    return <UserMenu />
  }

  return <LoginButton variant="ghost" size="sm" className="hidden md:flex" />
}
