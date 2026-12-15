import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/Layout'
import { NotFound } from './pages/NotFound'
import { Pages } from './pages/Pages'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // One element for all of them, so the page behind a project stays as it was (Pages.tsx)
      { path: '/', element: <Pages /> },
      { path: '/projects', element: <Pages /> },
      { path: '/projects/:slug', element: <Pages /> },
      { path: '/about', element: <Pages /> },
      { path: '*', element: <NotFound /> },
    ],
  },
],
// Where the site lives: the root locally, /portfolio on GitHub Pages
{ basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

export default function App() {
  return <RouterProvider router={router} />
}
