'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Shield, AlertTriangle, Activity, Monitor, TrendingUp, TrendingDown,
  Globe, Zap, Users, CheckCircle2, Clock, ArrowUpRight, RefreshCw,
} from 'lucide-react'
import {
  kpiData, threatTrendData, alertSeverityData, recentAlerts,
  mitreData, complianceData, analystActivity, liveEvents, weeklyStats,
} from '@/lib/mock-data'

const severityConfig: Record<string, { color: string; bg: string; label: string }> = {
  critical: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 15%)', label: 'Critical' },
  high: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 15%)', label: 'High' },
  medium: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 10%)', label: 'Medium' },
  low: { color: 'oklch(0.72 0.17 145)', bg: 'oklch(0.72 0.17 145 / 15%)', label: 'Low' },
}

const statusConfig: Record<string, { color: string; bg: string }> = {
  open: { color: 'oklch(0.62 0.23 25)', bg: 'oklch(0.62 0.23 25 / 15%)' },
  investigating: { color: 'oklch(0.8 0.18 75)', bg: 'oklch(0.8 0.18 75 / 15%)' },
  resolved: { color: 'oklch(0.72 0.17 145)', bg: 'oklch(0.72 0.17 145 / 15%)' },
}

function AnimatedCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return <>{count.toLocaleString()}</>
}

function KpiCard({ title, value, icon: Icon, color, trend, trendLabel, subtitle }: {
  title: string; value: number; icon: typeof Shield; color: string; trend?: 'up' | 'down'; trendLabel?: string; subtitle?: string
}) {
  return (
    <motion.div
      className="p-4 rounded-xl relative overflow-hidden"
      style={{
        background: 'oklch(0.14 0.018 258)',
        border: '1px solid oklch(0.25 0.02 258 / 60%)',
      }}
      whileHover={{ scale: 1.01, borderColor: `${color}40` }}
      transition={{ duration: 0.2 }}
    >
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-10"
        style={{ background: color, transform: 'translate(40%, -40%)' }}
      />
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: `${color}20`, border: `1px solid ${color}30` }}
        >
          <Icon className="w-4.5 h-4.5" style={{ color }} />
        </div>
        {trend && (
          <div
            className="flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              background: trend === 'up' ? 'oklch(0.62 0.23 25 / 15%)' : 'oklch(0.72 0.17 145 / 15%)',
              color: trend === 'up' ? 'oklch(0.8 0.15 25)' : 'oklch(0.72 0.17 145)',
            }}
          >
            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trendLabel}
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground tabular-nums">
          <AnimatedCounter target={value} />
        </p>
        <p className="text-sm font-medium text-foreground mt-0.5">{title}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
    </motion.div>
  )
}

