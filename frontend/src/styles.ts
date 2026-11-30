// Page layout
export const pageCls = 'flex min-h-screen flex-col bg-zinc-900 text-zinc-100'
export const headerCls = 'border-b border-zinc-800'
export const headerInnerCls = 'mx-auto flex max-w-5xl items-center gap-6 px-4 py-3'
export const headerTitleCls = 'text-lg font-semibold'
// The app name links to the landing page (My templates, or the login page when logged out).
export const headerTitleLinkCls = 'hover:text-amber-300'
// The league picker next to the username; smaller than the form fields.
export const headerSelectCls =
  'w-48 rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none'
export const headerInputCls =
  'w-48 rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-sm text-amber-200 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none'
export const mainCls = 'mx-auto w-full max-w-5xl flex-1 px-4 py-6'

// Header nav
export const navCls = 'flex flex-1 gap-4'
export const navLinkInactiveCls = 'text-zinc-400 hover:text-zinc-100'
export const navLinkActiveCls = 'text-amber-400'

// Footer
export const footerCls = 'border-t border-zinc-800 px-4 py-3 text-center text-xs text-zinc-400'
export const footerLinkCls = 'underline hover:text-zinc-200'

// Pages
export const pageHeaderCls = 'flex items-start justify-between gap-4'
export const pageTitleCls = 'mb-4 text-2xl font-semibold'
export const mutedTextCls = 'text-zinc-400'
export const textLinkCls = 'text-amber-400 underline hover:text-amber-300'

// Forms and buttons
export const formCls = 'flex max-w-sm flex-col gap-4'
export const labelCls = 'flex flex-col gap-1 text-sm'
// Text the user typed is amber, to tell it apart from the app's own text; placeholders stay grey.
export const inputCls =
  'rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-base text-amber-200 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none'
export const selectCls =
  'rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-base text-zinc-100 focus:border-amber-400 focus:outline-none'
export const statusErrorTextCls = 'text-sm text-red-400'
export const submitButtonCls =
  'rounded bg-amber-500 px-4 py-2 font-semibold text-zinc-900 hover:bg-amber-400 disabled:opacity-50'
export const secondaryButtonCls =
  'rounded border border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-800'

// Template form
export const templateFormCls = 'flex flex-col gap-6'
// Two columns on wider screens: the template's fields on the left, its stat filters on the right.
export const templateColumnsCls = 'grid gap-8 md:grid-cols-[20rem_1fr]'
export const templateFieldsCls = 'flex flex-col gap-4'
// Below both columns, after a line: the public checkbox and the save and cancel buttons.
export const templateFooterCls = 'flex flex-col gap-4 border-t border-zinc-700 pt-6'
// A small max price box, so the currency box fits "Exalted Orb Equivalent" on one line.
export const formRowCls = 'grid grid-cols-[5rem_1fr] gap-4'
export const checkboxLabelCls = 'flex items-center gap-2 text-sm'
export const hintTextCls = 'text-xs text-zinc-400'
// The "Import from a trade site link" box above both columns.
export const importBoxCls = 'flex flex-col gap-1 text-sm'
export const importRowCls = 'flex gap-2'
export const warningTextCls = 'text-sm text-orange-300'
export const formActionsCls = 'flex items-center gap-2'

// Stat groups and mod filters, laid out like the trade site: fixed-width cells line up in columns
// min-w-0: a fieldset is at least as wide as its content, which would push its grid column wider.
export const statGroupListCls = 'flex min-w-0 flex-col gap-4'
export const sectionTitleCls = 'mb-1 text-sm font-semibold'
export const statGroupCls = 'flex flex-col gap-1 [font-variant-caps:small-caps]'
export const statGroupHeaderCls = 'flex items-center gap-1'
export const statGroupTypeCls =
  'h-9 min-w-0 flex-1 border-b border-zinc-500 bg-zinc-900 px-2 font-semibold text-zinc-100 focus:border-amber-400 focus:outline-none'
export const numberInputCls =
  'h-9 w-20 shrink-0 bg-zinc-700/60 px-2 text-center text-sm text-amber-200 placeholder:text-zinc-400 focus:outline focus:outline-amber-400'
export const cellSpacerCls = 'w-20 shrink-0'
export const filterListCls = 'flex flex-col gap-1'
export const filterRowCls = 'flex items-center gap-1 text-sm'
export const filterLabelCls =
  'flex h-9 min-w-0 flex-1 items-center gap-2 border-l-2 border-zinc-600 bg-zinc-800 px-3'
export const filterSourceCls = 'ml-auto text-xs text-zinc-400'
export const removeButtonCls =
  'flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-300 hover:bg-zinc-700 hover:text-red-400'
// Leaves room for the remove button column, so the bar ends under the max column.
export const modPickerCls = 'relative mr-9'
export const addStatFilterCls =
  'h-9 w-full bg-zinc-800 px-3 text-center text-sm text-amber-200 placeholder:text-zinc-300 focus:outline focus:outline-amber-400'
// Floats over what's below the picker, like on the trade site, so opening it doesn't push the page down.
export const modDropdownCls =
  'absolute inset-x-0 top-full z-10 rounded border border-zinc-700 bg-zinc-900 shadow-lg shadow-black/50'
