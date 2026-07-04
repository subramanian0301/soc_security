'use client'

import { motion } from 'framer-motion'
import { Monitor, Shield, Cloud, FileText, Search, Crosshair, FolderOpen, Bug, CheckCircle2, BookOpen, Zap, Activity, Users, Lock } from 'lucide-react'

const moduleConfig: Record<string, { icon: typeof Monitor; title: string; desc: string; color: string }> = {
  cases: { icon: FolderOpen, title: 'Case Management', desc: 'Manage and track security case investigations', color: 'oklch(0.75 0.18 200)' },
  assets: { icon: Monitor, title: 'Asset Management', desc: 'Inventory and monitor all managed assets', color: 'oklch(0.65 0.2 250)' },
  endpoint: { icon: Shield, title: 'Endpoint Security', desc: 'EDR telemetry and endpoint protection', color: 'oklch(0.62 0.23 25)' },
  cloud: { icon: Cloud, title: 'Cloud Security', desc: 'CSPM and cloud workload protection', color: 'oklch(0.75 0.18 200)' },
  logs: { icon: FileText, title: 'Log Management', desc: 'Centralized log storage and retention', color: 'oklch(0.65 0.2 250)' },
  'ioc-search': { icon: Search, title: 'IOC Search', desc: 'Search indicators of compromise across all feeds', color: 'oklch(0.72 0.17 145)' },
  'threat-hunting': { icon: Crosshair, title: 'Threat Hunting', desc: 'Proactive hypothesis-driven threat hunting', color: 'oklch(0.62 0.23 25)' },
  vulnerabilities: { icon: Bug, title: 'Vulnerability Management', desc: 'Scan, track and remediate vulnerabilities', color: 'oklch(0.8 0.18 75)' },
  compliance: { icon: CheckCircle2, title: 'Compliance', desc: 'Compliance frameworks and control tracking', color: 'oklch(0.72 0.17 145)' },
  reports: { icon: BookOpen, title: 'Reports', desc: 'Automated security reports and dashboards', color: 'oklch(0.65 0.2 250)' },
  playbooks: { icon: Zap, title: 'Playbooks', desc: 'Manage and configure SOAR playbooks', color: 'oklch(0.75 0.18 200)' },
  automation: { icon: Activity, title: 'Automation', desc: 'Advanced automation rules and triggers', color: 'oklch(0.72 0.17 145)' },
  users: { icon: Users, title: 'User Management', desc: 'Manage platform users and access', color: 'oklch(0.65 0.2 250)' },
  roles: { icon: Lock, title: 'Roles & Permissions', desc: 'Configure RBAC roles and access policies', color: 'oklch(0.75 0.18 200)' },
  profile: { icon: Users, title: 'Profile', desc: 'Your account profile and preferences', color: 'oklch(0.65 0.2 250)' },
}

const quickStats = [
  { label: 'Connected Sources', value: '48' },
  { label: 'Active Rules', value: '1,847' },
  { label: 'Data Processed', value: '2.4 TB' },
  { label: 'Last Sync', value: '< 1 min' },
]

export default function PlaceholderModule({ moduleId }: { moduleId: string }) {
  const cfg = moduleConfig[moduleId] || {
    icon: Monitor,
    title: moduleId,
    desc: 'Module loading...',
    color: 'oklch(0.65 0.2 250)',
  }
  const Icon = cfg.icon

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center gap-4 mb-8">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}30`, boxShadow: `0 0 24px ${cfg.color}15` }}
        >
          <Icon className="w-7 h-7" style={{ color: cfg.color }} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">{cfg.title}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{cfg.desc}</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {quickStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="p-4 rounded-xl text-center"
            style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Content placeholder skeleton */}
      <div className="flex-1 space-y-4">
        {[...Array(3)].map((_, sectionIdx) => (
          <motion.div
            key={sectionIdx}
            className="p-5 rounded-xl space-y-3"
            style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + sectionIdx * 0.1 }}
          >
            <div className="flex items-center gap-2">
              <div className="w-24 h-2 rounded-full" style={{ background: 'oklch(0.22 0.02 258)' }} />
            </div>
            {[...Array(3)].map((_, rowIdx) => (
              <div key={rowIdx} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ background: 'oklch(0.18 0.02 258)' }} />
                <div className="flex-1 space-y-1.5">
                  <div className="rounded-full" style={{ height: 8, width: `${60 + rowIdx * 15}%`, background: 'oklch(0.2 0.02 258)' }} />
                  <div className="rounded-full" style={{ height: 6, width: `${40 + rowIdx * 10}%`, background: 'oklch(0.18 0.02 258)' }} />
                </div>
                <div className="w-16 h-6 rounded-full flex-shrink-0" style={{ background: 'oklch(0.18 0.02 258)' }} />
              </div>
            ))}
          </motion.div>
        ))}
      </div>

      <motion.div
        className="mt-6 py-3 text-center text-xs text-muted-foreground rounded-xl"
        style={{ background: 'oklch(0.14 0.018 258 / 60%)', border: '1px dashed oklch(0.28 0.025 258 / 50%)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Full {cfg.title} module — additional data loading
      </motion.div>
    </div>
  )
}
