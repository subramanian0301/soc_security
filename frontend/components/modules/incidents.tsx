'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, Clock, User, Tag, ChevronRight, X,
  Plus, Filter, RefreshCw, Shield, Activity, CheckCircle2,
  Lock, FileText, MessageSquare, ArrowUpRight,
} from 'lucide-react'
import { incidents } from '@/lib/mock-data'

const severityConfig: Record<string, { color: string; bg: string; border: string }> = {
  critical: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 15%)', border: 'oklch(0.62 0.23 25 / 40%)' },
  high: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 15%)', border: 'oklch(0.8 0.18 75 / 40%)' },
  medium: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 10%)', border: 'oklch(0.8 0.18 75 / 30%)' },
  low: { color: 'oklch(0.72 0.17 145)', bg: 'oklch(0.72 0.17 145 / 15%)', border: 'oklch(0.72 0.17 145 / 40%)' },
}

const statusConfig: Record<string, { color: string; bg: string }> = {
  active: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 20%)' },
  investigating: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 20%)' },
  contained: { color: 'oklch(0.75 0.18 200)', bg: 'oklch(0.75 0.18 200 / 20%)' },
  resolved: { color: 'oklch(0.72 0.17 145)', bg: 'oklch(0.72 0.17 145 / 20%)' },
}

const timeline = [
  { time: '14:23:01', actor: 'SIEM', action: 'Alert triggered: Ransomware file encryption pattern detected on WORKSTATION-042', type: 'alert' },
  { time: '14:23:05', actor: 'SOAR', action: 'Automated playbook "Ransomware Response" initiated', type: 'automation' },
  { time: '14:23:12', actor: 'SOAR', action: 'Endpoint WORKSTATION-042 isolated from network', type: 'action' },
  { time: '14:23:18', actor: 'SOAR', action: 'Blocking IP 185.220.101.42 on perimeter firewall', type: 'action' },
  { time: '14:24:02', actor: 'Sarah Chen', action: 'Incident escalated to Critical severity. Notifying incident response team.', type: 'analyst' },
  { time: '14:25:34', actor: 'Sarah Chen', action: 'Confirmed ransomware variant: BlackCat/ALPHV. MITRE T1486 active.', type: 'analyst' },
  { time: '14:28:11', actor: 'Marcus Williams', action: 'Joined investigation. Reviewing lateral movement indicators.', type: 'analyst' },
]

const timelineColors: Record<string, string> = {
  alert: 'oklch(0.62 0.23 25)',
  automation: 'oklch(0.65 0.2 250)',
  action: 'oklch(0.75 0.18 200)',
  analyst: 'oklch(0.72 0.17 145)',
}

type Incident = typeof incidents[number]

