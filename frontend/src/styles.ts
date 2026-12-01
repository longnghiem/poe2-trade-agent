// Sidebar layout: the sidebar on the left of the page on wide screens, on top of it on narrow ones.
export const appShellCls = 'grid min-h-screen bg-page text-fg lg:grid-cols-[260px_minmax(0,1fr)]'
// Stays in view while the page scrolls, so the league and Log out are always at the bottom of the window.
export const sidebarCls =
  'flex flex-col gap-7 border-b border-line bg-sidebar px-[18px] py-6 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0'
export const brandCls = 'flex flex-col gap-0.5 px-2'
export const brandNameCls =
  'font-heading text-[22px] leading-none font-bold tracking-[.02em] whitespace-nowrap text-gold hover:text-gold-light'
export const brandTaglineCls = 'text-xs tracking-[.1em] text-faint uppercase'
export const sideNavCls = 'flex flex-col gap-0.5'
export const sideNavLinkCls =
  'border-l-2 border-transparent px-2.5 py-2 text-[15px] text-muted hover:text-fg'
export const sideNavLinkActiveCls =
  'border-l-2 border-teal bg-active px-2.5 py-2 text-[15px] text-fg'
// The league picker and the user, after a line at the bottom of the sidebar.
export const sidebarBottomCls = 'mt-auto flex flex-col gap-2.5 border-t border-line px-2.5 pt-3.5'
export const sidebarSelectCls =
  'w-full border border-line-strong bg-field px-2.5 py-1.5 text-sm text-fg focus:border-teal focus:outline-none'
export const sidebarInputCls =
  'w-full border border-line-strong bg-field px-2.5 py-1.5 text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'
export const userRowCls = 'flex items-center justify-between gap-2 text-sm text-muted'
// A button that looks like plain text, e.g. Log out.
export const textButtonCls = 'cursor-pointer text-faint hover:text-fg'
export const mainColumnCls = 'flex min-w-0 flex-col'
export const mainCls = 'flex-1 px-4 py-6 lg:px-9 lg:py-7'
// Logged out: no sidebar, the app name above one centered column.
export const authShellCls = 'flex min-h-screen flex-col bg-page text-fg'
export const authHeaderCls = 'mx-auto w-full max-w-md px-2 pt-10'
export const authMainCls = 'mx-auto w-full max-w-md flex-1 px-4 py-8'

// Sidebar lists: the folders and tags of My templates.
export const sideSectionCls = 'flex flex-col gap-1'
export const sideHeadingCls =
  'px-2.5 pb-1.5 font-heading text-base font-semibold tracking-[.06em] text-gold-dim'
// The "Folders" heading with the "+" (new folder) at its right end.
export const sideHeadingRowCls = 'flex items-center justify-between'
export const sideAddButtonCls = 'cursor-pointer px-2.5 pb-1.5 text-faint hover:text-fg'
export const sideItemCls =
  'flex cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left text-[15px] text-muted hover:text-fg'
export const sideItemActiveCls =
  'flex cursor-pointer items-center justify-between gap-2 bg-active px-2.5 py-2 text-left text-[15px] text-fg'
export const sideCountCls = 'font-mono text-[13px] text-faint'
export const sideTagListCls = 'flex flex-wrap gap-1.5 px-2.5'
export const sideTagCls =
  'cursor-pointer border border-line-strong px-2 py-0.5 text-[13px] text-fg-soft hover:text-fg'
export const sideTagActiveCls =
  'cursor-pointer border border-teal bg-teal px-2 py-0.5 text-[13px] text-sidebar'

// Footer
export const footerCls = 'border-t border-line px-4 py-3 text-center text-xs text-faint'
export const footerLinkCls = 'underline hover:text-fg-soft'

// Pages
// A page title with buttons in one row; the title has no margin of its own there.
export const pageHeaderCls = 'mb-4 flex items-center gap-4'
export const pageHeaderTitleCls =
  'font-heading text-[34px] font-semibold tracking-wide text-gold-light'
export const pageTitleCls = `mb-4 ${pageHeaderTitleCls}`
// "Open all N ↗" next to a folder's title.
export const openAllButtonCls =
  'cursor-pointer border border-teal-line px-3 py-1.5 text-[13px] whitespace-nowrap text-teal-light hover:bg-teal-dark'
export const mutedTextCls = 'text-muted'
export const textLinkCls = 'text-teal-light underline hover:text-fg-bright'

// Forms and buttons
export const formCls = 'flex max-w-sm flex-col gap-4'
export const labelCls = 'flex flex-col gap-1 text-sm text-muted'
// Text the user typed is gold, to tell it apart from the app's own text; placeholders stay grey.
export const inputCls =
  'border border-line-strong bg-field px-3 py-2 text-base text-gold placeholder:text-faint focus:border-teal focus:outline-none'
export const selectCls =
  'border border-line-strong bg-field px-3 py-2 text-base text-fg focus:border-teal focus:outline-none'
