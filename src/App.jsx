import { Component, useCallback, useEffect, useState } from 'react'
import { AppContext } from './AppContext'
import useNav from './useNav'
import usePlayer from './usePlayer'
import usePlaylists from './usePlaylists'
import TitleBar from './components/TitleBar.jsx'
import Sidebar from './components/Sidebar.jsx'
import BottomBar from './components/BottomBar.jsx'
import Main from './components/Main.jsx'
import Library from './components/Library.jsx'
import PlaylistPage from './components/PlaylistPage.jsx'
import ArtistPage from './components/ArtistPage.jsx'
import TrackPage from './components/TrackPage.jsx'
import './App.css'

export default function App() {
  const nav = useNav()
  const [authed, setAuthed] = useState(null)
  const [error, setError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  const check = useCallback(async () => {
    try {
      const loggedIn = await window.pywebview?.api?.logged_in?.()
      if (typeof loggedIn !== 'boolean') {
        throw new Error('The Python backend is not ready.')
      }
      setAuthed(loggedIn)
      setError('')
    } catch (e) {
      setError(e?.message || 'Could not check the Spotify sign-in status.')
      setAuthed(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    let timeout
    const checkWhenReady = () => {
      clearTimeout(timeout)
      if (active) void check()
    }

    if (window.pywebview?.api?.logged_in) {
      queueMicrotask(checkWhenReady)
    } else {
      window.addEventListener('pywebviewready', checkWhenReady, { once: true })
      timeout = setTimeout(() => {
        if (!active || window.pywebview?.api?.logged_in) return
        setError('Could not reach the Python backend. Close the app and start it with "npm run desktop".')
        setAuthed(false)
      }, 10000)
    }
    return () => {
      active = false
      window.removeEventListener('pywebviewready', checkWhenReady)
      clearTimeout(timeout)
    }
  }, [check])

  const login = async () => {
    setSigningIn(true)
    setError('')
    try {
      const result = await window.pywebview.api.login()
      if (!result?.ok) {
        setError(result?.error || 'Spotify sign-in did not complete. Please try again.')
        return
      }
      const loggedIn = await window.pywebview.api.logged_in()
      if (!loggedIn) {
        setError('Spotify did not return an active sign-in. Please try again.')
        return
      }
      setAuthed(loggedIn)
    } catch (e) {
      setError(e?.message || 'Could not complete Spotify sign-in. Please try again.')
    } finally {
      setSigningIn(false)
    }
  }

  const signOut = async () => {
    setError('')
    try {
      await window.pywebview.api.logout()
      nav.goRoot('home')
      setAuthed(false)
    } catch (e) {
      setError(e?.message || 'Could not sign out. The Python backend is unavailable.')
    }
  }

  let body
  if (authed === null) {
    body = <div className="grid flex-1 place-items-center text-neutral-400">Starting…</div>
  } else if (!authed) {
    body = (
      <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto px-6 py-10">
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-[#121212] p-8 text-center">
          <div className="grid size-14 place-items-center rounded-full bg-[#1ed760]/10 text-2xl text-[#1ed760]" aria-hidden="true">
            ♪
          </div>
          <div>
            <h1 className="text-2xl font-bold">Connect to Spotify</h1>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              Sign in securely in your browser and approve playback access. Return here when Spotify confirms your sign-in.
            </p>
          </div>
          <button
            onClick={login}
            disabled={signingIn}
            className="rounded-full bg-[#1ed760] px-8 py-3 font-bold text-black transition hover:scale-[1.02] hover:bg-[#3be477] disabled:cursor-wait disabled:opacity-60"
          >
            {signingIn ? 'Waiting for Spotify…' : 'Continue with Spotify'}
          </button>
          {error && (
            <div role="alert" className="w-full rounded-lg border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-left text-sm leading-5 text-amber-200">
              {error}
              {error.toLowerCase().includes('redirect') && (
                <p className="mt-2 text-xs text-amber-100/80">
                  The redirect URI must exactly match the one configured for this app in the Spotify Developer Dashboard.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    )
  } else {
    body = (
      <PlayerErrorBoundary>
        <Player nav={nav} />
      </PlayerErrorBoundary>
    )
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-black text-white">
      <TitleBar canBack={nav.canBack} onBack={nav.back} onSignOut={authed ? signOut : undefined} />
      {body}
    </div>
  )
}

class PlayerErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Player view failed to render:', error, info.componentStack)
    this.setState({ info })
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <main className="grid min-h-0 flex-1 place-items-center overflow-y-auto p-6">
        <div role="alert" className="max-w-lg rounded-2xl border border-red-400/20 bg-[#171111] p-6 text-center">
          <h1 className="text-lg font-semibold text-white">The player could not be displayed</h1>
          <p className="mt-3 break-words text-sm text-red-200">
            {this.state.error.message || 'An unexpected error occurred while opening the player.'}
          </p>
          <details className="mt-3 text-left text-xs text-neutral-400">
            <summary className="cursor-pointer">Technical details</summary>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words">
              {this.state.error.stack}
              {this.state.info?.componentStack}
            </pre>
          </details>
          <button
            onClick={() => this.setState({ error: null, info: null })}
            className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-neutral-200"
          >
            Try again
          </button>
          <button
            onClick={() => window.location.reload()}
            className="ml-2 mt-5 rounded-full bg-white/10 px-5 py-2 text-sm font-semibold text-white hover:bg-white/20"
          >
            Restart app
          </button>
        </div>
      </main>
    )
  }
}

function Player({ nav }) {
  const player = usePlayer()
  const { playlists, writable } = usePlaylists()
  const { page } = nav

  return (
    <AppContext.Provider value={{ player, playlists, writable, page, go: nav.go, goRoot: nav.goRoot }}>
      <div className="flex min-h-0 flex-1 flex-col gap-2 px-2 pb-2">
        <div className="flex min-h-0 flex-1 gap-2">
          <Sidebar />
          {page.view === 'library' ? <Library />
            : page.view === 'playlist' ? <PlaylistPage key={page.playlist.id} playlist={page.playlist} />
            : page.view === 'artist' ? <ArtistPage key={page.id} id={page.id} />
            : page.view === 'track' ? <TrackPage key={page.id} id={page.id} />
            : <Main key={page.view} view={page.view} />}
        </div>
        <BottomBar />
      </div>
    </AppContext.Provider>
  )
}