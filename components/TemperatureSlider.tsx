'use client'

export const TEMP_MIN = -30
export const TEMP_MAX = 45

interface Props {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export function getTempColor(value: number): string {
  if (value < -10) return '#60a5fa'
  if (value < 2)   return '#93c5fd'
  if (value < 12)  return '#34d399'
  if (value < 22)  return '#fbbf24'
  if (value < 32)  return '#f97316'
  return '#ef4444'
}

export default function TemperatureSlider({ value, onChange, disabled }: Props) {
  const color = getTempColor(value)
  const sign  = value > 0 ? '+' : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Compact readout */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '3px' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '40px',
            fontWeight: 300,
            lineHeight: 1,
            color,
            transition: 'color 0.2s',
          }}
        >
          {sign}{value}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '16px',
            fontWeight: 300,
            marginBottom: '2px',
            color: color + 'aa',
            transition: 'color 0.2s',
          }}
        >
          °C
        </span>
      </div>

      {/* Slider */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 2px' }}>
        <input
          type="range"
          min={TEMP_MIN}
          max={TEMP_MAX}
          step={1}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          disabled={disabled}
          style={{
            width: '100%',
            background: `linear-gradient(to right,
              #93c5fd 0%, #34d399 38%, #fbbf24 58%, #f97316 78%, #ef4444 100%)`,
            height: '5px',
            borderRadius: '9999px',
          }}
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '10px',
            color: 'var(--text-3)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span>−30°</span>
          <span>0°</span>
          <span>+45°</span>
        </div>
      </div>
    </div>
  )
}
