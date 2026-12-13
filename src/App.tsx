import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import { AuthProvider, SettingsProvider, ToastProvider } from './hooks/contexts'
import { PublicLayout } from './layouts/PublicLayout'
import { PageLoader } from './layouts/PageLoader'

// Route-based code splitting: each page is its own chunk.
const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Album = lazy(() => import('./pages/Album'))
const FormsHub = lazy(() => import('./pages/FormsHub'))
const FormPage = lazy(() => import('./pages/FormPage'))
const Join = lazy(() => import('./pages/Join'))
const Privacy = lazy(() => import('./pages/Privacy'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Admin (not linked from the public navigation)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const Overview = lazy(() => import('./pages/admin/Overview'))
const Applications = lazy(() => import('./pages/admin/Applications'))
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery'))
const AlbumEditor = lazy(() => import('./pages/admin/AlbumEditor'))
const AdminForms = lazy(() => import('./pages/admin/AdminForms'))
const FormEditor = lazy(() => import('./pages/admin/FormEditor'))
const FormResponses = lazy(() => import('./pages/admin/FormResponses'))
const SiteContent = lazy(() => import('./pages/admin/SiteContent'))

export default function App() {
  return (
    // reducedMotion="user": Motion respects the OS "reduce motion" setting everywhere.
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <SettingsProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route index element={<Home />} />
                  <Route path="about" element={<About />} />
                  <Route path="gallery" element={<Gallery />} />
                  <Route path="gallery/:slug" element={<Album />} />
                  <Route path="forms" element={<FormsHub />} />
                  <Route path="forms/:slug" element={<FormPage />} />
                  <Route path="join" element={<Join />} />
                  <Route path="privacy" element={<Privacy />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
                <Route path="admin/login" element={<AdminLogin />} />
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<Overview />} />
                  <Route path="applications" element={<Applications />} />
                  <Route path="gallery" element={<AdminGallery />} />
                  <Route path="gallery/:id" element={<AlbumEditor />} />
                  <Route path="forms" element={<AdminForms />} />
                  <Route path="forms/new" element={<FormEditor />} />
                  <Route path="forms/:id" element={<FormEditor />} />
                  <Route path="forms/:id/responses" element={<FormResponses />} />
                  <Route path="content" element={<SiteContent />} />
                </Route>
              </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </SettingsProvider>
      </ToastProvider>
    </MotionConfig>
  )
}
