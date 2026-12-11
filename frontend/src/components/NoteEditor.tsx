import { type SubmitEvent, useRef, useState } from 'react'
import type { NoteIn } from '../api/notes'
import {
  formActionsCls,
  hintTextCls,
  inputCls,
  labelCls,
  noteEditorCls,
  notePreviewCls,
  noteTabsCls,
  noteTextareaCls,
  secondaryButtonCls,
  segmentActiveCls,
  segmentCls,
  statusErrorTextCls,
  submitButtonCls,
} from '../styles'
import { NoteMarkdown } from './NoteMarkdown'
import { TemplateLinkPicker } from './TemplateLinkPicker'

type EditorTab = 'write' | 'preview'

const EDITOR_TABS: { value: EditorTab; label: string }[] = [
  { value: 'write', label: 'Write' },
  { value: 'preview', label: 'Preview' },
]

interface NoteEditorProps {
  /** The values the form starts with: the note being edited, or empty ones for a new note. */
  initial: NoteIn
  saveLabel: string
  isSaving: boolean
  /** The last save's error, shown under the buttons. */
  error: Error | null
  onSave: (data: NoteIn) => void
  onCancel: () => void
}

/**
 * Edits a note's title and markdown body. Preview shows the body as {@link NoteMarkdown} renders it, so it can be
 * checked before saving. Give it a `key` per note: it copies `initial` only when it is created.
 */
export function NoteEditor({
  initial,
  saveLabel,
  isSaving,
  error,
  onSave,
  onCancel,
}: NoteEditorProps) {
  const [title, setTitle] = useState(initial.title)
  const [body, setBody] = useState(initial.body)
  const [tab, setTab] = useState<EditorTab>('write')
  // Read only for the cursor position when a template link is inserted.
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  /** Puts `text` where the cursor is (replacing selected text), or at the end before the box was clicked. */
  function insertAtCursor(text: string) {
    const start = textareaRef.current?.selectionStart ?? body.length
    const end = textareaRef.current?.selectionEnd ?? body.length
    setBody(body.slice(0, start) + text + body.slice(end))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({ title: title.trim(), body })
  }

  return (
    <form className={noteEditorCls} onSubmit={handleSubmit}>
      <label className={labelCls}>
        Title
        <input
          className={inputCls}
          value={title}
          maxLength={100}
          placeholder="e.g. Leveling"
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <div className={noteTabsCls} role="group" aria-label="Editor view">
        {EDITOR_TABS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === tab}
            className={option.value === tab ? segmentActiveCls : segmentCls}
            onClick={() => setTab(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {tab === 'write' ? (
        <>
          <label className={labelCls}>
            Text
            <textarea
              ref={textareaRef}
              className={noteTextareaCls}
              value={body}
              maxLength={20000}
              onChange={(event) => setBody(event.target.value)}
            />
            <span className={hintTextCls}>
              Markdown: ## heading, - list, - [ ] checklist, **bold**, [text](https://…)
            </span>
          </label>
          <TemplateLinkPicker onInsert={insertAtCursor} />
        </>
      ) : (
        <div className={notePreviewCls}>
          <NoteMarkdown body={body} />
        </div>
      )}
      <div className={formActionsCls}>
        <button
          type="submit"
          className={submitButtonCls}
          disabled={isSaving || title.trim() === ''}
        >
          {isSaving ? 'Saving...' : saveLabel}
        </button>
        <button type="button" className={secondaryButtonCls} onClick={onCancel}>
          Cancel
        </button>
      </div>
      {error && <p className={statusErrorTextCls}>{error.message}</p>}
    </form>
  )
}
