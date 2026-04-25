"use client"

import { useEffect, useMemo, useState } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const heroSlides = [
  {
    chip: 'Breaking: Expansion Live',
    title: 'Discover Your Next',
    accent: 'Favorite Game',
    description:
      'Elden Ring: Shadow of the Erdtree launches with massive new regions, late-game bosses, and fresh weapon classes.',
    primaryHref: '/game/elden-ring',
    primaryLabel: 'Read Spotlight',
    secondaryHref: '/catalog?query=elden%20ring',
    secondaryLabel: 'Find Similar Games',
  },
  {
    chip: 'Developer Update',
    title: 'Patch Notes &',
    accent: 'Meta Shifts',
    description:
      'Helldivers 2 adds new stratagems and balance changes. Check what loadouts are dominating this week.',
    primaryHref: '/catalog?query=helldivers',
    primaryLabel: 'See The Update',
    secondaryHref: '/catalog?sortBy=popular',
    secondaryLabel: 'Popular Right Now',
  },
  {
    chip: 'Weekend Event',
    title: 'Limited-Time',
    accent: 'Co-op Deals',
    description:
      'Grab discounted co-op hits for your squad. Event bundles rotate every 48 hours with extra rewards.',
    primaryHref: '/catalog?onSale=true',
    primaryLabel: 'Open Deal Hub',
    secondaryHref: '/catalog?genres=Multiplayer',
    secondaryLabel: 'Browse Co-op',
  },
  {
    chip: 'Community Picks',
    title: 'Top-Rated Games',
    accent: 'This Month',
    description:
      'Explore titles with standout player reviews, high replay value, and strong post-launch support.',
    primaryHref: '/catalog?sortBy=rating',
    primaryLabel: 'View Top Rated',
    secondaryHref: '/catalog?isNew=true',
    secondaryLabel: 'New Releases',
  },
] as const

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const activeSlide = useMemo(() => heroSlides[activeIndex], [activeIndex])

  useEffect(() => {
    if (isPaused) {
      return
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroSlides.length)
    }, 5000)

    return () => window.clearInterval(timer)
  }, [isPaused])

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % heroSlides.length)
  }

  return (
    <section
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-background to-background border"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-2xl">
          <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm mb-6">
            <Sparkles className="mr-2 h-4 w-4" />
            {activeSlide.chip}
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            {activeSlide.title}
            <span className="text-primary block">{activeSlide.accent}</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-lg">
            {activeSlide.description}
          </p>
          
           <div className="flex flex-col sm:flex-row gap-4">
             <Link
                href={activeSlide.primaryHref}
                className={cn(buttonVariants({ size: "lg" }))}
              >
                {activeSlide.primaryLabel}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href={activeSlide.secondaryHref}
                className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
              >
                {activeSlide.secondaryLabel}
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-background/80 hover:bg-background"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {heroSlides.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    className={cn(
                      'h-2.5 rounded-full transition-all',
                      index === activeIndex ? 'w-7 bg-primary' : 'w-2.5 bg-muted-foreground/40 hover:bg-muted-foreground/70'
                    )}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-background/80 hover:bg-background"
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
        </div>
      </div>
      
      <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:block">
        <div className="absolute inset-0 bg-gradient-to-l from-background to-transparent" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary/10 blur-3xl" />

        <div className="absolute right-8 top-1/2 w-72 -translate-y-1/2 space-y-2">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.chip}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                'w-full rounded-lg border p-3 text-left transition-colors',
                index === activeIndex ? 'border-primary/50 bg-primary/10' : 'bg-background/80 hover:bg-background'
              )}
            >
              <p className="text-xs text-muted-foreground">{slide.chip}</p>
              <p className="line-clamp-1 text-sm font-medium">{slide.accent}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
