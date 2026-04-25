import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { promises as fs } from "fs";
import {
  getBasketWithItems,
  addItemToBasket,
  updateItemQuantity,
  removeItemFromBasket,
  clearBasket,
  mergeBaskets,
} from "@/lib/baskets-repository";
import { AddToBasketRequest, UpdateQuantityRequest } from "@/types/basket";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const basketIdHeader = request.headers.get("X-Basket-Id");
    const basketId = basketIdHeader && basketIdHeader.trim() !== '' ? basketIdHeader : undefined;
    
    // If user is authenticated but has basketId header, merge baskets
    if (userId && basketId) {
      // First get user basket to get its ID
      const userBasketResponse = await getBasketWithItems(userId, undefined);
      if (userBasketResponse && userBasketResponse.basket.userId === userId) {
        // Get anonymous basket
        const anonymousBasketResponse = await getBasketWithItems(undefined, basketId);
        if (anonymousBasketResponse && anonymousBasketResponse.items.length > 0) {
          // Merge baskets
          await mergeBaskets(userBasketResponse.basket.id, anonymousBasketResponse.basket.id);
          
          // Return merged basket
          const mergedBasket = await getBasketWithItems(userId, undefined);
          return NextResponse.json(mergedBasket);
        }
      }
    }
    
    // Get basket (either user basket or anonymous basket)
    const basketResponse = await getBasketWithItems(userId || undefined, basketId || undefined);
    
    if (!basketResponse) {
      return NextResponse.json(
        { error: "Failed to get basket" },
        { status: 500 }
      );
    }
    
    return NextResponse.json(basketResponse);
  } catch (error) {
    console.error("Error fetching basket:", error);
    return NextResponse.json(
      { error: "Failed to fetch basket" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const basketId = request.headers.get("X-Basket-Id");
    
    // Log request
    try {
      const logDir = process.cwd() + '/logs';
      await fs.mkdir(logDir, { recursive: true });
      const logFile = logDir + '/basket.log';
      await fs.appendFile(logFile, `${new Date().toISOString()} POST basketId=${basketId} userId=${userId}\n`);
    } catch (logError) {
      // ignore
    }
    
    if (!basketId && !userId) {
      return NextResponse.json(
        { error: "Either authentication or X-Basket-Id header is required" },
        { status: 400 }
      );
    }
    
    const body: AddToBasketRequest = await request.json();
    
    if (body.gameId == null) {
      return NextResponse.json(
        { error: "gameId is required" },
        { status: 400 }
      );
    }
    
    // Get or create basket
    const basketResponse = await getBasketWithItems(userId || undefined, basketId || undefined);
    if (!basketResponse) {
      console.error('POST /api/basket: getBasketWithItems returned null');
      // Log to file
      try {
        const logDir = process.cwd() + '/logs';
        await fs.mkdir(logDir, { recursive: true });
        const logFile = logDir + '/basket.log';
        await fs.appendFile(logFile, `${new Date().toISOString()} ERROR getBasketWithItems returned null basketId=${basketId} userId=${userId}\n`);
      } catch (logError) {
        // ignore
      }
      return NextResponse.json(
        { error: "Failed to get or create basket" },
        { status: 500 }
      );
    }
    // Add item to basket
    await addItemToBasket(basketResponse.basket.id, body.gameId, 1, userId || undefined);
    
    // Return updated basket
    const updatedBasket = await getBasketWithItems(userId || undefined, basketId || undefined);
    return NextResponse.json(updatedBasket);
  } catch (error) {
    console.error("Error adding item to basket:", error);
    
    if (error instanceof Error) {
      if (error.message.includes('single copy')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
      if (error.message.includes('already own')) {
        return NextResponse.json(
          { error: error.message },
          { status: 409 }
        );
      }
      if (error.message.includes('single copy')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
      if (error.message.includes('Game not found')) {
        return NextResponse.json(
          { error: error.message },
          { status: 404 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Failed to add item to basket" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const basketId = request.headers.get("X-Basket-Id");
    
    if (!basketId && !userId) {
      return NextResponse.json(
        { error: "Either authentication or X-Basket-Id header is required" },
        { status: 400 }
      );
    }
    
    // Get itemId from URL query params
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");
    
    if (!itemId) {
      return NextResponse.json(
        { error: "itemId query parameter is required" },
        { status: 400 }
      );
    }
    
    const body: UpdateQuantityRequest = await request.json();
    
    if (body.quantity === undefined) {
      return NextResponse.json(
        { error: "quantity is required" },
        { status: 400 }
      );
    }
    
    // Get basket to verify ownership
    const basketResponse = await getBasketWithItems(userId || undefined, basketId || undefined);
    if (!basketResponse) {
      return NextResponse.json(
        { error: "Basket not found" },
        { status: 404 }
      );
    }
    
    // Verify item belongs to basket
    const item = basketResponse.items.find(i => i.id === itemId);
    if (!item) {
      return NextResponse.json(
        { error: "Item not found in basket" },
        { status: 404 }
      );
    }
    
    // Update item quantity
    const updatedItem = await updateItemQuantity(itemId, body.quantity);
    
    // Return updated basket
    const updatedBasket = await getBasketWithItems(userId || undefined, basketId || undefined);
    return NextResponse.json(updatedBasket);
  } catch (error) {
    console.error("Error updating basket item:", error);
    
    if (error instanceof Error) {
      if (error.message.includes('Quantity cannot exceed')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
      if (error.message.includes('single copy')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Failed to update basket item" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const basketId = request.headers.get("X-Basket-Id");
    
    if (!basketId && !userId) {
      return NextResponse.json(
        { error: "Either authentication or X-Basket-Id header is required" },
        { status: 400 }
      );
    }
    
    // Get itemId from URL query params
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");
    
    if (!itemId) {
      return NextResponse.json(
        { error: "itemId query parameter is required" },
        { status: 400 }
      );
    }
    
    // Get basket to verify ownership
    const basketResponse = await getBasketWithItems(userId || undefined, basketId || undefined);
    if (!basketResponse) {
      return NextResponse.json(
        { error: "Basket not found" },
        { status: 404 }
      );
    }
    
    // Verify item belongs to basket
    const item = basketResponse.items.find(i => i.id === itemId);
    if (!item) {
      return NextResponse.json(
        { error: "Item not found in basket" },
        { status: 404 }
      );
    }
    
    // Remove item from basket
    const success = await removeItemFromBasket(itemId);
    
    if (!success) {
      return NextResponse.json(
        { error: "Failed to remove item from basket" },
        { status: 500 }
      );
    }
    
    // Return updated basket
    const updatedBasket = await getBasketWithItems(userId || undefined, basketId || undefined);
    return NextResponse.json(updatedBasket);
  } catch (error) {
    console.error("Error removing item from basket:", error);
    return NextResponse.json(
      { error: "Failed to remove item from basket" },
      { status: 500 }
    );
  }
}
