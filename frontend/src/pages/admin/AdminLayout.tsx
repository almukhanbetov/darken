import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const NAV = [
  { to: '/admin/orders', label: 'Заявки', icon: '📋' },
  { to: '/admin/products', label: 'Товары', icon: '📦' },
  { to: '/admin/categories', label: 'Категории', icon: '🏷️' },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 bg-primary text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10">
          <Link to="/" className="font-heading text-lg font-bold">
            Aren<span className="text-gold">Deco</span>
            <span className="text-xs font-normal text-gray-400 block">Администратор</span>
          </Link>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-gold text-white' : 'text-gray-300 hover:bg-white/10'
                }`
              }
            >
              <span>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/10"
          >
            <span>🚪</span> Выйти
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
