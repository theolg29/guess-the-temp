import Link from 'next/link'

export default function Home() {
  return (
    <div style={{ minHeight: '100svh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>

      {/* Nav */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 20px',
      }}>
        <span style={{
          fontSize: '15px', fontWeight: 700, color: 'var(--text)',
          fontFamily: 'var(--font-display)',
        }}>
          Guess the Temp
        </span>
        <Link
          href="/play"
          style={{
            fontSize: '13px', fontWeight: 500,
            padding: '7px 16px', borderRadius: '9999px',
            background: 'var(--btn-bg)', color: 'var(--btn-text)',
            fontFamily: 'var(--font-sans)', textDecoration: 'none',
          }}
        >
          Jouer
        </Link>
      </nav>

      {/* Content */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px 20px 40px',
      }}>
        <div style={{ width: '100%', maxWidth: '360px', display: 'flex', flexDirection: 'column', gap: '32px' }}>

          {/* Heading */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{
              display: 'inline-flex', alignSelf: 'flex-start',
              padding: '5px 12px', borderRadius: '9999px',
              background: 'var(--surface)', border: '1px solid var(--border)',
              fontSize: '11px', fontWeight: 500, color: 'var(--text-3)',
              fontFamily: 'var(--font-sans)', letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>
              Jeu solo · 5 manches
            </div>

            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '46px', fontWeight: 800,
              lineHeight: 1.06, letterSpacing: '-0.02em',
              color: 'var(--text)', margin: 0,
            }}>
              Devine la<br />température.
            </h1>

            <p style={{
              fontSize: '15px', lineHeight: 1.6,
              color: 'var(--text-2)', margin: 0, maxWidth: '260px',
              fontFamily: 'var(--font-sans)',
            }}>
              Une photo de rue et sa date de prise de vue.
              Quelle température faisait-il ?
            </p>
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { n: '01', t: 'Explore la photo en la faisant glisser' },
              { n: '02', t: 'Observe la date et repère le lieu sur la carte' },
              { n: '03', t: 'Slide pour entrer ta température en °C' },
            ].map(({ n, t }) => (
              <div key={n} style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                padding: '12px 14px', borderRadius: '14px',
                background: 'var(--surface)', border: '1px solid var(--border)',
              }}>
                <span style={{
                  fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)',
                  minWidth: '20px', fontWeight: 400,
                }}>
                  {n}
                </span>
                <span style={{ fontSize: '14px', color: 'var(--text-2)', fontFamily: 'var(--font-sans)' }}>
                  {t}
                </span>
              </div>
            ))}
          </div>

          {/* Score hint */}
          <span style={{
            fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)',
            textAlign: 'center',
          }}>
            1 000 pts max · −50 pts / degré d&apos;écart
          </span>

          {/* CTA */}
          <Link
            href="/play"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '15px 22px', borderRadius: '16px', textDecoration: 'none',
              background: 'var(--btn-bg)', color: 'var(--btn-text)',
              fontSize: '15px', fontWeight: 700,
              fontFamily: 'var(--font-display)',
            }}
          >
            <span>Jouer maintenant</span>
            <span style={{ opacity: 0.4 }}>→</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
