export function calculateScore(guess: number, actual: number): number {
  const diff = Math.abs(guess - actual)
  return Math.max(0, Math.round(1000 - diff * 50))
}

export function getScoreLabel(score: number): string {
  if (score >= 950) return 'Parfait !'
  if (score >= 800) return 'Excellent !'
  if (score >= 600) return 'Bien joué'
  if (score >= 300) return 'Pas mal'
  return 'On peut faire mieux !'
}
