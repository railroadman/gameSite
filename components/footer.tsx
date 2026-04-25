import Link from 'next/link'
import { Gamepad2, MessageCircle, Heart, Share2, Mail } from 'lucide-react'

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted/20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <Gamepad2 className="h-6 w-6" />
              GameHub
            </Link>
            <p className="text-muted-foreground">
              The ultimate destination for gamers. Discover, play, and connect.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="text-muted-foreground hover:text-primary">
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Heart className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Share2 className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Shop</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/catalog" className="text-muted-foreground hover:text-primary">
                  All Games
                </Link>
              </li>
              <li>
                <Link href="/catalog?sort=newest" className="text-muted-foreground hover:text-primary">
                  New Releases
                </Link>
              </li>
              <li>
                <Link href="/catalog?onSale=true" className="text-muted-foreground hover:text-primary">
                  On Sale
                </Link>
              </li>
              <li>
                <Link href="/catalog?topSellers=true" className="text-muted-foreground hover:text-primary">
                  Top Sellers
                </Link>
              </li>
              <li>
                <Link href="/catalog?genre=Indie" className="text-muted-foreground hover:text-primary">
                  Indie Games
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Refunds
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  System Requirements
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Community Guidelines
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Cookie Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Legal Notice
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary">
                  Accessibility
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} GameHub. All rights reserved. All trademarks are property of their respective owners.</p>
          <p className="mt-2">This is a demonstration project. Not affiliated with Steam or Valve.</p>
        </div>
      </div>
    </footer>
  )
}
