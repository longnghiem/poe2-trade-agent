import { NavLink, Outlet } from 'react-router-dom'
import { pageTitleCls, utilsTabActiveCls, utilsTabCls, utilsTabsCls } from '../styles'

/** The Utils page's sub pages, one tab each. */
const UTILS_TABS: { to: string; label: string }[] = [
  { to: '/utils/notes', label: 'Notes' },
  { to: '/utils/market', label: 'Market' },
]

/** Highlights the tab of the sub page you're on. */
function tabClassName({ isActive }: { isActive: boolean }) {
  return isActive ? utilsTabActiveCls : utilsTabCls
}

/** The Utils page: its title, a tab per sub page, and the open sub page below them. */
export function UtilsPage() {
  return (
    <>
      <h2 className={pageTitleCls}>Utils</h2>
      <nav className={utilsTabsCls} aria-label="Utils">
        {UTILS_TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} className={tabClassName}>
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}
