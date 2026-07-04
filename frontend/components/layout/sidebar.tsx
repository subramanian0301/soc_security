'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Radio, Workflow, Brain, AlertTriangle, FolderOpen,
  Monitor, Shield, Cloud, FileText, Search, Crosshair, Bug, CheckCircle2,
  BarChart3, BookOpen, Zap, Users, Lock, Settings, User, LogOut,
  ChevronLeft, ChevronRight, ChevronDown, Activity,
} from 'lucide-react'

const navGroups = [
  {
    label: 'Core',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'siem', label: 'SIEM', icon: Radio, badge: '24' },
      { id: 'soar', label: 'SOAR', icon: Workflow },
    ],
  },
  {
    label: 'Threats',
    items: [
      { id: 'threat-intel', label: 'Threat Intelligence', icon: Brain },
      { id: 'incidents', label: 'Incident Management', icon: AlertTriangle, badge: '7' },
      { id: 'cases', label: 'Case Management', icon: FolderOpen },
      { id: 'ioc-search', label: 'IOC Search', icon: Search },
      { id: 'threat-hunting', label: 'Threat Hunting', icon: Crosshair },
    ],
  },
  {
    label: 'Assets & Infra',
    items: [
      { id: 'assets', label: 'Asset Management', icon: Monitor },
      { id: 'endpoint', label: 'Endpoint Security', icon: Shield },
      { id: 'cloud', label: 'Cloud Security', icon: Cloud },
      { id: 'logs', label: 'Log Management', icon: FileText },
    ],
  },
  {
    label: 'Risk & Compliance',
    items: [
      { id: 'vulnerabilities', label: 'Vulnerabilities', icon: Bug },
      { id: 'compliance', label: 'Compliance', icon: CheckCircle2 },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'reports', label: 'Reports', icon: BookOpen },
      { id: 'playbooks', label: 'Playbooks', icon: Zap },
      { id: 'automation', label: 'Automation', icon: Activity },
    ],
  },
  {
    label: 'Admin',
    items: [
      { id: 'users', label: 'Users', icon: Users },
      { id: 'roles', label: 'Roles', icon: Lock },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
]

interface SidebarProps {
  activeModule: string
  onModuleChange: (module: string) => void
}

export default function Sidebar({ activeModule, onModuleChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedGroups, setExpandedGroups] = useState<string[]>(navGroups.map((g) => g.label))

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) =>
      prev.includes(label) ? prev.filter((g) => g !== label) : [...prev, label]
    )
  }

  return (
    <motion.aside
      className="relative flex flex-col h-screen z-20 flex-shrink-0"
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      style={{
        background: 'oklch(0.11 0.016 258)',
        borderRight: '1px solid oklch(0.25 0.02 258 / 50%)',
      }}
    >
      {/* Header */}
      <div className="flex items-center h-14 px-4 flex-shrink-0" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div
              className="flex items-center gap-2.5 min-w-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.65 0.2 250 / 30%), oklch(0.75 0.18 200 / 30%))',
                  border: '1px solid oklch(0.65 0.2 250 / 40%)',
                  boxShadow: '0 0 12px oklch(0.65 0.2 250 / 20%)',
                }}
              >
                <Shield className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">SOC Platform</p>
                <p className="text-[10px] text-muted-foreground truncate">Enterprise v4.2</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              className="flex justify-center w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.65 0.2 250 / 30%), oklch(0.75 0.18 200 / 30%))',
                  border: '1px solid oklch(0.65 0.2 250 / 40%)',
                }}
              >
                <Shield className="w-3.5 h-3.5 text-primary" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-1 px-2">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-0.5">
            {!collapsed && (
              <button
                onClick={() => toggleGroup(group.label)}
                className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors"
                style={{ color: 'oklch(0.45 0.02 258)' }}
              >
                <span>{group.label}</span>
                <ChevronDown
                  className="w-3 h-3 transition-transform"
                  style={{ transform: expandedGroups.includes(group.label) ? 'rotate(0deg)' : 'rotate(-90deg)' }}
                />
              </button>
            )}
            <AnimatePresence initial={false}>
              {(collapsed || expandedGroups.includes(group.label)) && (
                <motion.div
                  initial={!collapsed ? { height: 0, opacity: 0 } : false}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden space-y-0.5"
                >
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const isActive = activeModule === item.id
                    return (
                      <motion.button
                        key={item.id}
                        onClick={() => onModuleChange(item.id)}
                        className="w-full flex items-center rounded-lg transition-all relative group"
                        style={{
                          padding: collapsed ? '8px' : '7px 8px',
                          justifyContent: collapsed ? 'center' : 'flex-start',
                          gap: collapsed ? 0 : '8px',
                          background: isActive
                            ? 'oklch(0.65 0.2 250 / 15%)'
                            : 'transparent',
                          color: isActive
                            ? 'oklch(0.8 0.12 250)'
                            : 'oklch(0.6 0.02 250)',
                        }}
                        whileHover={{
                          background: isActive ? undefined : 'oklch(0.65 0.2 250 / 8%)',
                          color: 'oklch(0.85 0.05 250)',
                        }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {isActive && (
                          <motion.div
                            className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r"
                            style={{ background: 'oklch(0.65 0.2 250)' }}
                            layoutId="activeIndicator"
                          />
                        )}
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="text-xs font-medium flex-1 text-left truncate">{item.label}</span>
                            {item.badge && (
                              <span
                                className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                                style={{ background: 'oklch(0.62 0.23 25 / 20%)', color: 'oklch(0.8 0.15 25)' }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}

                        {/* Tooltip on collapsed */}
                        {collapsed && (
                          <div
                            className="absolute left-full ml-2 px-2 py-1 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"
                            style={{
                              background: 'oklch(0.2 0.02 258)',
                              border: '1px solid oklch(0.3 0.025 258)',
                              color: 'oklch(0.92 0.01 240)',
                            }}
                          >
                            {item.label}
                            {item.badge && (
                              <span className="ml-1.5 font-bold" style={{ color: 'oklch(0.8 0.15 25)' }}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </motion.button>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="flex-shrink-0 px-2 pb-3" style={{ borderTop: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
        <div className="pt-3 space-y-1">
          {[
            { icon: User, label: 'Profile', id: 'profile' },
            { icon: LogOut, label: 'Sign Out', id: 'logout' },
          ].map(({ icon: Icon, label, id }) => (
            <button
              key={id}
              onClick={() => id !== 'logout' && onModuleChange(id)}
              className="w-full flex items-center rounded-lg px-2 py-1.5 transition-all text-muted-foreground hover:text-foreground"
              style={{ gap: collapsed ? 0 : '8px', justifyContent: collapsed ? 'center' : 'flex-start' }}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="text-xs font-medium">{label}</span>}
            </button>
          ))}
        </div>

        {!collapsed && (
          <div
            className="mt-3 p-2.5 rounded-lg flex items-center gap-2.5"
            style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 50%)' }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.62 0.22 295))', color: 'white' }}
            >
              SC
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">Sarah Chen</p>
              <p className="text-[10px] text-muted-foreground truncate">Lead Analyst</p>
            </div>
            <div
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: 'oklch(0.72 0.17 145)', boxShadow: '0 0 6px oklch(0.72 0.17 145)' }}
            />
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <motion.button
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center z-30 transition-colors"
        style={{
          background: 'oklch(0.2 0.025 258)',
          border: '1px solid oklch(0.3 0.025 258)',
          color: 'oklch(0.6 0.02 250)',
        }}
        onClick={() => setCollapsed(!collapsed)}
        whileHover={{ scale: 1.15, background: 'oklch(0.65 0.2 250 / 20%)' }}
        whileTap={{ scale: 0.9 }}
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </motion.button>
    </motion.aside>
  )
}
