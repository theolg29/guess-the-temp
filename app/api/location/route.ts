import { fetchRandomLocation } from '@/lib/locations'

export async function GET() {
  try {
    const location = await fetchRandomLocation()
    return Response.json(location)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Impossible de trouver une localisation'
    return Response.json({ error: msg }, { status: 500 })
  }
}
