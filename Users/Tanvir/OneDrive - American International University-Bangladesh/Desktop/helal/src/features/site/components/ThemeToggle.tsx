'use client'

import { useEffect, useState } from 'react'

/**
 * Colour-scheme toggle.
 *
 * Both modes are first-class — there is no "unsupported" mode (P2 §2.5). The
 * site is dark-first BY CHAPTER rather than dark-by-default: the Record
 * register (hero, projects, timeline) is authored on ink, the View register
 * (essays, philosophy) on limestone, because extended reading on a dark
 * ground measurably degrades sustained comfort.
 *
 * This toggle overrides the viewer's system preference and persists it.
 *
 * Renders a placeholder until mounted: reading `localStorage` during render
 * would hydrate mismatched. The placeholder holds the same box so nothing
 * shifts when the real control appears.
 */

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'ahrr-theme'

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      setTheme(stored)
      return
    }
    setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    if (theme === null) return
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  if (theme === null) {
    // Same dimensions as the button, so the header does not reflow on mount.
    return <span className="theme-toggle" aria-hidden="true" />
  }

  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => {
        setTheme(next)
      }}
      // The accessible name states the ACTION, not the current state.
      // "Dark mode" leaves a screen-reader user guessing whether that is what
      // they have or what they will get.
      aria-label={`Switch to ${next} appearance`}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  )
}
