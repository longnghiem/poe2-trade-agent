import { defaultUrlTransform } from 'react-markdown'
import type { Template } from '../api/schemas'

/** The scheme of a link to one of your templates inside a note: `[name](template:<id>)`. */
const TEMPLATE_SCHEME = 'template:'

/** The markdown that links `template` in a note; brackets in its name are escaped so the link stays valid. */
export function templateLinkMarkdown(template: Template): string {
  const text = template.name.replace(/[[\]\\]/g, '\\$&')
  return `[${text}](${TEMPLATE_SCHEME}${template.id})`
}

/** The template id of a note link, or `null` when the link isn't a template link. */
export function templateIdFromHref(href: string | undefined): string | null {
  return href?.startsWith(TEMPLATE_SCHEME) ? href.slice(TEMPLATE_SCHEME.length) : null
}

/** Keeps template links; every other URL is cleaned by react-markdown's {@link defaultUrlTransform}. */
export function noteUrlTransform(url: string): string {
  return url.startsWith(TEMPLATE_SCHEME) ? url : defaultUrlTransform(url)
}
