import type { CreateOrderRequest, Order } from '../types'
import apiClient from './client'

export const ordersApi = {
  create: async (req: CreateOrderRequest): Promise<Order> => {
    const payload = {
      client_name: req.clientName,
      phone: req.phone,
      email: req.email,
      address: req.address,
      start_date: req.startDate,
      end_date: req.endDate,
      comment: req.comment,
      items: req.items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
    }
    const { data } = await apiClient.post('/orders', payload)
    return data
  },

  callback: async (name: string, phone: string) => {
    await apiClient.post('/callbacks', { name, phone })
  },
}

export const adminOrdersApi = {
  list: async (status?: string, page = 1, limit = 20) => {
    const { data } = await apiClient.get('/admin/orders', {
      params: { status, page, limit },
    })
    return data
  },

  getById: async (id: number): Promise<Order> => {
    const { data } = await apiClient.get(`/admin/orders/${id}`)
    return data
  },

  updateStatus: async (id: number, status: string) => {
    await apiClient.patch(`/admin/orders/${id}/status`, { status })
  },
}
