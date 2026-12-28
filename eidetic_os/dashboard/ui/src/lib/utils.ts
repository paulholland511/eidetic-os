import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format a count with thousands separators; treats missing values as 0. */
export const fmt = (n: number | undefined) =>
  (n ?? 0).toLocaleString("en-US");
