"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { ReactNode, useEffect, useRef } from "react";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <SessionProvider>
      <AuthSessionWatcher />
      {children}
    </SessionProvider>
  );
}

function AuthSessionWatcher() {
  const { status } = useSession();
  const prevStatus = useRef(status);
  const resetCart = useCartStore((state) => state.resetCart);
  const resetWishlist = useWishlistStore((state) => state.reset);

  useEffect(() => {
    if (prevStatus.current === "authenticated" && status === "unauthenticated") {
      resetCart();
      resetWishlist();
    }

    prevStatus.current = status;
  }, [status, resetCart, resetWishlist]);

  return null;
}
