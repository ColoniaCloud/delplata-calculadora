import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatGrams(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} kg`;
  }
  return `${Math.round(value)} g`;
}

export function formatNumber(value: number, decimals: number = 1): string {
  return value.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
