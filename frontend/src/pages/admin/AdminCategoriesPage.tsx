import { useEffect, useState } from 'react'
import { adminApi } from '../../api/admin'
import AdminLayout from './AdminLayout'
import Button from '../../components/ui/Button'

interface AdminCategory {
  id: number
  name: string
  slug: string
  icon_url: string
  sort_order: number
}

interface CatForm { name: string; slug: string; icon_url: string; sort_order: string }
const EMPTY: CatForm = { name: '', slug: '', icon_url: '', sort_order: '0' }

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState<CatForm>(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    adminApi.categories.list().then((d) => {
      setCategories(Array.isArray(d) ? d : [])
      setLoading(false)
    })
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditId(null); setForm(EMPTY); setShowForm(true) }
  const openEdit = (c: AdminCategory) => {
    setEditId(c.id)
    setForm({ name: c.name, slug: c.slug, icon_url: c.icon_url, sort_order: String(c.sort_order) })
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить категорию?')) return
    await adminApi.categories.delete(id)
    load()
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body = { name: form.name, slug: form.slug, icon_url: form.icon_url, sort_order: Number(form.sort_order) }
    if (editId) await adminApi.categories.update(editId, body)
    else await adminApi.categories.create(body)
    setSaving(false)
    setShowForm(false)
    load()
  }

  const change = (key: keyof CatForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value })

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-primary">Категории</h1>
        <Button onClick={openCreate}>+ Добавить</Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400">Загрузка...</div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Название</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Slug</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Порядок</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-primary">{c.name}</td>
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">{c.slug}</td>
                  <td className="px-4 py-3 text-gray-500">{c.sort_order}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="text-blue-500 hover:underline text-xs">Изменить</button>
                      <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:underline text-xs">Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-bold text-primary">{editId ? 'Редактировать' : 'Новая категория'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-primary text-xl">×</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {([
                { key: 'name', label: 'Название *', required: true },
                { key: 'slug', label: 'Slug (URL)', required: false },
                { key: 'icon_url', label: 'URL иконки', required: false },
                { key: 'sort_order', label: 'Порядок сортировки', required: false, type: 'number' },
              ] as const).map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  <input
                    type={field.type ?? 'text'}
                    required={field.required}
                    value={form[field.key]}
                    onChange={change(field.key)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                  />
                </div>
              ))}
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