export const statusErrorTextCls = 'text-sm text-danger'
export const submitButtonCls =
  'bg-teal px-4 py-2 font-semibold text-sidebar hover:bg-teal-hover disabled:opacity-50'
export const secondaryButtonCls =
  'border border-line-strong px-3 py-1 text-sm text-fg-soft hover:bg-hover hover:text-fg'

// Template form
export const templateFormCls = 'flex flex-col gap-6'
// Two columns on wider screens: the template's fields on the left, its stat filters on the right.
export const templateColumnsCls = 'grid gap-8 md:grid-cols-[20rem_1fr]'
export const templateFieldsCls = 'flex flex-col gap-4'
// Below both columns, after a line: the public checkbox and the save and cancel buttons.
export const templateFooterCls = 'flex flex-col gap-4 border-t border-line pt-6'
// A small max price box, so the currency box fits "Exalted Orb Equivalent" on one line.
export const formRowCls = 'grid grid-cols-[5rem_1fr] gap-4'
export const checkboxLabelCls = 'flex items-center gap-2 text-sm'
export const hintTextCls = 'text-xs text-faint'
// The "Import from a trade site link" box above both columns.
export const importBoxCls = 'flex flex-col gap-1 text-sm'
export const importRowCls = 'flex gap-2'
export const warningTextCls = 'text-sm text-gold-dim'
export const formActionsCls = 'flex items-center gap-2'

// Stat groups and mod filters, laid out like the trade site: fixed-width cells line up in columns
// min-w-0: a fieldset is at least as wide as its content, which would push its grid column wider.
export const statGroupListCls = 'flex min-w-0 flex-col gap-4'
export const sectionTitleCls = 'mb-1 font-heading text-lg font-semibold text-gold-dim'
export const statGroupCls = 'flex flex-col gap-1 [font-variant-caps:small-caps]'
export const statGroupHeaderCls = 'flex items-center gap-1'
export const statGroupTypeCls =
  'h-9 min-w-0 flex-1 border-b border-line-hover bg-page px-2 font-semibold text-fg focus:border-teal focus:outline-none'
export const numberInputCls =
  'h-9 w-20 shrink-0 border border-line-strong bg-field px-2 text-center font-mono text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'
export const cellSpacerCls = 'w-20 shrink-0'
export const filterListCls = 'flex flex-col gap-1'
export const filterRowCls = 'flex items-center gap-1 text-sm'
export const filterLabelCls =
  'flex h-9 min-w-0 flex-1 items-center gap-2 border-l-2 border-line-strong bg-panel px-3'
export const filterSourceCls = 'ml-auto text-xs text-faint'
export const removeButtonCls =
  'flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center text-faint hover:bg-danger-bg hover:text-danger'
// Leaves room for the remove button column, so the bar ends under the max column.
export const modPickerCls = 'relative mr-9'
export const addStatFilterCls =
  'h-9 w-full bg-panel px-3 text-center text-sm text-gold placeholder:text-teal focus:outline focus:outline-teal'
// Floats over what's below the picker, like on the trade site, so opening it doesn't push the page down.
export const modDropdownCls =
  'absolute inset-x-0 top-full z-10 border border-line-strong bg-field shadow-lg shadow-black/50'
export const modDropdownMessageCls = 'px-3 py-2 text-sm'
export const modResultListCls = 'max-h-64 overflow-y-auto'
export const modSourceHeadingCls =
  'bg-panel px-3 py-1 text-xs font-semibold tracking-wide text-muted uppercase'
export const modResultButtonCls =
  'w-full px-3 py-1 text-left text-sm disabled:cursor-default disabled:text-faint'
// The result that the arrow keys or the mouse are on; Enter adds it.
export const modResultActiveCls = 'bg-hover'

// The Open dialog: centered above a dimmed page; it scrolls by itself when the template has many mods.
export const dialogCls =
  'm-auto w-full max-w-2xl border border-line-strong bg-page p-6 text-fg backdrop:bg-black/60'
export const dialogFormCls = 'flex flex-col gap-4'
export const dialogTitleCls = 'font-heading text-2xl font-semibold text-gold-light'
// A group's type, where the editor has its dropdown.
export const statGroupTitleCls =
  'flex h-9 min-w-0 flex-1 items-center border-b border-line-hover px-2 font-semibold'

// Template cards
// The pencil after a folder name, and the box that replaces the name while renaming.
export const folderRenameButtonCls =
  'flex size-7 cursor-pointer items-center justify-center text-faint hover:bg-hover hover:text-teal-light'
export const folderNameInputCls =
  'border border-teal bg-field px-2 py-0.5 font-sans text-base font-normal text-gold focus:outline-none'
