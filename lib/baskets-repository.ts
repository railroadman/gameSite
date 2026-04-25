import pool from "./db";
import { 
  Basket, 
  BasketItem, 
  BasketItemWithGame, 
  BasketResponse, 
  BasketSummary,
  Order
} from "@/types/basket";

function mapBasketRow(row: any): Basket {
  return {
    id: row.id,
    userId: row.user_id,
    basketId: row.basket_id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBasketItemRow(row: any): BasketItem {
  return {
    id: row.id,
    basketId: row.basket_id,
    gameId: row.game_id,
    quantity: row.quantity,
    addedAt: row.added_at,
    updatedAt: row.updated_at,
  };
}

function mapBasketItemWithGameRow(row: any): BasketItemWithGame {
  return {
    id: row.id,
    basketId: row.basket_id,
    gameId: row.game_id,
    quantity: row.quantity,
    addedAt: row.added_at,
    updatedAt: row.updated_at,
    game: {
      id: row.game_id,
      title: row.game_title,
      price: parseFloat(row.game_price),
      discount: parseInt(row.game_discount, 10),
      imageUrl: row.game_image_url,
    },
  };
}

function mapOrderRow(row: any): Order {
  return {
    id: row.id,
    userId: row.user_id,
    basketId: row.basket_id,
    totalAmount: parseFloat(row.total_amount),
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function findOrCreateBasket(
  userId?: string,
  basketId?: string
): Promise<Basket> {
  const validUserId = userId ? userId : undefined;

  // If we have userId, verify user exists before trying to find/create basket
  if (validUserId) {
    // Check if user exists in users table
    const userCheck = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [validUserId]
    );
    
    if (userCheck.rows.length > 0) {
      // User exists, find user basket
      const result = await pool.query(
        `
        SELECT * FROM baskets 
        WHERE user_id = $1 AND status = 'active'
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [validUserId]
      );
      
      if (result.rows.length > 0) {
        return mapBasketRow(result.rows[0]);
      }
      
      // Create new user basket
      const createResult = await pool.query(
        `
        INSERT INTO baskets (user_id, status)
        VALUES ($1, 'active')
        RETURNING *
        `,
        [validUserId]
      );
      
      return mapBasketRow(createResult.rows[0]);
    }

    if (!basketId) {
      throw new Error('User not found for basket lookup');
    }

    console.warn('User does not exist in database, falling back to provided anonymous basket id');
  }
  
  // If we have basketId (anonymous user)
  if (basketId) {
    const result = await pool.query(
      `
      SELECT * FROM baskets 
      WHERE basket_id = $1
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [basketId]
    );
    
    if (result.rows.length > 0) {
      // If basket exists but is not active, reactivate it
      if (result.rows[0].status !== 'active') {
        await pool.query(
          'UPDATE baskets SET status = $1, updated_at = NOW() WHERE id = $2',
          ['active', result.rows[0].id]
        );
        result.rows[0].status = 'active';
      }
      return mapBasketRow(result.rows[0]);
    }
  }
  
  // Create new anonymous basket (generate basket_id if not provided)
  const newBasketId = basketId || crypto.randomUUID();
  const createResult = await pool.query(
    `
    INSERT INTO baskets (basket_id, status)
    VALUES ($1, 'active')
    RETURNING *
    `,
    [newBasketId]
  );
  
  return mapBasketRow(createResult.rows[0]);
}

export async function getBasketWithItems(
  userId?: string,
  basketId?: string
): Promise<BasketResponse | null> {
  let basket;
  try {
    basket = await findOrCreateBasket(userId, basketId);
  } catch (error) {
    // If basket cannot be found/created, return null
    console.error('Error in findOrCreateBasket:', error);
    return null;
  }
  
  const result = await pool.query(
    `
    SELECT 
      bi.*,
      g.title as game_title,
      g.price as game_price,
      g.discount as game_discount,
      g.image_url as game_image_url
    FROM basket_items bi
    JOIN games g ON bi.game_id = g.id
    WHERE bi.basket_id = $1
    ORDER BY bi.added_at DESC
    `,
    [basket.id]
  );
  
  const items = result.rows.map(mapBasketItemWithGameRow);
  
  // Calculate summary
  let subtotal = 0;
  let totalItems = 0;
  
  for (const item of items) {
    const itemPrice = item.game.price * (1 - item.game.discount / 100);
    subtotal += itemPrice * item.quantity;
    totalItems += item.quantity;
  }
  
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;
  
  const summary: BasketSummary = {
    subtotal,
    tax,
    total,
    totalItems,
  };
  
  return {
    basket,
    items,
    summary,
  };
}

export async function addItemToBasket(
  basketId: string,
  gameId: string,
  quantity: number,
  userId?: string
): Promise<BasketItem> {
  // Digital games can only be bought as a single copy
  if (quantity !== 1) {
    throw new Error('Digital games can only be added as a single copy');
  }
  
  // Check if game exists
  const gameResult = await pool.query(
    'SELECT id FROM games WHERE id = $1',
    [gameId]
  );
  
  if (gameResult.rows.length === 0) {
    throw new Error('Game not found');
  }

  if (userId) {
    const ownedResult = await pool.query(
      `
      SELECT 1
      FROM orders o
      JOIN baskets b ON b.id = o.basket_id
      JOIN basket_items bi ON bi.basket_id = b.id
      WHERE o.user_id = $1
        AND o.status IN ('paid', 'completed')
        AND bi.game_id = $2
      LIMIT 1
      `,
      [userId, gameId]
    );

    if (ownedResult.rows.length > 0) {
      throw new Error('You already own this game. Buy it as a gift instead.');
    }
  }
  
  // Try to update existing item or insert new
  const result = await pool.query(
    `
    INSERT INTO basket_items (basket_id, game_id, quantity)
    VALUES ($1, $2, $3)
    ON CONFLICT (basket_id, game_id) 
    DO UPDATE SET 
      quantity = 1,
      updated_at = NOW()
    RETURNING *
    `,
    [basketId, gameId, 1]
  );
  
  // Update basket updated_at
  await pool.query(
    'UPDATE baskets SET updated_at = NOW() WHERE id = $1',
    [basketId]
  );
  
  return mapBasketItemRow(result.rows[0]);
}

export async function updateItemQuantity(
  itemId: string,
  quantity: number
): Promise<BasketItem | null> {
  if (quantity < 1) {
    // Remove item if quantity is 0 or negative
    await removeItemFromBasket(itemId);
    return null;
  }
  
  if (quantity !== 1) {
    throw new Error('Digital games can only be purchased as a single copy');
  }
  
  const result = await pool.query(
    `
    UPDATE basket_items 
    SET quantity = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *
    `,
    [quantity, itemId]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  // Update basket updated_at
  const item = mapBasketItemRow(result.rows[0]);
  await pool.query(
    'UPDATE baskets SET updated_at = NOW() WHERE id = $1',
    [item.basketId]
  );
  
  return item;
}

export async function removeItemFromBasket(itemId: string): Promise<boolean> {
  // Get basket_id before deleting to update basket timestamp
  const itemResult = await pool.query(
    'SELECT basket_id FROM basket_items WHERE id = $1',
    [itemId]
  );
  
  if (itemResult.rows.length === 0) {
    return false;
  }
  
  const basketId = itemResult.rows[0].basket_id;
  
  const result = await pool.query(
    'DELETE FROM basket_items WHERE id = $1',
    [itemId]
  );
  
  if (result.rowCount === 0) {
    return false;
  }
  
  // Update basket updated_at
  await pool.query(
    'UPDATE baskets SET updated_at = NOW() WHERE id = $1',
    [basketId]
  );
  
  return true;
}

export async function clearBasket(basketId: string): Promise<boolean> {
  const result = await pool.query(
    'DELETE FROM basket_items WHERE basket_id = $1',
    [basketId]
  );
  
  // Update basket updated_at
  await pool.query(
    'UPDATE baskets SET updated_at = NOW() WHERE id = $1',
    [basketId]
  );
  
  return true;
}

export async function mergeBaskets(
  userBasketId: string,
  anonymousBasketId: string
): Promise<BasketResponse> {
  // Get items from anonymous basket
  const anonymousItems = await pool.query(
    'SELECT * FROM basket_items WHERE basket_id = $1',
    [anonymousBasketId]
  );
  
  // Merge items into user basket
  for (const row of anonymousItems.rows) {
    const item = mapBasketItemRow(row);
    try {
      // Try to add item to user basket (will merge quantities on conflict)
      await pool.query(
        `
        INSERT INTO basket_items (basket_id, game_id, quantity)
        VALUES ($1, $2, $3)
        ON CONFLICT (basket_id, game_id) 
        DO UPDATE SET 
          quantity = basket_items.quantity + EXCLUDED.quantity,
          updated_at = NOW()
        `,
        [userBasketId, item.gameId, item.quantity]
      );
    } catch (error) {
      // If quantity exceeds limit, cap at 1000
      if (error instanceof Error && error.message.includes('check constraint')) {
        await pool.query(
          `
          INSERT INTO basket_items (basket_id, game_id, quantity)
          VALUES ($1, $2, $3)
          ON CONFLICT (basket_id, game_id) 
          DO UPDATE SET 
            quantity = 1000,
            updated_at = NOW()
          `,
          [userBasketId, item.gameId, Math.min(item.quantity, 1000)]
        );
      } else {
        throw error;
      }
    }
  }
  
  // Mark anonymous basket as merged
  await pool.query(
    "UPDATE baskets SET status = 'merged', updated_at = NOW() WHERE id = $1",
    [anonymousBasketId]
  );
  
  // Clear anonymous basket items
  await clearBasket(anonymousBasketId);
  
  // Update user basket timestamp
  await pool.query(
    'UPDATE baskets SET updated_at = NOW() WHERE id = $1',
    [userBasketId]
  );
  
  // Return updated user basket
  const userBasketResult = await pool.query(
    'SELECT * FROM baskets WHERE id = $1',
    [userBasketId]
  );
  
  if (userBasketResult.rows.length === 0) {
    throw new Error('User basket not found after merge');
  }
  
  const userBasket = mapBasketRow(userBasketResult.rows[0]);
  
  // Get updated basket with items using userId
  const basketResponse = await getBasketWithItems(userBasket.userId || undefined, undefined);
  if (!basketResponse) {
    throw new Error('Failed to get basket after merge');
  }
  
  return basketResponse;
}

export async function createOrder(
  userId: string,
  basketId: string,
  totalAmount: number,
  giftRecipientEmail?: string
): Promise<Order> {
  // Validate basket belongs to user
  const basketResult = await pool.query(
    'SELECT * FROM baskets WHERE id = $1 AND status = \'active\'',
    [basketId]
  );
  
  if (basketResult.rows.length === 0) {
    throw new Error('Basket not found or not active');
  }
  
  const basket = mapBasketRow(basketResult.rows[0]);
  if (basket.userId !== userId) {
    throw new Error('Basket does not belong to user');
  }
  
  // Check if basket has items
  const itemsResult = await pool.query(
    'SELECT COUNT(*) as item_count FROM basket_items WHERE basket_id = $1',
    [basketId]
  );
  
  if (parseInt(itemsResult.rows[0].item_count, 10) === 0) {
    throw new Error('Cannot create order for empty basket');
  }

  if (!giftRecipientEmail) {
    const ownedItemsResult = await pool.query(
      `
      SELECT DISTINCT g.title
      FROM basket_items current_items
      JOIN games g ON g.id = current_items.game_id
      WHERE current_items.basket_id = $1
        AND EXISTS (
          SELECT 1
          FROM orders o
          JOIN baskets purchased_basket ON purchased_basket.id = o.basket_id
          JOIN basket_items purchased_items ON purchased_items.basket_id = purchased_basket.id
          WHERE o.user_id = $2
            AND o.status IN ('paid', 'completed')
            AND purchased_items.game_id = current_items.game_id
        )
      ORDER BY g.title ASC
      `,
      [basketId, userId]
    );

    if (ownedItemsResult.rows.length > 0) {
      const ownedTitles = ownedItemsResult.rows.map((row) => row.title).join(', ');
      throw new Error(`You already own: ${ownedTitles}. Use gift checkout for these games.`);
    }
  }
  
  // Create order
  const result = await pool.query(
    `
    INSERT INTO orders (user_id, basket_id, total_amount, status)
    VALUES ($1, $2, $3, 'pending')
    RETURNING *
    `,
    [userId, basketId, totalAmount]
  );
  
  // Mark basket as completed
  await pool.query(
    "UPDATE baskets SET status = 'completed', updated_at = NOW() WHERE id = $1",
    [basketId]
  );

  if (!giftRecipientEmail) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS library_game_stats (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
        is_installed BOOLEAN NOT NULL DEFAULT false,
        playtime_minutes INTEGER NOT NULL DEFAULT 0 CHECK (playtime_minutes >= 0),
        last_played_at TIMESTAMP,
        updated_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (user_id, game_id)
      )
    `);

    await pool.query(
      `
      INSERT INTO library_game_stats (user_id, game_id, is_installed, playtime_minutes)
      SELECT $1, bi.game_id, false, 0
      FROM basket_items bi
      WHERE bi.basket_id = $2
      ON CONFLICT (user_id, game_id) DO NOTHING
      `,
      [userId, basketId]
    );
  }
  
  return mapOrderRow(result.rows[0]);
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const result = await pool.query(
    'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  
  return result.rows.map(mapOrderRow);
}
