import { useEffect, useMemo, useState } from 'react'
import { api } from './spotify'

export default function usePlaylists() {
  const [data, setData] = useState({ playlists: [], meId: null })

  useEffect(() => {
    Promise.all([api.get('/me/playlists?limit=50'), api.get('/me')]).then(([p, m]) =>
      setData({ playlists: p.data?.items ?? [], meId: m.data?.id ?? null })
    )
  }, [])

  // Playlists you can add songs to
  const writable = useMemo(
    () => data.playlists.filter((p) => p.owner?.id === data.meId || p.collaborative),
    [data]
  )
  return { playlists: data.playlists, writable }
}