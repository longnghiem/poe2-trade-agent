// Sidebar layout: the sidebar on the left of the page on wide screens, on top of it on narrow ones.
// At most 1440px wide and centered; on wider screens the backdrop shows on both sides, past a line.
const frameCls =
  'mx-auto w-full max-w-[1440px] bg-page text-fg min-[1440px]:border-x min-[1440px]:border-line'
export const appShellCls = `${frameCls} grid min-h-screen lg:grid-cols-[260px_minmax(0,1fr)]`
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
export const authShellCls = `${frameCls} flex min-h-screen flex-col`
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
// A select showing a value the user picked, e.g. one of their folders or a category: gold like typed text.
export const selectUserValueCls =
  'border border-line-strong bg-field px-3 py-2 text-base text-gold focus:border-teal focus:outline-none'
export const statusErrorTextCls = 'text-sm text-danger'
export const submitButtonCls =
  'bg-teal px-4 py-2 font-semibold text-sidebar hover:bg-teal-hover disabled:opacity-50'
export const secondaryButtonCls =
  'border border-line-strong px-3 py-1 text-sm text-fg-soft hover:bg-hover hover:text-fg'

// Template form
export const templateFormCls = 'flex flex-col gap-6'
// The header: the breadcrumb and the name as title on the left, the import box on the right.
export const editorHeaderCls = 'flex flex-wrap items-end gap-4'
export const editorTitleBlockCls = 'flex min-w-0 flex-1 flex-col gap-1'
export const breadcrumbCls = 'text-[13px] tracking-[.06em] text-faint uppercase'
export const breadcrumbLinkCls = 'hover:text-fg'
// Two columns on wider screens: the template's fields on the left, its stat filters on the right.
export const editorColumnsCls = 'grid items-start gap-7 lg:grid-cols-[340px_minmax(0,1fr)]'
export const editorSectionCls = 'flex flex-col gap-3.5'
// "Template", "Listing", "Stat filters": a title with a line under it, in teal: gold is for what the user typed.
export const sectionHeadingCls =
  'mt-2 border-b border-line pb-1.5 font-heading text-xl font-bold text-teal-light first:mt-0'
export const hintTextCls = 'text-xs text-faint'
// The import box: the link and the Import button inside one border; its messages below it.
export const importCls = 'flex w-full flex-col gap-1 lg:w-[440px]'
export const importBoxCls =
  'flex items-center gap-2.5 border border-line-strong bg-field py-2 pr-2.5 pl-3.5 focus-within:border-teal'
export const importButtonCls =
  'cursor-pointer border border-teal-line px-3 py-1.5 text-[13px] text-teal-light hover:bg-teal-dark disabled:cursor-default disabled:opacity-50'
// A text box without its own border, inside a bordered box (the import box).
export const inputBareCls =
  'min-w-0 flex-1 bg-transparent text-sm text-gold placeholder:text-faint focus:outline-none'
export const warningTextCls = 'text-sm text-gold-dim'
export const formActionsCls = 'flex items-center gap-2'
// The tags: gold chips (the user's own words) with an ×, then the box for a new tag, all inside one border.
export const tagInputBoxCls =
  'flex flex-wrap items-center gap-1.5 border border-line-strong bg-field px-2 py-1.5 focus-within:border-teal'
export const tagChipCls = 'flex items-center gap-1 bg-gold px-2 py-0.5 text-[13px] text-sidebar'
export const tagChipRemoveCls = 'cursor-pointer leading-none hover:opacity-60'
export const tagTextInputCls =
  'min-w-24 flex-1 bg-transparent py-0.5 text-sm text-gold placeholder:text-faint focus:outline-none'
// Listing status and Corrupted as buttons in one box; the picked one is filled gold, like a value the user chose.
export const segmentGroupCls = 'flex border border-line-strong'
// Each button as wide as its text plus an equal share of the rest, so "Instant + in person" stays on one line.
export const segmentCls =
  'flex-auto cursor-pointer px-2 py-2 text-center text-[13px] whitespace-nowrap text-muted hover:text-fg'
export const segmentActiveCls =
  'flex-auto cursor-pointer bg-gold px-2 py-2 text-center text-[13px] whitespace-nowrap text-sidebar'
