import { Link } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice } = useCartStore()
  const apiBase = import.meta.env.VITE_API_URL || ''

  if (items.length === 0) {
    return (
      <PageWrapper>
        <div className="text-center py-24">
          <p className="text-6xl mb-4">🛒</p>
          <h2 className="font-heading text-2xl font-bold text-primary mb-2">Корзина пуста</h2>
          <p className="text-gray-500 mb-6">Добавьте товары из каталога</p>
          <Link to="/catalog">
            <Button variant="primary">Перейти в каталог</Button>
          </Link>
        </div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <h1 className="font-heading text-3xl font-bold text-primary mb-8">Корзина</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 bg-white rounded-xl shadow p-4">
              <div className="w-24 h-20 shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                {item.images[0] ? (
                  <img
                    src={`${apiBase}${item.images[0]}`}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl">📦</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/catalog/products/${item.productId}`}
                  className="font-semibold text-primary hover:text-gold transition-colors line-clamp-1"
                >
                  {item.productName}
                </Link>
                <p className="text-sm text-gray-400 mt-0.5">{item.pricePerDay.toLocaleString('ru')} ₸/сут</p>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="px-3 py-1.5 hover:bg-gray-100 text-primary transition-colors"
                    >−</button>
                    <span className="px-3 py-1.5 text-sm font-medium min-w-[32px] text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="px-3 py-1.5 hover:bg-gray-100 text-primary transition-colors disabled:opacity-40"
                    >+</button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gold">
                      {(item.pricePerDay * item.quantity).toLocaleString('ru')} ₸
                    </span>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="text-gray-300 hover:text-red-400 transition-colors p-1"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-xl shadow p-6 h-fit">
          <h2 className="font-heading text-xl font-bold text-primary mb-4">Итого</h2>

          <div className="space-y-2 mb-4 text-sm text-gray-600">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between">
                <span className="truncate max-w-[160px]">{item.productName} ×{item.quantity}</span>
                <span>{(item.pricePerDay * item.quantity).toLocaleString('ru')} ₸</span>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 mb-6">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-primary">За 1 сутки:</span>
              <span className="text-xl font-bold text-gold">{totalPrice().toLocaleString('ru')} ₸</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Итоговая сумма зависит от количества дней</p>
          </div>

          <Link to="/order">
            <Button variant="primary" size="lg" className="w-full">
              Оформить заявку
            </Button>
          </Link>

          <Link to="/catalog" className="block mt-3 text-center text-sm text-gray-400 hover:text-gold">
            Продолжить покупки
          </Link>
        </div>
      </div>
    </PageWrapper>
  )
}
