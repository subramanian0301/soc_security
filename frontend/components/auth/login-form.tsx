'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Eye, EyeOff, Mail, Lock, Globe, AlertCircle } from 'lucide-react'

interface LoginFormProps {
  onLogin: () => void
  onShowSignup: () => void
  onShowForgot: () => void
  onShowMfa: () => void
}

function PasswordStrength({ password }: { password: string }) {
  const getStrength = () => {
    if (!password) return 0
    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    return score
  }
  const strength = getStrength()
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e']

  if (!password) return null
  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-0.5 flex-1 rounded-full transition-all duration-300"
            style={{ background: i <= strength ? colors[strength] : 'oklch(0.25 0.02 258)' }}
          />
        ))}
      </div>
      <p className="text-xs" style={{ color: colors[strength] }}>{labels[strength]}</p>
    </div>
  )
}

export default function LoginForm({ onLogin, onShowSignup, onShowForgot, onShowMfa }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Please fill in all fields.')
      return
    }
    setError('')
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1200))
    setLoading(false)
    onShowMfa()
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <motion.div
          className="inline-flex items-center gap-2 mb-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250 / 30%), oklch(0.75 0.18 200 / 30%)', border: '1px solid oklch(0.65 0.2 250 / 40%)' }}
          >
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <span className="text-lg font-bold text-foreground">SOC Platform</span>
        </motion.div>
        <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
        <p className="text-muted-foreground text-sm">Sign in to your security console</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <motion.div
            className="flex items-center gap-2 p-3 rounded-xl text-sm"
            style={{ background: 'oklch(0.62 0.23 25 / 15%)', border: '1px solid oklch(0.62 0.23 25 / 30%)', color: 'oklch(0.8 0.15 25)' }}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@company.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-all"
              style={{
                background: 'oklch(0.16 0.02 258)',
                border: '1px solid oklch(0.28 0.02 258 / 60%)',
              }}
              onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 80%)'; e.target.style.boxShadow = '0 0 0 2px oklch(0.65 0.2 250 / 15%)' }}
              onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)'; e.target.style.boxShadow = 'none' }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-all"
              style={{
                background: 'oklch(0.16 0.02 258)',
                border: '1px solid oklch(0.28 0.02 258 / 60%)',
              }}
              onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 80%)'; e.target.style.boxShadow = '0 0 0 2px oklch(0.65 0.2 250 / 15%)' }}
              onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)'; e.target.style.boxShadow = 'none' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <PasswordStrength password={password} />
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded"
              style={{ accentColor: 'oklch(0.65 0.2 250)' }}
            />
            <span className="text-sm text-muted-foreground">Remember me</span>
          </label>
          <button
            type="button"
            onClick={onShowForgot}
            className="text-sm text-primary hover:opacity-80 transition-opacity"
          >
            Forgot password?
          </button>
        </div>

        <motion.button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground transition-all disabled:opacity-70"
          style={{
            background: loading ? 'oklch(0.5 0.15 250)' : 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))',
            boxShadow: '0 4px 20px oklch(0.65 0.2 250 / 30%)',
          }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <motion.div
                className="w-4 h-4 border-2 rounded-full"
                style={{ borderColor: 'oklch(0.98 0.005 240 / 30%)', borderTopColor: 'oklch(0.98 0.005 240)' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
              Authenticating...
            </span>
          ) : (
            'Sign In'
          )}
        </motion.button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t" style={{ borderColor: 'oklch(0.28 0.02 258 / 60%)' }} />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-3 text-muted-foreground" style={{ background: 'oklch(0.12 0.018 258)' }}>
            Or continue with
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: <Globe className="w-4 h-4" />, label: 'Google' },
          {
            icon: (
              <svg className="w-4 h-4" viewBox="0 0 21 21" fill="currentColor">
                <path d="M0 0h10v10H0zM11 0h10v10H11zM0 11h10v10H0zM11 11h10v10H11z" />
              </svg>
            ),
            label: 'Microsoft',
          },
        ].map(({ icon, label }) => (
          <motion.button
            key={label}
            type="button"
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-foreground transition-all"
            style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
            whileHover={{ scale: 1.02, borderColor: 'oklch(0.65 0.2 250 / 40%)' }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogin}
          >
            {icon}
            {label}
          </motion.button>
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        {"Don't have an account? "}
        <button
          onClick={onShowSignup}
          className="text-primary hover:opacity-80 font-medium transition-opacity"
        >
          Sign up
        </button>
      </p>
    </div>
  )
}