// A small max price box, so the currency box fits "Exalted Orb Equivalent" on one line.
export const priceRowCls = 'grid grid-cols-[90px_minmax(0,1fr)] gap-2'
// Item rarity and Item Level side by side, each half the row.
export const halfColumnsRowCls = 'grid grid-cols-2 gap-2'
// The min and max boxes of a filter in a form row, sharing its width.
export const minMaxRowCls = 'flex gap-2'
// A min or max box as tall as the selects next to it.
export const formNumberInputCls =
  'w-full min-w-0 border border-line-strong bg-field px-2 py-2 text-center font-mono text-base text-gold placeholder:text-faint focus:border-teal focus:outline-none'
// An item filter group: its title (click: hide or show) with MIN and MAX over the boxes, then a row per filter.
export const itemGroupCls = 'flex flex-col gap-1.5'
// The General group: the item group's title, then the search fields spaced like the rest of the form.
export const generalGroupCls = 'flex flex-col gap-3.5'
export const itemGroupHeaderCls = 'flex items-baseline justify-between border-b border-line pb-1.5'
export const itemGroupToggleCls =
  'flex cursor-pointer items-center gap-2 font-heading text-xl font-bold text-teal-light hover:text-fg-bright'
export const minMaxLabelsCls = 'flex gap-1.5'
export const minMaxLabelCls = 'w-[58px] text-center text-[11px] tracking-[.1em] text-faint'
export const itemFilterRowCls = 'flex items-center gap-1.5 text-sm text-fg-soft'
export const itemFilterLabelCls = 'min-w-0 flex-1'
export const itemNumberInputCls =
  'h-8 w-[58px] shrink-0 border border-line-strong bg-field px-1 text-center font-mono text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'
// A box as wide as an item filter's MIN and MAX boxes together, e.g. the max price under the item filters.
export const itemWideNumberInputCls =
  'h-8 w-[122px] shrink-0 border border-line-strong bg-field px-1 text-center font-mono text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'
// The bar at the bottom of the window while the form scrolls, across the whole page column.
export const bottomBarCls =
  'sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-sidebar px-4 py-3.5 lg:-mx-9 lg:px-9'
export const publicCheckboxCls =
  'flex cursor-pointer items-center gap-2 text-sm text-fg accent-teal'
export const bottomBarHintCls = 'min-w-0 flex-1 text-[13px] text-faint'
export const unsavedTextCls = 'text-[13px] text-gold-dim'

// Stat groups and mod filters: each group is a box with a header bar, then a row per mod, then the mod picker.
// min-w-0: a grid column is at least as wide as its content, which would push the page wider.
export const statGroupListCls = 'flex min-w-0 flex-col gap-4'
export const sectionTitleCls = 'mb-1 font-heading text-xl font-bold text-teal-light'
export const statGroupBoxCls = 'flex flex-col border border-line bg-box'
// The type, a hint, min and max (not for And), and the remove button.
export const statGroupBarCls =
  'flex items-center gap-1.5 border-b border-line bg-box-bar px-2.5 py-2'
export const statGroupTypeCls =
  'cursor-pointer border border-teal-line bg-transparent px-2.5 py-1 text-[13px] font-semibold tracking-[.06em] text-teal-light uppercase focus:border-teal focus:outline-none'
// The type where it can't be changed (the Open dialog).
export const statGroupTitleCls =
  'border border-teal-line px-2.5 py-1 text-[13px] font-semibold tracking-[.06em] text-teal-light uppercase'
export const statGroupHintCls = 'min-w-0 flex-1 text-[13px] text-faint'
export const statRowListCls = 'flex flex-col'
// The Open dialog's rows end at the box's own border, without a line of their own after the last one.
export const statRowListEndCls = 'flex flex-col [&>li:last-child]:border-b-0'
export const statRowCls =
  'flex items-center gap-1.5 border-b border-box-line px-2.5 py-1.5 hover:bg-box-hover'
export const statSourceCls = 'w-16 shrink-0 text-[11px] tracking-[.08em] text-faint uppercase'
export const statTextCls = 'min-w-0 flex-1 text-sm text-fg'
export const numberInputCls =
  'h-8 w-16 shrink-0 border border-line-strong bg-field px-1 text-center font-mono text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'
