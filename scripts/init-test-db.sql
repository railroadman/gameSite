-- Инициализация тестовой базы данных
CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  short_description TEXT NOT NULL,
  developer TEXT NOT NULL,
  publisher TEXT NOT NULL,
  release_date DATE NOT NULL,
  genres TEXT[] NOT NULL,
  platforms TEXT[] NOT NULL,
  rating TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  rating_score DECIMAL(3,1) NOT NULL,
  review_count INTEGER NOT NULL,
  tags TEXT[] NOT NULL,
  features TEXT[] NOT NULL,
  image_url TEXT NOT NULL,
  screenshots TEXT[] NOT NULL,
  is_new BOOLEAN NOT NULL DEFAULT false,
  is_top_seller BOOLEAN NOT NULL DEFAULT false,
  is_on_sale BOOLEAN NOT NULL DEFAULT false
);

-- Индексы для производительности
CREATE INDEX IF NOT EXISTS idx_games_title ON games(title);
CREATE INDEX IF NOT EXISTS idx_games_genres ON games USING gin(genres);
CREATE INDEX IF NOT EXISTS idx_games_platforms ON games USING gin(platforms);
CREATE INDEX IF NOT EXISTS idx_games_is_new ON games(is_new) WHERE is_new = true;
CREATE INDEX IF NOT EXISTS idx_games_is_top_seller ON games(is_top_seller) WHERE is_top_seller = true;
CREATE INDEX IF NOT EXISTS idx_games_is_on_sale ON games(is_on_sale) WHERE is_on_sale = true;
