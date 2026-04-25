import { jest } from '@jest/globals'
import { 
  GET as getBasketHandler,
  POST as postBasketHandler,
  PUT as putBasketHandler,
  DELETE as deleteBasketHandler
} from '@/app/api/basket/route'
import { auth } from '@/lib/auth'
import { NextRequest } from 'next/server'

// Mock auth only
jest.mock('@/lib/auth')
const mockedAuth = jest.mocked(auth)

describe('Basket API Debug - Real Repository', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should handle authenticated user with X-Basket-Id header (merge scenario)', async () => {
    const userId = 'eba6fb03-af72-4848-907f-e9b067d4dc5f'
    const basketId = 'debug-merge-' + Date.now()

    mockedAuth.mockResolvedValue({
      user: { id: userId, email: 'test@example.com' },
      expires: new Date().toISOString(),
    } as any)

    // First, test GET to see if merge happens
    const url = 'http://localhost/api/basket'
    const headers = new Headers()
    headers.set('X-Basket-Id', basketId)
    const request = new NextRequest(url, { headers })
    
    console.log('Testing GET with userId and basketId')
    const response = await getBasketHandler(request)
    const data = await response.json()
    
    console.log('GET Response status:', response.status)
    console.log('GET Response data:', JSON.stringify(data, null, 2))
    
    expect(response.status).toBe(200)
    expect(data.basket.userId).toBe(userId)
    expect(data.basket.basketId).toBeNull()
    
    // Now add item to basket (should use user basket)
    const postHeaders = new Headers()
    postHeaders.set('Content-Type', 'application/json')
    postHeaders.set('X-Basket-Id', basketId)
    const body = JSON.stringify({ gameId: '1', quantity: 1 })
    const postRequest = new NextRequest(url, { 
      method: 'POST', 
      headers: postHeaders, 
      body 
    })
    
    console.log('Testing POST with userId and basketId')
    const postResponse = await postBasketHandler(postRequest)
    const postData = await postResponse.json()
    
    console.log('POST Response status:', postResponse.status)
    console.log('POST Response data:', JSON.stringify(postData, null, 2))
    
    expect(postResponse.status).toBe(200)
    expect(postData.basket.userId).toBe(userId)
    expect(postData.items).toHaveLength(1)
  })
})