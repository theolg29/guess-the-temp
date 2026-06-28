import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const year = searchParams.get('year')
  const month = searchParams.get('month')

  if (!lat || !lng || !year || !month) {
    return Response.json({ error: 'Missing params: lat, lng, year, month required' }, { status: 400 })
  }

  const paddedMonth = month.padStart(2, '0')
  const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate()
  const startDate = `${year}-${paddedMonth}-01`
  const endDate = `${year}-${paddedMonth}-${daysInMonth}`

  const url =
    `https://archive-api.open-meteo.com/v1/archive` +
    `?latitude=${lat}&longitude=${lng}` +
    `&start_date=${startDate}&end_date=${endDate}` +
    `&daily=temperature_2m_mean` +
    `&timezone=auto`

  const res = await fetch(url)
  if (!res.ok) {
    return Response.json({ error: 'Open-Meteo API error' }, { status: 502 })
  }

  const data = await res.json()
  const temps: (number | null)[] = data.daily?.temperature_2m_mean ?? []
  const valid = temps.filter((t): t is number => t !== null)

  if (valid.length === 0) {
    return Response.json({ error: 'No temperature data for this location/date' }, { status: 404 })
  }

  const avgTemp = Math.round(valid.reduce((a, b) => a + b, 0) / valid.length)
  return Response.json({ avgTemp })
}
