import { useEffect, useState } from 'react'
import { adminOrdersApi } from '../../api/orders'
import type { Order, OrderStatus } from '../../types'
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../../types'
import AdminLayout from './AdminLayout'
import Badge from '../../components/ui/Badge'

const STATUSES: { value: string; label: string }[] = [
  { value: '', label: 'Все' },
  { value: 'new', label: 'Новые' },
  { value: 'confirmed', label: 'Подтверждённые' },
  { value: 'rented', label: 'В аренде' },
  { value: 'completed', label: 'Завершённые' },
  { value: 'cancelled', label: 'Отменённые' },
]

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['rented', 'cancelled'],
  rented: ['completed', 'cancelled'],
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [selected, setSelected] = useState<Order | null>(null)

  const load = () => {
    setLoading(true)
    adminOrdersApi.list(filterStatus).then((data) => {
      setOrders(data.data ?? [])
      setLoading(false)
    })
  }

  useEffect(() => { load() }, [filterStatus])

  const changeStatus = async (id: number, status: string) => {
    await adminOrdersApi.updateStatus(id, status)
    load()
    if (selected?.id === id) {
      setSelected((o) => o ? { ...o, status: status as OrderStatus } : null)
    }
  }

  return (
    <AdminLayout>
      <h1 className="font-heading text-2xl font-bold text-primary mb-6">Заявки</h1>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUSES.map((s) => (
          <button
            key={s.value}
            onClick={() => setFilterStatus(s.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === s.value
                ? 'bg-primary text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Загрузка...</div>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Заявок нет</div>
          ) : (
            <div className="divide-y">
              {orders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelected(order)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                    selected?.id === order.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-primary text-sm">#{order.id} — {order.clientName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status as OrderStatus]}`}>
                      {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {order.phone} · {order.startDate} → {order.endDate} · {order.totalAmount?.toLocaleString('ru')} ₸
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detail */}
        {selected && (
          <div className="bg-white rounded-xl shadow p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-primary">Заявка #{selected.id}</h2>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[selected.status as OrderStatus]}`}>
                {ORDER_STATUS_LABELS[selected.status as OrderStatus]}
              </span>
            </div>

            <div className="text-sm space-y-1 text-gray-600">
              <p><strong>Клиент:</strong> {selected.clientName}</p>
              <p><strong>Телефон:</strong> {selected.phone}</p>
              {selected.email && <p><strong>Email:</strong> {selected.email}</p>}
              <p><strong>Адрес:</strong> {selected.address}</p>
              <p><strong>Даты:</strong> {selected.startDate} — {selected.endDate}</p>
              {selected.comment && <p><strong>Комментарий:</strong> {selected.comment}</p>}
              <p><strong>Сумма:</strong> <span className="text-gold font-bold">{selected.totalAmount?.toLocaleString('ru')} ₸</span></p>
            </div>

            {selected.items && selected.items.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-primary mb-2">Состав:</p>
                <div className="space-y-1 text-sm text-gray-600">
                  {selected.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.productName} ×{item.quantity}</span>
                      <span>{item.subtotal?.toLocaleString('ru')} ₸</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {NEXT_STATUS[selected.status as OrderStatus] && (
              <div>
                <p className="text-sm font-semibold text-primary mb-2">Сменить статус:</p>
                <div className="flex flex-wrap gap-2">
                  {NEXT_STATUS[selected.status as OrderStatus]!.map((s) => (
                    <button
                      key={s}
                      onClick={() => changeStatus(selected.id, s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        s === 'cancelled'
                          ? 'border-red-300 text-red-600 hover:bg-red-50'
                          : 'border-green-300 text-green-700 hover:bg-green-50'
                      }`}
                    >
                      {ORDER_STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
