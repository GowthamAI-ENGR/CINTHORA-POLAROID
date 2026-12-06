import { useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { HashRouter } from 'react-router-dom'
import SiteLayout from './components/layout/SiteLayout'
import StudioLayout from './components/layout/StudioLayout'
import Toaster from './components/ui/Toaster'
import Home from './pages/Home'
import Templates from './pages/Templates'
import Collage from './pages/Collage'
import MyCreations from './pages/MyCreations'
import About from './pages/About'
import FAQ from './pages/FAQ'
import Editor from './pages/Editor'
import NotFound from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/collage" element={<Collage />} />
          <Route path="/creations" element={<MyCreations />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<StudioLayout />}>
          <Route path="/editor" element={<Editor />} />
          <Route path="/editor/:id" element={<Editor />} />
        </Route>
        <Route path="/studio" element={<Navigate to="/editor" replace />} />
      </Routes>
      <Toaster />
    </HashRouter>
  )
}
