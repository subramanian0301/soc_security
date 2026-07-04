'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Play, Pause, CheckCircle2, XCircle, Clock, ArrowRight, Plus, RefreshCw, BarChart3 } from 'lucide-react'
import { playbooks } from '@/lib/mock-data'

const workflowNodes = [
  { id: 1, label: 'Trigger', type: 'trigger', x: 20, y: 45, desc: 'Alert received from SIEM' },
  { id: 2, label: 'Enrich IOCs', type: 'action', x: 200, y: 45, desc: 'Query VirusTotal + OTX' },
  { id: 3, label: 'Risk Score', type: 'condition', x: 380, y: 45, desc: 'Score > 80?' },
  { id: 4, label: 'Block IP', type: 'action', x: 560, y: 20, desc: 'Push to firewall deny-list' },
  { id: 5, label: 'Notify Team', type: 'action', x: 560, y: 75, desc: 'Slack + PagerDuty alert' },
  { id: 6, label: 'Create INC', type: 'action', x: 740, y: 45, desc: 'Open incident ticket' },
]

const automationHistory = [
  { id: 'EX-1847', playbook: 'Ransomware Response', started: '14:23:01', duration: '4m 12s', status: 'completed', actions: 18 },
  { id: 'EX-1846', playbook: 'Brute Force Block', started: '14:22:58', duration: '0m 18s', status: 'completed', actions: 3 },
  { id: 'EX-1845', playbook: 'Phishing Email Triage', started: '14:15:34', duration: '1m 47s', status: 'running', actions: 7 },
  { id: 'EX-1844', playbook: 'Endpoint Isolation', started: '14:08:12', duration: '2m 05s', status: 'completed', actions: 12 },
  { id: 'EX-1843', playbook: 'DLP Alert Response', started: '13:58:44', duration: '0m 00s', status: 'failed', actions: 2 },
]

const statusConfig: Record<string, { color: string; bg: string; icon: typeof CheckCircle2 }> = {
  completed: { color: 'oklch(0.72 0.17 145)', bg: 'oklch(0.72 0.17 145 / 15%)', icon: CheckCircle2 },
  running: { color: 'oklch(0.65 0.2 250)', bg: 'oklch(0.65 0.2 250 / 15%)', icon: RefreshCw },
  failed: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 15%)', icon: XCircle },
  paused: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 15%)', icon: Pause },
}

const nodeTypeColors: Record<string, string> = {
  trigger: 'oklch(0.75 0.18 200)',
  action: 'oklch(0.65 0.2 250)',
  condition: 'oklch(0.8 0.18 75)',
}