export const cellSpacerCls = 'w-16 shrink-0'
export const removeButtonCls =
  'flex h-8 w-6 shrink-0 cursor-pointer items-center justify-center text-faint hover:bg-danger-bg hover:text-danger'
// The mod picker is the box's last row; its dropdown floats over what's below it.
export const modPickerCls = 'relative'
export const addStatFilterCls =
  'w-full bg-transparent px-2.5 py-2 text-sm text-gold placeholder:text-teal hover:placeholder:text-teal-light focus:outline-none'
export const addStatGroupCls =
  'cursor-pointer self-start border border-dashed border-line-strong px-3.5 py-2 text-sm text-fg-soft hover:border-teal-line hover:text-fg'
// Floats over what's below the picker, like on the trade site, so opening it doesn't push the page down.
export const modDropdownCls =
  'absolute inset-x-0 top-full z-10 border border-line-strong bg-field shadow-lg shadow-black/50'
export const modDropdownMessageCls = 'px-3 py-2 text-sm'
export const modResultListCls = 'max-h-64 overflow-y-auto'
export const modSourceHeadingCls =
  'bg-panel px-3 py-1 text-xs font-semibold tracking-wide text-muted uppercase'
// Medium weight: the regular one looked blurry in the list.
export const modResultButtonCls =
  'w-full px-3 py-1 text-left text-sm font-medium disabled:cursor-default disabled:text-faint'
// The result that the arrow keys or the mouse are on; Enter adds it.
export const modResultActiveCls = 'bg-hover'

// The Open dialog: centered above a dimmed page; it scrolls by itself when the template has many mods.
export const dialogCls =
  'm-auto w-full max-w-2xl border border-line-strong bg-page p-6 text-fg backdrop:bg-black/60'
export const dialogFormCls = 'flex flex-col gap-4'
export const dialogTitleCls = 'font-heading text-2xl font-semibold text-gold-light'

// Template cards
// The pencil after a folder name, and the box that replaces the name while renaming.
export const folderRenameButtonCls =
  'flex size-7 cursor-pointer items-center justify-center text-faint hover:bg-hover hover:text-teal-light'
export const folderNameInputCls =
  'border border-teal bg-field px-2 py-0.5 font-sans text-base font-normal text-gold focus:outline-none'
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
// Public: the button looks switched on (teal background); private: a faint icon.
export const publishedIconCls = 'border-teal-line text-teal-light'
export const unpublishedIconCls = 'text-faint'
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

// Utils page
// The sub page tabs under the title; the open one is underlined in gold.
export const utilsTabsCls = 'mb-5 flex gap-1 border-b border-line'
export const utilsTabCls =
  '-mb-px border-b-2 border-transparent px-3 py-2 text-[15px] text-muted hover:text-fg'
export const utilsTabActiveCls = '-mb-px border-b-2 border-gold px-3 py-2 text-[15px] text-fg'
// Notes: the list on the left, the open note (or the editor) on the right.
export const notesColumnsCls = 'grid items-start gap-7 lg:grid-cols-[240px_minmax(0,1fr)]'
export const noteListCls = 'flex flex-col gap-0.5'
export const noteMainCls = 'flex min-w-0 flex-col gap-3 border border-line bg-panel p-5'
export const noteHeaderCls = 'flex items-center gap-2'
export const noteTitleCls = 'min-w-0 flex-1 font-heading text-2xl font-semibold text-gold-light'
export const noteEditorCls = 'flex flex-col gap-4'
// Write | Preview: the segment buttons, only as wide as they need.
export const noteTabsCls = `${segmentGroupCls} w-56`
export const noteTextareaCls =
  'min-h-[420px] resize-y border border-line-strong bg-field px-3 py-2 font-mono text-sm text-gold placeholder:text-faint focus:border-teal focus:outline-none'
