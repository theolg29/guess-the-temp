'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import TemperatureSlider, { getTempColor } from '@/components/TemperatureSlider'
import { calculateScore, getScoreLabel } from '@/lib/scoring'

const PhotoViewer = dynamic(() => import('@/components/PhotoViewer'), { ssr: false })
const MiniMap     = dynamic(() => import('@/components/MiniMap'),     { ssr: false })

const TOTAL_ROUNDS = 5

type Phase = 'loading' | 'playing' | 'submitting' | 'revealing'

interface Round {
  imageUrl: string
  capturedDate: string
  capturedYear: number
  capturedMonth: number
  lat: number
  lng: number
  guess?: number
  actualTemp?: number
  score?: number
}

export default function PlayPage() {
  const router = useRouter()
  const [rounds, setRounds] = useState<Round[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('loading')
  const [guess, setGuess] = useState(15)
  const [error, setError] = useState<string | null>(null)

  const currentRound = rounds[currentIndex]
  const totalScore   = rounds.reduce((s, r) => s + (r.score ?? 0), 0)

  const loadRound = useCallback(async () => {
    setPhase('loading')
    setError(null)
    try {
      const res  = await fetch('/api/location')
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error ?? 'Erreur réseau')
      setRounds((prev) => { const n = [...prev]; n[currentIndex] = data; return n })
      setPhase('playing')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    }
  }, [currentIndex])

  useEffect(() => { loadRound() }, [currentIndex]) // eslint-disable-line

  async function submitGuess() {
    if (!currentRound) return
    setPhase('submitting')
    try {
      const res = await fetch(
        `/api/weather?lat=${currentRound.lat}&lng=${currentRound.lng}` +
        `&year=${currentRound.capturedYear}&month=${currentRound.capturedMonth}`
      )
      const { avgTemp } = await res.json()
      if (!res.ok) throw new Error('Données météo indisponibles')
      const score = calculateScore(guess, avgTemp)
      setRounds((prev) => prev.map((r, i) => i === currentIndex ? { ...r, guess, actualTemp: avgTemp, score } : r))
      setPhase('revealing')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur météo')
      setPhase('playing')
    }
  }

  function nextRound() {
    if (currentIndex >= TOTAL_ROUNDS - 1) {
      sessionStorage.setItem('gtt_rounds', JSON.stringify(rounds))
      sessionStorage.setItem('gtt_score', String(totalScore))
      router.push('/results')
    } else {
      setGuess(15)
      setCurrentIndex((i) => i + 1)
    }
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100dvh', overflow: 'hidden', background: '#111' }}>

      {/* ── Full-screen photo ─────────────────── */}
      <div
        style={{
          position: 'absolute', inset: 0,
          filter: phase === 'revealing' ? 'brightness(0.55) blur(3px)' : 'none',
          transition: 'filter 0.4s ease',
        }}
      >
        {phase === 'loading' || !currentRound ? (
          <div style={{
            width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '12px',
            background: 'var(--surface-2)',
          }}>
            <div style={{
              width: '18px', height: '18px', borderRadius: '50%',
              border: '2px solid var(--border)', borderTopColor: 'var(--text-3)',
              animation: 'spin 0.8s linear infinite',
            }} />
            <span style={{ fontSize: '12px', color: 'var(--text-3)', fontFamily: 'var(--font-sans)' }}>
              Recherche d&apos;un lieu…
            </span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <PhotoViewer key={currentRound.imageUrl} imageUrl={currentRound.imageUrl} />
        )}
      </div>

      {/* ── Date pill — top left ── */}
      {currentRound && phase !== 'loading' && (
        <div style={{ position: 'absolute', top: 14, left: 14, zIndex: 20 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 12px', borderRadius: '9999px',
            background: 'var(--glass-dark)', backdropFilter: 'blur(12px)',
            border: '1px solid var(--glass-bd)',
            fontSize: '12px', fontWeight: 500, color: 'var(--text)',
            fontFamily: 'var(--font-sans)',
            boxShadow: 'var(--shadow)',
          }}>
            <span style={{ fontSize: '11px', opacity: 0.45 }}>📅</span>
            {currentRound.capturedDate}
          </div>
        </div>
      )}

      {/* ── Round + score — top right ── */}
      <div style={{ position: 'absolute', top: 14, right: 14, zIndex: 20 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '6px 12px', borderRadius: '9999px',
          background: 'var(--glass-dark)', backdropFilter: 'blur(12px)',
          border: '1px solid var(--glass-bd)',
          fontSize: '12px', color: 'var(--text-2)',
          fontFamily: 'var(--font-mono)',
          boxShadow: 'var(--shadow)',
        }}>
          <span>
            <span style={{ color: 'var(--text)', fontWeight: 500 }}>{currentIndex + 1}</span>
            /5
          </span>
          <span style={{ width: '1px', height: '12px', background: 'var(--border)', display: 'inline-block' }} />
          <span style={{ color: 'var(--text)', fontWeight: 500 }}>{totalScore} pts</span>
        </div>
      </div>

      {/* ── Mini-map — bottom right (self-expanding) ── */}
      {currentRound && phase !== 'loading' && (
        <MiniMap lat={currentRound.lat} lng={currentRound.lng} />
      )}

      {/* ── Progress dots — top center ── */}
      <div style={{
        position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)',
        zIndex: 20, display: 'flex', gap: '6px', alignItems: 'center',
      }}>
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <div key={i} style={{
            borderRadius: '9999px',
            width: i === currentIndex ? '20px' : '6px',
            height: '6px',
            background: i < currentIndex
              ? 'rgba(255,255,255,0.6)'
              : i === currentIndex
              ? '#ffffff'
              : 'rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease',
          }} />
        ))}
      </div>

      {/* ── Floating bottom panel ──────────────────────────── */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(340px, calc(100vw - 28px))',
        zIndex: 30,
        borderRadius: '20px',
        background: 'var(--glass-dark)',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--glass-bd)',
        boxShadow: 'var(--shadow-lg)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}>

        {error ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '4px 0' }}>
            <span style={{ fontSize: '13px', color: '#f87171', fontFamily: 'var(--font-sans)' }}>{error}</span>
            <button
              onClick={loadRound}
              style={{
                padding: '6px 16px', borderRadius: '9999px', border: 'none', cursor: 'pointer',
                background: 'var(--surface-2)', color: 'var(--text-2)',
                fontSize: '12px', fontFamily: 'var(--font-sans)',
              }}
            >
              Réessayer
            </button>
          </div>

        ) : phase === 'playing' || phase === 'submitting' ? (
          <>
            <TemperatureSlider value={guess} onChange={setGuess} disabled={phase === 'submitting'} />
            <button
              onClick={submitGuess}
              disabled={phase === 'submitting'}
              style={{
                width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
                background: 'var(--btn-bg)', color: 'var(--btn-text)',
                fontSize: '14px', fontWeight: 600, cursor: phase === 'submitting' ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-display)',
                opacity: phase === 'submitting' ? 0.5 : 1,
                transition: 'opacity 0.15s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              }}
            >
              {phase === 'submitting' ? (
                <>
                  <span style={{
                    width: '12px', height: '12px', borderRadius: '50%',
                    border: '2px solid transparent',
                    borderTopColor: 'var(--btn-text)',
                    animation: 'spin 0.8s linear infinite', display: 'inline-block',
                  }} />
                  Calcul…
                </>
              ) : 'Valider ma réponse'}
            </button>
          </>

        ) : phase === 'revealing' && currentRound?.actualTemp !== undefined ? (
          <>
            {/* Score */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-2)', fontFamily: 'var(--font-sans)' }}>
                {getScoreLabel(currentRound.score ?? 0)}
              </span>
              <span style={{
                fontSize: '26px', fontWeight: 400, fontFamily: 'var(--font-mono)',
                color: 'var(--text)', lineHeight: 1,
              }}>
                +{currentRound.score}
                <span style={{ fontSize: '13px', color: 'var(--text-3)', marginLeft: '3px' }}>pts</span>
              </span>
            </div>

            {/* Comparison */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { label: 'Ta réponse', val: currentRound.guess ?? 0 },
                { label: 'Réel',       val: currentRound.actualTemp },
              ].map(({ label, val }) => (
                <div key={label} style={{
                  background: 'var(--surface-2)', borderRadius: '12px',
                  padding: '10px 8px', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: '2px',
                }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)', fontFamily: 'var(--font-sans)' }}>
                    {label}
                  </span>
                  <span style={{
                    fontSize: '24px', fontWeight: 300, fontFamily: 'var(--font-mono)',
                    color: getTempColor(val), lineHeight: 1,
                  }}>
                    {val > 0 ? '+' : ''}{val}°
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={nextRound}
              style={{
                width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
                background: 'var(--btn-bg)', color: 'var(--btn-text)',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                fontFamily: 'var(--font-display)',
              }}
            >
              {currentIndex >= TOTAL_ROUNDS - 1 ? 'Voir les résultats' : 'Manche suivante'}
            </button>
          </>
        ) : null}
      </div>
    </div>
  )
}
