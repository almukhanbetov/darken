import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { productsApi } from '../api/products'
import type { Product } from '../types'
import { useCartStore } from '../store/cartStore'
import PageWrapper from '../components/layout/PageWrapper'
import ProductCard from '../components/ui/ProductCard'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [qty, setQty] = useState(1)

  const addItem = useCartStore((s) => s.addItem)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setSelectedImage(0)
    setQty(1)
    productsApi.getById(Number(id)).then(({ product: p, related: r }) => {
      setProduct(p)
      setRelated(r)
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <PageWrapper>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="aspect-[4/3] bg-gray-200 rounded-xl" />
            <div className="space-y-4">
              <div className="h-6 bg-gray-200 rounded w-3/4" />
              <div className="h-10 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
              <div className="h-12 bg-gray-200 rounded mt-6" />
            </div>
          </div>
        </div>
      </PageWrapper>
    )
  }

  if (!product) {
    return (
      <PageWrapper>
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">😕</p>
          <p className="text-lg">Товар не найден</p>
          <Link to="/catalog" className="mt-4 inline-block text-gold hover:underline">← Вернуться в каталог</Link>
        </div>
      </PageWrapper>
    )
  }

  const apiBase = import.meta.env.VITE_API_URL || ''
  const images = product.images.length > 0 ? product.images : []

  return (
    <PageWrapper>
      <nav className="text-sm text-gray-400 mb-6 flex flex-wrap gap-1">
        <Link to="/" className="hover:text-gold">Главная</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-gold">Каталог</Link>
        <span>/</span>
        <Link to={`/catalog?category=${product.categorySlug}`} className="hover:text-gold">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-primary truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/3] bg-gray-100 rounded-xl overflow-hidden mb-3">
            {images.length > 0 ? (
              <img
                src={`${apiBase}${images[selectedImage]}`}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-gold' : 'border-transparent'
                  }`}
                >
                  <img src={`${apiBase}${img}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <Link
            to={`/catalog?category=${product.categorySlug}`}
            className="text-sm text-gold hover:underline mb-2"
          >
            {product.categoryName}
          </Link>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-4">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl font-bold text-gold">
              {product.pricePerDay.toLocaleString('ru')} ₸
            </span>
            <span className="text-gray-400 text-sm">/ сутки</span>
            {product.stock > 0
              ? <Badge variant="success">Доступно: {product.stock} шт.</Badge>
              : <Badge variant="error">Нет в наличии</Badge>
            }
          </div>

          {product.description && (
            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
          )}

          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-primary">Количество:</span>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 py-2 text-primary hover:bg-gray-100 transition-colors"
                >−</button>
                <span className="px-4 py-2 font-medium min-w-[40px] text-center">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="px-3 py-2 text-primary hover:bg-gray-100 transition-colors"
                >+</button>
              </div>
            </div>
          )}

          <Button
            size="lg"
            onClick={() => addItem(product, qty)}
            disabled={product.stock === 0}
            className="w-full sm:w-auto"
          >
            {product.stock === 0 ? 'Нет в наличии' : 'Добавить в корзину'}
          </Button>

          <Link to="/cart" className="mt-3 text-sm text-gray-400 hover:text-gold text-center sm:text-left">
            Перейти в корзину →
          </Link>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="font-heading text-2xl font-bold text-primary mb-6">Похожие товары</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </PageWrapper>
  )
}
