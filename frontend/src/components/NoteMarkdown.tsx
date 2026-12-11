import { type ComponentProps, type ReactNode, useState } from 'react'
import { createPortal } from 'react-dom'
import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useTemplates } from '../hooks/useTemplates'
import { noteUrlTransform, templateIdFromHref } from '../lib/noteLinks'
import { mutedTextCls, noteMarkdownCls, noteTemplateLinkCls } from '../styles'
import { OpenOnTradeDialog } from './OpenOnTradeDialog'

/** GitHub's markdown extras: checklists, tables, strikethrough, bare links. */
const REMARK_PLUGINS = [remarkGfm]

interface TemplateLinkProps {
  templateId: string
  children: ReactNode
}

/** A link to one of your templates: a button that opens {@link OpenOnTradeDialog} for it. */
function TemplateLink({ templateId, children }: TemplateLinkProps) {
  const { data: templates } = useTemplates()
  const [isOpen, setIsOpen] = useState(false)

  // While the templates load, the link's text is shown as plain text.
  if (templates === undefined) return <>{children}</>
  const template = templates.find((candidate) => candidate.id === templateId)
  if (template === undefined) {
    return <span className={mutedTextCls}>{children} (template not found)</span>
  }
  return (
    <>
      <button type="button" className={noteTemplateLinkCls} onClick={() => setIsOpen(true)}>
        {children}
      </button>
      {/* In <body>, because a <dialog> isn't allowed inside the <p> that holds the link. React still passes
          events up through this component, so the dialog's submit is stopped here: otherwise it would also submit
          the note editor around a preview, and save the note. */}
      {isOpen &&
        createPortal(
          <div onSubmit={(event) => event.stopPropagation()}>
            <OpenOnTradeDialog template={template} onClose={() => setIsOpen(false)} />
          </div>,
          document.body,
        )}
    </>
  )
}

/** A link in a note: a template link opens the trade dialog; any other link opens in a new tab. */
function NoteLink({ href, children }: ComponentProps<'a'>) {
  const templateId = templateIdFromHref(href)
  if (templateId !== null) {
    return <TemplateLink templateId={templateId}>{children}</TemplateLink>
  }
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

/** The note's own versions of HTML elements; every other element is react-markdown's default. */
const COMPONENTS: Components = { a: NoteLink }

/** A note's markdown `body` rendered for reading; HTML typed into it is shown as text, never run. */
export function NoteMarkdown({ body }: { body: string }) {
  if (body.trim() === '') {
    return <p className={mutedTextCls}>Nothing written yet.</p>
  }
  return (
    <div className={noteMarkdownCls}>
      <Markdown
        remarkPlugins={REMARK_PLUGINS}
        components={COMPONENTS}
        urlTransform={noteUrlTransform}
      >
        {body}
      </Markdown>
    </div>
  )
}