export const notePreviewCls = 'min-h-[420px] border border-line-strong bg-field px-4 py-3'
// A rendered note. Tailwind resets headings and lists, so they get their look back here, through selectors.
export const noteMarkdownCls = [
  'flex flex-col gap-3 leading-relaxed text-fg-soft',
  '[&_h1]:font-heading [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-gold-light',
  '[&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-teal-light',
  '[&_h3]:font-semibold [&_h3]:text-fg-bright [&_strong]:text-fg-bright',
  // Lists; checklist items have a checkbox instead of a bullet.
  '[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6',
  '[&_li:has(>input)]:list-none [&_input]:mr-1.5',
  '[&_a]:text-teal-light [&_a]:underline [&_a:hover]:text-fg-bright',
  '[&_code]:bg-box [&_code]:px-1 [&_code]:font-mono [&_code]:text-sm',
  '[&_pre]:overflow-x-auto [&_pre]:bg-box [&_pre]:p-3',
  '[&_blockquote]:border-l-2 [&_blockquote]:border-line-strong [&_blockquote]:pl-3',
  '[&_hr]:border-line',
  '[&_table]:border-collapse [&_th]:border [&_th]:border-line [&_th]:px-2 [&_th]:py-1',
  '[&_td]:border [&_td]:border-line [&_td]:px-2 [&_td]:py-1',
].join(' ')
// A template link in a note: gold like the user's own things; it opens the Open on Trade dialog.
export const noteTemplateLinkCls = 'cursor-pointer text-gold underline hover:text-gold-light'
export const noteTemplatePickerCls = `${selectCls} self-start text-sm`

// Utils → Market tab: panels in two columns on wide screens.
export const marketSectionsCls = 'mt-3 grid items-start gap-5 lg:grid-cols-2'
export const marketPanelCls = 'flex flex-col gap-3 border border-line bg-panel p-4'
// A panel's title with its button (e.g. Refresh) at the right end.
export const marketPanelHeaderCls = 'flex items-center justify-between gap-3'
export const ratioListCls = 'flex flex-col'
export const ratioRowCls =
  'flex justify-between gap-4 border-b border-line py-1.5 text-sm text-fg-soft last:border-b-0'
// Numbers from the market, in gold so they stand out.
export const amountCls = 'font-mono text-gold'
export const converterRowCls = 'grid grid-cols-[minmax(0,1fr)_160px] items-end gap-2'
export const linkListCls = 'flex flex-col gap-2'
// A section across the full width, below the panels: its title, its controls in one row, then a table.
export const marketWideSectionCls = `mt-5 ${marketPanelCls}`
export const marketControlsCls = 'flex flex-wrap items-end gap-3'
// Popular uniques: the item's picture left of its name and base type; an empty box of the same size when it has none.
export const uniqueItemCls = 'flex items-center gap-3'
export const uniqueIconCls = 'h-10 w-10 shrink-0 object-contain'
// The unique's name, bold above its base type.
export const uniqueNameCls = 'font-semibold text-fg'
// The 7-day change: faint when small, teal (up) or red (down) when big, bold on a tinted background when huge.
const changeCellBaseCls = 'border-b border-line px-2 py-1.5 text-right font-mono whitespace-nowrap'
export const changeCellSmallCls = `${changeCellBaseCls} text-faint`
export const changeCellUpCls = `${changeCellBaseCls} text-teal-light`
export const changeCellDownCls = `${changeCellBaseCls} text-danger`
export const changeCellHugeUpCls = `${changeCellBaseCls} bg-teal-dark font-semibold text-teal-light`
export const changeCellHugeDownCls = `${changeCellBaseCls} bg-danger-bg font-semibold text-danger`
// Price-range candidates: the two trade links on top of each other, and the confirm form in a box under its row.
export const candidateLinksCls = 'flex flex-col gap-1 whitespace-nowrap'
export const confirmFormCls = 'flex max-w-2xl flex-col gap-3 border border-line-strong p-4'

// Tables: they scroll sideways on narrow screens instead of widening the page.
export const tableScrollCls = 'overflow-x-auto'
export const tableCls = 'w-full border-collapse text-sm'
export const tableHeadCellCls =
  'border-b border-line-strong px-2 py-1.5 text-left text-[11px] font-normal tracking-[.08em] text-faint uppercase'
export const tableHeadNumberCellCls =
  'border-b border-line-strong px-2 py-1.5 text-right text-[11px] font-normal tracking-[.08em] text-faint uppercase'
export const tableCellCls = 'border-b border-line px-2 py-1.5 text-fg-soft'
// Numbers from the market: right-aligned, in gold like amountCls.
export const tableNumberCellCls =
  'border-b border-line px-2 py-1.5 text-right font-mono whitespace-nowrap text-gold'
