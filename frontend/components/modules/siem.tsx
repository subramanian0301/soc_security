'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Filter, Download, RefreshCw, ChevronDown,
  Radio, AlertTriangle, Clock, Activity, BarChart3,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { logEntries, threatTrendData } from '@/lib/mock-data'

const tabs = ['Live Monitor', 'Log Search', 'Alert Correlation', 'Event Timeline', 'Analytics']

const levelConfig: Record<string, { color: string; bg: string }> = {
  CRIT: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 15%)' },
  HIGH: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 15%)' },
  WARN: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 12%)' },
  ERROR: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 12%)' },
  MED: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 10%)' },
  INFO: { color: 'oklch(0.65 0.2 250)', bg: 'oklch(0.65 0.2 250 / 15%)' },
  LOW: { color: 'oklch(0.72 0.17 145)', bg: 'oklch(0.72 0.17 145 / 15%)' },
}

const correlated = [
  { id: 'COR-001', rule: 'Ransomware Activity Pattern', events: 47, confidence: 97, severity: 'critical', hosts: ['WORKSTATION-042', 'FILE-SERVER-01'], time: '2 min ago' },
  { id: 'COR-002', rule: 'Brute Force SSH Campaign', events: 891, confidence: 95, severity: 'high', hosts: ['LINUX-WEB-01', 'API-SERVER-02'], time: '8 min ago' },
  { id: 'COR-003', rule: 'Lateral Movement — Credential Relay', events: 23, confidence: 82, severity: 'high', hosts: ['AD-SERVER-01', '10.0.0.23'], time: '22 min ago' },
  { id: 'COR-004', rule: 'C2 Communication Detected', events: 12, confidence: 89, severity: 'critical', hosts: ['172.16.0.12'], time: '34 min ago' },
  { id: 'COR-005', rule: 'Data Exfiltration via DNS', events: 8, confidence: 74, severity: 'medium', hosts: ['DNS-SERVER-01'], time: '1 hr ago' },
]

