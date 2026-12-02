import { useState } from 'react'
import { api } from '../spotify'
import { useApp } from '../AppContext'
import Icon from './Icon'

export default function AddToPlaylist({ uri, up = false }) {
  const { writable } = useApp()
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const pos = up ? 'bottom-full mb-2' : 'top-full mt-1'

  const add = async (p) => {
    const r = await api.post(`/playlists/${p.id}/items`, { uris: [uri] })
    setMsg(r.status < 300 ? `Added to ${p.name}` : 'Could not add')
    setOpen(false)
    setTimeout(() => setMsg(''), 2500)
  }

  return (
    <span className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Add to playlist" title="Add to playlist"
        className="p-2 text-neutral-400 hover:text-white">
        <Icon name="plus" />
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} aria-label="Close menu" />
          <ul className={`absolute right-0 z-20 max-h-60 w-56 overflow-y-auto rounded-lg bg-[#282828] p-1 shadow-xl ${pos}`}>
            {writable.length === 0 && <li className="p-2 text-sm text-neutral-400">No playlists you can edit.</li>}
            {writable.map((p) => (
              <li key={p.id}>
                <button onClick={() => add(p)} className="w-full truncate rounded p-2 text-left text-sm hover:bg-white/10">
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {msg && (
        <span role="status" className={`absolute right-0 z-20 whitespace-nowrap rounded bg-[#282828] px-3 py-1.5 text-xs ${pos}`}>
          {msg}
        </span>
      )}
    </span>
  )
}