/**
 * Escape LIKE/ILIKE wildcards so user-controlled text is matched literally.
 * Postgres uses backslash as the default escape character.
 */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}
