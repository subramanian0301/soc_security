'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart3, Download, RefreshCw, Calendar, TrendingUp, TrendingDown } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
} from 'recharts'
import {
  threatTrendData, weeklyStats, alertSeverityData,
  mitreData, vulnerabilities, complianceData,
} from '@/lib/mock-data'

const tabs = ['Security Metrics', 'MITRE Coverage', 'Compliance', 'Vulnerability Trends']

const timeRanges = ['24h', '7d', '30d', '90d']

const complianceColors: Record<string, string> = {
  compliant: 'oklch(0.72 0.17 145)',
  attention: 'oklch(0.8 0.18 75)',
  non_compliant: 'oklch(0.62 0.23 25)',
}

export default function Analytics() {
  const [activeTab, setActiveTab] = useState(tabs[0])
  const [timeRange, setTimeRange] = useState('7d')

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Analytics</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Security posture trends and operational metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'oklch(0.14 0.018 258)' }}>
            {timeRanges.map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className="px-3 py-1 rounded-md text-xs font-medium transition-all relative"
                style={{ color: timeRange === r ? 'oklch(0.92 0.01 240)' : 'oklch(0.55 0.02 250)' }}
              >
                {timeRange === r && <motion.div className="absolute inset-0 rounded-md" style={{ background: 'oklch(0.65 0.2 250 / 20%)' }} layoutId="timeRange" />}
                <span className="relative">{r}</span>
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Top KPI row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'MTTD', value: '4.2 min', change: -12, desc: 'Mean Time to Detect' },
          { label: 'MTTR', value: '2.8 hrs', change: -8, desc: 'Mean Time to Respond' },
          { label: 'False Positive Rate', value: '3.4%', change: -2, desc: 'Alert accuracy' },
          { label: 'Security Score', value: '87/100', change: +5, desc: 'Overall posture' },
        ].map(({ label, value, change, desc }) => (
          <div key={label} className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <p className="text-xs text-muted-foreground">{desc}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
            <div className="flex items-center gap-1 mt-1">
              {change < 0
                ? <TrendingDown className="w-3 h-3" style={{ color: 'oklch(0.72 0.17 145)' }} />
                : <TrendingUp className="w-3 h-3" style={{ color: 'oklch(0.62 0.23 25)' }} />
              }
              <span className="text-[10px] font-medium" style={{ color: change < 0 ? 'oklch(0.72 0.17 145)' : 'oklch(0.62 0.23 25)' }}>
                {change > 0 ? '+' : ''}{change}% vs last period
              </span>
            </div>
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
            {activeTab === tab && <motion.div className="absolute inset-0 rounded-lg" style={{ background: 'oklch(0.65 0.2 250 / 20%)' }} layoutId="analyticsTab" />}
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
          className="space-y-6"
        >
          {activeTab === 'Security Metrics' && (
            <>
              {/* Threat trends + distribution */}
              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2 p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                  <h4 className="text-sm font-semibold text-foreground mb-4">Threat Activity — 24h</h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={threatTrendData}>
                      <defs>
                        {[
                          { id: 'tGrad', color: 'oklch(0.62 0.23 25)' },
                          { id: 'bGrad', color: 'oklch(0.72 0.17 145)' },
                          { id: 'aGrad', color: 'oklch(0.8 0.18 75)' },
                        ].map(({ id, color }) => (
                          <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={color} stopOpacity={0} />
                          </linearGradient>
                        ))}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.2 0.02 258)" />
                      <XAxis dataKey="time" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.025 258)', borderRadius: 8, color: 'oklch(0.92 0.01 240)', fontSize: 11 }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Area type="monotone" dataKey="threats" name="Threats" stroke="oklch(0.62 0.23 25)" fill="url(#tGrad)" strokeWidth={2} dot={false} />
                      <Area type="monotone" dataKey="blocked" name="Blocked" stroke="oklch(0.72 0.17 145)" fill="url(#bGrad)" strokeWidth={2} dot={false} />
                      <Area type="monotone" dataKey="alerts" name="Alerts" stroke="oklch(0.8 0.18 75)" fill="url(#aGrad)" strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                  <h4 className="text-sm font-semibold text-foreground mb-4">Alert Severity</h4>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={alertSeverityData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                        {alertSeverityData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} opacity={0.85} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.025 258)', borderRadius: 8, color: 'oklch(0.92 0.01 240)', fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1.5 mt-2">
                    {alertSeverityData.map((d) => (
                      <div key={d.name} className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                        <span className="text-muted-foreground flex-1">{d.name}</span>
                        <span className="text-foreground font-medium">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Weekly bar chart */}
              <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                <h4 className="text-sm font-semibold text-foreground mb-4">Weekly Activity Summary</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={weeklyStats} barSize={20} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.2 0.02 258)" />
                    <XAxis dataKey="day" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.025 258)', borderRadius: 8, color: 'oklch(0.92 0.01 240)', fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="incidents" name="Incidents" fill="oklch(0.62 0.23 25)" opacity={0.8} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="alerts" name="Alerts" fill="oklch(0.65 0.2 250)" opacity={0.8} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          {activeTab === 'MITRE Coverage' && (
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                <h4 className="text-sm font-semibold text-foreground mb-4">Detection Coverage by Tactic</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={mitreData} layout="vertical" barSize={12}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.2 0.02 258)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="tactic" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} width={130} />
                    <Tooltip contentStyle={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.025 258)', borderRadius: 8, color: 'oklch(0.92 0.01 240)', fontSize: 11 }} />
                    <Bar dataKey="total" name="Total Techniques" fill="oklch(0.25 0.02 258)" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="covered" name="Covered" fill="oklch(0.65 0.2 250)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'Compliance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {complianceData.map((fw, i) => {
                  const color = complianceColors[fw.status] || 'oklch(0.65 0.2 250)'
                  return (
                    <motion.div
                      key={fw.framework}
                      className="p-4 rounded-xl"
                      style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.07 }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-foreground">{fw.framework}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: `${color}20`, color }}>
                          {fw.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-end justify-between mb-2">
                        <span className="text-3xl font-bold text-foreground">{fw.score}%</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${fw.score}%` }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                        />
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'Vulnerability Trends' && (
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4">
                {vulnerabilities.map((v) => {
                  const colors: Record<string, string> = {
                    Critical: 'oklch(0.62 0.23 25)',
                    High: 'oklch(0.8 0.18 75)',
                    Medium: 'oklch(0.8 0.18 75)',
                    Low: 'oklch(0.72 0.17 145)',
                  }
                  const color = colors[v.severity] || 'oklch(0.65 0.2 250)'
                  return (
                    <div key={v.severity} className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                      <p className="text-xs font-bold mb-1" style={{ color }}>{v.severity}</p>
                      <p className="text-2xl font-bold text-foreground">{v.count}</p>
                      <div className="mt-2 space-y-1 text-[10px]">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Patchable</span><span className="text-foreground">{v.patchable}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Exploitable</span>
                          <span style={{ color: 'oklch(0.62 0.23 25)' }}>{v.exploitable}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                <h4 className="text-sm font-semibold text-foreground mb-4">Remediation Progress</h4>
                <div className="space-y-3">
                  {vulnerabilities.map((v) => {
                    const colors: Record<string, string> = {
                      Critical: 'oklch(0.62 0.23 25)',
                      High: 'oklch(0.8 0.18 75)',
                      Medium: 'oklch(0.65 0.2 250)',
                      Low: 'oklch(0.72 0.17 145)',
                    }
                    const color = colors[v.severity]
                    const pct = Math.round((v.patchable / v.count) * 100)
                    return (
                      <div key={v.severity}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium" style={{ color }}>{v.severity}</span>
                          <span className="text-muted-foreground">{pct}% patchable</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 1 }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
