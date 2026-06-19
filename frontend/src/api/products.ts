import type { Product, ProductFilter, ProductListResponse } from '../types'
import apiClient from './client'

function toSnakeParams(f: ProductFilter) {
  return {
    category: f.category,
    q: f.q,
    price_from: f.priceFrom,
    price_to: f.priceTo,
    in_stock: f.inStock,
    popular: f.popular,
    page: f.page,
    limit: f.limit,
  }
}

function toProduct(raw: Record<string, unknown>): Product {
  return {
    id: raw.id as number,
    categoryId: raw.category_id as number,
    categoryName: raw.category_name as string,
    categorySlug: raw.category_slug as string,
    name: raw.name as string,
    description: raw.description as string,
    pricePerDay: raw.price_per_day as number,
    stock: raw.stock as number,
    isActive: raw.is_active as boolean,
    isPopular: raw.is_popular as boolean,
    images: (raw.images as string[]) || [],
  }
}

export const productsApi = {
  list: async (filter: ProductFilter = {}): Promise<ProductListResponse> => {
    const { data } = await apiClient.get('/products', { params: toSnakeParams(filter) })
    return {
      data: data.data.map(toProduct),
      meta: data.meta,
    }
  },

  getById: async (id: number): Promise<{ product: Product; related: Product[] }> => {
    const { data } = await apiClient.get(`/products/${id}`)
    return {
      product: toProduct(data.product),
      related: data.related.map(toProduct),
    }
  },

  validateCart: async (items: { productId: number; quantity: number }[]) => {
    const payload = { items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })) }
    const { data } = await apiClient.post('/cart/validate', payload)
    return data
  },
}
