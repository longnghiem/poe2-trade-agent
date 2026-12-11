import type { ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import {
  appShellCls,
  authHeaderCls,
  authMainCls,
  authShellCls,
  brandCls,
  brandNameCls,
  brandTaglineCls,
  mainCls,
  mainColumnCls,
  sideNavCls,
  sideNavLinkActiveCls,
  sideNavLinkCls,
  sidebarBottomCls,
  sidebarCls,
  textButtonCls,
  userRowCls,
} from '../styles'
import { FolderNav } from './FolderNav'
import { LibraryCategoryNav } from './LibraryCategoryNav'
import { Footer } from './Footer'
import { LeagueSelect } from './LeagueSelect'

/** The app name and its tagline, linking to the landing page (My templates, or the login page when logged out). */
function Brand() {
  return (
    <Link className={brandCls} to="/">
      <h1 className={brandNameCls}>PoE2 Trade Agent</h1>
      <span className={brandTaglineCls}>Saved trade searches</span>
    </Link>
  )
}

/** Highlights the link of the page you're on. */
function navLinkClassName({ isActive }: { isActive: boolean }) {
  return isActive ? sideNavLinkActiveCls : sideNavLinkCls
}

export function Layout({ children }: { children: ReactNode }) {
  const { isLoggedIn, username, logout } = useAuth()
  const { pathname } = useLocation()
  // The editor (/templates/new, /templates/5/edit) belongs to My templates, so its link stays highlighted there.
  const inEditor = pathname.split('/')[1] === 'templates'

  if (!isLoggedIn) {
    return (
      <div className={authShellCls}>
        <header className={authHeaderCls}>
          <Brand />
        </header>
        <main className={authMainCls}>{children}</main>
        <Footer />
      </div>
    )
  }

  return (
    <div className={appShellCls}>
      <aside className={sidebarCls}>
        <Brand />
        <nav className={sideNavCls}>
          <NavLink
            to="/"
            className={({ isActive }) => navLinkClassName({ isActive: isActive || inEditor })}
          >
            My templates
          </NavLink>
          <NavLink to="/library" className={navLinkClassName}>
            Library
          </NavLink>
          <NavLink to="/utils" className={navLinkClassName}>
            Utils
          </NavLink>
        </nav>
        {/* The page's own list: the folders and tags on My templates, the categories in the Library. */}
        <Routes>
          <Route path="/" element={<FolderNav />} />
          <Route path="/library" element={<LibraryCategoryNav />} />
          <Route path="*" element={null} />
        </Routes>
        <div className={sidebarBottomCls}>
          <LeagueSelect />
          <div className={userRowCls}>
            <span>{username}</span>
            <button type="button" className={textButtonCls} onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </aside>
      <div className={mainColumnCls}>
        <main className={mainCls}>{children}</main>
        <Footer />
      </div>
    </div>
  )
}
