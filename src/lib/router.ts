import { useEffect, useSyncExternalStore } from 'react'

/** Hash routing: works on GitHub Pages without server rules. */
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean)
}
export const go = (path: string) => {
  window.location.hash = path
}

/** Sets the page title and moves focus to the main heading on route change. */
export function usePage(title: string) {
  useEffect(() => {
    document.title = `${title} · Span`
    window.scrollTo(0, 0)
    document.querySelector('.shell')?.scrollTo(0, 0)
    const h = document.querySelector<HTMLElement>('main h1')
    h?.focus({ preventScroll: true })
  }, [title])
}
