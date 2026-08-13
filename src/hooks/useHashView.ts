import { useEffect, useState } from 'react'
import { parseAppHash } from '../utils/view'

export function useHashView() {
  const [route, setRoute] = useState(() => parseAppHash(window.location.hash))

  useEffect(() => {
    function applyHash() {
      setRoute(parseAppHash(window.location.hash))
    }

    window.addEventListener('hashchange', applyHash)
    return () => {
      window.removeEventListener('hashchange', applyHash)
    }
  }, [])

  return route
}
