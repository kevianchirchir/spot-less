import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './spotify'

let sdkPromise

function loadSpotifySdk() {
  if (window.Spotify?.Player) return Promise.resolve()
  if (sdkPromise) return sdkPromise

  sdkPromise = new Promise((resolve, reject) => {
    let timeout
    const previousReady = window.onSpotifyWebPlaybackSDKReady
    const ready = () => {
      clearTimeout(timeout)
      previousReady?.()
      if (window.Spotify?.Player) resolve()
      else reject(new Error('Spotify playback SDK did not initialize.'))
    }

    window.onSpotifyWebPlaybackSDKReady = ready
    const script = document.createElement('script')
    script.src = 'https://sdk.scdn.co/spotify-player.js'
    script.async = true
    script.onerror = () => {
      clearTimeout(timeout)
      reject(new Error('Could not load Spotify playback SDK. Check your internet connection.'))
    }
    timeout = setTimeout(() => reject(new Error('Timed out loading Spotify playback SDK.')), 15000)
    document.head.appendChild(script)
  }).catch((error) => {
    sdkPromise = undefined
    throw error
  })

  return sdkPromise
}

const playbackError = (error) => {
  if (error?.message) return error.message
  if (typeof error === 'string') return error
  return 'Spotify playback could not start.'
}

export default function usePlayer() {
  const [state, setState] = useState(null)
  const [notice, setNotice] = useState('Loading Spotify player…')
  const [deviceId, setDeviceId] = useState(null)
  const playerRef = useRef(null)
  const deviceIdRef = useRef(null)
  const volTimer = useRef()
  const volAt = useRef(0)

  const refresh = useCallback(async () => {
    try {
      const r = await api.get('/me/player')
      if (r.status !== 200 || !r.data) return r
      setState((prev) => {
        const device = { ...r.data.device }
        if (prev?.device && Date.now() - volAt.current < 3000) {
          device.volume_percent = prev.device.volume_percent
        }
        return { ...r.data, device, _receivedAt: Date.now() }
      })
      return r
    } catch (error) {
      setNotice(`Could not read playback state: ${playbackError(error)}`)
      return null
    }
  }, [])

  useEffect(() => {
    let active = true
    let player

    const setSdkError = (error) => {
      if (active) setNotice(playbackError(error))
    }

    const connect = async () => {
      try {
        await loadSpotifySdk()
        if (!active) return

        player = new window.Spotify.Player({
          name: 'Re-Spotify',
          volume: 0.8,
          enableMediaSession: true,
          getOAuthToken: (callback) => {
            window.pywebview.api.get_access_token()
              .then(callback)
              .catch(setSdkError)
          },
        })
        playerRef.current = player

        player.addListener('ready', async ({ device_id: id }) => {
          if (!active) return
          deviceIdRef.current = id
          setDeviceId(id)
          setNotice('Connecting Spotify player…')
          try {
            const result = await api.put('/me/player', { device_ids: [id], play: false })
            if (result.status >= 400) {
              setNotice(result.data?.error?.message || `Could not activate player (Spotify error ${result.status}).`)
              return
            }
            await refresh()
            if (active) setNotice('')
          } catch (error) {
            setSdkError(error)
          }
        })

        player.addListener('not_ready', () => {
          deviceIdRef.current = null
          setDeviceId(null)
          setNotice('Spotify player disconnected. Reconnect or restart the app.')
        })

        player.addListener('player_state_changed', (playback) => {
          if (!active || !playback) return
          const currentTrack = playback.track_window?.current_track
          setState((previous) => ({
            ...previous,
            item: currentTrack
              ? { ...currentTrack, duration_ms: playback.duration }
              : null,
            progress_ms: playback.position ?? 0,
            is_playing: !playback.paused,
            shuffle_state: playback.shuffle,
            repeat_state: playback.repeat_mode === 2
              ? 'track'
              : playback.repeat_mode === 1 ? 'context' : 'off',
            device: {
              ...previous?.device,
              id: deviceIdRef.current,
              name: 'Re-Spotify',
              is_active: true,
              volume_percent: Math.round((playback.volume ?? 0.8) * 100),
            },
            _receivedAt: Date.now(),
          }))
        })

        for (const event of ['initialization_error', 'authentication_error', 'account_error', 'playback_error']) {
          player.addListener(event, setSdkError)
        }
        player.addListener('autoplay_failed', () => {
          setNotice('Spotify needs a user action before playback can start. Press Play to continue.')
        })

        const connected = await player.connect()
        if (!connected) {
          setNotice('Could not connect Spotify player. Check the sign-in and network connection.')
        }
      } catch (error) {
        setSdkError(error)
      }
    }

    void connect()
    const poll = setInterval(refresh, 3000)
    const onVisibilityChange = () => {
      if (!document.hidden) void refresh()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      active = false
      clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      deviceIdRef.current = null
      playerRef.current = null
      if (player) void player.disconnect()
    }
  }, [refresh])

  const run = async (fn) => {
    try {
      if (!deviceIdRef.current) {
        setNotice('Spotify player is still connecting. Try again in a moment.')
        return
      }
      const result = await fn(deviceIdRef.current)
      if (result?.status >= 400) {
        setNotice(result.data?.error?.message || `Playback command failed (Spotify error ${result.status}).`)
      } else {
        setNotice('')
      }
      setTimeout(refresh, 400)
      return result
    } catch (error) {
      setNotice(`Playback command failed: ${playbackError(error)}`)
    }
  }

  const withDevice = (fn) => run((id) => fn(encodeURIComponent(id)))

  const setVolume = (value) => {
    volAt.current = Date.now()
    setState((current) => current && {
      ...current,
      device: { ...current.device, volume_percent: value },
    })
    clearTimeout(volTimer.current)
    volTimer.current = setTimeout(
      () => withDevice((id) => api.put(`/me/player/volume?volume_percent=${value}&device_id=${id}`)),
      150,
    )
  }

  const seek = (positionMs) => {
    const duration = state?.item?.duration_ms
    if (!duration) return
    const position = Math.max(0, Math.min(duration, Math.round(positionMs)))
    setState((current) => current && { ...current, progress_ms: position, _receivedAt: Date.now() })
    withDevice((id) => api.put(`/me/player/seek?position_ms=${position}&device_id=${id}`))
  }

  const toggleShuffle = () => {
    const enabled = !state?.shuffle_state
    withDevice((id) => api.put(`/me/player/shuffle?state=${enabled}&device_id=${id}`))
  }

  const toggleRepeat = () => {
    const mode = state?.repeat_state === 'track' ? 'off' : 'track'
    withDevice((id) => api.put(`/me/player/repeat?state=${mode}&device_id=${id}`))
  }

  return {
    state: state?.device ? state : {
      ...state,
      device: deviceId ? { id: deviceId, name: 'Re-Spotify', is_active: true } : null,
    },
    notice,
    seek,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    toggle: () => withDevice((id) =>
      api.put(`/me/player/${state?.is_playing ? 'pause' : 'play'}?device_id=${id}`)),
    next: () => withDevice((id) => api.post(`/me/player/next?device_id=${id}`)),
    prev: () => withDevice((id) => api.post(`/me/player/previous?device_id=${id}`)),
    playContext: (uri) => withDevice((id) =>
      api.put(`/me/player/play?device_id=${id}`, { context_uri: uri })),
    playTrack: (uri, context) =>
      withDevice((id) => api.put(
        `/me/player/play?device_id=${id}`,
        context ? { context_uri: context, offset: { uri } } : { uris: [uri] },
      )),
  }
}
