import { useApp } from '../AppContext'

export default function ArtistLinks({ artists = [], className = '' }) {
  const { go } = useApp()
  return (
    <div className={`truncate text-neutral-400 ${className}`}>
      {artists.map((a, i) => (
        <span key={a.id ?? i}>
          {i > 0 && ', '}
          {a.id ? (
            <button onClick={() => go({ view: 'artist', id: a.id })} className="hover:text-white hover:underline">
              {a.name}
            </button>
          ) : (
            a.name
          )}
        </span>
      ))}
    </div>
  )
}