/**
 * Utility type to pretty-print resolved types (expands intersections, mapped types, etc.)
 * Makes complex types more readable in IDE tooltips
 */
export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};
