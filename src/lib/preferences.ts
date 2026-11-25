import type { Category } from './conversions'

export type Preferences = {
  theme: 'dark' | 'light'
  decimals: 2 | 3 | 4
  favorites: Category[]
  autoAdvance: boolean
}

export const defaultPreferences: Preferences = {
  theme: 'light',
  decimals: 2,
  favorites: [],
  autoAdvance: true,
}
const key = 'rd-studio:preferences:v1'

export function loadPreferences(): Preferences {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!stored || typeof stored !== 'object') return { ...defaultPreferences }
    const value = stored as Record<string, unknown>
    return {
      theme: value.theme === 'dark' ? 'dark' : 'light',
      decimals: value.decimals === 3 || value.decimals === 4 ? value.decimals : 2,
      autoAdvance: value.autoAdvance !== false,
      favorites: Array.isArray(value.favorites)
        ? [
            ...new Set(
              value.favorites.filter((item): item is Category =>
                ['weight', 'height', 'volume'].includes(item),
              ),
            ),
          ]
        : [],
    }
  } catch {
    return { ...defaultPreferences }
  }
}

export function savePreferences(value: Preferences): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
