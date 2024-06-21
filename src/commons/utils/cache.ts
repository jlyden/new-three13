import NodeCache from 'node-cache';
import { ApiError, notFoundError } from '../errors/api-error';

const CACHE_TTL = 36000; // 60 * 60 * 10

const cache = new NodeCache({ stdTTL: CACHE_TTL });

/**
 * Until a real DB solution is implemented, use this to get 'auto-incrementing' ids
 */
export function getNextId(table: string): number {
  let nextId: number

  const mostRecentId = cache.get(table) as number
  if (mostRecentId) {
    nextId = mostRecentId + 1
  } else {
    nextId = 1;
  }

  cache.set(table, nextId)
  return nextId;
}

export function saveToCache(key: string, value: object): void {
  cache.set(key, value);
}

export function getFromCache(key: string): object {
  const value = cache.get(key);
  if (!value) {
    const message = `Cache empty for key: ${key}`;
    throw new ApiError({ ...notFoundError, message });
  }
  return value as object;
}

export function deleteFromCache(key: string): void {
  cache.del(key);
}

export function flushCache(): void {
  cache.flushAll();
}
