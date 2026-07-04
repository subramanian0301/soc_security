import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { AUTH_CONSTANTS } from '../constants';

// ─── Password Hashing ────────────────────────────────────
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, AUTH_CONSTANTS.BCRYPT_ROUNDS);
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ─── UUID Generation ─────────────────────────────────────
export function generateUUID(): string {
  return uuidv4();
}

// ─── Random Token ────────────────────────────────────────
export function generateToken(length = 64): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < length; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// ─── Slug Generation ─────────────────────────────────────
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ─── Date Utilities ──────────────────────────────────────
export function isExpired(date: Date): boolean {
  return new Date() > new Date(date);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

// ─── Object Utilities ────────────────────────────────────
export function omit<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[],
): Omit<T, K> {
  const result = { ...obj };
  keys.forEach((key) => delete result[key]);
  return result;
}

export function pick<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[],
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach((key) => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}

// ─── Build Prisma Where Clause ───────────────────────────
export function buildWhereClause(filters: Record<string, any>): Record<string, any> {
  const where: Record<string, any> = {};

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;

    if (key === 'search') continue; // handled separately
    if (key === 'startDate') {
      where.createdAt = { ...where.createdAt, gte: new Date(value as string) };
      continue;
    }
    if (key === 'endDate') {
      where.createdAt = { ...where.createdAt, lte: new Date(value as string) };
      continue;
    }

    where[key] = value;
  }

  // Soft delete filter
  where.deletedAt = null;

  return where;
}

// ─── Build Prisma OrderBy ────────────────────────────────
export function buildOrderBy(
  sortBy = 'createdAt',
  sortOrder: 'asc' | 'desc' = 'desc',
): Record<string, 'asc' | 'desc'> {
  return { [sortBy]: sortOrder };
}
