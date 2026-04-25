'use client'

import { useEffect } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWishlistStore } from '@/stores/wishlist-store'

export function WishlistNotice() {
  const notice = useWishlistStore((state) => state.notice)
  const clearNotice = useWishlistStore((state) => state.clearNotice)

  useEffect(() => {
    if (!notice) {
      return
    }

    const timeout = window.setTimeout(() => {
      clearNotice()
    }, 1800)

    return () => window.clearTimeout(timeout)
  }, [notice, clearNotice])

  if (!notice) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-[70]">
      <div
        className={cn(
          'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm shadow-lg backdrop-blur',
          notice.type === 'success'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-red-300 bg-red-50 text-red-900'
        )}
      >
        {notice.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
        <span>{notice.message}</span>
      </div>
    </div>
  )
}
