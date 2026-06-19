import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'

interface Props {
  children: ReactNode
  fullWidth?: boolean
}

export default function PageWrapper({ children, fullWidth = false }: Props) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className={`flex-1 ${fullWidth ? '' : 'container-page py-8'}`}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
