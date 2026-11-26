import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import DemoBanner from './DemoBanner'
import Logo from './Logo'
import Icon from '../ui/Icon'
import { NAV_ITEMS } from './navItems'
import { useApp } from '../../context/AppContext'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { openAlert } = useApp()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="min-h-screen">
      <DemoBanner />

      {/* Desktop sidebar */}
      <aside className="fixed bottom-0 left-0 top-7 z-30 hidden w-64 border-r border-ink-600/70 bg-ink-900/80 backdrop-blur-md lg:block">
        <Sidebar />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-600/70 bg-ink-900/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="rounded-lg border border-ink-500 p-2 text-silver-300 hover:text-neon"
          aria-label="Open menu"
        >
          <Icon name="menu" />
        </button>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink-950/80"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fade-up relative h-full w-72 max-w-[85vw] border-r border-ink-600 bg-ink-900">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-silver-400 hover:text-silver-100"
              aria-label="Close menu"
            >
              <Icon name="close" />
            </button>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-ink-600/70 bg-ink-900/95 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-1 py-2 text-[10px] ${
                isActive ? 'text-neon' : 'text-silver-500'
              }`
            }
          >
            <Icon name={item.icon} className="h-5 w-5" />
            <span className="max-w-full truncate">{item.short || item.label}</span>
            {item.to === '/sos' && openAlert && (
              <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-alert" />
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
