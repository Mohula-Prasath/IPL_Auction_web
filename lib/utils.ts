import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCrore(lakhs: number): string {
  if (lakhs === 0) return "₹0"
  if (lakhs < 100) return `₹${lakhs}L`
  
  const crore = lakhs / 100
  // If it's a whole number, don't show decimals
  if (crore % 1 === 0) {
    return `₹${crore}Cr`
  }
  // Otherwise show up to 2 decimals
  return `₹${crore.toFixed(2)}Cr`
}

export function generateTeamCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}
