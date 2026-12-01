import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Music2,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  BUILTIN_TRACKS,
  applyCachedMediaToTracks,
  fetchTrackMedia,
} from '../../../data/spotifyPlaylist'
import { useThemeStore } from '../../store/useThemeStore'

interface TrackItem {
  rank: number
  title: string
  artist: string
  album: string
  year: number
  playcount: number
  image: string
  previewUrl?: string | null
  url?: string | null
}

function formatSeconds(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function SpotifyApp() {
  const isDark = useThemeStore(s => s.resolvedTheme) === 'dark'
  const [tracks, setTracks] = useState<TrackItem[]>(() =>
    applyCachedMediaToTracks(BUILTIN_TRACKS)
  )
  const [currentRank, setCurrentRank] = useState<number>(BUILTIN_TRACKS[0].rank)
  const [searchQuery, setSearchQuery] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [loadingAudio, setLoadingAudio] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.75)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(30)
  const [statusMessage, setStatusMessage] = useState('Click Play on any classic English hit')
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const currentTrack = useMemo(
    () => tracks.find(t => t.rank === currentRank) ?? tracks[0],
    [tracks, currentRank]
  )

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return tracks
    return tracks.filter(
      t =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    )
  }, [tracks, searchQuery])

  useEffect(() => {
    const audio = new Audio()
    audio.volume = volume
    audioRef.current = audio

    const onTimeUpdate = () => {
      setProgress(audio.currentTime || 0)
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
      }
    }
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onEnded = () => {
      if (repeat) {
        audio.currentTime = 0
        audio.play().catch(() => {})
      } else {
        handleStepTrack(1)
      }
    }

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.pause()
      audio.src = ''
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeat])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume
    }
  }, [volume, muted])

  const playTrack = async (track: TrackItem) => {
    setCurrentRank(track.rank)
    setLoadingAudio(true)
    setStatusMessage(`Loading preview for ${track.title}...`)

    try {
      let resolved = track
      if (!track.previewUrl) {
        const media = await fetchTrackMedia(track)
        if (media) {
          resolved = {
            ...track,
            image: media.image || track.image,
            previewUrl: media.previewUrl,
          }
          setTracks(prev =>
            prev.map(item =>
              item.rank === track.rank ? resolved : item
            )
          )
        }
      }

      if (!resolved.previewUrl) {
        setStatusMessage(`No 30s audio preview available right now for ${track.title}.`)
        setIsPlaying(false)
        setLoadingAudio(false)
        return
      }

      const audio = audioRef.current
      if (!audio) return
      audio.src = resolved.previewUrl
      await audio.play()
      setStatusMessage(`Now playing: ${resolved.title} — ${resolved.artist}`)
    } catch {
      setStatusMessage('Audio playback paused (click Play to start audio).')
      setIsPlaying(false)
    } finally {
      setLoadingAudio(false)
    }
  }

  const togglePlayPause = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      return
    }
    if (audio.src && currentTrack.previewUrl && audio.src === currentTrack.previewUrl) {
      audio.play().catch(() => {})
    } else {
      playTrack(currentTrack)
    }
  }

  const handleStepTrack = (delta: number) => {
    const idx = tracks.findIndex(t => t.rank === currentRank)
    if (idx === -1) return
    let nextIdx: number
    if (shuffle && tracks.length > 1) {
      nextIdx = Math.floor(Math.random() * tracks.length)
      if (nextIdx === idx) nextIdx = (idx + 1) % tracks.length
    } else {
      nextIdx = (idx + delta + tracks.length) % tracks.length
    }
    playTrack(tracks[nextIdx])
  }

  return (
    <div
      className={`flex flex-col h-full ${
        isDark ? 'bg-[#121212] text-white' : 'bg-[#f6f7f9] text-slate-900'
      }`}
    >
      {/* Hero / Now Playing Header */}
      <div
        className={`flex flex-col sm:flex-row items-center gap-4 px-5 py-4 border-b ${
          isDark
            ? 'bg-gradient-to-r from-[#1db954]/20 via-[#18181b] to-[#121212] border-white/10'
            : 'bg-gradient-to-r from-[#1db954]/15 via-white to-slate-50 border-black/10'
        }`}
        data-no-drag
      >
        <img
          src={currentTrack.image}
          alt={currentTrack.title}
          className="w-20 h-20 rounded-xl object-cover shadow-lg flex-shrink-0 border border-white/15"
        />
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1db954]">
            <Music2 size={12} />
            Curated English Classics · {tracks.length} Tracks
          </div>
          <h2 className="text-lg font-bold truncate mt-0.5">{currentTrack.title}</h2>
          <p className={`text-xs truncate ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
            {currentTrack.artist} · {currentTrack.album}
          </p>
          <p className={`text-[11px] mt-1 truncate ${isDark ? 'text-white/45' : 'text-slate-500'}`}>
            {statusMessage}
          </p>
        </div>

        {/* Search Input */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border w-full sm:w-52 ${
            isDark ? 'bg-white/10 border-white/10' : 'bg-white border-black/10'
          }`}
        >
          <Search size={13} className="opacity-60" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search songs or artists..."
            className="bg-transparent text-xs outline-none w-full"
          />
        </div>
      </div>

      {/* Scrollable Track List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1" data-no-drag>
        {filteredTracks.map(track => {
          const isCurrent = track.rank === currentRank
          return (
            <button
              key={track.rank}
              type="button"
              onClick={() => playTrack(track)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                isCurrent
                  ? isDark
                    ? 'bg-[#1db954]/15 border border-[#1db954]/35'
                    : 'bg-emerald-50 border border-emerald-300'
                  : isDark
                    ? 'hover:bg-white/5 border border-transparent'
                    : 'hover:bg-black/5 border border-transparent'
              }`}
            >
              <span
                className={`w-5 text-xs text-center font-medium ${
                  isCurrent ? 'text-[#1db954]' : 'opacity-45'
                }`}
              >
                {isCurrent && isPlaying ? '♫' : track.rank}
              </span>
              <img
                src={track.image}
                alt={track.title}
                className="w-10 h-10 rounded-md object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div
                  className={`text-sm font-semibold truncate ${
                    isCurrent ? 'text-[#1db954]' : ''
                  }`}
                >
                  {track.title}
                </div>
                <div className={`text-xs truncate ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
                  {track.artist}
                </div>
              </div>
              <span className={`hidden sm:inline text-xs truncate max-w-[160px] ${isDark ? 'text-white/45' : 'text-slate-500'}`}>
                {track.album}
              </span>
            </button>
          )
        })}
      </div>

      {/* Playback Controls Bar */}
      <div
        className={`px-4 py-3 border-t flex flex-col gap-2 ${
          isDark ? 'bg-[#18181b] border-white/10' : 'bg-white border-black/10'
        }`}
        data-no-drag
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShuffle(s => !s)}
              aria-label="Toggle shuffle"
              className={`p-1.5 rounded-full transition-colors ${
                shuffle ? 'text-[#1db954]' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Shuffle size={15} />
            </button>
            <button
              type="button"
              onClick={() => handleStepTrack(-1)}
              aria-label="Previous track"
              className="p-1.5 rounded-full opacity-80 hover:opacity-100"
            >
              <SkipBack size={16} />
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              disabled={loadingAudio}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 rounded-full bg-[#1db954] text-black flex items-center justify-center hover:brightness-110 transition-all disabled:opacity-60"
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => handleStepTrack(1)}
              aria-label="Next track"
              className="p-1.5 rounded-full opacity-80 hover:opacity-100"
            >
              <SkipForward size={16} />
            </button>
            <button
              type="button"
              onClick={() => setRepeat(r => !r)}
              aria-label="Toggle repeat"
              className={`p-1.5 rounded-full transition-colors ${
                repeat ? 'text-[#1db954]' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Repeat size={15} />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <span className="text-[11px] opacity-60 tabular-nums">{formatSeconds(progress)}</span>
            <input
              type="range"
              min={0}
              max={duration || 30}
              value={progress}
              onChange={e => {
                const next = Number(e.target.value)
                setProgress(next)
                if (audioRef.current) audioRef.current.currentTime = next
              }}
              aria-label="Track progress"
              className="w-full accent-[#1db954]"
            />
            <span className="text-[11px] opacity-60 tabular-nums">{formatSeconds(duration)}</span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setMuted(m => !m)}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="p-1 opacity-70 hover:opacity-100"
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={e => {
                setMuted(false)
                setVolume(Number(e.target.value))
              }}
              aria-label="Volume"
              className="w-14 sm:w-16 accent-[#1db954]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
