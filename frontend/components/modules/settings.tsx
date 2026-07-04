'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, User, Shield, Bell, Database, Lock, Key, Globe, Palette, Save, Eye, EyeOff } from 'lucide-react'
import { analystActivity } from '@/lib/mock-data'

const tabs = ['Profile', 'Security', 'Notifications', 'Integrations', 'Appearance', 'Team']

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className="relative w-10 h-5 rounded-full transition-all duration-200 flex-shrink-0"
      style={{ background: enabled ? 'oklch(0.65 0.2 250)' : 'oklch(0.25 0.02 258)' }}
      role="switch"
      aria-checked={enabled}
    >
      <motion.span
        className="absolute top-0.5 w-4 h-4 rounded-full"
        style={{ background: 'white' }}
        animate={{ left: enabled ? '22px' : '2px' }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  )
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-5 rounded-xl space-y-4" style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}>
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      {children}
    </div>
  )
}

function FieldRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-foreground">{label}</p>
        {desc && <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}

export default function SettingsModule() {
  const [activeTab, setActiveTab] = useState('Profile')
  const [showPassword, setShowPassword] = useState(false)
  const [notifs, setNotifs] = useState({
    criticalAlerts: true,
    highAlerts: true,
    mediumAlerts: false,
    incidentUpdates: true,
    playbookExec: false,
    dailyDigest: true,
    slackIntegration: true,
    emailAlerts: true,
  })
  const [theme, setTheme] = useState('dark-cyber')

  const themeOptions = [
    { id: 'dark-cyber', label: 'Dark Cyber', colors: ['oklch(0.1 0.015 260)', 'oklch(0.65 0.2 250)', 'oklch(0.75 0.18 200)'] },
    { id: 'dark-red', label: 'Dark Red', colors: ['oklch(0.1 0.015 15)', 'oklch(0.62 0.23 25)', 'oklch(0.8 0.18 75)'] },
    { id: 'dark-green', label: 'Dark Green', colors: ['oklch(0.1 0.012 145)', 'oklch(0.72 0.17 145)', 'oklch(0.75 0.18 200)'] },
    { id: 'midnight', label: 'Midnight', colors: ['oklch(0.08 0.01 260)', 'oklch(0.62 0.22 295)', 'oklch(0.65 0.2 250)'] },
  ]

  const integrations = [
    { name: 'VirusTotal', status: 'connected', icon: Globe, desc: 'Malware analysis & IOC lookup' },
    { name: 'AlienVault OTX', status: 'connected', icon: Database, desc: 'Threat intelligence feeds' },
    { name: 'Slack', status: 'connected', icon: Bell, desc: 'Alert notifications' },
    { name: 'PagerDuty', status: 'disconnected', icon: Bell, desc: 'On-call escalation' },
    { name: 'Splunk', status: 'connected', icon: Database, desc: 'Log forwarding' },
    { name: 'Jira', status: 'disconnected', icon: Shield, desc: 'Ticket management' },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Settings</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Platform configuration and preferences</p>
        </div>
        <motion.button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-primary-foreground"
          style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))' }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Save className="w-3.5 h-3.5" />
          Save Changes
        </motion.button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar nav */}
        <div className="w-44 flex-shrink-0 space-y-1">
          {tabs.map((tab) => {
            const icons: Record<string, typeof Settings> = {
              Profile: User, Security: Lock, Notifications: Bell,
              Integrations: Database, Appearance: Palette, Team: Shield,
            }
            const Icon = icons[tab] || Settings
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left relative"
                style={{ color: activeTab === tab ? 'oklch(0.85 0.08 250)' : 'oklch(0.55 0.02 250)' }}
              >
                {activeTab === tab && (
                  <motion.div className="absolute inset-0 rounded-xl" style={{ background: 'oklch(0.65 0.2 250 / 15%)' }} layoutId="settingsTab" />
                )}
                <Icon className="w-4 h-4 flex-shrink-0 relative" />
                <span className="relative">{tab}</span>
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {activeTab === 'Profile' && (
                <>
                  <SettingsSection title="Personal Information">
                    <div className="flex items-center gap-4 pb-4" style={{ borderBottom: '1px solid oklch(0.22 0.02 258 / 50%)' }}>
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0" style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.62 0.22 295))', color: 'white' }}>
                        SC
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Sarah Chen</p>
                        <p className="text-xs text-muted-foreground">Lead Security Analyst</p>
                        <button className="text-xs text-primary mt-1 hover:opacity-80 transition-opacity">Change avatar</button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'First Name', value: 'Sarah' },
                        { label: 'Last Name', value: 'Chen' },
                        { label: 'Email', value: 'sarah.chen@company.com' },
                        { label: 'Phone', value: '+1 (555) 892-4471' },
                        { label: 'Role', value: 'Lead Analyst' },
                        { label: 'Department', value: 'Security Operations' },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1">{label}</label>
                          <input
                            defaultValue={value}
                            className="w-full px-3 py-2 rounded-lg text-xs text-foreground focus:outline-none transition-colors"
                            style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
                            onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 60%)' }}
                            onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)' }}
                          />
                        </div>
                      ))}
                    </div>
                  </SettingsSection>
                </>
              )}

              {activeTab === 'Security' && (
                <>
                  <SettingsSection title="Password">
                    <div className="space-y-3">
                      {['Current Password', 'New Password', 'Confirm Password'].map((label) => (
                        <div key={label}>
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1">{label}</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              placeholder="••••••••••••"
                              className="w-full px-3 py-2 pr-10 rounded-lg text-xs text-foreground focus:outline-none"
                              style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
                              onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 60%)' }}
                              onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)' }}
                            />
                            <button
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SettingsSection>

                  <SettingsSection title="Multi-Factor Authentication">
                    <FieldRow label="TOTP Authenticator" desc="Time-based one-time password via app">
                      <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ background: 'oklch(0.72 0.17 145 / 15%)', color: 'oklch(0.72 0.17 145)' }}>Enabled</span>
                    </FieldRow>
                    <FieldRow label="Hardware Security Key" desc="YubiKey or FIDO2 device">
                      <Toggle enabled={false} onChange={() => {}} />
                    </FieldRow>
                    <FieldRow label="SMS Backup Code" desc="Fallback via phone number">
                      <Toggle enabled={true} onChange={() => {}} />
                    </FieldRow>
                  </SettingsSection>

                  <SettingsSection title="Session Management">
                    <FieldRow label="Session Timeout" desc="Auto-logout after inactivity">
                      <select className="px-3 py-1.5 rounded-lg text-xs text-foreground" style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}>
                        <option>30 minutes</option>
                        <option>1 hour</option>
                        <option>4 hours</option>
                      </select>
                    </FieldRow>
                    <FieldRow label="Concurrent Sessions" desc="Allow multiple active sessions">
                      <Toggle enabled={false} onChange={() => {}} />
                    </FieldRow>
                  </SettingsSection>
                </>
              )}

              {activeTab === 'Notifications' && (
                <SettingsSection title="Alert Preferences">
                  {[
                    { key: 'criticalAlerts', label: 'Critical Alerts', desc: 'Immediate notification for critical severity' },
                    { key: 'highAlerts', label: 'High Alerts', desc: 'Notifications for high severity events' },
                    { key: 'mediumAlerts', label: 'Medium Alerts', desc: 'Notifications for medium severity events' },
                    { key: 'incidentUpdates', label: 'Incident Updates', desc: 'Updates on assigned incidents' },
                    { key: 'playbookExec', label: 'Playbook Executions', desc: 'Notify when playbooks run' },
                    { key: 'dailyDigest', label: 'Daily Digest', desc: 'End-of-day security summary email' },
                    { key: 'slackIntegration', label: 'Slack Notifications', desc: 'Push alerts to Slack #soc-alerts' },
                    { key: 'emailAlerts', label: 'Email Alerts', desc: 'Send alerts to registered email' },
                  ].map(({ key, label, desc }) => (
                    <FieldRow key={key} label={label} desc={desc}>
                      <Toggle
                        enabled={notifs[key as keyof typeof notifs]}
                        onChange={(v) => setNotifs((prev) => ({ ...prev, [key]: v }))}
                      />
                    </FieldRow>
                  ))}
                </SettingsSection>
              )}

              {activeTab === 'Integrations' && (
                <div className="space-y-3">
                  {integrations.map((integration, i) => {
                    const Icon = integration.icon
                    const connected = integration.status === 'connected'
                    return (
                      <motion.div
                        key={integration.name}
                        className="p-4 rounded-xl flex items-center gap-4"
                        style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                      >
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{
                            background: connected ? 'oklch(0.72 0.17 145 / 15%)' : 'oklch(0.22 0.02 258)',
                            border: `1px solid ${connected ? 'oklch(0.72 0.17 145 / 40%)' : 'oklch(0.28 0.02 258 / 50%)'}`,
                          }}
                        >
                          <Icon className="w-5 h-5" style={{ color: connected ? 'oklch(0.72 0.17 145)' : 'oklch(0.5 0.02 250)' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground">{integration.name}</p>
                          <p className="text-xs text-muted-foreground">{integration.desc}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={connected
                              ? { background: 'oklch(0.72 0.17 145 / 15%)', color: 'oklch(0.72 0.17 145)' }
                              : { background: 'oklch(0.22 0.02 258)', color: 'oklch(0.55 0.02 250)' }
                            }
                          >
                            {integration.status}
                          </span>
                          <button
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                            style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)', color: 'oklch(0.75 0.02 250)' }}
                          >
                            {connected ? 'Configure' : 'Connect'}
                          </button>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}

              {activeTab === 'Appearance' && (
                <SettingsSection title="Theme">
                  <div className="grid grid-cols-2 gap-3">
                    {themeOptions.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className="p-3 rounded-xl text-left transition-all"
                        style={{
                          background: 'oklch(0.18 0.02 258)',
                          border: `1px solid ${theme === t.id ? 'oklch(0.65 0.2 250 / 60%)' : 'oklch(0.25 0.02 258 / 50%)'}`,
                        }}
                      >
                        <div className="flex gap-1.5 mb-2">
                          {t.colors.map((c, i) => (
                            <div key={i} className="w-5 h-5 rounded-full" style={{ background: c }} />
                          ))}
                        </div>
                        <p className="text-xs font-medium text-foreground">{t.label}</p>
                        {theme === t.id && <p className="text-[10px] text-primary mt-0.5">Active</p>}
                      </button>
                    ))}
                  </div>
                </SettingsSection>
              )}

              {activeTab === 'Team' && (
                <div className="space-y-3">
                  {analystActivity.map((analyst, i) => (
                    <motion.div
                      key={analyst.analyst}
                      className="p-4 rounded-xl flex items-center gap-4"
                      style={{ background: 'oklch(0.14 0.018 258)', border: '1px solid oklch(0.25 0.02 258 / 60%)' }}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.62 0.22 295))', color: 'white' }}>
                          {analyst.avatar}
                        </div>
                        <div
                          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2"
                          style={{
                            background: analyst.status === 'online' ? 'oklch(0.72 0.17 145)' : 'oklch(0.8 0.18 75)',
                            borderColor: 'oklch(0.14 0.018 258)',
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">{analyst.analyst}</p>
                        <p className="text-xs text-muted-foreground">{analyst.role}</p>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-shrink-0">
                        <div className="text-center">
                          <p className="text-sm font-bold text-foreground">{analyst.incidents}</p>
                          <p className="text-[10px]">Incidents</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-foreground">{analyst.alerts}</p>
                          <p className="text-[10px]">Alerts</p>
                        </div>
                        <button className="px-3 py-1.5 rounded-lg text-xs transition-colors" style={{ background: 'oklch(0.18 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)', color: 'oklch(0.75 0.02 250)' }}>
                          Manage
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
