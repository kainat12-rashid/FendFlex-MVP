import { Link, NavLink } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import Icon from '../ui/Icon'
import Logo from './Logo'
import { NAV_ITEMS } from './navItems'
import { useApp } from '../../context/AppContext'

export default function Sidebar({ onNavigate }) {
  const { openAlert, profile } = useApp()

  return (
    <div className="flex h-full flex-col gap-6 p-5">
      <Logo />

      <nav className="flex flex-1 flex-col gap-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'border-neon/40 bg-neon/10 text-neon'
                  : 'border-transparent text-silver-400 hover:bg-ink-700/60 hover:text-silver-100'
              }`
            }
          >
            <Icon name={item.icon} />
            <span className="flex-1">{item.label}</span>
            {item.to === '/sos' && openAlert && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-alert" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-alert" />
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <Link
        to="/settings"
        onClick={onNavigate}
        aria-label="Open profile settings"
        className="flex items-center gap-3 rounded-xl border border-ink-600 bg-ink-900/70 p-3 transition-colors hover:border-neon/50"
      >
        <Avatar name={profile.name} />
        <span className="min-w-0">
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-silver-500">Demo profile</span>
          <span className="block truncate text-sm font-medium text-silver-100">{profile.name}</span>
          <span className="block truncate text-xs text-silver-500">{profile.email}</span>
        </span>
      </Link>
    </div>
  )
}
