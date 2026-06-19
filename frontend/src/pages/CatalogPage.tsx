import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categoriesApi } from '../api/categories'
import { productsApi } from '../api/products'
import type { Category, Product, ProductFilter } from '../types'
import PageWrapper from '../components/layout/PageWrapper'
import ProductCard from '../components/ui/ProductCard'
import { SkeletonCard } from '../components/ui/Skeleton'

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const category = searchParams.get('category') || ''
  const q = searchParams.get('q') || ''
  const priceFrom = Number(searchParams.get('price_from') || 0)
  const priceTo = Number(searchParams.get('price_to') || 0)
  const inStock = searchParams.get('in_stock') === 'true'

  const updateParam = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value)
    else p.delete(key)
    p.delete('page')
    setSearchParams(p)
    setPage(1)
  }

  const loadProducts = useCallback(
    async (filter: ProductFilter, currentPage: number, append = false) => {
      setLoading(true)
      try {
        const res = await productsApi.list({ ...filter, page: currentPage, limit: 12 })
        setTotal(res.meta.total)
        setProducts((prev) => (append ? [...prev, ...res.data] : res.data))
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    categoriesApi.list().then(setCategories)
  }, [])

  useEffect(() => {
    const filter: ProductFilter = { category, q, priceFrom, priceTo, inStock }
    setProducts([])
    loadProducts(filter, 1)
  }, [category, q, priceFrom, priceTo, inStock, loadProducts])

  const handleSearch = (value: string) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => updateParam('q', value), 300)
  }

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    loadProducts({ category, q, priceFrom, priceTo, inStock }, nextPage, true)
  }

  const hasMore = products.length < total

  return (
    <PageWrapper>
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-primary mb-2">Каталог</h1>
        <p className="text-gray-500">Найдено: {total} позиций</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-6">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-primary mb-2">Поиск</label>
            <input
              type="text"
              defaultValue={q}
              placeholder="Название товара..."
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
            />
          </div>

          {/* Category */}
          <div>
            <p className="text-sm font-medium text-primary mb-2">Категория</p>
            <div className="space-y-1">
              <button
                onClick={() => updateParam('category', '')}
                className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                  !category ? 'bg-primary text-white' : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                Все категории
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => updateParam('category', cat.slug)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                    category === cat.slug ? 'bg-primary text-white' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div>
            <p className="text-sm font-medium text-primary mb-2">Цена (₸/сут)</p>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="от"
                defaultValue={priceFrom || ''}
                onChange={(e) => {
                  if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
                  searchTimerRef.current = setTimeout(() => updateParam('price_from', e.target.value), 500)
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
              />
              <input
                type="number"
                placeholder="до"
                defaultValue={priceTo || ''}
                onChange={(e) => {
                  if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
                  searchTimerRef.current = setTimeout(() => updateParam('price_to', e.target.value), 500)
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* In stock */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => updateParam('in_stock', e.target.checked ? 'true' : '')}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm text-gray-700">Только в наличии</span>
          </label>
        </aside>

        {/* Products */}
        <div className="flex-1">
          {loading && products.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-5xl mb-4">🔍</p>
              <p className="text-lg">Ничего не найдено</p>
              <p className="text-sm mt-1">Попробуйте изменить фильтры</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>

              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="px-8 py-3 border-2 border-primary text-primary rounded-lg font-medium hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Загрузка...' : 'Загрузить ещё'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}
