'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Shield, Smartphone, RefreshCw } from 'lucide-react'

interface MfaFormProps {
  onSuccess: () => void
  onBack: () => void
}

export default function MfaForm({ onSuccess, onBack }: MfaFormProps) {
  const [code, setCode] = useState<string[]>(Array(6).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newCode = [...code]
    newCode[index] = value.slice(-1)
    setCode(newCode)
    if (value && index < 5) {
      inputs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  const handleSubmit = async () => {
    if (code.join('').length < 6) {
      setError('Please enter all 6 digits.')
      return
    }
    setError('')
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1200))
    setLoading(false)
    onSuccess()
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <div
          className="inline-flex w-16 h-16 rounded-2xl items-center justify-center mb-4"
          style={{
            background: 'linear-gradient(135deg, oklch(0.65 0.2 250 / 20%), oklch(0.75 0.18 200 / 20%))',
            border: '1px solid oklch(0.65 0.2 250 / 40%)',
            boxShadow: '0 0 30px oklch(0.65 0.2 250 / 20%)',
          }}
        >
          <Smartphone className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Two-Factor Authentication</h2>
        <p className="text-muted-foreground text-sm">
          Enter the 6-digit code from your authenticator app
        </p>
        <p className="text-xs font-mono" style={{ color: 'oklch(0.75 0.18 200)' }}>
          Sent to analyst@company.com
        </p>
      </div>

      <div className="space-y-4">
        {error && (
          <motion.p
            className="text-center text-sm"
            style={{ color: 'oklch(0.8 0.15 25)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.p>
        )}

        <div className="flex justify-center gap-2">
          {code.map((digit, index) => (
            <motion.input
              key={index}
              ref={(el) => { inputs.current[index] = el }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-11 h-13 text-center text-xl font-bold font-mono rounded-xl text-foreground focus:outline-none transition-all"
              style={{
                background: 'oklch(0.16 0.02 258)',
                border: digit ? '1px solid oklch(0.65 0.2 250 / 80%)' : '1px solid oklch(0.28 0.02 258 / 60%)',
                boxShadow: digit ? '0 0 10px oklch(0.65 0.2 250 / 20%)' : 'none',
              }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
            />
          ))}
        </div>

        <motion.button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground transition-all"
          style={{
            background: 'linear-gradient(135deg, oklch(0.65 0.2 250), oklch(0.55 0.22 265))',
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
              Verifying...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Shield className="w-4 h-4" />
              Verify & Access Platform
            </span>
          )}
        </motion.button>

        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to login
          </button>
          <button
            className="text-sm text-primary hover:opacity-80 transition-opacity flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Resend code
          </button>
        </div>
      </div>

      <div
        className="p-3 rounded-xl text-xs text-muted-foreground flex items-start gap-2"
        style={{ background: 'oklch(0.16 0.02 258)', border: '1px solid oklch(0.28 0.02 258 / 60%)' }}
      >
        <Shield className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        Your session is protected by end-to-end encryption. MFA codes expire in 30 seconds.
      </div>
    </div>
  )
}
