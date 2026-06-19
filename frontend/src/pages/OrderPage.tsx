import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ordersApi } from '../api/orders'
import { useCartStore } from '../store/cartStore'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'

interface FormState {
  clientName: string
  phone: string
  email: string
  address: string
  startDate: string
  endDate: string
  comment: string
}

const today = new Date().toISOString().split('T')[0]

export default function OrderPage() {
  const navigate = useNavigate()
  const { items, totalPrice, clearCart } = useCartStore()
  const [form, setForm] = useState<FormState>({
    clientName: '',
    phone: '',
    email: '',
    address: '',
    startDate: today,
    endDate: today,
    comment: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (items.length === 0) {
    return (
      <PageWrapper>
        <div className="text-center py-24">
          <p className="text-6xl mb-4">🛒</p>
          <h2 className="font-heading text-2xl font-bold text-primary mb-2">Корзина пуста</h2>
          <Link to="/catalog"><Button>В каталог</Button></Link>
        </div>
      </PageWrapper>
    )
  }

  const days = Math.max(1, Math.ceil(
    (new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000,
  ) + 1)
  const grandTotal = totalPrice() * days

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.endDate < form.startDate) {
      setError('Дата окончания должна быть позже даты начала')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const order = await ordersApi.create({
        clientName: form.clientName,
        phone: form.phone,
        email: form.email,
        address: form.address,
        startDate: form.startDate,
        endDate: form.endDate,
        comment: form.comment,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      })
      clearCart()
      navigate(`/order/success?id=${order.id}`)
    } catch {
      setError('Ошибка при отправке заявки. Пожалуйста, попробуйте снова.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageWrapper>
      <h1 className="font-heading text-3xl font-bold text-primary mb-8">Оформление заявки</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-primary text-lg">Контактная информация</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Имя *</label>
                <input
                  name="clientName" type="text" required
                  value={form.clientName} onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Телефон *</label>
                <input
                  name="phone" type="tel" required
                  placeholder="+7 (___) ___-__-__"
                  value={form.phone} onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                name="email" type="email"
                value={form.email} onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Адрес доставки *</label>
              <input
                name="address" type="text" required
                value={form.address} onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-primary text-lg">Даты аренды</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Дата начала *</label>
                <input
                  name="startDate" type="date" required min={today}
                  value={form.startDate} onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Дата окончания *</label>
                <input
                  name="endDate" type="date" required min={form.startDate}
                  value={form.endDate} onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>
            <p className="text-sm text-gray-500">Количество дней: <strong>{days}</strong></p>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Комментарий</label>
            <textarea
              name="comment" rows={3}
              value={form.comment} onChange={handleChange}
              placeholder="Особые пожелания, уточнения по доставке..."
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold resize-none"
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Отправка...' : 'Отправить заявку'}
          </Button>
        </form>

        {/* Summary */}
        <div className="bg-white rounded-xl shadow p-6 h-fit">
          <h2 className="font-heading text-xl font-bold text-primary mb-4">Состав заявки</h2>
          <div className="space-y-2 text-sm text-gray-600 mb-4">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between">
                <span className="truncate max-w-[160px]">{item.productName} ×{item.quantity}</span>
                <span>{(item.pricePerDay * item.quantity).toLocaleString('ru')} ₸</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-4 space-y-1 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Стоимость за 1 день</span>
              <span>{totalPrice().toLocaleString('ru')} ₸</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Дней аренды</span>
              <span>{days}</span>
            </div>
            <div className="flex justify-between font-bold text-primary text-base pt-1">
              <span>Итого:</span>
              <span className="text-gold">{grandTotal.toLocaleString('ru')} ₸</span>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
