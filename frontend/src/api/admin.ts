import apiClient from './client'

export const adminApi = {
  login: async (username: string, password: string): Promise<string> => {
    const { data } = await apiClient.post('/admin/login', { username, password })
    return data.token
  },

  products: {
    list: (params = {}) => apiClient.get('/admin/products', { params }).then((r) => r.data),
    create: (body: unknown) => apiClient.post('/admin/products', body).then((r) => r.data),
    update: (id: number, body: unknown) =>
      apiClient.put(`/admin/products/${id}`, body).then((r) => r.data),
    delete: (id: number) => apiClient.delete(`/admin/products/${id}`),
  },

  categories: {
    list: () => apiClient.get('/admin/categories').then((r) => r.data),
    create: (body: unknown) => apiClient.post('/admin/categories', body).then((r) => r.data),
    update: (id: number, body: unknown) =>
      apiClient.put(`/admin/categories/${id}`, body).then((r) => r.data),
    delete: (id: number) => apiClient.delete(`/admin/categories/${id}`),
  },

  upload: async (file: File): Promise<string> => {
    const form = new FormData()
    form.append('file', file)
    const { data } = await apiClient.post('/admin/uploads', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.url
  },

  callbacks: {
    list: () => apiClient.get('/admin/callbacks').then((r) => r.data),
  },
}
