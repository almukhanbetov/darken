export interface Category {
  id: number
  name: string
  slug: string
  iconUrl: string
  sortOrder: number
}

export interface Product {
  id: number
  categoryId: number
  categoryName: string
  categorySlug: string
  name: string
  description: string
  pricePerDay: number
  stock: number
  isActive: boolean
  isPopular: boolean
  images: string[]
}

export interface ProductListResponse {
  data: Product[]
  meta: PaginationMeta
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
}

export interface ProductFilter {
  category?: string
  q?: string
  priceFrom?: number
  priceTo?: number
  inStock?: boolean
  popular?: boolean
  page?: number
  limit?: number
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  pricePerDay: number
  quantity: number
  subtotal: number
}

export interface Order {
  id: number
  clientName: string
  phone: string
  email: string
  address: string
  startDate: string
  endDate: string
  comment: string
  totalAmount: number
  status: OrderStatus
  items: OrderItem[]
  createdAt: string
}

export type OrderStatus = 'new' | 'confirmed' | 'rented' | 'completed' | 'cancelled'

export interface CreateOrderRequest {
  clientName: string
  phone: string
  email?: string
  address: string
  startDate: string
  endDate: string
  comment?: string
  items: { productId: number; quantity: number }[]
}

export interface CartItem {
  productId: number
  productName: string
  pricePerDay: number
  quantity: number
  images: string[]
  stock: number
}

export interface CartValidateItem {
  productId: number
  requestedQty: number
  availableQty: number
  isAvailable: boolean
  pricePerDay: number
  productName: string
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Новая',
  confirmed: 'Подтверждена',
  rented: 'В аренде',
  completed: 'Завершена',
  cancelled: 'Отменена',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  new: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-green-100 text-green-800',
  rented: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
}
