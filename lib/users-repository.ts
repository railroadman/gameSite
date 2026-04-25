import pool from "./db";
import { User, UserInput } from "@/types/user";
import bcrypt from "bcryptjs";

function mapUserRow(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image,
    provider: row.provider,
    providerId: row.provider_id,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createUser(input: UserInput): Promise<User> {
  let passwordHash = null;
  
  if (input.password) {
    passwordHash = await bcrypt.hash(input.password, 10);
  }
  
  const result = await pool.query(
    `
    INSERT INTO users (id, email, name, image, provider, provider_id, password_hash)
    VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6)
    RETURNING *
    `,
    [
      input.email,
      input.name || null,
      input.image || null,
      input.provider,
      input.providerId || null,
      passwordHash,
    ]
  );
  
  return mapUserRow(result.rows[0]);
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  return mapUserRow(result.rows[0]);
}

export async function findUserByProvider(
  provider: string,
  providerId: string
): Promise<User | null> {
  const result = await pool.query(
    "SELECT * FROM users WHERE provider = $1 AND provider_id = $2",
    [provider, providerId]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  return mapUserRow(result.rows[0]);
}

export async function findUserById(id: string): Promise<User | null> {
  const result = await pool.query(
    "SELECT * FROM users WHERE id = $1",
    [id]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  return mapUserRow(result.rows[0]);
}

export async function updateUser(
  id: string,
  updates: Partial<{ name: string; image: string }>
): Promise<User | null> {
  const fields = [];
  const values = [];
  let paramCount = 1;
  
  if (updates.name !== undefined) {
    fields.push(`name = $${paramCount}`);
    values.push(updates.name);
    paramCount++;
  }
  
  if (updates.image !== undefined) {
    fields.push(`image = $${paramCount}`);
    values.push(updates.image);
    paramCount++;
  }
  
  if (fields.length === 0) {
    return findUserById(id);
  }
  
  fields.push(`updated_at = NOW()`);
  
  const query = `
    UPDATE users 
    SET ${fields.join(", ")}
    WHERE id = $${paramCount}
    RETURNING *
  `;
  
  values.push(id);
  
  const result = await pool.query(query, values);
  
  if (result.rows.length === 0) {
    return null;
  }
  
  return mapUserRow(result.rows[0]);
}

export async function verifyPassword(
  email: string,
  password: string
): Promise<User | null> {
  const user = await findUserByEmail(email);
  
  if (!user || !user.passwordHash) {
    return null;
  }
  
  const isValid = await bcrypt.compare(password, user.passwordHash);
  
  if (!isValid) {
    return null;
  }
  
  return user;
}