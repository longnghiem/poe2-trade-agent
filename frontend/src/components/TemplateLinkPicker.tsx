import { useTemplates } from '../hooks/useTemplates'
import { templateLinkMarkdown } from '../lib/noteLinks'
import { noteTemplatePickerCls } from '../styles'

interface TemplateLinkPickerProps {
  /** Called with the markdown of the picked template's link, e.g. `[Boots](template:…)`. */
  onInsert: (markdown: string) => void
}

/** A select of your templates; picking one inserts a link to it into the note. */
export function TemplateLinkPicker({ onInsert }: TemplateLinkPickerProps) {
  const { data: templates = [] } = useTemplates()
  const sorted = templates.toSorted((a, b) => a.name.localeCompare(b.name))

  function handleChange(id: string) {
    const template = templates.find((candidate) => candidate.id === id)
    if (template) onInsert(templateLinkMarkdown(template))
  }

  return (
    // value="" keeps "Insert template link…" shown, so the same template can be picked again.
    <select
      className={noteTemplatePickerCls}
      value=""
      aria-label="Insert template link"
      onChange={(event) => handleChange(event.target.value)}
    >
      <option value="">Insert template link…</option>
      {sorted.map((template) => (
        <option key={template.id} value={template.id}>
          {template.name}
        </option>
      ))}
    </select>
  )
}
