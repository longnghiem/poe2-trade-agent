import { type KeyboardEvent, useId, useState } from 'react'
import { tagChipCls, tagChipRemoveCls, tagInputBoxCls, tagTextInputCls } from '../styles'

interface TagInputProps {
  tags: string[]
  /** Your existing tags; the browser suggests them while you type. */
  suggestions: string[]
  onChange: (tags: string[]) => void
}

/**
 * The template's tags as teal chips with an ×, then a box to type a new one. Enter, a comma or leaving the box adds
 * the typed tag (spaces around it removed, no empty or repeated tags); Backspace in the empty box removes the last chip.
 */
export function TagInput({ tags, suggestions, onChange }: TagInputProps) {
  const [text, setText] = useState('')
  const listId = useId()

  const addTypedTag = () => {
    const tag = text.trim()
    if (tag !== '' && !tags.includes(tag)) onChange([...tags, tag])
    setText('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      // Enter here adds the tag instead of saving the template; the comma isn't typed.
      e.preventDefault()
      addTypedTag()
    } else if (e.key === 'Backspace' && text === '' && tags.length > 0) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
    <div className={tagInputBoxCls}>
      {tags.map((tag) => (
        <span key={tag} className={tagChipCls}>
          {tag}
          <button
            type="button"
            className={tagChipRemoveCls}
            aria-label={`Remove tag ${tag}`}
            title="Remove tag"
            onClick={() => onChange(tags.filter((t) => t !== tag))}
          >
            ×
          </button>
        </span>
      ))}
      <input
        className={tagTextInputCls}
        aria-label="Add a tag"
        list={listId}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addTypedTag}
        placeholder="add tag…"
      />
      <datalist id={listId}>
        {suggestions
          .filter((tag) => !tags.includes(tag))
          .map((tag) => (
            <option key={tag} value={tag} />
          ))}
      </datalist>
    </div>
  )
}
