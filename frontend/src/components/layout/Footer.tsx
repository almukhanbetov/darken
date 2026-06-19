import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-auto">
      <div className="container-page py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-heading text-lg font-bold mb-3">
            Aren<span className="text-gold">Deco</span>
          </h3>
          <p className="text-gray-400 text-sm leading-relaxed">
            Аренда мебели, посуды и декора для любых мероприятий — свадьбы, корпоративы, банкеты, фотосессии.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-gray-300">Навигация</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/" className="hover:text-gold transition-colors">Главная</Link></li>
            <li><Link to="/catalog" className="hover:text-gold transition-colors">Каталог</Link></li>
            <li><Link to="/cart" className="hover:text-gold transition-colors">Корзина</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-gray-300">Контакты</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <a href="tel:+77001234567" className="hover:text-gold transition-colors">
                +7 (700) 123-45-67
              </a>
            </li>
            <li>
              <a href="mailto:info@arendeco.kz" className="hover:text-gold transition-colors">
                info@arendeco.kz
              </a>
            </li>
            <li>г. Алматы, ул. Примерная, 42</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4">
        <p className="text-center text-xs text-gray-500">
          © {new Date().getFullYear()} ArenDeco. Все права защищены.
        </p>
      </div>
    </footer>
  )
}
