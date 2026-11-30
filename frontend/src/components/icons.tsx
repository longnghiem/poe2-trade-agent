import type { ReactNode } from 'react'

/* Small line icons drawn with SVG; they take the text color (`currentColor`) of their button. */

/** The common SVG frame: a 24×24 drawing shown at 20 px, with round line ends. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/** A pencil, for Edit. */
export function PencilIcon() {
  return (
    <Icon>
      <path d="M4 20h4L19 9l-4-4L4 16v4z" />
      <path d="M13.5 6.5l4 4" />
    </Icon>
  )
}

/** An arrow going up out of a tray, for Publish to Library and Unpublish. */
export function PublishIcon() {
  return (
    <Icon>
      <path d="M12 15V4" />
      <path d="M7 9l5-5 5 5" />
      <path d="M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5" />
    </Icon>
  )
}

/** A trash can, for Delete. */
export function TrashIcon() {
  return (
    <Icon>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </Icon>
  )
}

/** Two overlapping sheets, for Duplicate. */
export function CopyIcon() {
  return (
    <Icon>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </Icon>
  )
}

/** Three sliders, for "Change a few numbers before search". */
export function SlidersIcon() {
  return (
    <Icon>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </Icon>
  )
}

/** A box with an arrow out of its corner, twice, for opening all templates of a folder. */
export function OpenAllIcon() {
  return (
    <Icon>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M17 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5" />
    </Icon>
  )
}
