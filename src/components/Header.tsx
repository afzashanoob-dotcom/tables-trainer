import type { Theme } from '../lib/storage'
import { HomeIcon, MoonIcon, SunIcon } from './Icons'

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
  canGoHome: boolean
  onHome: () => void
}

export default function Header({
  theme,
  onToggleTheme,
  canGoHome,
  onHome,
}: HeaderProps) {
  const nextTheme = theme === 'light' ? 'dark' : 'light'
  const themeLabel = `Switch to ${nextTheme} theme`

  return (
    <header className="app-header">
      <button
        type="button"
        className="brand"
        onClick={onHome}
        aria-label="TableTrek home"
      >
        <span className="brand-mark" aria-hidden="true">
          ×
        </span>
        <span className="brand-copy">
          <span className="brand-name">TableTrek</span>
          <span className="brand-tagline">Times tables trainer</span>
        </span>
      </button>

      <div className="header-actions">
        {canGoHome && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onHome}>
            <HomeIcon />
            <span className="hide-sm">Home</span>
          </button>
        )}
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={themeLabel}
          aria-label={themeLabel}
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>
    </header>
  )
}
