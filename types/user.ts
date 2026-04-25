export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  provider: 'google' | 'credentials';
  providerId: string | null;
  passwordHash: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserInput {
  email: string;
  name?: string;
  image?: string;
  provider: 'google' | 'credentials';
  providerId?: string;
  password?: string;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}