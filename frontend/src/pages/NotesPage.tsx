import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { NoteIn } from '../api/notes'
import { NoteEditor } from '../components/NoteEditor'
import { NoteMarkdown } from '../components/NoteMarkdown'
import { useCreateNote, useDeleteNote, useNotes, useUpdateNote } from '../hooks/useNotes'
import { timeAgo } from '../lib/dates'
import {
  hintTextCls,
  mutedTextCls,
  noteHeaderCls,
  noteListCls,
  noteMainCls,
  notesColumnsCls,
  noteTitleCls,
  secondaryButtonCls,
  sideItemActiveCls,
  sideItemCls,
  statusErrorTextCls,
} from '../styles'

/** What the right side shows: the chosen note, the editor for it, or the editor for a new note. */
type NotesMode = 'view' | 'edit' | 'new'

const EMPTY_NOTE: NoteIn = { title: '', body: '' }

/** The Notes tab of the Utils page: your markdown notes, a list on the left and the chosen note on the right. */
export function NotesPage() {
  const notesQuery = useNotes()
  const createMutation = useCreateNote()
  const updateMutation = useUpdateNote()
  const deleteMutation = useDeleteNote()
  const [searchParams, setSearchParams] = useSearchParams()
  const [mode, setMode] = useState<NotesMode>('view')

  if (notesQuery.isPending) return <p className={mutedTextCls}>Loading...</p>
  if (notesQuery.isError) return <p className={statusErrorTextCls}>{notesQuery.error.message}</p>

  const notes = notesQuery.data
  // The note named in the URL; without one (or after it was deleted), the first note.
  const selected = notes.find((note) => note.id === searchParams.get('note')) ?? notes[0]

  function showNote(id: string) {
    setSearchParams({ note: id })
    setMode('view')
  }

  function save(data: NoteIn) {
    if (mode === 'new') {
      createMutation.mutate(data, { onSuccess: (note) => showNote(note.id) })
    } else if (selected) {
      updateMutation.mutate({ id: selected.id, data }, { onSuccess: () => setMode('view') })
    }
  }

  function remove() {
    if (selected && window.confirm(`Delete "${selected.title}"?`)) {
      deleteMutation.mutate(selected.id, { onSuccess: () => setSearchParams({}) })
    }
  }

  return (
    <div className={notesColumnsCls}>
      <nav className={noteListCls} aria-label="Notes">
        <button type="button" className={secondaryButtonCls} onClick={() => setMode('new')}>
          + New note
        </button>
        {notes.map((note) => (
          <button
            key={note.id}
            type="button"
            aria-current={mode !== 'new' && note.id === selected?.id}
            className={mode !== 'new' && note.id === selected?.id ? sideItemActiveCls : sideItemCls}
            onClick={() => showNote(note.id)}
          >
            {note.title}
          </button>
        ))}
      </nav>
      <section className={noteMainCls}>
        {mode === 'new' && (
          <NoteEditor
            key="new"
            initial={EMPTY_NOTE}
            saveLabel="Create"
            isSaving={createMutation.isPending}
            error={createMutation.error}
            onSave={save}
            onCancel={() => setMode('view')}
          />
        )}
        {mode === 'edit' && selected && (
          <NoteEditor
            key={selected.id}
            initial={selected}
            saveLabel="Save"
            isSaving={updateMutation.isPending}
            error={updateMutation.error}
            onSave={save}
            onCancel={() => setMode('view')}
          />
        )}
        {mode === 'view' && !selected && (
          <p className={mutedTextCls}>No notes yet. Click "+ New note" to write one.</p>
        )}
        {mode === 'view' && selected && (
          <>
            <div className={noteHeaderCls}>
              <h3 className={noteTitleCls}>{selected.title}</h3>
              <button type="button" className={secondaryButtonCls} onClick={() => setMode('edit')}>
                Edit
              </button>
              <button
                type="button"
                className={secondaryButtonCls}
                disabled={deleteMutation.isPending}
                onClick={remove}
              >
                Delete
              </button>
            </div>
            <p className={hintTextCls}>Last changed {timeAgo(selected.updated_at)}</p>
            <NoteMarkdown body={selected.body} />
            {deleteMutation.error && (
              <p className={statusErrorTextCls}>{deleteMutation.error.message}</p>
            )}
          </>
        )}
      </section>
    </div>
  )
}
