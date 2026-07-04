'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield } from 'lucide-react'

interface SplashScreenProps {
  onComplete: () => void
}

function CyberGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.65 0.2 250 / 15%) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.65 0.2 250 / 15%) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.75 0.18 200 / 20%) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.75 0.18 200 / 20%) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />
    </div>
  )
}

// Deterministic particle data to avoid hydration mismatches with Math.random()
const PARTICLE_DATA = Array.from({ length: 30 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280
  const rnd = (offset: number) => ((seed + offset * 7919) % 233280) / 233280
  return {
    left: rnd(1) * 100,
    top: rnd(2) * 100,
    xDrift: rnd(3) * 20 - 10,
    duration: 2 + rnd(4) * 3,
    delay: rnd(5) * 2,
    colorIdx: i % 3,
  }
})

function Particles() {
  const colors = ['oklch(0.65 0.2 250)', 'oklch(0.75 0.18 200)', 'oklch(0.62 0.22 295)']
  return (
    <div className="absolute inset-0 overflow-hidden">
      {PARTICLE_DATA.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            background: colors[p.colorIdx],
          }}
          animate={{
            y: [0, -40, 0],
            x: [0, p.xDrift, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

function NetworkPulse() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      {[1, 2, 3].map((ring) => (
        <motion.div
          key={ring}
          className="absolute rounded-full border border-blue-accent/20"
          initial={{ width: 120, height: 120, opacity: 0 }}
          animate={{
            width: [120, 120 + ring * 120],
            height: [120, 120 + ring * 120],
            opacity: [0.6, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            delay: ring * 0.6,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('Initializing security core...')
  const [visible, setVisible] = useState(true)

  const statusMessages = [
    'Initializing security core...',
    'Loading threat intelligence...',
    'Connecting SIEM data streams...',
    'Calibrating AI models...',
    'Syncing incident database...',
    'Establishing secure session...',
    'Platform ready.',
  ]

  useEffect(() => {
    let current = 0
    const interval = setInterval(() => {
      current += 2
      setProgress(current)
      const msgIndex = Math.floor((current / 100) * statusMessages.length)
      setStatusText(statusMessages[Math.min(msgIndex, statusMessages.length - 1)])

      if (current >= 100) {
        clearInterval(interval)
        setTimeout(() => {
          setVisible(false)
          setTimeout(onComplete, 600)
        }, 400)
      }
    }, 40)
    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{ background: 'oklch(0.07 0.015 260)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          <CyberGrid />
          <Particles />
          <NetworkPulse />

          {/* Scan line */}
          <motion.div
            className="absolute left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, oklch(0.75 0.18 200 / 40%), transparent)' }}
            animate={{ y: [-20, 820] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />

          {/* Main content */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-8 px-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            {/* Shield logo */}
            <div className="relative">
              <motion.div
                className="w-24 h-24 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.65 0.2 250 / 20%), oklch(0.75 0.18 200 / 20%))',
                  border: '1px solid oklch(0.65 0.2 250 / 40%)',
                  boxShadow: '0 0 40px oklch(0.65 0.2 250 / 30%), 0 0 80px oklch(0.65 0.2 250 / 15%)',
                }}
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Shield className="w-12 h-12 text-primary" strokeWidth={1.5} />
              </motion.div>

              {/* Orbiting dot */}
              <motion.div
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <div
                  className="absolute -top-1 left-1/2 w-2 h-2 rounded-full -translate-x-1/2"
                  style={{ background: 'oklch(0.75 0.18 200)', boxShadow: '0 0 8px oklch(0.75 0.18 200)' }}
                />
              </motion.div>
            </div>

            {/* Title */}
            <div className="text-center space-y-2">
              <motion.h1
                className="text-4xl font-bold tracking-tight"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.85 0.1 240), oklch(0.75 0.18 200))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                SOC Automation
              </motion.h1>
              <motion.p
                className="text-sm font-mono tracking-[0.3em] uppercase"
                style={{ color: 'oklch(0.75 0.18 200)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                Secure · Detect · Respond · Automate
              </motion.p>
            </div>

            {/* Progress bar */}
            <motion.div
              className="w-80 space-y-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.4 }}
            >
              <div className="relative h-1 rounded-full overflow-hidden" style={{ background: 'oklch(0.2 0.02 258)' }}>
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, oklch(0.65 0.2 250), oklch(0.75 0.18 200))',
                    boxShadow: '0 0 10px oklch(0.75 0.18 200 / 60%)',
                  }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: 'linear' }}
                />
              </div>
              <div className="flex justify-between items-center">
                <p
                  className="text-xs font-mono"
                  style={{ color: 'oklch(0.58 0.02 250)' }}
                >
                  {statusText}
                </p>
                <span
                  className="text-xs font-mono font-bold tabular-nums"
                  style={{ color: 'oklch(0.75 0.18 200)' }}
                >
                  {progress}%
                </span>
              </div>
            </motion.div>

            {/* Version badge */}
            <motion.div
              className="px-3 py-1 rounded-full text-xs font-mono"
              style={{
                background: 'oklch(0.65 0.2 250 / 10%)',
                border: '1px solid oklch(0.65 0.2 250 / 20%)',
                color: 'oklch(0.65 0.2 250)',
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              v4.2.1 — Enterprise Edition
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