// The folder name as a button that shows or hides the folder's templates.
export const folderToggleCls = 'flex cursor-pointer items-center gap-2 hover:text-gold'
// How many templates the folder has, after its name.
export const folderCountCls =
  'rounded-full border border-teal-line px-2 font-mono text-xs font-normal text-teal-light'
export const cardListCls = 'grid gap-3 sm:grid-cols-2'
// The same list with one card per row, each as wide as the page.
export const cardListOneColumnCls = 'grid gap-3'
// The toggle between two columns and one: two icon buttons in one box; ml-auto pushes it to the right of the header.
export const cardColumnsToggleCls = 'ml-auto flex border border-line-strong'
export const cardColumnsButtonCls =
  'flex size-9 cursor-pointer items-center justify-center text-faint hover:text-fg'
export const cardColumnsButtonActiveCls =
  'flex size-9 cursor-pointer items-center justify-center bg-active text-teal-light'
// Two columns: the star and name above the category and price; the tags above the buttons.
export const cardCls = 'flex gap-3 border border-line bg-panel p-4'
export const cardMainCls = 'flex min-w-0 flex-1 flex-col justify-between gap-2'
// At most a bit over half the card, so a long tag list wraps instead of squeezing the name.
export const cardSideCls = 'flex max-w-[55%] shrink-0 flex-col items-end justify-between gap-2'
// A card that opens its template on the trade site when clicked; the ripple stays inside it.
export const cardClickableCls =
  'relative cursor-pointer overflow-hidden hover:border-line-hover hover:bg-panel-hover focus-visible:outline focus-visible:outline-teal'
// The circle that grows from the pointer when it enters a card; its size and place are set inline.
export const cardRippleCls = 'pointer-events-none absolute rounded-full bg-fg animate-ripple'
export const cardHeaderCls = 'flex items-center gap-2'
export const cardTitleCls = 'font-semibold text-fg-bright'
// The card's name as a link to the trade site whose ::after covers the whole card, so a click,
// Ctrl+click or middle-click anywhere on the card opens the link (the last two in a background tab).
export const cardLinkCls =
  "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
// Sits above that covering link, so the buttons and the star get their own clicks.
export const aboveCardLinkCls = 'relative z-10'
// The buttons at the bottom right of the card.
export const cardActionsCls = 'mt-auto flex flex-wrap justify-end gap-2'
// A square button with only an icon; the color classes below set the icon's color.
export const iconButtonCls =
  'flex size-9 cursor-pointer items-center justify-center border border-line-strong hover:bg-hover'
// An empty space as big as an icon button, where a card has no such button.
export const iconButtonSpacerCls = 'size-9 shrink-0'
export const editIconCls = 'text-teal-light'
export const publishedIconCls = 'text-teal'
export const unpublishedIconCls = 'text-muted'
export const duplicateIconCls = 'text-fg-soft'
export const adjustIconCls = 'text-gold'
export const deleteIconCls = 'text-danger'
export const publicBadgeCls =
  'border border-teal-line px-1.5 text-[11px] tracking-[.06em] text-teal-light uppercase'
// The star before the card's name: gold when the template is a favorite.
export const favoriteButtonCls = 'cursor-pointer text-xl leading-none hover:text-gold-light'
export const favoriteOnCls = 'text-gold'
export const favoriteOffCls = 'text-faint'
// The max price in the card's second line: the number in gold digits, then the short currency.
export const cardPriceCls = 'font-mono text-gold'
export const tagListCls = 'flex flex-wrap justify-end gap-1'
// The wide card (one per row), four columns on one level: the name, the tags, the category and price (and the owner
// in the Library), the buttons. The name and tag columns share the free width 3:2, so they line up on every card.
export const cardWideCls = 'flex items-center gap-6 border border-line bg-panel p-4'
export const cardWideNameCls = 'min-w-0 flex-3'
export const cardWideTagsCls = 'min-w-0 flex-2'
export const cardWideMetaCls = 'w-64 shrink-0 text-muted'
// "by alice" after the price, fainter than the category and price.
export const cardWideOwnerCls = 'text-faint'
export const cardWideActionsCls = 'flex shrink-0 gap-2'
export const tagListWideCls = 'flex flex-wrap gap-1'
export const tagCls =
  'rounded-full border border-line-strong bg-hover px-2 py-0.5 text-xs text-fg-soft'

// Library: the title with a subtitle on the left, the search box on the right.
export const pageTitleBlockCls = 'flex flex-1 flex-col gap-0.5'
export const pageSubtitleCls = 'text-sm text-muted'
export const librarySearchCls =
  'w-60 border border-line-strong bg-field px-3 py-2 text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'

// Tag chips
// The tags to pick from in the template form: about four rows, then it scrolls.
export const tagChoiceListCls = 'mb-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto'
export const chipCls =
  'border border-line-strong px-3 py-1 text-sm text-fg-soft hover:bg-hover hover:text-fg'
export const chipActiveCls = 'border border-teal bg-teal px-3 py-1 text-sm text-sidebar'