export const modDropdownMessageCls = 'px-3 py-2 text-sm'
export const modResultListCls = 'max-h-64 overflow-y-auto'
export const modSourceHeadingCls =
  'bg-zinc-800 px-3 py-1 text-xs font-semibold tracking-wide text-zinc-400 uppercase'
export const modResultButtonCls =
  'w-full px-3 py-1 text-left text-sm disabled:cursor-default disabled:text-zinc-500'
// The result that the arrow keys or the mouse are on; Enter adds it.
export const modResultActiveCls = 'bg-zinc-700'

// The Open dialog: centered above a dimmed page; it scrolls by itself when the template has many mods.
export const dialogCls =
  'm-auto w-full max-w-2xl rounded border border-zinc-700 bg-zinc-900 p-6 text-zinc-100 backdrop:bg-black/60'
export const dialogFormCls = 'flex flex-col gap-4'
export const dialogTitleCls = 'text-lg font-semibold'
// A group's type, where the editor has its dropdown.
export const statGroupTitleCls =
  'flex h-9 min-w-0 flex-1 items-center border-b border-zinc-500 px-2 font-semibold'

// Template cards
// Each folder starts with a line above it, so the folders stand apart.
export const folderSectionCls = 'mt-6 border-t border-zinc-700 pt-3'
export const folderTitleCls = 'mb-2 flex items-center gap-2 text-lg font-semibold text-zinc-300'
// The pencil after a folder name, and the box that replaces the name while renaming.
export const folderRenameButtonCls =
  'flex size-7 cursor-pointer items-center justify-center rounded text-zinc-500 hover:bg-zinc-700 hover:text-sky-400'
export const folderNameInputCls =
  'rounded border border-amber-400 bg-zinc-800 px-2 py-0.5 text-base font-normal text-amber-200 focus:outline-none'
// The folder name as a button that shows or hides the folder's templates.
export const folderToggleCls = 'flex cursor-pointer items-center gap-2 hover:text-zinc-100'
// How many templates the folder has, after its name.
export const folderCountCls = 'rounded-full bg-zinc-700 px-2 text-xs font-normal text-zinc-300'
export const cardListCls = 'grid gap-3 sm:grid-cols-2'
export const cardCls = 'flex flex-col gap-2 rounded border border-zinc-800 bg-zinc-800/50 p-4'
// A card that opens its template on the trade site when clicked; the ripple stays inside it.
export const cardClickableCls =
  'relative cursor-pointer overflow-hidden hover:border-zinc-600 focus-visible:outline focus-visible:outline-amber-400'
// The circle that grows from the pointer when it enters a card; its size and place are set inline.
export const cardRippleCls = 'pointer-events-none absolute rounded-full bg-zinc-300 animate-ripple'
export const cardHeaderCls = 'flex items-center gap-2'
export const cardTitleCls = 'font-semibold'
// The card's name as a link to the trade site whose ::after covers the whole card, so a click,
// Ctrl+click or middle-click anywhere on the card opens the link (the last two in a background tab).
export const cardLinkCls =
  "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
// Sits above that covering link, so the buttons and the star get their own clicks.
export const aboveCardLinkCls = 'relative z-10'
export const cardActionsCls = 'mt-auto flex flex-wrap gap-2 pt-2'
// A square button with only an icon; the color classes below set the icon's color.
export const iconButtonCls =
  'flex size-9 cursor-pointer items-center justify-center rounded border border-zinc-700 hover:bg-zinc-700'
export const editIconCls = 'text-sky-400'
export const publishedIconCls = 'text-emerald-400'
export const unpublishedIconCls = 'text-zinc-400'
export const duplicateIconCls = 'text-violet-400'
export const adjustIconCls = 'text-amber-400'
export const deleteIconCls = 'text-red-400'
export const publicBadgeCls = 'rounded bg-emerald-900 px-2 py-0.5 text-xs text-emerald-200'
// The star in the card's top right corner: amber when the template is a favorite.
export const favoriteButtonCls =
  'ml-auto cursor-pointer px-1 text-xl leading-none hover:text-amber-300'
export const favoriteOnCls = 'text-amber-400'
export const favoriteOffCls = 'text-zinc-500'
export const tagListCls = 'flex flex-wrap gap-1'
export const tagCls = 'rounded bg-zinc-700 px-2 py-0.5 text-xs'

// Library filters: one row of fields, wrapping on narrow screens.
export const filterBarCls = 'mb-4 flex flex-wrap items-end gap-4'
// A fixed width, so the box doesn't grow and shrink with the chosen option.
export const filterSelectCls = `${selectCls} w-48`

// Tag filter chips
export const chipListCls = 'mb-2 flex flex-wrap gap-2'
// The tags to pick from in the template form: about four rows, then it scrolls.
export const tagChoiceListCls = 'mb-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto'
export const chipCls = 'rounded-full border border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-800'
export const chipActiveCls =
  'rounded-full border border-amber-400 bg-amber-400 px-3 py-1 text-sm text-zinc-900'
