'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Search, Settings, ChevronDown, X, Shield, AlertTriangle, Zap, MessageSquare, Activity } from 'lucide-react'
import { notifications } from '@/lib/mock-data'

const moduleNames: Record<string, string> = {
  dashboard: 'Dashboard',
  siem: 'SIEM — Security Information & Event Management',
  soar: 'SOAR — Security Orchestration, Automation & Response',
  'threat-intel': 'Threat Intelligence',
  incidents: 'Incident Management',
  cases: 'Case Management',
  assets: 'Asset Management',
  endpoint: 'Endpoint Security',
  cloud: 'Cloud Security',
  logs: 'Log Management',
  'ioc-search': 'IOC Search',
  'threat-hunting': 'Threat Hunting',
  vulnerabilities: 'Vulnerability Management',
  compliance: 'Compliance',
  analytics: 'Analytics',
  reports: 'Reports',
  playbooks: 'Playbooks',
  automation: 'Automation',
  users: 'User Management',
  roles: 'Roles & Permissions',
  settings: 'Settings',
  profile: 'Profile',
}

const notifIcons: Record<string, typeof Shield> = {
  threat: Shield,
  incident: AlertTriangle,
  automation: Zap,
  mention: MessageSquare,
  system: Activity,
}

const notifColors: Record<string, string> = {
  critical: 'oklch(0.62 0.23 25)',
  high: 'oklch(0.8 0.18 75)',
  info: 'oklch(0.65 0.2 250)',
  low: 'oklch(0.72 0.17 145)',
}

interface TopBarProps {
  activeModule: string
  onModuleChange: (module: string) => void
}

export default function TopBar({ activeModule, onModuleChange }: TopBarProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <header
      className="h-14 flex items-center justify-between px-6 flex-shrink-0 z-10"
      style={{
        background: 'oklch(0.12 0.018 258 / 90%)',
        borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Left — breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <p className="text-xs text-muted-foreground hidden sm:block">SOC Platform</p>
        <span className="text-muted-foreground hidden sm:block text-xs">/</span>
        <h1 className="text-sm font-semibold text-foreground truncate">
          {moduleNames[activeModule] || activeModule}
        </h1>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative">
          <AnimatePresence>
            {searchOpen ? (
              <motion.div
                className="flex items-center gap-2"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 240, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search threats, incidents, IOCs..."
                  className="w-full h-8 pl-3 pr-8 rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                  style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.65 0.2 250 / 50%)' }}
                />
                <button onClick={() => setSearchOpen(false)} className="absolute right-2 text-muted-foreground hover:text-foreground">
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ) : (
              <motion.button
                onClick={() => setSearchOpen(true)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Search className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications */}
        <div className="relative">
          <motion.button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <motion.span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center"
                style={{ background: 'oklch(0.62 0.23 25)', color: 'white' }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                {unreadCount}
              </motion.span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <motion.div
                  className="absolute right-0 top-10 w-80 rounded-xl z-50 overflow-hidden"
                  style={{
                    background: 'oklch(0.16 0.02 258)',
                    border: '1px solid oklch(0.28 0.02 258 / 60%)',
                    boxShadow: '0 20px 60px oklch(0.07 0.015 260 / 80%)',
                  }}
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                    <span className="text-sm font-semibold text-foreground">Notifications</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: 'oklch(0.62 0.23 25 / 20%)', color: 'oklch(0.8 0.15 25)' }}>
                      {unreadCount} new
                    </span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map((n) => {
                      const Icon = notifIcons[n.type] || Bell
                      return (
                        <div
                          key={n.id}
                          className="flex gap-3 px-4 py-3 transition-colors cursor-pointer"
                          style={{
                            background: n.read ? 'transparent' : 'oklch(0.65 0.2 250 / 5%)',
                            borderBottom: '1px solid oklch(0.22 0.02 258 / 40%)',
                          }}
                        >
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ background: `${notifColors[n.severity] || notifColors.info}20`, color: notifColors[n.severity] || notifColors.info }}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-foreground">{n.title}</p>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">{n.message}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                          </div>
                          {!n.read && (
                            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ background: 'oklch(0.65 0.2 250)' }} />
                          )}
                        </div>
                      )
                    })}
                  </div>
                  <div className="px-4 py-2.5" style={{ borderTop: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                    <button className="text-xs text-primary hover:opacity-80 transition-opacity w-full text-center">
                      View all notifications
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Settings */}
        <motion.button
          onClick={() => onModuleChange('settings')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Settings className="w-4 h-4" />
        </motion.button>

        {/* User avatar */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.62 0.22 295))', color: 'white' }}
          >
            SC
          </div>
          <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
        </div>
      </div>
    </header>
  )
}
