import { fetchRandomLocation } from '@/lib/locations'

export async function GET() {
  try {
    const location = await fetchRandomLocation()
    return Response.json(location)
  } catch (e: any) {
    return Response.json({ error: e.message ?? 'Impossible de trouver une localisation' }, { status: 500 })
  }
}
