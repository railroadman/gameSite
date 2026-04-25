# Документация проекта GameHub - Steam-like Game Catalog

## Оглавление
1. [Обзор проекта](#обзор-проекта)
2. [Структура проекта](#структура-проекта)
3. [Маршрутизация (App Router)](#маршрутизация-app-router)
4. [Компоненты](#компоненты)
   - [UI Components](#ui-components)
   - [Layout Components](#layout-components)
   - [Business Components](#business-components)
5. [Состояние (State Management)](#состояние-state-management)
6. [Типы данных](#типы-данных)
7. [Утилиты](#утилиты)
8. [Конфигурация](#конфигурация)
9. [Стили и темы](#стили-и-темы)
10. [Запуск и сборка](#запуск-и-сборка)
11. [Известные проблемы и решения](#известные-проблемы-и-решения)
12. [Моки данных](#моки-данных)
13. [API и интеграции](#api-и-интеграции)
14. [Тестирование](#тестирование)
15. [Деплой](#деплой)
16. [Разработка](#разработка)

## Обзор проекта

GameHub - это современный каталог игр, вдохновленный Steam. Приложение предоставляет:
- Просмотр каталога игр с фильтрацией и сортировкой
- Поиск игр по названию, разработчику, жанрам
- Детальные страницы игр
- Корзину для покупок
- Темную/светлую тему
- Адаптивный дизайн

**Технологический стек:**
- Next.js 16.2.3 (App Router)
- React 19.2.4
- TypeScript
- Tailwind CSS
- Zustand (управление состоянием)
- Base UI (компоненты)
- next-themes (темы)

## Структура проекта

```
├── app/                    # Страницы App Router
│   ├── layout.tsx         # Корневой layout
│   ├── page.tsx           # Главная страница
│   ├── catalog/
│   │   └── page.tsx       # Страница каталога
│   ├── game/[id]/
│   │   └── page.tsx       # Детальная страница игры
│   └── search/
│       └── page.tsx       # Страница поиска
├── components/            # React компоненты
│   ├── ui/               # Переиспользуемые UI компоненты
│   ├── header.tsx        # Шапка сайта
│   ├── footer.tsx        # Подвал сайта
│   ├── hero.tsx          # Герой-секция
│   ├── game-grid.tsx     # Сетка игр
│   ├── game-card.tsx     # Карточка игры
│   ├── filter-sidebar.tsx # Боковая панель фильтров
│   ├── search-bar.tsx    # Поисковая строка
│   ├── cart.tsx          # Компонент корзины
│   ├── add-to-cart-button.tsx # Кнопка добавления в корзину
│   └── theme-toggle.tsx  # Переключатель темы
├── stores/               # Zustand stores
│   └── cart-store.ts     # Хранилище корзины
├── types/                # TypeScript типы
│   └── game.ts          # Типы игр и фильтров
├── data/                 # Моки данных
│   └── games.ts         # Массив игр
├── utils/                # Вспомогательные функции
│   └── index.ts         # Утилиты форматирования
├── lib/                  # Вспомогательные библиотеки
│   └── utils.ts         # Утилиты классов (cn)
├── providers/            # React провайдеры
│   └── theme-provider.tsx # Провайдер тем
├── public/               # Статические файлы
├── hooks/                # Кастомные хуки
├── next.config.ts        # Конфигурация Next.js
├── tailwind.config.ts    # Конфигурация Tailwind
├── tsconfig.json         # Конфигурация TypeScript
└── package.json          # Зависимости и скрипты
```

## Маршрутизация (App Router)

### Доступные маршруты:

| Маршрут | Компонент | Описание |
|---------|-----------|----------|
| `/` | `app/page.tsx` | Главная страница с hero секцией и featured играми |
| `/catalog` | `app/catalog/page.tsx` | Полный каталог игр с фильтрами и сортировкой |
| `/game/[id]` | `app/game/[id]/page.tsx` | Детальная страница игры по ID |
| `/search` | `app/search/page.tsx` | Страница поиска с результатами |

### Динамические параметры:
- `/game/[id]` - принимает параметр `id` (строка)

### Query параметры:
- `/search?q=query` - поисковый запрос
- `/catalog?onSale=true` - фильтр распродаж

## Компоненты

### UI Components (`/components/ui/`)

Базовые компоненты построены на Base UI с использованием `class-variance-authority` для вариантов.

#### `button.tsx`
- **Назначение**: Кнопка с вариантами стилей
- **Варианты**: `variant`: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`
- **Размеры**: `size`: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`
- **Использование**:
  ```tsx
  <Button variant="outline" size="lg">Click me</Button>
  ```

#### `input.tsx`
- **Назначение**: Текстовое поле ввода
- **Особенности**: Поддержка различных типов, placeholder

#### `checkbox.tsx`
- **Назначение**: Чекбокс с состояниями
- **Использование**: В фильтрах по жанрам и платформам

#### `slider.tsx`
- **Назначение**: Слайдер для выбора диапазона
- **Использование**: Фильтры цены и рейтинга
- **Типы**: Принимает `number | readonly number[]`

#### `select.tsx`
- **Назначение**: Выпадающий список
- **Компоненты**: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`
- **Использование**: Сортировка в каталоге

#### `badge.tsx`
- **Назначение**: Бейдж для статусов
- **Использование**: Отображение меток (New, -20%, Top Seller)

#### `label.tsx`
- **Назначение**: Метка для элементов формы

#### `separator.tsx`
- **Назначение**: Разделитель

### Layout Components

#### `header.tsx`
- **Назначение**: Шапка сайта
- **Содержит**: Логотип, навигацию, поиск, корзину, переключатель темы
- **Особенности**: Адаптивный дизайн, фиксированная позиция

#### `footer.tsx`
- **Назначение**: Подвал сайта
- **Содержит**: Ссылки, информацию о компании, копирайт

#### `hero.tsx`
- **Назначение**: Герой-секция на главной странице
- **Особенности**: Градиентный фон, призывы к действию

### Business Components

#### `game-grid.tsx`
- **Назначение**: Отображение сетки игр
- **Пропсы**: `games: Game[]`, `title?: string`, `description?: string`
- **Особенности**: Адаптивная сетка, отображение заголовка и описания

#### `game-card.tsx`
- **Назначение**: Карточка отдельной игры
- **Пропсы**: `game: Game`
- **Содержит**: Изображение, название, разработчик, рейтинг, жанры, цену, кнопку добавления в корзину
- **Особенности**: 
  - Ссылка на детальную страницу игры
  - Отображение скидок и статусов
  - Интерактивное добавление в корзину

#### `filter-sidebar.tsx`
- **Назначение**: Боковая панель фильтров
- **Пропсы**: `filters: FilterOptions`, `onChange: (filters) => void`, `onReset: () => void`
- **Фильтры**: 
  - Ценовой диапазон (слайдер 0-100$)
  - Жанры (чекбоксы)
  - Платформы (чекбоксы)
  - Статус (On Sale, New Releases)
  - Рейтинг (слайдер 0-5)
- **Особенности**: Адаптивный дизайн, мобильное меню

#### `search-bar.tsx`
- **Назначение**: Поисковая строка с автодополнением
- **Пропсы**: `className?: string`
- **Функционал**: 
  - Поиск по названию, разработчику, жанрам
  - Выпадающие результаты (до 5)
  - Очистка поиска
  - Ссылка на полные результаты

#### `cart.tsx`
- **Назначение**: Модальное окно корзины
- **Функционал**:
  - Отображение добавленных игр
  - Изменение количества
  - Удаление из корзины
  - Расчет суммы, налогов, итога
  - Кнопки очистки и оформления заказа

#### `add-to-cart-button.tsx`
- **Назначение**: Кнопка добавления в корзину
- **Пропсы**: `game: Game`, `className?: string`
- **Особенности**: Интеграция с `useCartStore`

#### `theme-toggle.tsx`
- **Назначение**: Переключатель темной/светлой темы
- **Особенности**: Использует `next-themes`, иконки солнца/луны

## Состояние (State Management)

### Корзина (`stores/cart-store.ts`)
Хранилище Zustand с persistence (localStorage).

#### Состояние:
```typescript
interface CartStore {
  items: CartItem[]          // Товары в корзине
  addItem: (game: Game) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getSubtotal: () => number
  getTotal: () => number
}
```

#### Методы:
- `addItem`: Добавляет игру или увеличивает количество
- `removeItem`: Удаляет игру по ID
- `updateQuantity`: Обновляет количество (при 0 удаляет)
- `clearCart`: Очищает корзину
- `getTotalItems`: Суммарное количество товаров
- `getSubtotal`: Сумма без налогов
- `getTotal`: Итог с налогом (10%)

#### Использование:
```tsx
const { items, addItem, getTotalItems } = useCartStore()
```

## Типы данных

### Основные типы (`types/game.ts`)

#### `GameGenre`
Тип жанров игры:
```typescript
type GameGenre = 'Action' | 'Adventure' | 'RPG' | 'Strategy' | 'Simulation' | 
                 'Sports' | 'Racing' | 'Horror' | 'Indie' | 'Multiplayer' | 
                 'Open World' | 'Shooter' | 'Platformer' | 'Puzzle' | 'Arcade' |
                 'Sandbox' | 'Battle Royale' | 'Rogue-like' | 'Life' | 'Tactical'
```

#### `GamePlatform`
Тип платформ:
```typescript
type GamePlatform = 'PC' | 'PlayStation 5' | 'Xbox Series X' | 
                    'Nintendo Switch' | 'iOS' | 'Android' | 'Mac'
```

#### `GameRating`
Возрастной рейтинг:
```typescript
type GameRating = 'E' | 'E10+' | 'T' | 'M' | 'AO'
```

#### `Game`
Основной интерфейс игры:
```typescript
interface Game {
  id: string
  title: string
  description: string
  shortDescription: string
  developer: string
  publisher: string
  releaseDate: string
  genres: GameGenre[]
  platforms: GamePlatform[]
  rating: GameRating
  price: number
  discount: number          // Процент скидки (0-100)
  ratingScore: number      // Рейтинг 0-5
  reviewCount: number
  tags: string[]
  features: string[]
  imageUrl: string
  screenshots: string[]
  isNew: boolean
  isTopSeller: boolean
  isOnSale: boolean
}
```

#### `CartItem`
Товар в корзине:
```typescript
interface CartItem extends Game {
  quantity: number
  addedAt: string
}
```

#### `FilterOptions`
Параметры фильтрации:
```typescript
interface FilterOptions {
  genres: GameGenre[]
  platforms: GamePlatform[]
  minPrice: number
  maxPrice: number
  minRating: number
  onSale: boolean
  isNew: boolean
}
```

#### `SortOption`
Параметры сортировки:
```typescript
interface SortOption {
  label: string
  value: 'newest' | 'price-low' | 'price-high' | 'rating' | 'popular'
}
```

## Утилиты

### `utils/index.ts`

#### `formatPrice(price: number): string`
Форматирует цену в долларах. Возвращает "Free" для цены 0.
```typescript
formatPrice(59.99) // "$59.99"
formatPrice(0)     // "Free"
```

#### `calculateDiscountedPrice(price: number, discount: number): number`
Рассчитывает цену со скидкой.
```typescript
calculateDiscountedPrice(100, 20) // 80
```

#### `formatDiscountedPrice(price: number, discount: number): string`
Форматирует цену со скидкой.
```typescript
formatDiscountedPrice(100, 20) // "$80.00"
```

#### `getRatingColor(rating: number): string`
Возвращает класс цвета для рейтинга:
- ≥4.5: `text-green-600`
- ≥4.0: `text-yellow-600`
- ≥3.0: `text-orange-600`
- <3.0: `text-red-600`

#### `formatDate(dateString: string): string`
Форматирует дату в читаемый вид.
```typescript
formatDate('2023-12-15') // "December 15, 2023"
```

#### `pluralize(count: number, singular: string, plural: string): string`
Склоняет слова в зависимости от количества.
```typescript
pluralize(1, 'game', 'games') // "game"
pluralize(5, 'game', 'games') // "games"
```

#### `truncateText(text: string, maxLength: number): string`
Обрезает текст с добавлением "..."
```typescript
truncateText('Long text here', 8) // "Long tex..."
```

### `lib/utils.ts`
#### `cn(...inputs: ClassValue[]): string`
Утилита для объединения классов с использованием `clsx` и `tailwind-merge`.

## Конфигурация

### `next.config.ts`
```typescript
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        pathname: '/**',
      },
    ],
  },
};
```

### `tailwind.config.ts`
Конфигурация Tailwind с кастомными цветами, шрифтами и темами.

### `tsconfig.json`
Стандартная конфигурация Next.js с путями:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## Стили и темы

### Tailwind CSS
- Используется Tailwind CSS v4
- Кастомные цвета определены в `tailwind.config.ts`
- Адаптивные классы для мобильных устройств

### Темная/светлая тема
Реализована с помощью `next-themes`. Провайдер оборачивает приложение в `app/layout.tsx`.

#### `providers/theme-provider.tsx`
```tsx
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

#### Использование в layout:
```tsx
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
  disableTransitionOnChange
>
```

### Глобальные стили (`app/globals.css`)
- Сброс стилей
- Кастомные CSS переменные для темы
- Базовые стили типографики

## Запуск и сборка

### Скрипты npm:
```bash
npm run dev      # Запуск в режиме разработки
npm run build    # Сборка для production
npm start        # Запуск production сборки
```

### Требования:
- Node.js 18+ 
- npm или yarn

### Запуск разработки:
1. Установите зависимости: `npm install`
2. Запустите dev сервер: `npm run dev`
3. Откройте http://localhost:3000

### Сборка для production:
1. Выполните сборку: `npm run build`
2. Запустите production: `npm start`

## Известные проблемы и решения

### 1. Ошибка парсинга ECMAScript
**Проблема**: Синтаксические ошибки в JSX атрибутах
**Решение**: Всегда использовать корректный JSX синтаксис:
- `href={/game/}` → `href={`/game/${game.id}`}`
- `className=\ h-4 w-4\` → `className="h-4 w-4"`

### 2. Ошибка TypeScript с типами жанров
**Проблема**: При добавлении новых жанров в `data/games.ts` необходимо обновить тип `GameGenre`
**Решение**: Добавить новый жанр в объединение типов в `types/game.ts`

### 3. Ошибка Next.js Image
**Проблема**: Хост изображений не настроен в next.config.ts
**Решение**: Добавить хост в `remotePatterns`:
```typescript
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'via.placeholder.com', pathname: '/**' },
  ],
}
```

### 4. Ошибка useSearchParams() в Suspense
**Проблема**: `useSearchParams()` требует Suspense boundary в App Router
**Решение**: Обернуть клиентский компонент в Suspense:
```tsx
export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  )
}
```

### 5. Ошибка типа Slider
**Проблема**: `onValueChange` принимает `number | readonly number[]`, но обработчик ожидает `number[]`
**Решение**: Преобразовать значение в массив:
```tsx
const handlePriceChange = (value: number | readonly number[]) => {
  const arr = Array.isArray(value) ? value : [value, value]
  onChange({ ...filters, minPrice: arr[0], maxPrice: arr[1] })
}
```

### 6. Ошибка Button с asChild
**Проблема**: Компонент Button из Base UI не поддерживает проп `asChild`
**Решение**: Использовать Link с классами buttonVariants:
```tsx
<Link href="/catalog" className={cn(buttonVariants({ size: "lg" }))}>
  Browse Catalog
</Link>
```

## Моки данных

### `data/games.ts`
Содержит массив из 15 игр с детальной информацией. Каждая игра включает:
- Все поля интерфейса `Game`
- Placeholder изображения с via.placeholder.com
- Реалистичные цены, рейтинги, описания
- Разнообразные жанры и платформы

**Пример структуры:**
```typescript
{
  id: '1',
  title: 'Cyberpunk 2077',
  description: '...',
  shortDescription: 'Open-world RPG set in Night City',
  developer: 'CD Projekt Red',
  publisher: 'CD Projekt',
  releaseDate: '2020-12-10',
  genres: ['Action', 'RPG', 'Open World'],
  platforms: ['PC', 'PlayStation 5', 'Xbox Series X'],
  rating: 'M',
  price: 59.99,
  discount: 20,
  ratingScore: 4.2,
  reviewCount: 150000,
  tags: ['cyberpunk', 'futuristic', 'rpg'],
  features: ['Single Player', 'Open World', 'Character Customization'],
  imageUrl: 'https://via.placeholder.com/400x225/1e293b/ffffff?text=Cyberpunk+2077',
  screenshots: [...],
  isNew: false,
  isTopSeller: true,
  isOnSale: true,
}
```

## API и интеграции

### Текущая архитектура API
Проект использует клиентскую архитектуру с моками данных. Все данные хранятся в `data/games.ts` и загружаются напрямую в компоненты.

### Потенциальные интеграции с бэкендом

#### 1. REST API для игр
```typescript
// Пример эндпоинтов:
GET    /api/games          // Получить все игры с пагинацией
GET    /api/games/:id      // Получить игру по ID
GET    /api/games/search   // Поиск игр
GET    /api/games/filter   // Фильтрация игр
```

#### 2. GraphQL API
```graphql
type Query {
  games(
    limit: Int
    offset: Int
    filters: GameFilters
    sort: SortOption
  ): GameConnection!
  game(id: ID!): Game
  searchGames(query: String!): [Game!]!
}

type Game {
  id: ID!
  title: String!
  description: String!
  # ... все поля из интерфейса Game
}

input GameFilters {
  genres: [String!]
  platforms: [String!]
  minPrice: Float
  maxPrice: Float
  minRating: Float
  onSale: Boolean
  isNew: Boolean
}
```

#### 3. Интеграция с реальным бэкендом
Для подключения к реальному API:

1. **Создание сервиса API**:
```typescript
// services/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const gameService = {
  async getGames(params?: GameFilters): Promise<Game[]> {
    const response = await fetch(`${API_BASE}/games?${new URLSearchParams(params)}`);
    return response.json();
  },
  
  async getGame(id: string): Promise<Game> {
    const response = await fetch(`${API_BASE}/games/${id}`);
    return response.json();
  },
  
  async searchGames(query: string): Promise<Game[]> {
    const response = await fetch(`${API_BASE}/games/search?q=${encodeURIComponent(query)}`);
    return response.json();
  }
};
```

2. **Обновление компонентов**:
- Заменить импорт `games` из `data/games.ts` на вызовы `gameService`
- Добавить состояния загрузки и ошибок
- Реализовать кэширование с помощью React Query или SWR

#### 4. Next.js API Routes
Пример создания API маршрутов в Next.js:

```typescript
// app/api/games/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { games } from '@/data/games';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  // Фильтрация
  let filteredGames = [...games];
  
  const genre = searchParams.get('genre');
  if (genre) {
    filteredGames = filteredGames.filter(game => 
      game.genres.includes(genre as GameGenre)
    );
  }
  
  const limit = parseInt(searchParams.get('limit') || '10');
  const offset = parseInt(searchParams.get('offset') || '0');
  
  const paginatedGames = filteredGames.slice(offset, offset + limit);
  
  return NextResponse.json({
    data: paginatedGames,
    total: filteredGames.length,
    limit,
    offset
  });
}
```

#### 5. WebSocket для реального времени
Для функций в реальном времени (уведомления о скидках, обновления инвентаря):
```typescript
// hooks/useWebSocket.ts
import { useEffect, useCallback } from 'react';

export function useWebSocket(url: string, onMessage: (data: any) => void) {
  useEffect(() => {
    const ws = new WebSocket(url);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);
    };
    
    return () => ws.close();
  }, [url, onMessage]);
}
```

#### 6. Аутентификация и авторизация
```typescript
// services/auth.ts
export const authService = {
  async login(email: string, password: string): Promise<{ token: string }> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  },
  
  async register(userData: RegisterData): Promise<void> {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.json();
  }
};
```

#### 7. Платежная интеграция (Stripe/PayPal)
```typescript
// services/payment.ts
export const paymentService = {
  async createCheckoutSession(items: CartItem[]): Promise<{ sessionId: string }> {
    const response = await fetch('/api/payment/create-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items })
    });
    return response.json();
  },
  
  async getOrderStatus(sessionId: string): Promise<OrderStatus> {
    const response = await fetch(`/api/payment/status/${sessionId}`);
    return response.json();
  }
};
```

### Переменные окружения
Для конфигурации API:
```env
NEXT_PUBLIC_API_URL=https://api.gamehub.com/v1
NEXT_PUBLIC_WS_URL=wss://api.gamehub.com/ws
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Миграция с моков на реальный API
1. Создать сервисный слой абстракции
2. Реализовать fallback на моки при отсутствии API
3. Поэтапно заменять вызовы в компонентах
4. Добавить индикаторы загрузки и обработку ошибок

## Тестирование

### Проверка сборки:
```bash
npm run build
```

### Проверка типов:
```bash
npx tsc --noEmit
```

## Деплой

### На Vercel (рекомендуется):
1. Подключите репозиторий GitHub к Vercel
2. Настройки сборки определяются автоматически
3. Домен будет предоставлен автоматически

### На других платформах:
1. Выполните `npm run build`
2. Скопируйте `.next`, `public`, `package.json` на сервер
3. Установите зависимости `npm install --production`
4. Запустите `npm start`

## Разработка

### Добавление новой игры:
1. Добавьте объект игры в `data/games.ts`
2. Убедитесь, что все жанры есть в `GameGenre`
3. Проверьте сборку: `npm run build`

### Добавление нового фильтра:
1. Добавьте поле в `FilterOptions` (`types/game.ts`)
2. Добавьте UI элемент в `filter-sidebar.tsx`
3. Обновите логику фильтрации в `app/catalog/page.tsx`

### Добавление нового UI компонента:
1. Создайте компонент в `components/ui/`
2. Используйте Base UI как основу
3. Добавьте варианты через `class-variance-authority`
4. Экспортируйте из `components/ui/index.ts`

---

*Документация обновлена: 13 апреля 2026*  
*Добавлен раздел API и интеграции*