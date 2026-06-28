'use client'

import { useState } from 'react'
import Link from 'next/link'
import { getScoreLabel } from '@/lib/scoring'
import { getTempColor } from '@/components/TemperatureSlider'

interface Round { capturedDate: string; guess?: number; actualTemp?: number; score?: number }

const TOTAL_ROUNDS = 5
const MAX = TOTAL_ROUNDS * 1000

function readSession() {
  if (typeof window === 'undefined') return { rounds: [] as Round[], total: 0 }
  try {
    const raw = sessionStorage.getItem('gtt_rounds')
    const sc  = sessionStorage.getItem('gtt_score')
    return {
      rounds: raw ? (JSON.parse(raw) as Round[]) : [],
      total: sc ? (parseInt(sc) || 0) : 0,
    }
  } catch { return { rounds: [] as Round[], total: 0 } }
}

export default function ResultsPage() {
  const [rounds] = useState<Round[]>(() => readSession().rounds)
  const [total]  = useState<number>(() => readSession().total)

  const done  = rounds.filter((r) => r.score !== undefined)
  const pct   = Math.round((total / MAX) * 100)
  const avg   = done.length ? Math.round(total / done.length) : 0

  return (
    <div style={{ minHeight: '100svh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '380px', display: 'flex', flexDirection: 'column', gap: '28px' }}>

        {/* Score */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
            Résultat final
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '64px', fontWeight: 300, lineHeight: 1, color: 'var(--text)' }}>
              {total}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', color: 'var(--text-3)' }}>
              /{MAX}
            </span>
          </div>
          <span style={{ fontSize: '14px', color: 'var(--text-2)', fontFamily: 'var(--font-sans)' }}>
            {getScoreLabel(avg)}
          </span>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ height: '4px', borderRadius: '9999px', background: 'var(--border)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: '9999px',
              width: `${pct}%`,
              background: 'linear-gradient(to right, #93c5fd, #34d399)',
              transition: 'width 0.8s ease',
            }} />
          </div>
          <span style={{ fontSize: '11px', textAlign: 'right', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
            {pct}%
          </span>
        </div>

        {/* Rounds */}
        {done.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
              Détail
            </span>
            {rounds.map((r, i) => {
              if (r.actualTemp === undefined) return null
              const diff = Math.round((r.guess ?? 0) - r.actualTemp)
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 14px', borderRadius: '14px',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text)', fontFamily: 'var(--font-sans)' }}>{r.capturedDate}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                      écart{' '}
                      <span style={{ color: Math.abs(diff) <= 2 ? '#34d399' : Math.abs(diff) <= 5 ? '#fbbf24' : '#f87171' }}>
                        {diff > 0 ? '+' : ''}{diff}°
                      </span>
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: getTempColor(r.guess ?? 0) }}>
                      {(r.guess ?? 0) > 0 ? '+' : ''}{r.guess}°
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>→</span>
                    <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: getTempColor(r.actualTemp) }}>
                      {r.actualTemp > 0 ? '+' : ''}{r.actualTemp}°
                    </span>
                    <span style={{ fontSize: '14px', fontFamily: 'var(--font-mono)', color: 'var(--text-2)', minWidth: '44px', textAlign: 'right' }}>
                      {r.score}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link href="/play" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 20px', borderRadius: '14px', textDecoration: 'none',
            background: 'var(--btn-bg)', color: 'var(--btn-text)',
            fontSize: '14px', fontWeight: 700, fontFamily: 'var(--font-display)',
          }}>
            <span>Rejouer</span>
            <span style={{ opacity: 0.35 }}>→</span>
          </Link>
          <Link href="/" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '13px 20px', borderRadius: '14px', textDecoration: 'none',
            background: 'var(--surface)', color: 'var(--text-2)',
            fontSize: '14px', fontFamily: 'var(--font-sans)',
            border: '1px solid var(--border)',
          }}>
            Accueil
          </Link>
        </div>
      </div>
    </div>
  )
}
