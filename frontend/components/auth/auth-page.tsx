'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LoginForm from './login-form'
import MfaForm from './mfa-form'

type AuthView = 'login' | 'signup' | 'forgot' | 'mfa' | 'verify'

interface AuthPageProps {
  onAuthenticated: () => void
}

function SignupForm({ onBack }: { onBack: () => void }) {
  return (
    <div className="w-full max-w-md space-y-5">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-bold text-foreground">Create account</h2>
        <p className="text-muted-foreground text-sm">Join your SOC team</p>
      </div>
      {[
        { label: 'Full Name', type: 'text', placeholder: 'John Analyst' },
        { label: 'Work Email', type: 'email', placeholder: 'analyst@company.com' },
        { label: 'Password', type: 'password', placeholder: '••••••••' },
        { label: 'Confirm Password', type: 'password', placeholder: '••••••••' },
      ].map((field) => (
        <div key={field.label} className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">{field.label}</label>
          <input
            type={field.type}
            placeholder={field.placeholder}
            className="w-full px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-all"
            style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
            onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 80%)' }}
            onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)' }}
          />
        </div>
      ))}
      <button
        onClick={onBack}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground"
        style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))', boxShadow: '0 4px 20px oklch(0.65 0.2 250 / 30%)' }}
      >
        Create Account
      </button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <button onClick={onBack} className="text-primary hover:opacity-80">Sign in</button>
      </p>
    </div>
  )
}

function ForgotForm({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false)
  return (
    <div className="w-full max-w-md space-y-5">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-bold text-foreground">Reset password</h2>
        <p className="text-muted-foreground text-sm">
          {sent ? "Check your email for reset instructions" : "Enter your email to receive a reset link"}
        </p>
      </div>
      {!sent ? (
        <>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Email address</label>
            <input
              type="email"
              placeholder="analyst@company.com"
              className="w-full px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
              onFocus={(e) => { e.target.style.borderColor = 'oklch(0.65 0.2 250 / 80%)' }}
              onBlur={(e) => { e.target.style.borderColor = 'oklch(0.28 0.02 258 / 60%)' }}
            />
          </div>
          <button
            onClick={() => setSent(true)}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground"
            style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))', boxShadow: '0 4px 20px oklch(0.65 0.2 250 / 30%)' }}
          >
            Send Reset Link
          </button>
        </>
      ) : (
        <div
          className="p-4 rounded-xl text-center text-sm"
          style={{ background: 'oklch(0.72 0.17 145 / 10%)', border: '1px solid oklch(0.72 0.17 145 / 30%)', color: 'oklch(0.72 0.17 145)' }}
        >
          Reset link sent! Check your inbox.
        </div>
      )}
      <button onClick={onBack} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
        Back to login
      </button>
    </div>
  )
}

export default function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [view, setView] = useState<AuthView>('login')

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'oklch(0.07 0.015 260)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:flex-1 flex-col justify-between p-12 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(oklch(0.65 0.2 250 / 6%) 1px, transparent 1px),
              linear-gradient(90deg, oklch(0.65 0.2 250 / 6%) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 30% 40%, oklch(0.65 0.2 250 / 10%), transparent)',
          }}
        />

        <div className="relative flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'oklch(0.65 0.2 250 / 20%)', border: '1px solid oklch(0.65 0.2 250 / 40%)' }}
          >
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <span className="font-bold text-foreground">SOC Automation Platform</span>
        </div>

        <div className="relative space-y-6">
          <div className="space-y-3">
            <div className="inline-block px-3 py-1 rounded-full text-xs font-mono" style={{ background: 'oklch(0.65 0.2 250 / 15%)', color: 'oklch(0.75 0.18 200)', border: '1px solid oklch(0.65 0.2 250 / 30%)' }}>
              Enterprise Security Operations
            </div>
            <h1 className="text-4xl font-bold leading-tight text-foreground">
              Detect. Respond.
              <br />
              <span style={{ background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.75 0.18 200))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Automate.
              </span>
            </h1>
            <p className="text-muted-foreground leading-relaxed max-w-sm">
              AI-powered security operations center with real-time threat detection, automated incident response, and comprehensive compliance management.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-sm">
            {[
              { label: 'Threats Blocked', value: '2.4M+', color: 'oklch(0.75 0.18 200)' },
              { label: 'Assets Protected', value: '50K+', color: 'oklch(0.65 0.2 250)' },
              { label: 'Avg Response Time', value: '< 4 min', color: 'oklch(0.72 0.17 145)' },
              { label: 'Uptime SLA', value: '99.99%', color: 'oklch(0.62 0.22 295)' },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="p-4 rounded-xl"
                style={{ background: 'oklch(0.14 0.018 258 / 80%)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
              >
                <p className="text-xl font-bold" style={{ color }}>{value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-muted-foreground">
          © 2024 SOC Automation Platform. Enterprise Edition.
        </p>
      </div>

      {/* Right panel — auth form */}
      <div
        className="flex-1 lg:max-w-md flex items-center justify-center p-8"
        style={{ background: 'oklch(0.12 0.018 258)', borderLeft: '1px solid oklch(0.25 0.02 258 / 50%)' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            className="w-full"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {view === 'login' && (
              <LoginForm
                onLogin={onAuthenticated}
                onShowSignup={() => setView('signup')}
                onShowForgot={() => setView('forgot')}
                onShowMfa={() => setView('mfa')}
              />
            )}
            {view === 'signup' && <SignupForm onBack={() => setView('login')} />}
            {view === 'forgot' && <ForgotForm onBack={() => setView('login')} />}
            {view === 'mfa' && <MfaForm onSuccess={onAuthenticated} onBack={() => setView('login')} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
