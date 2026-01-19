import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Login from './pages/Login'
import StaffHome from './pages/staff/StaffHome'
import ScanPage from './pages/staff/ScanPage'
import AssetAudit from './pages/staff/AssetAudit'

import AdminDashboard from './pages/admin/AdminDashboard'
import AuthGuard from './components/AuthGuard'

const queryClient = new QueryClient()

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <AuthGuard />, // Generic auth guard redirects to role-based home?
    children: [
      {
        index: true,
        // Redirect based on role? We can't easily do logic here without a component wrapper.
        // Let's make a component that redirects.
        element: <RoleRedirect />,
      },
    ]
  },
  {
    path: '/staff',
    element: <AuthGuard requiredRole="staff" />,
    children: [
      {
        index: true,
        element: <StaffHome />,
      },
      {
        path: 'scan',
        element: <ScanPage />,
      },
      {
        path: 'asset/:assetId',
        element: <AssetAudit />,
      },
    ]
  },
  {
    path: '/admin',
    element: <AuthGuard requiredRole="admin" />,
    children: [
      {
        index: true,
        element: <AdminDashboard />,
      },
      // Add more admin routes
    ]
  }
])

// Helper to redirect based on profile role
import { useOutletContext } from 'react-router-dom'
import type { Database } from './types/database.types'

function RoleRedirect() {
  const { profile } = useOutletContext<{ profile: Database['public']['Tables']['user_profiles']['Row'] }>()

  if (profile.role === 'admin') {
    return <Navigate to="/admin" replace />
  }
  return <Navigate to="/staff" replace />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
