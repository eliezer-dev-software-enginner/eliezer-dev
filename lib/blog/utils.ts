import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Combina classes condicionais com `clsx` e resolve conflitos de utilitários
 * Tailwind com `twMerge` (por exemplo, `p-2 p-4` resulta apenas em `p-4`).
 * @param inputs Classes, arrays ou objetos condicionais aceitos por `clsx`
 * @returns String de classes pronta para o atributo `className`
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
