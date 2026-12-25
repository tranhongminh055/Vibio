import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import FrameLayout from './components/FrameLayout'
import LandingPage from './pages/LandingPage'
import HomePage from './pages/HomePage'
import CategoryPage from './pages/CategoryPage'
import WatchPage from './pages/WatchPage'
import SupportPage from './pages/SupportPage'
import SupportAdminPage from './pages/SupportAdminPage'

function App() {
  const router = createBrowserRouter([
    {
      element: <FrameLayout />,
      children: [
        { path: '/', element: <LandingPage /> },
        { path: '/home', element: <HomePage /> },
        { path: '/watch/:id', element: <WatchPage /> },
        { path: '/tv', element: <CategoryPage title="Truyền hình" /> },
        { path: '/hbo', element: <CategoryPage title="HBO GO" /> },
        { path: '/kids', element: <CategoryPage title="Thiếu nhi" /> },
        { path: '/series', element: <CategoryPage title="Phim Bộ" /> },
        { path: '/movies', element: <CategoryPage title="Phim Điện Ảnh" /> },
        { path: '/world', element: <CategoryPage title="Phim Toàn Thế Giới" /> },
        { path: '/galaxy', element: <CategoryPage title="Galaxy Play" /> },
        { path: '/tv-shows', element: <CategoryPage title="Phim Xu Hướng" /> },
        { path: '/events', element: <CategoryPage title="Phim Hành Động" /> },
        { path: '/sports', element: <CategoryPage title="Phim Xu Hướng" /> },
        { path: '/support', element: <SupportPage /> },
        { path: '/support-admin', element: <SupportAdminPage /> },
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ], {
    future: { v7_relativeSplatPath: true }
  })

  return <RouterProvider router={router} />
}

export default App
