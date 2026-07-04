'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Globe, Search, RefreshCw, ExternalLink,
  Shield, AlertTriangle, Activity, Database, ArrowUpRight,
} from 'lucide-react'
import { threatIntelFeeds, iocDatabase, cveData, geographicAttacks } from '@/lib/mock-data'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { mitreData } from '@/lib/mock-data'

const tabs = ['Overview', 'IOC Database', 'Threat Feeds', 'CVE Intelligence', 'Geo Map']

const typeColors: Record<string, string> = {
  IP: 'oklch(0.62 0.23 25)',
  Domain: 'oklch(0.8 0.18 75)',
  Hash: 'oklch(0.65 0.2 250)',
  URL: 'oklch(0.75 0.18 200)',
  Email: 'oklch(0.72 0.17 145)',
}

const geoSevColors: Record<string, string> = {
  critical: 'oklch(0.62 0.23 25)',
  high: 'oklch(0.8 0.18 75)',
  medium: 'oklch(0.8 0.18 75)',
  low: 'oklch(0.72 0.17 145)',
}

function ThreatGlobeMap() {
  return (
    <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
      <h4 className="text-sm font-semibold text-foreground mb-4">Active Threat Origins</h4>

      {/* Simplified geo visualization */}
      <div
        className="relative h-56 rounded-xl overflow-hidden mb-4"
        style={{
          background: 'oklch(0.11 0.015 258)',
          backgroundImage: 'radial-gradient(oklch(0.65 0.2 250 / 5%) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          border: '1px solid oklch(0.22 0.02 258 / 50%)',
        }}
      >
        {/* Decorative globe lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 800 224">
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx="400" cy="112" rx={80 + i * 80} ry={40 + i * 20} fill="none" stroke="oklch(0.65 0.2 250)" strokeWidth="0.5" />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={100 + i * 120} y1="0" x2={100 + i * 120} y2="224" stroke="oklch(0.65 0.2 250)" strokeWidth="0.5" />
          ))}
        </svg>

        {/* Attack points */}
        {geographicAttacks.map((attack, i) => {
          // Map lat/lng to approximate pixel positions on our 800x224 viewport
          const x = ((attack.lng + 180) / 360) * 100
          const y = ((90 - attack.lat) / 180) * 100
          const color = geoSevColors[attack.severity] || geoSevColors.low
          const size = Math.max(6, Math.min(18, attack.attacks / 30))
          return (
            <div
              key={attack.country}
              className="absolute group cursor-pointer"
              style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
            >
              <motion.div
                className="rounded-full"
                style={{ width: size, height: size, background: color, boxShadow: `0 0 ${size * 1.5}px ${color}` }}
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 2 + i * 0.3, repeat: Infinity }}
              />
              <div
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-lg text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
                style={{ background: 'oklch(0.2 0.02 258)', border: '1px solid oklch(0.3 0.025 258)', color: 'oklch(0.92 0.01 240)' }}
              >
                {attack.country}: {attack.attacks} attacks
              </div>
            </div>
          )
        })}

        {/* Target indicator (center — defender location) */}
        <div
          className="absolute rounded-full"
          style={{
            left: '30%', top: '45%', transform: 'translate(-50%, -50%)',
            width: 10, height: 10,
            background: 'oklch(0.72 0.17 145)',
            boxShadow: '0 0 20px oklch(0.72 0.17 145)',
          }}
        />
      </div>

      {/* Country table */}
      <div className="space-y-2">
        {geographicAttacks.map((a, i) => {
          const color = geoSevColors[a.severity]
          return (
            <div key={a.country} className="flex items-center gap-3 py-1.5">
              <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
              <span className="text-xs font-medium text-foreground flex-1">{a.country}</span>
              <div className="w-32 h-1.5 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(a.attacks / 347) * 100}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                />
              </div>
              <span className="text-xs font-bold text-foreground w-12 text-right">{a.attacks}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function ThreatIntel() {
  const [activeTab, setActiveTab] = useState(tabs[0])
  const [searchQuery, setSearchQuery] = useState('')

  const filteredIOCs = iocDatabase.filter(
    (ioc) => !searchQuery || ioc.value.toLowerCase().includes(searchQuery.toLowerCase()) || ioc.threat.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Threat Intelligence</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Global threat feeds, IOCs, and adversary intelligence</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg" style={{ background: 'oklch(0.72 0.17 145 / 15%)', color: 'oklch(0.72 0.17 145)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            6 feeds active
          </div>
          <button className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total IOCs', value: '20,418', icon: Database, color: 'oklch(0.65 0.2 250)' },
          { label: 'New Today', value: '847', icon: Activity, color: 'oklch(0.75 0.18 200)' },
          { label: 'Matched Threats', value: '124', icon: AlertTriangle, color: 'oklch(0.62 0.23 25)' },
          { label: 'Blocked IOCs', value: '3,291', icon: Shield, color: 'oklch(0.72 0.17 145)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4" style={{ color }} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <p className="text-xl font-bold text-foreground">{value}</p>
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
            {activeTab === tab && <motion.div className="absolute inset-0 rounded-lg" style={{ background: 'oklch(0.65 0.2 250 / 20%)' }} layoutId="tiTab" />}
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
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-2 gap-6">
              {/* MITRE Coverage Radar */}
              <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                <h4 className="text-sm font-semibold text-foreground mb-4">MITRE ATT&CK Coverage</h4>
                <ResponsiveContainer width="100%" height={240}>
                  <RadarChart data={mitreData.slice(0, 8)}>
                    <PolarGrid stroke="oklch(0.25 0.02 258)" />
                    <PolarAngleAxis dataKey="tactic" tick={{ fill: 'oklch(0.5 0.02 250)', fontSize: 9 }} />
                    <Radar name="Covered" dataKey="covered" stroke="oklch(0.65 0.2 250)" fill="oklch(0.65 0.2 250)" fillOpacity={0.2} strokeWidth={2} />
                    <Radar name="Total" dataKey="total" stroke="oklch(0.75 0.18 200 / 40%)" fill="oklch(0.75 0.18 200)" fillOpacity={0.05} strokeWidth={1} strokeDasharray="3 2" />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* MITRE Tactic Coverage bars */}
              <div className="p-4 rounded-xl" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                <h4 className="text-sm font-semibold text-foreground mb-4">Coverage by Tactic</h4>
                <div className="space-y-2.5">
                  {mitreData.slice(0, 8).map((d, i) => (
                    <div key={d.tactic}>
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <span className="text-muted-foreground truncate max-w-[130px]">{d.tactic}</span>
                        <span className="text-foreground font-medium">{d.covered}/{d.total}</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: `oklch(${0.5 + (d.covered / d.total) * 0.25} 0.2 ${d.covered / d.total > 0.8 ? 145 : 250})` }}
                          initial={{ width: 0 }}
                          animate={{ width: `${(d.covered / d.total) * 100}%` }}
                          transition={{ duration: 1, delay: i * 0.08 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'IOC Database' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search IOCs — IP, domain, hash, URL, email..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none font-mono"
                  style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
                  onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 60%)' }}
                  onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)' }}
                />
              </div>

              <div className="rounded-xl overflow-hidden" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
                <div className="grid grid-cols-6 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
                  <span>Type</span><span className="col-span-2">Indicator</span><span>Threat</span><span>Confidence</span><span>Last Seen</span>
                </div>
                {filteredIOCs.map((ioc, i) => {
                  const color = typeColors[ioc.type] || 'oklch(0.65 0.2 250)'
                  return (
                    <motion.div
                      key={i}
                      className="grid grid-cols-6 px-4 py-3 text-xs cursor-pointer"
                      style={{ borderBottom: '1px solid oklch(0.18 0.02 258 / 40%)' }}
                      whileHover={{ background: 'oklch(0.65 0.2 250 / 5%)' }}
                    >
                      <span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: `${color}20`, color }}>
                          {ioc.type}
                        </span>
                      </span>
                      <span className="col-span-2 font-mono text-foreground truncate">{ioc.value}</span>
                      <span className="text-muted-foreground">{ioc.threat}</span>
                      <span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-12 h-1 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.02 258)' }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${ioc.confidence}%`,
                                background: ioc.confidence >= 90 ? 'oklch(0.62 0.23 25)' : ioc.confidence >= 75 ? 'oklch(0.8 0.18 75)' : 'oklch(0.72 0.17 145)',
                              }}
                            />
                          </div>
                          <span className="text-foreground font-bold">{ioc.confidence}%</span>
                        </div>
                      </span>
                      <span className="text-muted-foreground">{ioc.lastSeen}</span>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'Threat Feeds' && (
            <div className="space-y-3">
              {threatIntelFeeds.map((feed, i) => (
                <motion.div
                  key={feed.source}
                  className="p-4 rounded-xl flex items-center gap-4"
                  style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ scale: 1.005 }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: feed.status === 'active' ? 'oklch(0.72 0.17 145 / 15%)' : 'oklch(0.8 0.18 75 / 15%)',
                      border: `1px solid ${feed.status === 'active' ? 'oklch(0.72 0.17 145 / 40%)' : 'oklch(0.8 0.18 75 / 40%)'}`,
                    }}
                  >
                    <Globe className="w-5 h-5" style={{ color: feed.status === 'active' ? 'oklch(0.72 0.17 145)' : 'oklch(0.8 0.18 75)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-semibold text-foreground">{feed.source}</p>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={feed.status === 'active'
                          ? { background: 'oklch(0.72 0.17 145 / 15%)', color: 'oklch(0.72 0.17 145)' }
                          : { background: 'oklch(0.8 0.18 75 / 15%)', color: 'oklch(0.8 0.18 75)' }
                        }
                      >
                        {feed.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">Updated {feed.updated}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-foreground">{feed.iocs.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">{feed.type} IOCs</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </motion.div>
              ))}
            </div>
          )}

          {activeTab === 'CVE Intelligence' && (
            <div className="space-y-3">
              {cveData.map((cve, i) => (
                <motion.div
                  key={cve.id}
                  className="p-4 rounded-xl"
                  style={{
                    background: 'oklch(0.14 0.018 258)',
                    border: `1px solid ${cve.exploited ? 'oklch(0.62 0.23 25 / 40%)' : 'oklch(0.25 0.02 258 / 60%)'}`,
                  }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  whileHover={{ scale: 1.005 }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-mono font-bold" style={{ color: 'oklch(0.65 0.18 200)' }}>{cve.id}</span>
                        {cve.exploited && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'oklch(0.62 0.23 25 / 20%)', color: 'oklch(0.8 0.15 25)' }}>
                            EXPLOITED IN WILD
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-foreground">{cve.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">Affects: {cve.product} · Published {cve.published}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div
                        className="text-lg font-bold px-3 py-1 rounded-xl"
                        style={{
                          background: cve.cvss >= 9 ? 'oklch(0.62 0.23 25 / 15%)' : 'oklch(0.8 0.18 75 / 15%)',
                          color: cve.cvss >= 9 ? 'oklch(0.8 0.15 25)' : 'oklch(0.85 0.18 75)',
                        }}
                      >
                        {cve.cvss}
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">CVSS</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {activeTab === 'Geo Map' && <ThreatGlobeMap />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
