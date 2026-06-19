import { Link, useSearchParams } from 'react-router-dom'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'

export default function OrderSuccessPage() {
  const [params] = useSearchParams()
  const orderId = params.get('id')

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="font-heading text-3xl font-bold text-primary mb-2">Заявка принята!</h1>
        {orderId && (
          <p className="text-gray-400 text-sm mb-4">Номер заявки: <strong className="text-primary">#{orderId}</strong></p>
        )}
        <p className="text-gray-600 mb-8">
          Наш менеджер свяжется с вами в течение 1 часа для уточнения деталей и подтверждения заявки.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/catalog">
            <Button variant="primary">Продолжить покупки</Button>
          </Link>
          <Link to="/">
            <Button variant="outline">На главную</Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  )
}
