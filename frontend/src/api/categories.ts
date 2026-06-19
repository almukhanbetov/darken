import type { Category } from '../types'
import apiClient from './client'

function toCategory(raw: Record<string, unknown>): Category {
  return {
    id: raw.id as number,
    name: raw.name as string,
    slug: raw.slug as string,
    iconUrl: (raw.icon_url as string) || '',
    sortOrder: raw.sort_order as number,
  }
}

export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    const { data } = await apiClient.get('/categories')
    return data.map(toCategory)
  },
}
