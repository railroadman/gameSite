import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getBasketWithItems, createOrder } from "@/lib/baskets-repository";
import { CreateOrderRequest } from "@/types/basket";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required for checkout" },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    const body: CreateOrderRequest = await request.json().catch(() => ({}));
    const giftRecipientEmail = body.giftRecipientEmail?.trim();

    if (giftRecipientEmail && !/^\S+@\S+\.\S+$/.test(giftRecipientEmail)) {
      return NextResponse.json(
        { error: "Invalid gift recipient email" },
        { status: 400 }
      );
    }
    
    // Get user's basket
    const basketResponse = await getBasketWithItems(userId, undefined);
    
    if (!basketResponse) {
      return NextResponse.json(
        { error: "Basket not found" },
        { status: 404 }
      );
    }
    
    if (basketResponse.items.length === 0) {
      return NextResponse.json(
        { error: "Cannot checkout empty basket" },
        { status: 400 }
      );
    }
    
    // Create order
    const order = await createOrder(
      userId,
      basketResponse.basket.id,
      basketResponse.summary.total,
      giftRecipientEmail
    );
    
    return NextResponse.json({
      order,
      success: true,
      message: giftRecipientEmail
        ? `Gift order created successfully for ${giftRecipientEmail}`
        : "Order created successfully",
    });
  } catch (error) {
    console.error("Error during checkout:", error);
    
    if (error instanceof Error) {
      if (error.message.includes('Basket not found')) {
        return NextResponse.json(
          { error: error.message },
          { status: 404 }
        );
      }
      if (error.message.includes('does not belong to user')) {
        return NextResponse.json(
          { error: error.message },
          { status: 403 }
        );
      }
      if (error.message.includes('empty basket')) {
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
    }
    
    return NextResponse.json(
      { error: "Failed to process checkout" },
      { status: 500 }
    );
  }
}