function LiveMonitor() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Events/sec', value: '2,847', icon: Activity, color: 'oklch(0.65 0.2 250)' },
          { label: 'Correlation Hits', value: '124', icon: Radio, color: 'oklch(0.75 0.18 200)' },
          { label: 'Active Rules', value: '1,847', icon: BarChart3, color: 'oklch(0.72 0.17 145)' },
          { label: 'Alert Queue', value: '37', icon: AlertTriangle, color: 'oklch(0.62 0.23 25)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="p-4 rounded-xl" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4" style={{ color }} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <p className="text-xl font-bold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-foreground">Real-Time Log Stream</h4>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'oklch(0.72 0.17 145)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            STREAMING
          </div>
        </div>
        <div className="font-mono text-[10px] space-y-1.5 max-h-60 overflow-y-auto">
          {logEntries.map((log, i) => {
            const cfg = levelConfig[log.level] || levelConfig['INFO']
            return (
              <motion.div
                key={log.id}
                className="flex gap-3 py-1.5 px-2 rounded-lg transition-colors"
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{ background: 'oklch(0.16 0.02 258 / 60%)' }}
              >
                <span style={{ color: 'oklch(0.45 0.02 258)' }} className="flex-shrink-0">{log.timestamp}</span>
                <span
                  className="font-bold px-1.5 py-0.5 rounded text-[9px] flex-shrink-0 h-4 flex items-center"
                  style={{ background: cfg.bg, color: cfg.color }}
                >
                  {log.level}
                </span>
                <span style={{ color: 'oklch(0.75 0.18 200)' }} className="flex-shrink-0">{log.host}</span>
                <span style={{ color: 'oklch(0.7 0.015 250)' }} className="truncate">{log.message}</span>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function LogSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(logEntries)

  const handleSearch = () => {
    if (!query) { setResults(logEntries); return }
    setResults(logEntries.filter((l) => l.message.toLowerCase().includes(query.toLowerCase()) || l.host.toLowerCase().includes(query.toLowerCase())))
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && handleSearch()}
            placeholder='Search logs... e.g. source:192.168.1.45 AND level:CRIT'
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none font-mono"
            style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
            onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 60%)' }}
            onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)' }}
          />
        </div>
        {[{ icon: Filter, label: 'Filter' }, { icon: Clock, label: 'Last 24h' }, { icon: Download, label: 'Export' }].map(({ icon: Icon, label }) => (
          <button key={label} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-foreground transition-colors" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }} onClick={handleSearch}>
            <Icon className="w-4 h-4 text-muted-foreground" />
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
        <div className="grid grid-cols-5 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
          <span>Timestamp</span><span>Host</span><span>Level</span><span>Source</span><span>Message</span>
        </div>
        {results.map((log, i) => {
          const cfg = levelConfig[log.level] || levelConfig['INFO']
          return (
            <motion.div
              key={log.id}
              className="grid grid-cols-5 px-4 py-2.5 font-mono text-[10px] cursor-pointer transition-colors"
              style={{ borderBottom: '1px solid oklch(0.18 0.02 258 / 40%)' }}
              whileHover={{ background: 'oklch(0.65 0.2 250 / 5%)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
            >
              <span style={{ color: 'oklch(0.55 0.02 250)' }}>{log.timestamp.split(' ')[1]}</span>
              <span style={{ color: 'oklch(0.75 0.18 200)' }} className="truncate">{log.host}</span>
              <span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: cfg.bg, color: cfg.color }}>{log.level}</span>
              </span>
              <span style={{ color: 'oklch(0.65 0.2 250)' }} className="truncate">{log.source}</span>
              <span style={{ color: 'oklch(0.7 0.015 250)' }} className="truncate">{log.message}</span>
            </motion.div>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground">{results.length} results · 0.024s</p>
    </div>
  )
}

function AlertCorrelation() {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
        <h4 className="text-sm font-semibold text-foreground mb-4">Correlated Alert Groups</h4>
        <div className="space-y-3">
          {correlated.map((c) => {
            const sevColors: Record<string, string> = {
              critical: 'oklch(0.62 0.23 25)',
              high: 'oklch(0.8 0.18 75)',
              medium: 'oklch(0.65 0.2 250)',
            }
            const color = sevColors[c.severity] || 'oklch(0.65 0.2 250)'
            return (
              <motion.div
                key={c.id}
                className="p-4 rounded-xl cursor-pointer transition-all"
                style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                whileHover={{ borderColor: `${color}40`, scale: 1.005 }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                      <p className="text-sm font-semibold text-foreground">{c.rule}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                      <span>{c.events} events</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        Confidence:
                        <span className="font-bold" style={{ color: c.confidence >= 90 ? 'oklch(0.62 0.23 25)' : 'oklch(0.8 0.18 75)' }}>
                          {c.confidence}%
                        </span>
                      </span>
                      <span>·</span>
                      <span>{c.time}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {c.hosts.map((h) => (
                        <span key={h} className="text-[10px] px-2 py-0.5 rounded-full font-mono" style={{ background: 'oklch(0.65 0.2 250 / 10%)', color: 'oklch(0.75 0.18 200)' }}>
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-bold px-2 py-1 rounded-full capitalize" style={{ background: `${color}20`, color }}>
                      {c.severity}
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function SIEM() {
  const [activeTab, setActiveTab] = useState(tabs[0])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">SIEM</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Security Information & Event Management</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg" style={{ background: 'oklch(0.72 0.17 145 / 15%)', color: 'oklch(0.72 0.17 145)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            2,847 events/sec
          </div>
          <button className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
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
            {activeTab === tab && (
              <motion.div
                className="absolute inset-0 rounded-lg"
                style={{ background: 'oklch(0.65 0.2 250 / 20%)' }}
                layoutId="siemTab"
              />
            )}
            <span className="relative">{tab}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'Live Monitor' && <LiveMonitor />}
          {activeTab === 'Log Search' && <LogSearch />}
          {activeTab === 'Alert Correlation' && <AlertCorrelation />}
          {activeTab === 'Event Timeline' && (
            <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
              <h4 className="text-sm font-semibold text-foreground mb-4">Event Timeline — 24h</h4>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={threatTrendData}>
                  <defs>
                    <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.65 0.2 250)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="oklch(0.65 0.2 250)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.02 258)" />
                  <XAxis dataKey="time" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="threats" stroke="oklch(0.65 0.2 250)" fill="url(#evGrad)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          {activeTab === 'Analytics' && (
            <div className="grid grid-cols-2 gap-4">
              {['Top Source IPs', 'Event Categories', 'Rule Hit Counts', 'False Positive Rate'].map((label) => (
                <div key={label} className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                  <h4 className="text-sm font-semibold text-foreground mb-3">{label}</h4>
                  <div className="space-y-2">
                    {[80, 65, 48, 35, 22].map((val, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <span className="w-24 text-muted-foreground truncate">Entry {i + 1}</span>
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: 'oklch(0.65 0.2 250)' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${val}%` }}
                            transition={{ duration: 0.8, delay: i * 0.1 }}
                          />
                        </div>
                        <span className="w-8 text-right text-foreground font-medium">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
