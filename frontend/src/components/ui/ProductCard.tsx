import { Link } from 'react-router-dom'
import type { Product } from '../../types'
import { useCartStore } from '../../store/cartStore'
import Badge from './Badge'
import Button from './Button'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem)
  const items = useCartStore((s) => s.items)
  const inCart = items.find((i) => i.productId === product.id)

  const image = product.images[0]
    ? `${import.meta.env.VITE_API_URL || ''}${product.images[0]}`
    : null

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem(product, 1)
  }

  return (
    <Link to={`/catalog/products/${product.id}`} className="group block bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      <div className="p-4 space-y-2">
        <p className="text-xs text-gray-400">{product.categoryName}</p>
        <h3 className="font-semibold text-primary line-clamp-2 leading-snug">{product.name}</h3>

        <div className="flex items-center justify-between">
          <span className="text-gold font-bold text-lg">
            {product.pricePerDay.toLocaleString('ru')} ₸<span className="text-xs font-normal text-gray-400">/сут</span>
          </span>
          {product.stock > 0
            ? <Badge variant="success">Есть: {product.stock} шт.</Badge>
            : <Badge variant="error">Нет в наличии</Badge>
          }
        </div>

        <Button
          variant={inCart ? 'outline' : 'primary'}
          size="sm"
          className="w-full"
          onClick={handleAdd}
          disabled={product.stock === 0}
        >
          {inCart ? '✓ В корзине' : 'В корзину'}
        </Button>
      </div>
    </Link>
  )
}
