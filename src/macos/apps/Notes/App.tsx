import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Pin, Plus, StickyNote, Trash2 } from 'lucide-react'
import { PROFILE } from '../../data/profile'
import { useThemeStore } from '../../store/useThemeStore'

const NOTEPAD_MESSAGES_KEY = 'win95_notepad_guestbook_v1'
const NOTEPAD_DRAFT_KEY = 'win95_notepad_draft_v1'
const NOTEPAD_AUTHOR_KEY = 'win95_notepad_author_v1'

interface SavedNote {
  id: string
  author: string
  text: string
  createdAt: string
}

function loadSavedMessages(): SavedNote[] {
  try {
    const raw = localStorage.getItem(NOTEPAD_MESSAGES_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function NotesApp() {
  const isDark = useThemeStore(s => s.resolvedTheme) === 'dark'
  const [author, setAuthor] = useState(() => localStorage.getItem(NOTEPAD_AUTHOR_KEY) || '')
  const [draft, setDraft] = useState(() => localStorage.getItem(NOTEPAD_DRAFT_KEY) || '')
  const [messages, setMessages] = useState<SavedNote[]>(loadSavedMessages)
  const [savedNotice, setSavedNotice] = useState('')
  const [selectedNoteId, setSelectedNoteId] = useState<'pinned' | 'compose' | string>('compose')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(NOTEPAD_DRAFT_KEY, draft)
    } catch {
      // ignore quota error
    }
  }, [draft])

  useEffect(() => {
    try {
      localStorage.setItem(NOTEPAD_AUTHOR_KEY, author)
    } catch {
      // ignore quota error
    }
  }, [author])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const next = Math.max(88, Math.min(el.scrollHeight, 240))
    el.style.height = `${next}px`
  }, [draft, selectedNoteId])

  const persistMessages = (next: SavedNote[]) => {
    setMessages(next)
    try {
      localStorage.setItem(NOTEPAD_MESSAGES_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  const handleSaveNote = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return

    const entry: SavedNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: author.trim() || 'Guest',
      text: trimmed,
      createdAt: new Date().toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    }

    const updated = [entry, ...messages]
    persistMessages(updated)
    setDraft('')
    setSavedNotice('Note saved! Synced across PTHx Notes & Windows 95 NotePad.')
    window.setTimeout(() => setSavedNotice(''), 3000)
  }

  const handleDeleteNote = (id: string) => {
    const updated = messages.filter(m => m.id !== id)
    persistMessages(updated)
    if (selectedNoteId === id) {
      setSelectedNoteId('compose')
    }
  }

  const activeMessage = messages.find(m => m.id === selectedNoteId)

  return (
    <div
      className={`flex flex-col sm:flex-row h-full ${
        isDark ? 'bg-[#1c1c1e] text-white' : 'bg-[#fffdf7] text-slate-900'
      }`}
    >
      {/* Left Sidebar (Apple Notes style) */}
      <aside
        className={`sm:w-64 flex-shrink-0 border-b sm:border-b-0 sm:border-r flex flex-col max-h-48 sm:max-h-full overflow-y-auto ${
          isDark ? 'bg-[#262629]/90 border-white/10' : 'bg-[#f6f3ea] border-amber-900/10'
        }`}
        data-no-drag
      >
        <div
          className={`flex items-center justify-between px-3.5 py-2.5 border-b ${
            isDark ? 'border-white/10' : 'border-amber-900/10'
          }`}
        >
          <span className="text-xs font-semibold tracking-wide uppercase opacity-70">
            Notes ({messages.length + 1})
          </span>
          <button
            type="button"
            onClick={() => setSelectedNoteId('compose')}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors"
            title="New Guestbook Note"
          >
            <Plus size={12} />
            New Note
          </button>
        </div>

        <div className="p-2 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedNoteId('compose')}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              selectedNoteId === 'compose'
                ? 'bg-amber-400/20 border border-amber-400/50'
                : isDark
                  ? 'hover:bg-white/5'
                  : 'hover:bg-black/5'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <StickyNote size={13} className="text-amber-500" />
              Leave a Note for Pruthvi
            </div>
            <p className={`text-[11px] truncate mt-0.5 ${isDark ? 'text-white/55' : 'text-slate-600'}`}>
              {draft.trim() ? draft : 'Write a persistent message...'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedNoteId('pinned')}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              selectedNoteId === 'pinned'
                ? 'bg-amber-400/20 border border-amber-400/50'
                : isDark
                  ? 'hover:bg-white/5'
                  : 'hover:bg-black/5'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Pin size={12} className="text-amber-500" />
              Message from {PROFILE.shortName}
            </div>
            <p className={`text-[11px] truncate mt-0.5 ${isDark ? 'text-white/55' : 'text-slate-600'}`}>
              Welcome to PTHx OS! Drop a note...
            </p>
          </button>

          {messages.map(msg => (
            <div
              key={msg.id}
              onClick={() => setSelectedNoteId(msg.id)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedNoteId(msg.id)
              }}
              className={`group flex items-start justify-between gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                selectedNoteId === msg.id
                  ? 'bg-amber-400/20 border border-amber-400/50'
                  : isDark
                    ? 'hover:bg-white/5'
                    : 'hover:bg-black/5'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{msg.author}</div>
                <p className={`text-[11px] truncate ${isDark ? 'text-white/55' : 'text-slate-600'}`}>
                  {msg.text}
                </p>
                <span className={`text-[10px] ${isDark ? 'text-white/35' : 'text-slate-400'}`}>
                  {msg.createdAt}
                </span>
              </div>
              <button
                type="button"
                aria-label={`Delete note from ${msg.author}`}
                onClick={e => {
                  e.stopPropagation()
                  handleDeleteNote(msg.id)
                }}
                className="opacity-60 hover:opacity-100 p-1 rounded hover:text-red-400"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Editor / Viewer Pane */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto p-5" data-no-drag>
        {/* Pinned Banner Always on Top (just like Win95 NotePad) */}
        <div
          className={`mb-4 rounded-xl border px-4 py-3 ${
            isDark
              ? 'border-amber-400/25 bg-amber-500/10'
              : 'border-amber-300 bg-amber-50'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-500">
            <Pin size={13} />
            A Message from {PROFILE.name}
          </div>
          <p className={`mt-1 text-xs leading-relaxed ${isDark ? 'text-white/80' : 'text-slate-700'}`}>
            Hey there! Thanks for visiting PTHx OS. Feel free to leave a message, feedback,
            or opportunity note below — it saves locally across refreshes and syncs with Windows 95 NotePad.
          </p>
        </div>

        {selectedNoteId === 'pinned' ? (
          <div className="space-y-3 text-sm leading-relaxed">
            <h2 className="text-lg font-bold">Welcome to PTHx OS Notes</h2>
            <p className={isDark ? 'text-white/75' : 'text-slate-700'}>
              {PROFILE.summary}
            </p>
            <p className={isDark ? 'text-white/75' : 'text-slate-700'}>
              Email: <strong>{PROFILE.email}</strong> · GitHub: <strong>@{PROFILE.githubUsername}</strong>
            </p>
            <button
              type="button"
              onClick={() => setSelectedNoteId('compose')}
              className="mt-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors"
            >
              Write a Message for Pruthvi →
            </button>
          </div>
        ) : activeMessage ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">{activeMessage.author}</h2>
                <span className={`text-xs ${isDark ? 'text-white/45' : 'text-slate-500'}`}>
                  Saved {activeMessage.createdAt}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteNote(activeMessage.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-red-400 border border-red-400/25 hover:bg-red-500/10"
              >
                <Trash2 size={12} />
                Delete Note
              </button>
            </div>
            <div
              className={`rounded-xl border p-4 text-sm whitespace-pre-wrap leading-relaxed ${
                isDark ? 'border-white/10 bg-white/[0.03]' : 'border-black/10 bg-white'
              }`}
            >
              {activeMessage.text}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveNote} className="space-y-3">
            <div>
              <label htmlFor="macos-note-author" className="block text-xs font-medium mb-1 opacity-75">
                Your Name (optional)
              </label>
              <input
                id="macos-note-author"
                type="text"
                value={author}
                onChange={e => setAuthor(e.target.value)}
                placeholder="Recruiter, Developer, Friend..."
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors ${
                  isDark
                    ? 'border-white/12 bg-white/5 focus:border-amber-400'
                    : 'border-black/15 bg-white focus:border-amber-500'
                }`}
              />
            </div>

            <div>
              <label htmlFor="macos-note-body" className="block text-xs font-medium mb-1 opacity-75">
                Drop a Message for Pruthvi
              </label>
              <textarea
                id="macos-note-body"
                ref={textareaRef}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                placeholder="Write a note, feedback, or quick hello..."
                className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none resize-none transition-colors ${
                  isDark
                    ? 'border-white/12 bg-white/5 focus:border-amber-400'
                    : 'border-black/15 bg-white focus:border-amber-500'
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-40 transition-colors"
              >
                <Check size={14} />
                Save Note
              </button>
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-500">{savedNotice}</span>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  )
}
