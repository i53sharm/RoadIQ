import { useEffect, useState } from 'react'

declare global {
  interface Window {
    gm_authFailure?: () => void
  }
}

export function useGoogleMapsAuthError() {
  const [authFailed, setAuthFailed] = useState(false)

  useEffect(() => {
    const previous = window.gm_authFailure
    window.gm_authFailure = () => {
      setAuthFailed(true)
      previous?.()
    }

    return () => {
      window.gm_authFailure = previous
    }
  }, [])

  return authFailed
}
