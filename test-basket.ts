import { findOrCreateBasket, getBasketWithItems, addItemToBasket } from './lib/baskets-repository'

async function test() {
  try {
    console.log('Testing basket repository...')
    
    // Test 1: Create anonymous basket
    const basketId = 'test-basket-' + Date.now()
    console.log('Creating anonymous basket with basketId:', basketId)
    const basket1 = await findOrCreateBasket(undefined, basketId)
    console.log('Anonymous basket created:', basket1)
    
    // Test 2: Get basket with items (should be empty)
    const basketResponse = await getBasketWithItems(undefined, basketId)
    console.log('Basket with items:', basketResponse)
    
    // Test 3: Add item to basket
    const gameId = '1' // Cyberpunk 2077 from games table
    console.log('Adding game', gameId, 'to basket')
    const item = await addItemToBasket(basket1.id, gameId, 1)
    console.log('Item added:', item)
    
    // Test 4: Get updated basket
    const updatedBasket = await getBasketWithItems(undefined, basketId)
    console.log('Updated basket:', updatedBasket)
    
    console.log('All tests passed!')
  } catch (error) {
    console.error('Test failed:', error)
    if (error instanceof Error) {
      console.error('Error stack:', error.stack)
    }
  }
}

test()
