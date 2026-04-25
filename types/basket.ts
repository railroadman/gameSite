export type BasketStatus = 'active' | 'merged' | 'completed';

export interface Basket {
  id: string;
  userId: string | null;
  basketId: string | null; // Client-generated UUID for anonymous baskets
  status: BasketStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface BasketItem {
  id: string;
  basketId: string;
  gameId: string;
  quantity: number;
  addedAt: Date;
  updatedAt: Date;
}

export interface BasketItemWithGame extends BasketItem {
  game: {
    id: string;
    title: string;
    price: number;
    discount: number;
    imageUrl: string;
  };
}

export interface BasketWithItems {
  basket: Basket;
  items: BasketItemWithGame[];
}

export interface AddToBasketRequest {
  gameId: string;
  quantity: number;
}

export interface UpdateQuantityRequest {
  quantity: number;
}

export interface BasketSummary {
  subtotal: number;
  tax: number;
  total: number;
  totalItems: number;
}

export interface BasketResponse {
  basket: Basket;
  items: BasketItemWithGame[];
  summary: BasketSummary;
}

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'completed';

export interface Order {
  id: string;
  userId: string;
  basketId: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
}

export interface CreateOrderRequest {
  paymentMethod?: string;
  giftRecipientEmail?: string;
  // Additional payment info can be added later
}

export interface CreateOrderResponse {
  order: Order;
  success: boolean;
}
