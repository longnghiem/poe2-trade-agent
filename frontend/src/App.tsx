import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import { LibraryPage } from './pages/LibraryPage'
import { LoginPage } from './pages/LoginPage'
import { MarketPage } from './pages/MarketPage'
import { MyTemplatesPage } from './pages/MyTemplatesPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegisterPage } from './pages/RegisterPage'
import { TemplateEditorPage } from './pages/TemplateEditorPage'
import { UtilsPage } from './pages/UtilsPage'
import { mutedTextCls } from './styles'

// Loaded only when opened: the markdown libraries it needs are large and no other page uses them.
const NotesPage = lazy(() =>
  import('./pages/NotesPage').then((module) => ({ default: module.NotesPage })),
)

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<MyTemplatesPage />} />
          <Route path="/templates/new" element={<TemplateEditorPage />} />
          <Route path="/templates/:id/edit" element={<TemplateEditorPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/utils" element={<UtilsPage />}>
            <Route index element={<Navigate to="market" replace />} />
            <Route path="market" element={<MarketPage />} />
            <Route
              path="notes"
              element={
                <Suspense fallback={<p className={mutedTextCls}>Loading...</p>}>
                  <NotesPage />
                </Suspense>
              }
            />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}
