import { useEffect, useState } from 'react'
import { api } from '../spotify'
import { useApp } from '../AppContext'
import Page from './Page'
import PlaylistCard from './PlaylistCard'
import TrackRow from './TrackRow'

export default function Main({ view }) {
  const { playlists } = useApp()
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState({ query: '', tracks: [] })

  useEffect(() => {
    if (!query.trim()) return
    const id = setTimeout(async () => {
      const r = await api.get(`/search?type=track&limit=10&q=${encodeURIComponent(query)}`)
      setSearch({ query, tracks: r.data?.tracks?.items ?? [] })
    }, 350)
    return () => clearTimeout(id)
  }, [query])
  const tracks = search.query === query ? search.tracks : []

  return (
    <Page>
      <input autoFocus={view === 'search'} value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="Search songs"
        className="mb-7 w-full max-w-sm rounded-full bg-white/10 px-5 py-2.5 outline-none placeholder:text-neutral-400 focus:bg-white/20" />

      {query ? (
        <ul>{tracks.map((t) => <li key={t.id}><TrackRow track={t} /></li>)}</ul>
      ) : view === 'home' ? (
        <>
          <h1 className="mb-5 text-3xl font-extrabold">Good evening</h1>
          <h2 className="mb-4 text-[22px] font-extrabold">Your playlists</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {playlists.slice(0, 8).map((p) => <PlaylistCard key={p.id} playlist={p} />)}
          </div>
        </>
      ) : null}
    </Page>
  )
}