export default function SOAR() {
  const [selectedPlaybook, setSelectedPlaybook] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('Library')
  const tabs = ['Library', 'Visual Builder', 'Execution History', 'Triggers']

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">SOAR</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Security Orchestration, Automation & Response</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-primary-foreground"
            style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Playbook
          </motion.button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Active Playbooks', value: '24', color: 'oklch(0.72 0.17 145)' },
          { label: 'Executions Today', value: '1,247', color: 'oklch(0.65 0.2 250)' },
          { label: 'Avg Duration', value: '2.4 min', color: 'oklch(0.75 0.18 200)' },
          { label: 'Success Rate', value: '97.3%', color: 'oklch(0.72 0.17 145)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <p className="text-xl font-bold" style={{ color }}>{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)' }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="flex-1 py-2 rounded-lg text-xs font-medium transition-all relative"
            style={{ color: activeTab === tab ? 'oklch(0.92 0.01 240)' : 'oklch(0.55 0.02 250)' }}
          >
            {activeTab === tab && <motion.div className="absolute inset-0 rounded-lg" style={{ background: 'oklch(0.65 0.2 250 / 20%)' }} layoutId="soarTab" />}
            <span className="relative">{tab}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'Library' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {playbooks.map((pb) => {
                const st = statusConfig[pb.status] || statusConfig['paused']
                const Icon = st.icon
                return (
                  <motion.div
                    key={pb.id}
                    className="p-4 rounded-xl cursor-pointer transition-all"
                    style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                    whileHover={{ scale: 1.01, borderColor: 'oklch(0.65 0.2 250 / 40%)' }}
                    onClick={() => setSelectedPlaybook(pb.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ background: 'oklch(0.65 0.2 250 / 15%)', border: '1px solid oklch(0.65 0.2 250 / 30%)' }}
                      >
                        <Zap className="w-4 h-4 text-primary" />
                      </div>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
                        style={{ background: st.bg, color: st.color }}
                      >
                        <Icon className={`w-3 h-3 ${pb.status === 'running' ? 'animate-spin' : ''}`} />
                        {pb.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-foreground mb-1">{pb.name}</h4>
                    <p className="text-xs text-muted-foreground">ID: {pb.id}</p>
                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3" style={{ borderTop: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
                      <div className="text-center">
                        <p className="text-xs font-bold text-foreground">{pb.executions}</p>
                        <p className="text-[10px] text-muted-foreground">Runs</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-foreground">{pb.avgTime}</p>
                        <p className="text-[10px] text-muted-foreground">Avg Time</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-foreground">{pb.triggers}</p>
                        <p className="text-[10px] text-muted-foreground">Triggers</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2">Last run: {pb.lastRun}</p>
                  </motion.div>
                )
              })}
            </div>
          )}

          {activeTab === 'Visual Builder' && (
            <div className="p-5 rounded-xl overflow-hidden" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-foreground">Ransomware Response — Workflow</h4>
                <div className="flex gap-2">
                  {['Save', 'Test Run', 'Deploy'].map((label) => (
                    <button key={label} className="px-3 py-1.5 rounded-lg text-xs font-medium text-foreground transition-colors" style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual canvas */}
              <div
                className="relative h-48 rounded-xl overflow-hidden"
                style={{
                  backgroundImage: 'radial-gradient(oklch(0.3 0.025 258 / 30%) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                  background: 'oklch(0.11 0.015 258)',
                }}
              >
                <svg className="absolute inset-0 w-full h-full" style={{ overflow: 'visible' }}>
                  {/* Arrows */}
                  {[[1, 2], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]].map(([from, to]) => {
                    const a = workflowNodes.find((n) => n.id === from)
                    const b = workflowNodes.find((n) => n.id === to)
                    if (!a || !b) return null
                    const ax = a.x + 64; const ay = a.y + 20
                    const bx = b.x; const by = b.y + 20
                    return (
                      <path
                        key={`${from}-${to}`}
                        d={`M ${ax} ${ay} C ${ax + 30} ${ay} ${bx - 30} ${by} ${bx} ${by}`}
                        fill="none"
                        stroke="oklch(0.65 0.2 250 / 40%)"
                        strokeWidth="1.5"
                        strokeDasharray="4 2"
                      />
                    )
                  })}
                </svg>

                {workflowNodes.map((node) => {
                  const color = nodeTypeColors[node.type]
                  return (
                    <motion.div
                      key={node.id}
                      className="absolute flex flex-col items-center cursor-pointer"
                      style={{ left: node.x, top: node.y - 10 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      <div
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
                        style={{
                          background: `${color}20`,
                          border: `1px solid ${color}50`,
                          color,
                          boxShadow: `0 0 12px ${color}20`,
                        }}
                      >
                        {node.label}
                      </div>
                      <p className="text-[9px] text-muted-foreground mt-1 max-w-[80px] text-center">{node.desc}</p>
                    </motion.div>
                  )
                })}
              </div>

              <div className="flex gap-3 mt-4">
                {Object.entries(nodeTypeColors).map(([type, color]) => (
                  <div key={type} className="flex items-center gap-1.5 text-xs">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ background: `${color}30`, border: `1px solid ${color}60` }} />
                    <span className="text-muted-foreground capitalize">{type}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Execution History' && (
            <div className="rounded-xl overflow-hidden" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
              <div className="grid grid-cols-6 px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
                <span>Execution ID</span><span>Playbook</span><span>Started</span><span>Duration</span><span>Actions</span><span>Status</span>
              </div>
              {automationHistory.map((ex, i) => {
                const st = statusConfig[ex.status] || statusConfig['completed']
                const Icon = st.icon
                return (
                  <motion.div
                    key={ex.id}
                    className="grid grid-cols-6 px-5 py-3 text-xs cursor-pointer"
                    style={{ borderBottom: '1px solid oklch(0.18 0.02 258 / 40%)' }}
                    whileHover={{ background: 'oklch(0.65 0.2 250 / 5%)' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <span className="font-mono" style={{ color: 'oklch(0.75 0.18 200)' }}>{ex.id}</span>
                    <span className="text-foreground font-medium">{ex.playbook}</span>
                    <span className="text-muted-foreground">{ex.started}</span>
                    <span className="text-muted-foreground">{ex.duration}</span>
                    <span className="text-foreground">{ex.actions} actions</span>
                    <span>
                      <span className="flex items-center gap-1 text-[10px] font-bold w-fit px-2 py-0.5 rounded-full" style={{ background: st.bg, color: st.color }}>
                        <Icon className={`w-3 h-3 ${ex.status === 'running' ? 'animate-spin' : ''}`} />
                        {ex.status}
                      </span>
                    </span>
                  </motion.div>
                )
              })}
            </div>
          )}

          {activeTab === 'Triggers' && (
            <div className="grid grid-cols-2 gap-4">
              {['SIEM Alert', 'Threat Intel', 'Scheduled', 'Manual', 'Webhook', 'Email'].map((t) => (
                <div key={t} className="p-4 rounded-xl flex items-center justify-between" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{([8, 12, 5, 15, 9, 3] as const)[(['SIEM Alert', 'Threat Intel', 'Scheduled', 'Manual', 'Webhook', 'Email'].indexOf(t)) % 6]} playbooks</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={t !== 'Email'} className="sr-only peer" />
                    <div className="w-9 h-5 rounded-full peer peer-checked:bg-primary" style={{ background: 'oklch(0.25 0.02 258)' }} />
                  </label>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
