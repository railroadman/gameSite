import { jest } from '@jest/globals'
import { mockDeep } from 'jest-mock-extended'
import dotenv from 'dotenv'

// Загружаем тестовые переменные окружения
dotenv.config({ path: '.env.test' })

// Глобальные моки
global.jest = jest

// Сброс всех моков перед каждым тестом
beforeEach(() => {
  jest.clearAllMocks()
})

// Утилиты для тестирования
export const createMockPool = () => mockDeep<any>()

// Хелперы для тестов БД
export const mockGameRow = (overrides = {}) => ({
  id: '1',
  title: 'Test Game',
  description: 'Test Description',
  shortDescription: 'Test Short',
  developer: 'Test Developer',
  publisher: 'Test Publisher',
  releaseDate: '2023-01-01',
  genres: ['Action', 'RPG'],
  platforms: ['PC', 'PlayStation 5'],
  rating: 'M',
  price: 59.99,
  discount: 20,
  ratingScore: 4.5,
  reviewCount: 1000,
  tags: ['test', 'action'],
  features: ['Single-player', 'Multiplayer'],
  imageUrl: 'https://example.com/image.jpg',
  screenshots: ['https://example.com/screenshot1.jpg'],
  isNew: true,
  isTopSeller: true,
  isOnSale: true,
  ...overrides,
})
