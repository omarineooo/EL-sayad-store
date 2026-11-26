import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Category from './pages/Category.jsx'
import Product from './pages/Product.jsx'
import NotFound from './pages/NotFound.jsx'
const Admin = lazy(() => import('./pages/Admin.jsx'))

export default function App() {
  return (
    <Routes>
      <Route path="admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="category/:slug" element={<Category />} />
        <Route path="product/:id" element={<Product />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
