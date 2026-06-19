import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoriesApi } from '../api/categories'
import { productsApi } from '../api/products'
import { ordersApi } from '../api/orders'
import type { Category, Product } from '../types'
import PageWrapper from '../components/layout/PageWrapper'
import ProductCard from '../components/ui/ProductCard'
import Button from '../components/ui/Button'
import { SkeletonCard } from '../components/ui/Skeleton'

const BENEFITS = [
  {
    icon: '🚚',
    title: 'Доставка и монтаж',
    desc: 'Привезём и установим всё оборудование в срок',
  },
  {
    icon: '📦',
    title: 'Большой ассортимент',
    desc: 'Более 200 позиций для любого формата мероприятия',
  },
  {
    icon: '📅',
    title: 'Аренда от 1 дня',
    desc: 'Гибкие условия аренды — от одного дня',
  },
  {
    icon: '📞',
    title: 'Поддержка 24/7',
    desc: 'Наш менеджер на связи в любое время',
  },
]

const CATEGORY_ICONS: Record<string, string> = {
  tables: '🪑',
  chairs: '💺',
  tableware: '🍽️',
  textile: '🧵',
  decor: '🌸',
  lighting: '💡',
  photozones: '📸',
}

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [popular, setPopular] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [callbackForm, setCallbackForm] = useState({ name: '', phone: '' })
  const [callbackSent, setCallbackSent] = useState(false)

  useEffect(() => {
    Promise.all([
      categoriesApi.list(),
      productsApi.list({ popular: true, limit: 8, page: 1 }),
    ]).then(([cats, prods]) => {
      setCategories(cats)
      setPopular(prods.data)
      setLoading(false)
    })
  }, [])

  const handleCallback = async (e: React.FormEvent) => {
    e.preventDefault()
    await ordersApi.callback(callbackForm.name, callbackForm.phone)
    setCallbackSent(true)
  }

  return (
    <PageWrapper fullWidth>
      {/* Hero */}
      <section className="relative bg-primary text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-light opacity-90" />
        <div className="relative container-page py-28 lg:py-40 text-center">
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Аренда реквизита<br />
            <span className="text-gold">для ваших мероприятий</span>
          </h1>
          <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Мебель, посуда, текстиль и декор — всё необходимое для свадьбы, корпоратива или банкета в одном месте.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/catalog">
              <Button size="lg" variant="secondary">Перейти в каталог</Button>
            </Link>
            <a href="#contacts">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                Оставить заявку
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16">
        <h2 className="font-heading text-3xl font-bold text-primary mb-8 text-center">Категории</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.slug}`}
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl shadow hover:shadow-md hover:-translate-y-0.5 transition-all text-center group"
            >
              <span className="text-3xl">{CATEGORY_ICONS[cat.slug] || '📦'}</span>
              <span className="text-sm font-medium text-primary group-hover:text-gold transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular products */}
      <section className="bg-gray-50 py-16">
        <div className="container-page">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-heading text-3xl font-bold text-primary">Популярное</h2>
            <Link to="/catalog" className="text-gold hover:underline text-sm font-medium">
              Весь каталог →
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popular.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="container-page py-16">
        <h2 className="font-heading text-3xl font-bold text-primary mb-10 text-center">Почему выбирают нас</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BENEFITS.map((b) => (
            <div key={b.title} className="flex flex-col items-center text-center p-6 bg-white rounded-xl shadow">
              <span className="text-4xl mb-4">{b.icon}</span>
              <h3 className="font-semibold text-primary mb-2">{b.title}</h3>
              <p className="text-sm text-gray-500">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contacts */}
      <section id="contacts" className="bg-primary text-white py-16">
        <div className="container-page grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-heading text-3xl font-bold mb-6">Свяжитесь с нами</h2>
            <ul className="space-y-4 text-gray-300">
              <li className="flex items-center gap-3">
                <span className="text-gold text-xl">📞</span>
                <a href="tel:+77001234567" className="hover:text-gold">+7 (700) 123-45-67</a>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-gold text-xl">✉️</span>
                <a href="mailto:info@arendeco.kz" className="hover:text-gold">info@arendeco.kz</a>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-gold text-xl">📍</span>
                г. Алматы, ул. Примерная, 42
              </li>
              <li className="flex items-center gap-3">
                <span className="text-gold text-xl">🕐</span>
                Пн–Вс: 09:00 – 21:00
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xl font-bold mb-4">Заказать обратный звонок</h3>
            {callbackSent ? (
              <div className="bg-green-600 rounded-xl p-6 text-center">
                <p className="text-xl mb-2">✓</p>
                <p className="font-semibold">Заявка принята!</p>
                <p className="text-sm text-green-100 mt-1">Мы перезвоним вам в течение 30 минут.</p>
              </div>
            ) : (
              <form onSubmit={handleCallback} className="space-y-4">
                <input
                  type="text"
                  placeholder="Ваше имя"
                  required
                  value={callbackForm.name}
                  onChange={(e) => setCallbackForm({ ...callbackForm, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-gold"
                />
                <input
                  type="tel"
                  placeholder="+7 (___) ___-__-__"
                  required
                  value={callbackForm.phone}
                  onChange={(e) => setCallbackForm({ ...callbackForm, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-gold"
                />
                <Button type="submit" variant="secondary" size="lg" className="w-full">
                  Перезвоните мне
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageWrapper>
  )
}
