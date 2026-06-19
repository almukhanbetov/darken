import { useEffect, useState } from 'react'
import { adminApi } from '../../api/admin'
import { categoriesApi } from '../../api/categories'
import type { Category } from '../../types'
import AdminLayout from './AdminLayout'
import Button from '../../components/ui/Button'

interface AdminProduct {
  id: number
  name: string
  category_name: string
  price_per_day: number
  stock: number
  is_active: boolean
  images: string[]
}

interface ProductForm {
  name: string
  description: string
  category_id: string
  price_per_day: string
  stock: string
  is_active: boolean
  is_popular: boolean
  images: string[]
}

const EMPTY_FORM: ProductForm = {
  name: '', description: '', category_id: '',
  price_per_day: '', stock: '', is_active: true, is_popular: false, images: [],
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    adminApi.products.list().then((d) => {
      setProducts(d.data ?? [])
      setLoading(false)
    })
  }

  useEffect(() => {
    load()
    categoriesApi.list().then(setCategories)
  }, [])

  const openCreate = () => {
    setEditId(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  const openEdit = (p: AdminProduct) => {
    setEditId(p.id)
    setForm({
      name: p.name,
      description: '',
      category_id: '',
      price_per_day: String(p.price_per_day),
      stock: String(p.stock),
      is_active: p.is_active,
      is_popular: false,
      images: p.images ?? [],
    })
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить товар?')) return
    await adminApi.products.delete(id)
    load()
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body = {
      category_id: Number(form.category_id),
      name: form.name,
      description: form.description,
      price_per_day: Number(form.price_per_day),
      stock: Number(form.stock),
      is_active: form.is_active,
      is_popular: form.is_popular,
      images: form.images,
    }
    if (editId) {
      await adminApi.products.update(editId, body)
    } else {
      await adminApi.products.create(body)
    }
    setSaving(false)
    setShowForm(false)
    load()
  }

  const apiBase = import.meta.env.VITE_API_URL || ''

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-primary">Товары</h1>
        <Button onClick={openCreate}>+ Добавить товар</Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400">Загрузка...</div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Фото</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Название</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium hidden md:table-cell">Категория</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Цена/сут</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">Остаток</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="w-12 h-10 rounded bg-gray-100 overflow-hidden">
                      {p.images?.[0] ? (
                        <img src={`${apiBase}${p.images[0]}`} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-lg">📦</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-primary">{p.name}</td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{p.category_name}</td>
                  <td className="px-4 py-3 text-gold font-semibold">{p.price_per_day?.toLocaleString('ru')} ₸</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>{p.stock} шт.</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="text-blue-500 hover:underline text-xs">Изменить</button>
                      <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:underline text-xs">Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-bold text-primary">{editId ? 'Редактировать товар' : 'Новый товар'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-primary text-xl">×</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Название *</label>
                <input
                  required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
                <textarea
                  rows={3} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Категория *</label>
                  <select
                    required value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                  >
                    <option value="">Выберите...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Цена/сут (₸) *</label>
                  <input
                    type="number" required min={1} value={form.price_per_day}
                    onChange={(e) => setForm({ ...form, price_per_day: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Остаток (шт.) *</label>
                <input
                  type="number" required min={0} value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-primary" />
                  Активен
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.is_popular}
                    onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
                    className="accent-gold" />
                  Популярный
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? 'Сохранение...' : 'Сохранить'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Отмена</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
