'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from '@/components/layout/sidebar'
import TopBar from '@/components/layout/top-bar'
import Dashboard from '@/components/modules/dashboard'
import SIEM from '@/components/modules/siem'
import SOAR from '@/components/modules/soar'
import Incidents from '@/components/modules/incidents'
import ThreatIntel from '@/components/modules/threat-intel'
import Analytics from '@/components/modules/analytics'
import SettingsModule from '@/components/modules/settings'
import PlaceholderModule from '@/components/modules/placeholders'

const fullModules = new Set([
  'dashboard', 'siem', 'soar', 'incidents', 'threat-intel', 'analytics', 'settings',
])

function ModuleContent({ module }: { module: string }) {
  if (module === 'dashboard') return <Dashboard />
  if (module === 'siem') return <SIEM />
  if (module === 'soar') return <SOAR />
  if (module === 'incidents') return <Incidents />
  if (module === 'threat-intel') return <ThreatIntel />
  if (module === 'analytics') return <Analytics />
  if (module === 'settings' || module === 'profile') return <SettingsModule />
  return <PlaceholderModule moduleId={module} />
}

export default function AppShell() {
  const [activeModule, setActiveModule] = useState('dashboard')

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Cyber grid background layer */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.65 0.2 250 / 3%) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.65 0.2 250 / 3%) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative z-10">
        <TopBar activeModule={activeModule} onModuleChange={setActiveModule} />

        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              className="h-full"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <ModuleContent module={activeModule} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