function IncidentDetail({ incident, onClose }: { incident: Incident; onClose: () => void }) {
  const sev = severityConfig[incident.severity] || severityConfig.low
  const st = statusConfig[incident.status] || statusConfig.resolved
  const [activeTab, setActiveTab] = useState('Overview')
  const tabs = ['Overview', 'Timeline', 'Evidence', 'MITRE', 'Notes']

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative h-full w-full max-w-2xl flex flex-col overflow-hidden"
        style={{
          background: 'oklch(0.13 0.018 258)',
          borderLeft: '1px solid oklch(0.28 0.025 258 / 60%)',
          boxShadow: '-20px 0 60px oklch(0.07 0.015 260 / 60%)',
        }}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 flex-shrink-0" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded" style={{ background: 'oklch(0.65 0.2 250 / 15%)', color: 'oklch(0.75 0.18 200)' }}>
                {incident.id}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: sev.bg, color: sev.color, border: `1px solid ${sev.border}` }}>
                {incident.severity}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: st.bg, color: st.color }}>
                {incident.status}
              </span>
            </div>
            <h3 className="text-lg font-bold text-foreground leading-tight">{incident.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">Assigned to {incident.assignee} · Updated {incident.updated}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors" style={{ background: 'oklch(0.18 0.02 258)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mx-6 mt-4 p-1 rounded-xl flex-shrink-0" style={{ background: 'oklch(0.16 0.02 258)' }}>
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all relative"
              style={{ color: activeTab === tab ? 'oklch(0.92 0.01 240)' : 'oklch(0.55 0.02 250)' }}
            >
              {activeTab === tab && (
                <motion.div className="absolute inset-0 rounded-lg" style={{ background: 'oklch(0.65 0.2 250 / 20%)' }} layoutId="incTab" />
              )}
              <span className="relative">{tab}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'Overview' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 50%)' }}>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Description</h4>
                <p className="text-sm text-foreground leading-relaxed">{incident.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Affected Assets', value: incident.assets, icon: Shield, color: 'oklch(0.62 0.23 25)' },
                  { label: 'Related Alerts', value: incident.alerts, icon: AlertTriangle, color: 'oklch(0.8 0.18 75)' },
                  { label: 'MITRE Techniques', value: incident.mitre.length, icon: Activity, color: 'oklch(0.65 0.2 250)' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="p-3 rounded-xl text-center" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 50%)' }}>
                    <Icon className="w-5 h-5 mx-auto mb-1.5" style={{ color }} />
                    <p className="text-xl font-bold text-foreground">{value}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl space-y-3" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 50%)' }}>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {incident.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'oklch(0.65 0.2 250 / 10%)', color: 'oklch(0.75 0.12 250)', border: '1px solid oklch(0.65 0.2 250 / 20%)' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Timeline' && (
            <div className="space-y-0">
              {timeline.map((entry, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: timelineColors[entry.type], boxShadow: `0 0 8px ${timelineColors[entry.type]}` }} />
                    {i < timeline.length - 1 && <div className="w-0.5 flex-1 mt-1" style={{ background: 'oklch(0.25 0.02 258)' }} />}
                  </div>
                  <div className="pb-5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono text-muted-foreground">{entry.time}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: `${timelineColors[entry.type]}20`, color: timelineColors[entry.type] }}>
                        {entry.actor}
                      </span>
                    </div>
                    <p className="text-xs text-foreground leading-relaxed">{entry.action}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'MITRE' && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Mapped MITRE ATT&CK techniques for this incident:</p>
              {incident.mitre.map((tech) => (
                <div key={tech} className="p-3 rounded-xl flex items-center justify-between" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.62 0.23 25 / 30%)' }}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded" style={{ background: 'oklch(0.62 0.23 25 / 15%)', color: 'oklch(0.8 0.15 25)' }}>{tech}</span>
                    <span className="text-xs text-foreground">
                      {tech === 'T1486' ? 'Data Encrypted for Impact' :
                        tech === 'T1489' ? 'Service Stop' :
                        tech === 'T1490' ? 'Inhibit System Recovery' :
                        tech === 'T1021' ? 'Remote Services' :
                        tech === 'T1076' ? 'Remote Desktop Protocol' :
                        tech === 'T1570' ? 'Lateral Tool Transfer' :
                        tech === 'T1041' ? 'Exfiltration Over C2 Channel' :
                        tech === 'T1537' ? 'Transfer Data to Cloud Account' :
                        tech === 'T1566' ? 'Phishing' :
                        tech === 'T1598' ? 'Phishing for Information' : tech}
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
              ))}
            </div>
          )}

          {(activeTab === 'Evidence' || activeTab === 'Notes') && (
            <div className="flex flex-col items-center justify-center h-40 gap-3 text-center">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'oklch(0.16 0.02 258)' }}>
                {activeTab === 'Evidence' ? <FileText className="w-5 h-5 text-muted-foreground" /> : <MessageSquare className="w-5 h-5 text-muted-foreground" />}
              </div>
              <p className="text-sm text-muted-foreground">No {activeTab.toLowerCase()} attached yet</p>
              <button className="text-xs text-primary hover:opacity-80 transition-opacity">Add {activeTab}</button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 p-4 flex-shrink-0" style={{ borderTop: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
          {['Escalate', 'Assign', 'Contain', 'Resolve'].map((label, i) => (
            <button
              key={label}
              className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
              style={i === 0
                ? { background: 'linear-gradient(135deg, oklch(0.62 0.23 25), oklch(0.55 0.25 20))', color: 'white' }
                : { background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)', color: 'oklch(0.75 0.02 250)' }
              }
            >
              {label}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Incidents() {
  const [selectedIncident, setSelectedIncident] = useState<typeof incidents[number] | null>(null)
  const [filter, setFilter] = useState('All')

  const filters = ['All', 'Active', 'Investigating', 'Contained', 'Resolved']
  const filtered = filter === 'All' ? incidents : incidents.filter((i) => i.status === filter.toLowerCase())

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Incident Management</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track, investigate, and resolve security incidents</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
          <motion.button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-primary-foreground"
            style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Incident
          </motion.button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Open', value: '42', color: 'oklch(0.62 0.23 25)', icon: AlertTriangle },
          { label: 'Critical', value: '7', color: 'oklch(0.62 0.23 25)', icon: Shield },
          { label: 'Investigating', value: '18', color: 'oklch(0.8 0.18 75)', icon: Activity },
          { label: 'Avg Resolution', value: '4.2h', color: 'oklch(0.72 0.17 145)', icon: Clock },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4" style={{ color }} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)' }}>
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-1.5 rounded-lg text-xs font-medium transition-all relative"
              style={{ color: filter === f ? 'oklch(0.92 0.01 240)' : 'oklch(0.55 0.02 250)' }}
            >
              {filter === f && <motion.div className="absolute inset-0 rounded-lg" style={{ background: 'oklch(0.65 0.2 250 / 20%)' }} layoutId="incFilter" />}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>
        <button className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-muted-foreground" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
          <Filter className="w-3.5 h-3.5" />
          Filter
        </button>
      </div>

      {/* Incident list */}
      <div className="space-y-3">
        {filtered.map((inc, i) => {
          const sev = severityConfig[inc.severity] || severityConfig.low
          const st = statusConfig[inc.status] || statusConfig.resolved
          return (
            <motion.div
              key={inc.id}
              className="p-4 rounded-xl cursor-pointer transition-all group"
              style={{ background: 'oklch(0.14 0.018 258)', border: `1px solid ${inc.severity === 'critical' ? sev.border : 'oklch(0.25 0.02 258 / 60%)'}` }}
              whileHover={{ scale: 1.005, borderColor: sev.border }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => setSelectedIncident(inc)}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: sev.bg, border: `1px solid ${sev.border}` }}>
                  <AlertTriangle className="w-4.5 h-4.5" style={{ color: sev.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold" style={{ color: 'oklch(0.65 0.18 200)' }}>{inc.id}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: sev.bg, color: sev.color }}>{inc.severity}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: st.bg, color: st.color }}>{inc.status}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-foreground">{inc.title}</h4>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1 group-hover:text-primary transition-colors" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{inc.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{inc.assignee}</span>
                    <span className="flex items-center gap-1"><Shield className="w-3 h-3" />{inc.assets} assets</span>
                    <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{inc.alerts} alerts</span>
                    <span className="flex items-center gap-1 ml-auto"><Clock className="w-3 h-3" />{inc.updated}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {inc.mitre.map((m) => (
                      <span key={m} className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded" style={{ background: 'oklch(0.62 0.23 25 / 10%)', color: 'oklch(0.75 0.15 25)' }}>{m}</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <AnimatePresence>
        {selectedIncident && (
          <IncidentDetail incident={selectedIncident} onClose={() => setSelectedIncident(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
