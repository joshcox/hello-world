import type { Prettify } from './types';

/**
 * Type utility to require specific properties (remove optional/undefined)
 */
type Require<T, K extends keyof T> = T & { [P in K]-?: T[P] };

/**
 * Picks specified keys from an object, optionally providing default values.
 * When defaults are provided, undefined is removed from those properties' types.
 * 
 * @param obj - The source object
 * @param keys - Array of keys to pick
 * @param defaultValues - Optional default values for selected keys
 * @returns An object with only the specified keys
 * 
 * @example
 * ```ts
 * const user = { name: 'John', age: 30, email: undefined };
 * const picked = pick(user, ['name', 'email'], { email: '' });
 * // picked.email is string (not string | undefined)
 * ```
 */
// Overload: with defaults, remove undefined from properties that have defaults
export function pick<T, K extends keyof T, D extends Partial<Pick<T, K>>>(
  obj: T,
  keys: K[],
  defaultValues: D
): Require<Pick<T, K>, keyof D & K>;

// Overload: without defaults, preserve original types  
export function pick<T, K extends keyof T>(
  obj: T,
  keys: K[],
  defaultValues?: undefined
): Prettify<Pick<T, K>>;

// Implementation
export function pick<T, K extends keyof T>(
  obj: T,
  keys: K[],
  defaultValues?: Partial<Pick<T, K>>
): Prettify<Pick<T, K> | Require<Pick<T, K>, keyof Partial<Pick<T, K>> & K>> {
  return keys.reduce((acc, key) => {
    const value = obj[key];
    const defaultValue = defaultValues?.[key];
    acc[key] = (value !== undefined && value !== null ? value : defaultValue ?? value);
    return acc;
  }, {} as Pick<T, K>);
}
