'use client'

import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import SplashScreen from '@/components/splash-screen'
import AuthPage from '@/components/auth/auth-page'
import AppShell from '@/components/app-shell'

type AppState = 'splash' | 'auth' | 'app'

export default function Page() {
  const [state, setState] = useState<AppState>('splash')

  return (
    <AnimatePresence mode="wait">
      {state === 'splash' && (
        <SplashScreen key="splash" onComplete={() => setState('auth')} />
      )}
      {state === 'auth' && (
        <AuthPage key="auth" onAuthenticated={() => setState('app')} />
      )}
      {state === 'app' && (
        <AppShell key="app" />
      )}
    </AnimatePresence>
  )
}