function SecurityScoreCard() {
  const score = kpiData.securityScore
  const circumference = 2 * Math.PI * 36
  const offset = circumference - (score / 100) * circumference

  return (
    <motion.div
      className="p-5 rounded-xl"
      style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
      whileHover={{ scale: 1.01 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Security Score</h3>
        <span className="text-xs text-muted-foreground">Last 24h</span>
      </div>
      <div className="flex items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" fill="none" stroke="oklch(0.22 0.02 258)" strokeWidth="6" />
            <motion.circle
              cx="40" cy="40" r="36" fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="oklch(0.65 0.2 250)" />
                <stop offset="100%" stopColor="oklch(0.75 0.18 200)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-foreground">{score}</span>
            <span className="text-[10px] text-muted-foreground">/ 100</span>
          </div>
        </div>
        <div className="space-y-2 flex-1">
          {[
            { label: 'Detection', val: 92, color: 'oklch(0.75 0.18 200)' },
            { label: 'Prevention', val: 88, color: 'oklch(0.65 0.2 250)' },
            { label: 'Response', val: 81, color: 'oklch(0.72 0.17 145)' },
          ].map(({ label, val, color }) => (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{label}</span>
                <span style={{ color }} className="font-medium">{val}%</span>
              </div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${val}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.5 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null
  return (
    <div
      className="px-3 py-2 rounded-lg text-xs"
      style={{
        background: 'oklch(0.18 0.025 258)',
        border: '1px solid oklch(0.3 0.025 258)',
        boxShadow: '0 10px 30px oklch(0.07 0.015 260 / 60%)',
      }}
    >
      <p className="font-medium text-foreground mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} style={{ color: entry.color }}>
          {entry.name}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [liveEventList, setLiveEventList] = useState(liveEvents)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await new Promise((r) => setTimeout(r, 800))
    setIsRefreshing(false)
  }

  return (
    <div className="p-6 space-y-6 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Security Overview</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Real-time threat visibility — July 4, 2026 14:23 UTC</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg" style={{ background: 'oklch(0.72 0.17 145 / 15%)', color: 'oklch(0.72 0.17 145)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            LIVE
          </div>
          <button
            onClick={handleRefresh}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          >
            <RefreshCw className={`w-4 h-4 text-muted-foreground ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Security Score" value={kpiData.securityScore} icon={Shield} color="oklch(0.75 0.18 200)" trend="up" trendLabel="+3" subtitle="Excellent" />
        <KpiCard title="Active Threats" value={kpiData.activeThreats} icon={AlertTriangle} color="oklch(0.62 0.23 25)" trend="up" trendLabel="+5" />
        <KpiCard title="Critical Alerts" value={kpiData.criticalAlerts} icon={Activity} color="oklch(0.62 0.23 25)" trend="down" trendLabel="-2" />
        <KpiCard title="Open Incidents" value={kpiData.openIncidents} icon={Clock} color="oklch(0.8 0.18 75)" trend="up" trendLabel="+8" />
        <KpiCard title="Assets Monitored" value={kpiData.assetsMonitored} icon={Monitor} color="oklch(0.65 0.2 250)" subtitle="98.7% coverage" />
        <KpiCard title="Endpoints Online" value={kpiData.endpointsOnline} icon={CheckCircle2} color="oklch(0.72 0.17 145)" subtitle={`${kpiData.endpointsOffline} offline`} />
      </div>

      {/* Main charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Threat trend — 2/3 */}
        <motion.div
          className="xl:col-span-2 p-5 rounded-xl"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Threat Activity — 24h</h3>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 rounded-full inline-block" style={{ background: 'oklch(0.62 0.23 25)' }} />Threats</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 rounded-full inline-block" style={{ background: 'oklch(0.65 0.2 250)' }} />Blocked</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 rounded-full inline-block" style={{ background: 'oklch(0.8 0.18 75)' }} />Alerts</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={threatTrendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.62 0.23 25)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.62 0.23 25)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="blockedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.65 0.2 250)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.65 0.2 250)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.02 258)" />
              <XAxis dataKey="time" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="threats" name="Threats" stroke="oklch(0.62 0.23 25)" fill="url(#threatGrad)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="blocked" name="Blocked" stroke="oklch(0.65 0.2 250)" fill="url(#blockedGrad)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="alerts" name="Alerts" stroke="oklch(0.8 0.18 75)" fill="transparent" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Alert severity donut — 1/3 */}
        <motion.div
          className="p-5 rounded-xl"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Alert Severity</h3>
            <span className="text-xs text-muted-foreground">204 total</span>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie
                data={alertSeverityData}
                cx="50%" cy="50%"
                innerRadius={45} outerRadius={65}
                paddingAngle={3}
                dataKey="value"
              >
                {alertSeverityData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <div className="px-2 py-1 rounded text-xs" style={{ background: 'oklch(0.18 0.025 258)', border: '1px solid oklch(0.3 0.025 258)' }}>
                      <p style={{ color: payload[0].payload.color }}>{payload[0].name}: {payload[0].value}</p>
                    </div>
                  )
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5">
            {alertSeverityData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-muted-foreground">{item.name}</span>
                </span>
                <span className="font-medium text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Security score */}
        <SecurityScoreCard />

        {/* Weekly stats bar chart */}
        <motion.div
          className="p-5 rounded-xl"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <h3 className="text-sm font-semibold text-foreground mb-4">Weekly Incidents</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weeklyStats} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.02 258)" />
              <XAxis dataKey="day" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="incidents" name="Incidents" fill="oklch(0.62 0.23 25)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="alerts" name="Alerts" fill="oklch(0.65 0.2 250)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* MITRE coverage */}
        <motion.div
          className="p-5 rounded-xl overflow-hidden"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">MITRE ATT&CK Coverage</h3>
            <span className="text-xs text-muted-foreground">12 tactics</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {mitreData.map((item) => {
              const pct = Math.round((item.covered / item.total) * 100)
              return (
                <div key={item.tactic} className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-muted-foreground truncate">{item.tactic}</span>
                    <span className="text-foreground font-medium ml-2">{item.covered}/{item.total}</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: pct >= 80 ? 'oklch(0.72 0.17 145)' : pct >= 60 ? 'oklch(0.65 0.2 250)' : 'oklch(0.8 0.18 75)' }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Recent alerts */}
        <motion.div
          className="xl:col-span-2 rounded-xl overflow-hidden"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
            <h3 className="text-sm font-semibold text-foreground">Recent Alerts</h3>
            <button className="text-xs text-primary hover:opacity-80 flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: 'oklch(0.2 0.02 258 / 40%)' }}>
            {recentAlerts.map((alert) => {
              const sev = severityConfig[alert.severity]
              const st = statusConfig[alert.status]
              return (
                <motion.div
                  key={alert.id}
                  className="flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors"
                  whileHover={{ background: 'oklch(0.65 0.2 250 / 5%)' }}
                >
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: sev.color, boxShadow: `0 0 6px ${sev.color}` }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground truncate">{alert.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{alert.source} · {alert.category}</p>
                  </div>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{ background: sev.bg, color: sev.color }}
                  >
                    {sev.label}
                  </span>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 capitalize"
                    style={{ background: st.bg, color: st.color }}
                  >
                    {alert.status}
                  </span>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">{alert.time}</span>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Live event feed */}
        <motion.div
          className="rounded-xl overflow-hidden flex flex-col"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
            <h3 className="text-sm font-semibold text-foreground">Live Event Feed</h3>
            <div className="flex items-center gap-1.5 text-[10px] font-medium" style={{ color: 'oklch(0.72 0.17 145)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              LIVE
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 font-mono text-[10px]">
            {liveEventList.map((e, idx) => {
              const levelColor: Record<string, string> = {
                CRIT: 'oklch(0.62 0.23 25)',
                HIGH: 'oklch(0.8 0.18 75)',
                MED: 'oklch(0.8 0.18 75)',
                INFO: 'oklch(0.65 0.2 250)',
                LOW: 'oklch(0.72 0.17 145)',
              }
              return (
                <motion.div
                  key={e.id}
                  className="flex gap-2 leading-relaxed"
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <span style={{ color: 'oklch(0.45 0.02 258)' }}>{e.time}</span>
                  <span className="font-bold flex-shrink-0 w-8" style={{ color: levelColor[e.level] || 'oklch(0.6 0.02 250)' }}>
                    {e.level}
                  </span>
                  <span style={{ color: 'oklch(0.7 0.015 250)' }} className="truncate">{e.event}</span>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom — compliance + analyst activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Compliance */}
        <motion.div
          className="p-5 rounded-xl"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
        >
          <h3 className="text-sm font-semibold text-foreground mb-4">Compliance Status</h3>
          <div className="grid grid-cols-2 gap-3">
            {complianceData.map((c) => (
              <div
                key={c.framework}
                className="p-3 rounded-lg"
                style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 50%)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-foreground">{c.framework}</span>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{
                      background: c.status === 'compliant' ? 'oklch(0.72 0.17 145 / 20%)' : 'oklch(0.8 0.18 75 / 20%)',
                      color: c.status === 'compliant' ? 'oklch(0.72 0.17 145)' : 'oklch(0.8 0.18 75)',
                    }}
                  >
                    {c.score}%
                  </span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: 'oklch(0.25 0.02 258)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: c.status === 'compliant' ? 'oklch(0.72 0.17 145)' : 'oklch(0.8 0.18 75)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${c.score}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.6 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Analyst activity */}
        <motion.div
          className="rounded-xl overflow-hidden"
          style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
            <h3 className="text-sm font-semibold text-foreground">Analyst Activity</h3>
            <Users className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="divide-y" style={{ borderColor: 'oklch(0.2 0.02 258 / 40%)' }}>
            {analystActivity.map((a) => (
              <div key={a.analyst} className="flex items-center gap-3 px-5 py-3">
                <div className="relative">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.62 0.22 295))', color: 'white' }}
                  >
                    {a.avatar}
                  </div>
                  <div
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                    style={{
                      background: a.status === 'online' ? 'oklch(0.72 0.17 145)' : 'oklch(0.8 0.18 75)',
                      borderColor: 'oklch(0.14 0.018 258)',
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{a.analyst}</p>
                  <p className="text-[10px] text-muted-foreground">{a.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold" style={{ color: 'oklch(0.62 0.23 25)' }}>{a.incidents}</p>
                  <p className="text-[10px] text-muted-foreground">incidents</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold" style={{ color: 'oklch(0.65 0.2 250)' }}>{a.alerts}</p>
                  <p className="text-[10px] text-muted-foreground">alerts</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
