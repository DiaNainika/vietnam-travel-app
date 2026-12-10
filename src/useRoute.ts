import { useEffect, useState } from 'react'

// A tiny "hash router": the part of the address after # says which screen to show
// (e.g. …/#/emergency). It works offline and on GitHub Pages without extra setup.
export function useRoute(): string {
  const read = () => window.location.hash.replace(/^#\/?/, '') || 'home'
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const go = (route: string) => {
  window.location.hash = route === 'home' ? '' : `/${route}`
}
